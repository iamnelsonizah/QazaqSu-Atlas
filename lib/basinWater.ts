import type { Basin } from './types';

/**
 * River water by basin, km³ a year. Source: Concept for the development of the water
 * resources management system of Kazakhstan 2023–2029 (Government of Kazakhstan, 2023),
 * tables "Водные ресурсы" (current state) and "Нагрузка на водные ресурсы".
 * total = from abroad + formed in Kazakhstan − return flow leaving the country.
 * useShare = withdrawal as a percentage of total, as published.
 */
export interface BasinWater { basin: Basin; total: number; abroad: number; local: number; withdrawal: number; useShare: number }

export const BASIN_WATER: BasinWater[] = [
  { basin: 'Ertis', total: 33.46, abroad: 8.32, local: 26.5, withdrawal: 3.8, useShare: 11.3 },
  { basin: 'Balkhash-Alakol', total: 29.04, abroad: 13.5, local: 16.5, withdrawal: 4.1, useShare: 14.1 },
  { basin: 'Aral-Syrdarya', total: 18.68, abroad: 16.9, local: 2.16, withdrawal: 10.7, useShare: 57.2 },
  { basin: 'Zhayik-Caspian', total: 11.0, abroad: 8.86, local: 3.13, withdrawal: 2.4, useShare: 21.8 },
  { basin: 'Shu-Talas', total: 3.71, abroad: 2.77, local: 0.94, withdrawal: 2.1, useShare: 56.8 },
  { basin: 'Esil', total: 2.68, abroad: 0, local: 2.68, withdrawal: 0.4, useShare: 14.8 },
  { basin: 'Tobyl-Torgay', total: 2.13, abroad: 0.45, local: 1.68, withdrawal: 0.1, useShare: 4.8 },
  { basin: 'Nura-Sarysu', total: 1.57, abroad: 0.7, local: 0.87, withdrawal: 1.4, useShare: 87.5 },
];
export const NATIONAL_WATER = { total: 102.3, abroad: 51.5, local: 54.46 };
export const BASIN_WATER_URL = 'https://www.gov.kz/uploads/2023/6/14/e27f5324290cb9e8c4cdc31b1c072d97_original.136132.docx';

/** Colour steps for the "Water use by basin" layer. */
export const USE_STEPS: { upTo: number; color: string; label: string }[] = [
  { upTo: 10, color: '#dcebf2', label: 'Under 10% of river water used' },
  { upTo: 20, color: '#a9cbdc', label: '10–20%' },
  { upTo: 40, color: '#6aa3c0', label: '20–40%' },
  { upTo: 60, color: '#2f7399', label: '40–60%' },
  { upTo: Infinity, color: '#12405c', label: 'Over 60%' },
];
