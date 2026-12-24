import fs from 'node:fs';
import zlib from 'node:zlib';
import Pbf from 'pbf';

/** Minimal OpenStreetMap .osm.pbf reader: only what the river script needs, so no extra install. */

const fields = (pbf, on, end) => pbf.readFields((tag, _, p) => on(tag, p), null, end);
const packed = (p, signed) => { const out = []; const end = p.readVarint() + p.pos; while (p.pos < end) out.push(signed ? p.readSVarint() : p.readVarint()); return out; };
const undelta = (a) => { let v = 0; return a.map((d) => (v += d)); };

function* blobs(file) {
  const fd = fs.openSync(file, 'r');
  const size = fs.fstatSync(fd).size;
  const take = (pos, n) => { const b = Buffer.alloc(n); if (fs.readSync(fd, b, 0, n, pos) !== n) throw new Error('File ends early'); return b; };
  for (let pos = 0; pos < size;) {
    const headLen = take(pos, 4).readUInt32BE();
    let type, dataLen;
    fields(new Pbf(take(pos + 4, headLen)), (t, p) => { if (t === 1) type = p.readString(); else if (t === 3) dataLen = p.readVarint(); });
    pos += 4 + headLen;
    if (type === 'OSMData') {
      let data;
      fields(new Pbf(take(pos, dataLen)), (t, p) => { if (t === 1) data = p.readBytes(); else if (t === 3) data = zlib.inflateSync(p.readBytes()); });
      if (!data) throw new Error('Unsupported compression');
      yield data;
    }
    pos += dataLen;
  }
  fs.closeSync(fd);
}

/** Calls onNode(id, lon, lat), onWay({id, tags, refs}) and onRelation({id, tags, members}) for each kind asked for. */
export function readOsm(file, { onNode, onWay, onRelation }) {
  for (const data of blobs(file)) {
    const strings = [], groups = [];
    let gran = 100, latOff = 0, lonOff = 0;
    const block = new Pbf(data);
    fields(block, (t, p) => {
      if (t === 1) fields(p, (t2, q) => { if (t2 === 1) strings.push(q.readBytes()); }, p.readVarint() + p.pos);
      else if (t === 2) { const end = p.readVarint() + p.pos; groups.push([p.pos, end]); p.pos = end; }
      else if (t === 17) gran = p.readVarint(); else if (t === 19) latOff = p.readVarint(true); else if (t === 20) lonOff = p.readVarint(true);
    });
    const str = (i) => (typeof strings[i] === 'string' ? strings[i] : (strings[i] = Buffer.from(strings[i]).toString('utf8')));
    const deg = (v, off) => (off + gran * v) / 1e9;
    const item = (p, kind) => {
      let id, keys = [], vals = [], refs = [], roles = [], types = [];
      fields(p, (t, q) => {
        if (t === 1) id = q.readVarint(); else if (t === 2) keys = packed(q); else if (t === 3) vals = packed(q);
        else if (t === 8) { if (kind === 'way') refs = undelta(packed(q, true)); else roles = packed(q); }
        else if (t === 9 && kind === 'rel') refs = undelta(packed(q, true)); else if (t === 10 && kind === 'rel') types = packed(q);
      }, p.readVarint() + p.pos);
      const tags = Object.fromEntries(keys.map((k, i) => [str(k), str(vals[i])]));
      return kind === 'way' ? { id, tags, refs } : { id, tags, members: refs.map((ref, i) => ({ ref, role: str(roles[i]), type: ['node', 'way', 'relation'][types[i]] })) };
    };
    for (const [start, end] of groups) {
      block.pos = start;
      fields(block, (t, p) => {
        if (t === 1 && onNode) throw new Error('Plain nodes are not supported');
        else if (t === 2 && onNode) {
          let ids, lats, lons;
          fields(p, (t2, q) => { if (t2 === 1) ids = packed(q, true); else if (t2 === 8) lats = packed(q, true); else if (t2 === 9) lons = packed(q, true); }, p.readVarint() + p.pos);
          let id = 0, lat = 0, lon = 0;
          for (let i = 0; i < ids.length; i++) onNode((id += ids[i]), deg((lon += lons[i]), lonOff), deg((lat += lats[i]), latOff));
        } else if (t === 3 && onWay) onWay(item(p, 'way'));
        else if (t === 4 && onRelation) onRelation(item(p, 'rel'));
      }, end);
    }
  }
}
