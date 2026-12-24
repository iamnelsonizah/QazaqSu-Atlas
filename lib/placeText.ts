import type { Lang } from './types';

/** Place descriptions, kept short and limited to facts the atlas can stand behind. */
export const PLACE_TEXT: Record<string, Record<Lang, string>> = {
  'river-irtysh': {
    en: 'The Irtysh rises in the Altai in China, where it is called the Black Irtysh. It enters eastern Kazakhstan, passes through Lake Zaysan and continues north-west to Russia, where it joins the Ob.\n\nThree dams control it in Kazakhstan: Bukhtarma, Ust-Kamenogorsk and Shulbinsk. The Satpayev Canal takes water from the river near Aksu for Karaganda and Astana.',
    kk: 'Ертіс Қытайдағы Алтай тауларынан басталады, ол жерде Қара Ертіс деп аталады. Шығыс Қазақстанға кіріп, Зайсан көлі арқылы өтіп, солтүстік-батысқа, Ресейге қарай ағады да, Обь өзеніне құяды.\n\nҚазақстанда оны үш бөген реттейді: Бұқтырма, Өскемен және Шүлбі. Сәтбаев каналы Ақсу маңында өзеннен Қарағанды мен Астанаға су алады.',
    ru: 'Иртыш начинается на Алтае в Китае, где его называют Чёрным Иртышом. Он входит в Восточный Казахстан, проходит через озеро Зайсан и течёт на северо-запад в Россию, где впадает в Обь.\n\nВ Казахстане его регулируют три плотины: Бухтарминская, Усть-Каменогорская и Шульбинская. Канал имени Сатпаева забирает воду из реки у Аксу для Караганды и Астаны.',
  },
  'river-syrdarya': {
    en: 'The Syr Darya forms in the Fergana Valley where the Naryn and Kara Darya meet. It crosses Uzbekistan and southern Kazakhstan and ends in the North Aral Sea.\n\nIn Kazakhstan the Shardara Reservoir and the Koksaray regulator control its flow. Since 2005 the Kokaral Dam has kept its water in the North Aral Sea.',
    kk: 'Сырдария Ферғана алқабында Нарын мен Қарадария қосылған жерден басталады. Өзбекстан мен Оңтүстік Қазақстан арқылы өтіп, Солтүстік Арал теңізіне құяды.\n\nҚазақстанда оның ағынын Шардара су қоймасы мен Көксарай су реттегіші реттейді. 2005 жылдан бері Көкарал бөгеті өзен суын Солтүстік Аралда ұстап тұр.',
    ru: 'Сырдарья образуется в Ферганской долине при слиянии Нарына и Карадарьи. Она пересекает Узбекистан и юг Казахстана и впадает в Северное Аральское море.\n\nВ Казахстане её сток регулируют Шардаринское водохранилище и Коксарайский контррегулятор. С 2005 года Кокаральская плотина удерживает воду реки в Северном Арале.',
  },
  'river-ural': {
    en: 'The Ural rises in the southern Ural Mountains in Russia. It enters West Kazakhstan, passes Oral and Atyrau and reaches the Caspian Sea. It is often used as part of the line between Europe and Asia.\n\nMost of its water comes from spring snowmelt. In spring 2024 it flooded large areas of West Kazakhstan and Atyrau regions.',
    kk: 'Жайық Ресейдегі Оңтүстік Орал тауларынан басталады. Батыс Қазақстанға кіріп, Орал мен Атырау қалаларынан өтіп, Каспий теңізіне құяды. Ол көбіне Еуропа мен Азия шекарасының бір бөлігі саналады.\n\nСуының көп бөлігі көктемгі қар суынан жиналады. 2024 жылғы көктемде Батыс Қазақстан және Атырау облыстарының үлкен аумағын су басты.',
    ru: 'Урал начинается на Южном Урале в России. Он входит в Западный Казахстан, проходит через Уральск и Атырау и впадает в Каспийское море. Его часто считают частью границы между Европой и Азией.\n\nБольшая часть воды поступает от весеннего таяния снега. Весной 2024 года река затопила большие территории Западно-Казахстанской и Атырауской областей.',
  },
  'river-ishim': {
    en: 'The Ishim rises in the Niyaz hills in Karaganda Region. It flows west through Astana, turns north through Akmola and North Kazakhstan regions and joins the Irtysh in Russia.\n\nThe Astana Reservoir supplies the capital from this river. The Sergeyevka Reservoir controls the flow above Petropavl, which flooded in April 2024.',
    kk: 'Есіл Қарағанды облысындағы Нияз тауларынан басталады. Батысқа қарай Астана арқылы ағып, солтүстікке бұрылады, Ақмола және Солтүстік Қазақстан облыстарынан өтіп, Ресейде Ертіске құяды.\n\nАстана су қоймасы елордаға осы өзеннен су береді. Сергеевка су қоймасы Петропавлдан жоғары ағынды реттейді; бұл қаланы 2024 жылғы сәуірде су басты.',
    ru: 'Ишим начинается в горах Нияз в Карагандинской области. Он течёт на запад через Астану, поворачивает на север через Акмолинскую и Северо-Казахстанскую области и впадает в Иртыш в России.\n\nАстанинское водохранилище снабжает столицу водой этой реки. Сергеевское водохранилище регулирует сток выше Петропавловска, который был затоплен в апреле 2024 года.',
  },
  'river-tobol': {
    en: 'The Tobol rises near the border between Russia and Kazakhstan and crosses Kostanay Region before flowing north to join the Irtysh in Russia.\n\nThe Upper Tobol and Karatomar reservoirs supply Rudny and Kostanay. Most of the yearly flow comes in the spring snowmelt.',
    kk: 'Тобыл Ресей мен Қазақстан шекарасына жақын жерден басталып, Қостанай облысын кесіп өтеді де, солтүстікке ағып, Ресейде Ертіске құяды.\n\nЖоғарғы Тобыл және Қаратомар су қоймалары Рудный мен Қостанайды сумен қамтамасыз етеді. Жылдық ағынның көп бөлігі көктемгі қар ерігенде өтеді.',
    ru: 'Тобол начинается у границы России и Казахстана, пересекает Костанайскую область и течёт на север, впадая в Иртыш в России.\n\nВерхнетобольское и Каратомарское водохранилища снабжают водой Рудный и Костанай. Основная часть годового стока проходит во время весеннего снеготаяния.',
  },
  'river-ili': {
    en: 'The Ili rises in the Tian Shan in China and flows west into Kazakhstan, where it is held back at the Kapchagay Dam near Konayev and then runs to Lake Balkhash.\n\nIt brings most of the river water that reaches the lake, so water use upstream in both countries affects the lake level.',
    kk: 'Іле Қытайдағы Тянь-Шань тауларынан басталып, батысқа, Қазақстанға қарай ағады. Қонаев қаласы маңындағы Қапшағай бөгеті оны бөгейді, одан әрі Балқаш көліне құяды.\n\nКөлге келетін өзен суының көп бөлігін осы өзен әкеледі, сондықтан екі елдің жоғарғы ағыстағы су пайдалануы көл деңгейіне әсер етеді.',
    ru: 'Или начинается в Тянь-Шане в Китае и течёт на запад в Казахстан. У Конаева её перекрывает Капшагайская плотина, далее река впадает в озеро Балхаш.\n\nОна приносит большую часть речной воды, поступающей в озеро, поэтому водозабор выше по течению в обеих странах влияет на его уровень.',
  },
  'river-chu': {
    en: 'The Chu rises in the Tian Shan in Kyrgyzstan and enters Jambyl Region. It flows north-west past the Tashotkel Reservoir and runs out in the sands of the Moyynkum desert.\n\nKazakhstan and Kyrgyzstan share the running of dams on the Chu and Talas under an agreement signed in 2000.',
    kk: 'Шу Қырғызстандағы Тянь-Шань тауларынан басталып, Жамбыл облысына кіреді. Тасөткел су қоймасы арқылы солтүстік-батысқа ағып, Мойынқұм құмдарында сіңіп жоғалады.\n\nҚазақстан мен Қырғызстан 2000 жылы қол қойылған келісім бойынша Шу мен Талас өзендеріндегі бөгеттерді бірлесіп пайдаланады.',
    ru: 'Чу начинается в Тянь-Шане в Кыргызстане и входит в Жамбылскую область. Она течёт на северо-запад через Ташуткульское водохранилище и теряется в песках Мойынкумов.\n\nКазахстан и Кыргызстан совместно эксплуатируют плотины на Чу и Таласе по соглашению, подписанному в 2000 году.',
  },
  'river-talas': {
    en: 'The Talas forms in Kyrgyzstan and flows through Taraz before running out in the Moyynkum desert.\n\nThe Kirov Reservoir in Kyrgyzstan controls how much water crosses the border. In Jambyl Region the water is used mainly for irrigation.',
    kk: 'Талас Қырғызстанда басталып, Тараз арқылы ағады да, Мойынқұм құмдарында сіңіп жоғалады.\n\nШекарадан өтетін су мөлшерін Қырғызстандағы Киров су қоймасы реттейді. Жамбыл облысында су негізінен егін суаруға жұмсалады.',
    ru: 'Талас образуется в Кыргызстане, протекает через Тараз и теряется в песках Мойынкумов.\n\nКировское водохранилище в Кыргызстане определяет, сколько воды проходит через границу. В Жамбылской области вода идёт в основном на орошение.',
  },
  'river-nura': {
    en: 'The Nura runs entirely within Kazakhstan. It rises in Karaganda Region, passes Temirtau and ends in the lakes of the Korgalzhyn reserve and Lake Tengiz.\n\nThe Samarkand Reservoir at Temirtau supplies the steelworks. In high spring floods some water can spill towards the Ishim near Astana.',
    kk: 'Нұра толығымен Қазақстан аумағында ағады. Қарағанды облысынан басталып, Теміртаудан өтеді де, Қорғалжын қорығының көлдері мен Теңіз көліне құяды.\n\nТеміртаудағы Самарқанд су қоймасы металлургия комбинатын сумен қамтамасыз етеді. Көктемде су көп болғанда Астана маңында судың бір бөлігі Есілге қарай өтуі мүмкін.',
    ru: 'Нура полностью протекает по территории Казахстана. Она начинается в Карагандинской области, проходит Темиртау и впадает в озёра Коргалжынского заповедника и озеро Тенгиз.\n\nСамаркандское водохранилище в Темиртау снабжает водой металлургический комбинат. В высокое весеннее половодье часть воды может переливаться к Ишиму у Астаны.',
  },
  'river-sarysu': {
    en: 'The Sarysu crosses the dry centre of Kazakhstan and ends in the Telikol lakes and salt flats, without reaching the Syr Darya.\n\nIt is fed by spring snowmelt and shrinks to separate pools in summer. Its tributary the Kara-Kengir is dammed at Zhezkazgan. Sources give its length as anything from 671 to 800 km.',
    kk: 'Сарысу Қазақстанның құрғақ орталығын кесіп өтіп, Сырдарияға жетпей, Телікөл көлдері мен сорларда аяқталады.\n\nОл көктемгі қар суымен қоректенеді, жазда жеке қарасуларға бөлініп қалады. Саласы Қара Кеңгір Жезқазғанда бөгелген. Дереккөздерде ұзындығы 671-ден 800 км-ге дейін көрсетіледі.',
    ru: 'Сарысу пересекает засушливый центр Казахстана и заканчивается в Теликольских озёрах и солончаках, не доходя до Сырдарьи.\n\nРека питается весенними талыми водами, а летом распадается на отдельные плёсы. Её приток Кара-Кенгир перекрыт плотиной в Жезказгане. Источники указывают длину от 671 до 800 км.',
  },
  'river-emba': {
    en: 'The Emba rises on the western side of the Mugodzhar Hills in Aktobe Region and flows south-west across dry steppe towards the Caspian.\n\nIt reaches the sea only in wet years. After the spring flood the lower river breaks into pools.',
    kk: 'Жем Ақтөбе облысындағы Мұғалжар тауларының батыс беткейінен басталып, құрғақ дала арқылы оңтүстік-батысқа, Каспийге қарай ағады.\n\nТеңізге тек суы мол жылдары ғана жетеді. Көктемгі тасқыннан кейін төменгі ағысы қарасуларға бөлініп қалады.',
    ru: 'Эмба начинается на западном склоне Мугоджар в Актюбинской области и течёт на юго-запад через сухую степь к Каспию.\n\nДо моря она доходит только в многоводные годы. После весеннего паводка нижнее течение распадается на плёсы.',
  },
  'river-karatal': {
    en: 'The Karatal rises in the Dzungarian Alatau, passes Taldykorgan and flows across the desert into the eastern part of Lake Balkhash. It is the second largest river feeding the lake, after the Ili.\n\nMelting snow and ice in the mountains keep it flowing in summer, when it is used for irrigation.',
    kk: 'Қаратал Жетісу Алатауынан басталып, Талдықорғаннан өтеді де, шөл арқылы Балқаш көлінің шығыс бөлігіне құяды. Көлге құятын өзендердің ішінде Іледен кейінгі екіншісі.\n\nТаудағы қар мен мұздың еруі оны жазда да сулы етеді, бұл кезде су егін суаруға пайдаланылады.',
    ru: 'Каратал начинается в Джунгарском Алатау, проходит Талдыкорган и через пустыню впадает в восточную часть озера Балхаш. Это вторая по величине река, питающая озеро, после Или.\n\nТаяние снега и льда в горах поддерживает сток летом, когда воду используют для орошения.',
  },
  'river-charyn': {
    en: 'The Charyn rises in the Tian Shan near the borders with Kyrgyzstan and China and joins the Ili. Along the way it has cut the Charyn Canyon, now a national park.\n\nThe Bestobe Reservoir feeds the 300 MW Moinak hydropower plant.',
    kk: 'Шарын Қырғызстан мен Қытай шекарасына жақын Тянь-Шаньнан басталып, Ілеге құяды. Жолында Шарын шатқалын ойып өткен, бұл жер қазір ұлттық парк.\n\nБестөбе су қоймасы қуаты 300 МВт Мойнақ су электр станциясын сумен қамтамасыз етеді.',
    ru: 'Чарын начинается в Тянь-Шане у границ с Кыргызстаном и Китаем и впадает в Или. По пути река прорезала Чарынский каньон, сейчас это национальный парк.\n\nБестюбинское водохранилище питает Мойнакскую ГЭС мощностью 300 МВт.',
  },
  'canal-satpayev': {
    en: 'The canal carries Irtysh water from Aksu to Ekibastuz, Temirtau and Karaganda. It was built between the 1960s and 1974 and was first called the Irtysh–Karaganda Canal. A pipeline added later takes water on to Astana.\n\nPumping stations lift the water over higher ground along the route. Sources disagree on the total lift (418 or 475 m) and the length (451 or 458 km).',
    kk: 'Канал Ертіс суын Ақсудан Екібастұзға, Теміртауға және Қарағандыға жеткізеді. Ол 1960-жылдардан 1974 жылға дейін салынған, алғашында Ертіс–Қарағанды каналы деп аталған. Кейін қосылған құбыр суды Астанаға дейін жеткізеді.\n\nЖол бойындағы сорғы станциялары суды биікке көтереді. Жалпы көтеру биіктігі (418 немесе 475 м) мен ұзындығы (451 немесе 458 км) туралы дереккөздер әртүрлі.',
    ru: 'Канал подаёт воду Иртыша из Аксу в Экибастуз, Темиртау и Караганду. Он построен с 1960-х годов по 1974 год и сначала назывался каналом Иртыш — Караганда. Построенный позже водовод подаёт воду дальше, в Астану.\n\nНасосные станции поднимают воду на возвышенности вдоль трассы. Источники расходятся в общей высоте подъёма (418 или 475 м) и длине (451 или 458 км).',
  },
  'canal-bak': {
    en: 'The Great Almaty Canal, named after Dinmukhamed Kunayev, takes water from the Bartogay Reservoir on the Chilik River. It runs west along the foot of the mountains, past Almaty. It was planned to end at the Kurty Reservoir, but the water does not always get that far.\n\nIt opened in the 1980s and is used mainly for irrigation.',
    kk: 'Дінмұхамед Қонаев атындағы Үлкен Алматы каналы суды Шелек өзеніндегі Бартоғай су қоймасынан алады. Ол тау етегімен батысқа қарай, Алматы маңынан өтеді. Жоба бойынша канал Күрті су қоймасында аяқталуы тиіс еді, бірақ су оған әрдайым жете бермейді.\n\n1980-жылдары іске қосылған, негізінен егін суаруға пайдаланылады.',
    ru: 'Большой Алматинский канал имени Динмухамеда Кунаева берёт воду из Бартогайского водохранилища на реке Чилик. Он идёт на запад вдоль подножия гор, мимо Алматы. По проекту канал должен был заканчиваться у Куртинского водохранилища, но вода не всегда до него доходит.\n\nКанал открыт в 1980-х годах и используется в основном для орошения.',
  },
  'canal-koksaray': {
    en: 'Koksaray is a reservoir beside the Syr Darya in Turkistan Region, built between 2008 and 2011. It can hold about 3 km³.\n\nIn winter, dams upstream release extra water to make electricity. Koksaray stores part of it so that ice and high water do not flood Kyzylorda, and returns it to the river in summer. The 16 km length is the canal that brings water in from the river.',
    kk: 'Көксарай — Түркістан облысында Сырдария жағасында 2008–2011 жылдары салынған су қоймасы. Сыйымдылығы шамамен 3 км³.\n\nҚыста жоғарғы ағыстағы бөгеттер электр қуатын өндіру үшін көп су жібереді. Көксарай мұз бен мол су Қызылорданы баспауы үшін оның бір бөлігін жинап, жазда өзенге қайтарады. 16 км — өзеннен су әкелетін каналдың ұзындығы.',
    ru: 'Коксарай — водохранилище у Сырдарьи в Туркестанской области, построенное в 2008–2011 годах. Оно вмещает около 3 км³.\n\nЗимой плотины выше по течению сбрасывают много воды для выработки электроэнергии. Коксарай принимает часть этой воды, чтобы лёд и высокая вода не затопили Кызылорду, и летом возвращает её в реку. 16 км — длина канала, подводящего воду от реки.',
  },
  'canal-arys-turkistan': {
    en: 'The canal takes water from the Arys River to the Bogen Reservoir and on to farmland around Turkistan. It opened in 1967.\n\nSources give its length as 194 to 200 km: 51 km from the Arys to Bogen and about 145 km from there towards Turkistan. No second source was found for the capacity shown here.',
    kk: 'Канал Арыс өзенінен Бөген су қоймасына, одан әрі Түркістан маңындағы егістікке су жеткізеді. Ол 1967 жылы іске қосылған.\n\nДереккөздер ұзындығын 194–200 км деп көрсетеді: Арыстан Бөгенге дейін 51 км және одан Түркістанға қарай шамамен 145 км. Мұнда көрсетілген өткізу қабілетіне екінші дереккөз табылмады.',
    ru: 'Канал подаёт воду из реки Арыс в Богенское водохранилище и далее на поля вокруг Туркестана. Он действует с 1967 года.\n\nИсточники указывают длину от 194 до 200 км: 51 км от Арыси до Богена и около 145 км оттуда в сторону Туркестана. Второй источник для указанной пропускной способности не найден.',
  },
  'glacier-tuyuksu': {
    en: 'Tuyuksu is a glacier above Almaty, at the head of the Malaya Almatinka valley. Its yearly gain and loss of ice has been measured since 1957, one of the longest such records in the region. The World Glacier Monitoring Service uses it as a reference glacier.\n\nThe area shown is from 2013.',
    kk: 'Тұйықсу — Алматыдан жоғары, Кіші Алматы өзені аңғарының басындағы мұздық. Мұзының жылдық өсімі мен азаюы 1957 жылдан бері өлшеніп келеді, бұл аймақтағы ең ұзақ бақылаулардың бірі. Дүниежүзілік мұздықтар мониторингі қызметі оны тірек мұздық ретінде пайдаланады.\n\nКөрсетілген аудан 2013 жылға тиесілі.',
    ru: 'Туюксу — ледник выше Алматы, в верховьях долины Малой Алматинки. Ежегодный прирост и потерю льда на нём измеряют с 1957 года, это один из самых длинных рядов наблюдений в регионе. Всемирная служба мониторинга ледников использует его как опорный ледник.\n\nПлощадь указана на 2013 год.',
  },
  'glacier-mynzhylki': {
    en: 'A mountain weather station in the Malaya Almatinka valley, below the Tuyuksu glacier and above Medeu. No second source was found for its exact position and height.',
    kk: 'Кіші Алматы өзені аңғарындағы, Тұйықсу мұздығынан төмен, Медеуден жоғары орналасқан тау метеостансасы. Нақты орны мен биіктігіне екінші дереккөз табылмады.',
    ru: 'Горная метеостанция в долине Малой Алматинки, ниже ледника Туюксу и выше Медеу. Второй источник для точного положения и высоты не найден.',
  },
  'glacier-khan-tengri': {
    en: 'Khan Tengri stands on the border of Kazakhstan and Kyrgyzstan, close to China. Its height is given as 7,010 m with the ice cap.\n\nThe Northern Inylchek Glacier lies south of the peak and drains towards the Tarim basin in China. The Bayankol River, on the Kazakh side, flows to the Tekes and then the Ili.',
    kk: 'Хан Тәңірі Қазақстан мен Қырғызстан шекарасында, Қытайға жақын орналасқан. Мұз жамылғысымен қосқандағы биіктігі 7 010 м деп көрсетіледі.\n\nСолтүстік Еңілшек мұздығы шыңның оңтүстігінде жатыр, оның суы Қытайдағы Тарим алабына ағады. Қазақстан жағындағы Баянкөл өзені Текеске, одан әрі Ілеге құяды.',
    ru: 'Хан-Тенгри находится на границе Казахстана и Кыргызстана, рядом с Китаем. Его высоту указывают как 7 010 м вместе с ледяной шапкой.\n\nЛедник Северный Иныльчек лежит к югу от вершины, его воды уходят в бассейн Тарима в Китае. Река Баянкол на казахстанской стороне впадает в Текес, а затем в Или.',
  },
  'dam-shardara': {
    en: 'On the Syr Darya at the border with Uzbekistan. It stores the water released by dams upstream in Kyrgyzstan and Tajikistan.',
    kk: 'Сырдарияда, Өзбекстанмен шекарада орналасқан. Жоғарғы ағыстағы Қырғызстан мен Тәжікстан бөгеттері жіберген суды жинайды.',
    ru: 'На Сырдарье у границы с Узбекистаном. Накапливает воду, которую сбрасывают плотины выше по течению в Кыргызстане и Таджикистане.',
  },
  'dam-aktobe': {
    en: 'On the Ilek River next to the city of Aktobe. It holds back spring snowmelt.',
    kk: 'Елек өзенінде, Ақтөбе қаласының жанында. Көктемгі қар суын ұстап қалады.',
    ru: 'На реке Илек рядом с городом Актобе. Задерживает весенние талые воды.',
  },
  'dam-bestobe': {
    en: 'On the Charyn River in Almaty Region. It feeds the 300 MW Moinak hydropower plant.',
    kk: 'Алматы облысындағы Шарын өзенінде. Қуаты 300 МВт Мойнақ СЭС-ін сумен қамтамасыз етеді.',
    ru: 'На реке Чарын в Алматинской области. Питает Мойнакскую ГЭС мощностью 300 МВт.',
  },
  'dam-kyzylagash': {
    en: 'Rebuilt after the dam failed in March 2010 and flooded the village of Kyzylagash.',
    kk: '2010 жылғы наурызда бөгет бұзылып, Қызылағаш ауылын су басқаннан кейін қайта салынған.',
    ru: 'Построена заново после прорыва плотины в марте 2010 года, затопившего село Кызылагаш.',
  },
  'dam-kokaral': {
    en: 'A dam about 13 km long across the Berg Strait, finished in 2005. It keeps Syr Darya water in the North Aral Sea instead of letting it run south and evaporate.\n\nThe sea rose to about 42 m above Baltic level and became much less salty, and commercial fishing returned. The dam has no storage figure of its own: the government put the volume of the North Aral Sea at 20 km³ in 2023 and aims for 27 km³ by 2029.',
    kk: 'Берг бұғазындағы ұзындығы шамамен 13 км бөгет, 2005 жылы аяқталған. Ол Сырдария суын оңтүстікке ағып, буланып кетпеуі үшін Солтүстік Арал теңізінде ұстайды.\n\nТеңіз деңгейі Балтық деңгейінен шамамен 42 м-ге дейін көтеріліп, тұздылығы едәуір азайды, кәсіптік балық аулау қайта жанданды. Бөгеттің өз сыйымдылығы жоқ: үкімет Солтүстік Аралдың көлемін 2023 жылы 20 км³ деп көрсетіп, 2029 жылға қарай 27 км³-ге жеткізуді көздейді.',
    ru: 'Плотина длиной около 13 км через пролив Берга, построена в 2005 году. Она удерживает воду Сырдарьи в Северном Аральском море, не давая ей уходить на юг и испаряться.\n\nУровень моря поднялся примерно до 42 м по Балтийской системе, вода стала заметно менее солёной, вернулось промысловое рыболовство. Собственного объёма у плотины нет: правительство оценило объём Северного Арала в 20 км³ в 2023 году и планирует довести его до 27 км³ к 2029 году.',
  },
  'lake-caspian': {
    en: 'The area shown is for the whole sea, which Kazakhstan shares with Russia, Azerbaijan, Iran and Turkmenistan. The water level has been falling, and the shallow northern shore in Kazakhstan is retreating.',
    kk: 'Көрсетілген аудан бүкіл теңізге тиесілі. Қазақстан оны Ресей, Әзербайжан, Иран және Түрікменстанмен бөліседі. Су деңгейі төмендеп келеді, Қазақстандағы таяз солтүстік жағалау шегініп барады.',
    ru: 'Указана площадь всего моря, которое Казахстан делит с Россией, Азербайджаном, Ираном и Туркменистаном. Уровень воды снижается, и мелководный северный берег в Казахстане отступает.',
  },
  'lake-aral': {
    en: 'The northern part of the former Aral Sea, fed by the Syr Darya. The Kokaral Dam, finished in 2005, holds the water in and has allowed the level to recover. The government gave its volume as 20 km³ in 2023.',
    kk: 'Бұрынғы Арал теңізінің Сырдария суымен толығатын солтүстік бөлігі. 2005 жылы аяқталған Көкарал бөгеті суды ұстап, деңгейдің қалпына келуіне мүмкіндік берді. Үкімет оның көлемін 2023 жылы 20 км³ деп көрсетті.',
    ru: 'Северная часть бывшего Аральского моря, которую питает Сырдарья. Кокаральская плотина, построенная в 2005 году, удерживает воду и позволила уровню восстановиться. Правительство оценило объём в 20 км³ в 2023 году.',
  },
  'lake-burabay': {
    en: 'A small lake among pine forest near Kokshetau, and a popular resort.',
    kk: 'Көкшетау маңындағы қарағайлы орман ішіндегі шағын көл, танымал демалыс орны.',
    ru: 'Небольшое озеро среди соснового леса недалеко от Кокшетау, популярный курорт.',
  },
  'dam-bukhtarma': {
    en: 'The largest reservoir in Kazakhstan, on the Irtysh in the east. It raised the level of Lake Zaysan, which is now part of it.',
    kk: 'Қазақстандағы ең үлкен су қоймасы, шығыстағы Ертіс өзенінде. Ол Зайсан көлінің деңгейін көтерді, көл қазір су қоймасының бір бөлігі.',
    ru: 'Самое большое водохранилище Казахстана, на Иртыше на востоке страны. Оно подняло уровень озера Зайсан, которое теперь входит в его состав.',
  },
  'dam-kapchagay': {
    en: 'On the Ili near Konayev, upstream of Lake Balkhash. How much water it holds back affects the lake level.',
    kk: 'Іледе, Қонаев қаласы маңында, Балқаш көлінен жоғары орналасқан. Мұнда жиналатын су мөлшері көл деңгейіне әсер етеді.',
    ru: 'На реке Или у Конаева, выше озера Балхаш. Объём удерживаемой воды влияет на уровень озера.',
  },
  'dam-shulbinsk': {
    en: 'The third and lowest of the three Irtysh hydropower dams in Kazakhstan.',
    kk: 'Қазақстандағы Ертіс бойындағы үш су электр бөгетінің үшіншісі, ең төменгісі.',
    ru: 'Третья, самая нижняя из трёх гидроэлектростанций на Иртыше в Казахстане.',
  },
  'dam-karatomar': {
    en: 'On the Tobol near Rudny. It supplies towns and industry in Kostanay Region.',
    kk: 'Тобылда, Рудный маңында. Қостанай облысының қалалары мен өнеркәсібін сумен қамтамасыз етеді.',
    ru: 'На Тоболе возле Рудного. Снабжает водой города и промышленность Костанайской области.',
  },
  'dam-verkhne-tobol': {
    en: 'On the upper Tobol, upstream of the Karatomar Reservoir.',
    kk: 'Тобылдың жоғарғы ағысында, Қаратомар су қоймасынан жоғары.',
    ru: 'В верховьях Тобола, выше Каратомарского водохранилища.',
  },
  'dam-sergeevka': {
    en: 'On the Ishim upstream of Petropavl. It controls the river\'s flow and supplies water to the region.',
    kk: 'Есілде, Петропавлдан жоғары. Өзен ағынын реттейді және өңірді сумен қамтамасыз етеді.',
    ru: 'На Ишиме выше Петропавловска. Регулирует сток реки и снабжает регион водой.',
  },
  'dam-ustkam': {
    en: 'A hydropower reservoir on the Irtysh, just above the city of Oskemen.',
    kk: 'Ертістегі су электр станциясының қоймасы, Өскемен қаласынан сәл жоғары.',
    ru: 'Водохранилище ГЭС на Иртыше, чуть выше города Усть-Каменогорска.',
  },
  'dam-tashotkel': {
    en: 'An irrigation reservoir on the Chu in Jambyl Region.',
    kk: 'Жамбыл облысындағы Шу өзенінде, егін суаруға арналған су қоймасы.',
    ru: 'Ирригационное водохранилище на реке Чу в Жамбылской области.',
  },
  'dam-astana': {
    en: 'On the Ishim south-east of Astana. It is the main source of the capital\'s tap water. Also called the Vyacheslavskoye Reservoir.',
    kk: 'Астанадан оңтүстік-шығысқа қарай, Есілде. Елордадағы ауызсудың негізгі көзі. Вячеслав су қоймасы деп те аталады.',
    ru: 'На Ишиме к юго-востоку от Астаны. Главный источник водопроводной воды столицы. Также называется Вячеславским.',
  },
  'dam-bogen': {
    en: 'An irrigation reservoir on the Bogen River in Turkistan Region.',
    kk: 'Түркістан облысындағы Бөген өзенінде, егін суаруға арналған су қоймасы.',
    ru: 'Ирригационное водохранилище на реке Боген в Туркестанской области.',
  },
  'dam-bartogay': {
    en: 'On the Chilik River. It feeds the Great Almaty Canal.',
    kk: 'Шелек өзенінде. Үлкен Алматы каналын сумен қамтамасыз етеді.',
    ru: 'На реке Чилик. Питает Большой Алматинский канал.',
  },
  'dam-kengir': {
    en: 'On the Kara-Kengir River at Zhezkazgan. It supplies the city and its industry.',
    kk: 'Жезқазғандағы Қара Кеңгір өзенінде. Қала мен оның өнеркәсібін сумен қамтамасыз етеді.',
    ru: 'На реке Кара-Кенгир в Жезказгане. Снабжает водой город и его промышленность.',
  },
  'dam-kargaly': {
    en: 'On the Kargaly River upstream of Aktobe. It holds back spring floods.',
    kk: 'Қарғалы өзенінде, Ақтөбеден жоғары. Көктемгі тасқынды ұстап қалады.',
    ru: 'На реке Каргалы выше Актобе. Задерживает весенние паводки.',
  },
  'dam-samarkand': {
    en: 'On the Nura at Temirtau. It supplies the steelworks.',
    kk: 'Теміртаудағы Нұра өзенінде. Металлургия комбинатын сумен қамтамасыз етеді.',
    ru: 'На реке Нура в Темиртау. Снабжает водой металлургический комбинат.',
  },
  'dam-selety': {
    en: 'On the Selety River. It supplies Stepnogorsk.',
    kk: 'Сілеті өзенінде. Степногорскіні сумен қамтамасыз етеді.',
    ru: 'На реке Селеты. Снабжает водой Степногорск.',
  },
  'dam-ters': {
    en: 'An irrigation reservoir on the Ters River in Jambyl Region.',
    kk: 'Жамбыл облысындағы Теріс өзенінде, егін суаруға арналған су қоймасы.',
    ru: 'Ирригационное водохранилище на реке Терс в Жамбылской области.',
  },
  'dam-yntymak': {
    en: 'On the Nura downstream of Temirtau. No second source was found for its position or capacity.',
    kk: 'Нұрада, Теміртаудан төмен. Орны мен сыйымдылығына екінші дереккөз табылмады.',
    ru: 'На реке Нура ниже Темиртау. Второй источник для положения и объёма не найден.',
  },
  'dam-kurty': {
    en: 'On the Kurty River in Almaty Region. It was the planned end point of the Great Almaty Canal, but canal water does not always reach it.',
    kk: 'Алматы облысындағы Күрті өзенінде. Жоба бойынша Үлкен Алматы каналы осында аяқталуы тиіс еді, бірақ канал суы оған әрдайым жете бермейді.',
    ru: 'На реке Курты в Алматинской области. По проекту здесь должен был заканчиваться Большой Алматинский канал, но его вода не всегда сюда доходит.',
  },
  'dam-badam': {
    en: 'On the Badam River near Shymkent.',
    kk: 'Шымкент маңындағы Бадам өзенінде.',
    ru: 'На реке Бадам недалеко от Шымкента.',
  },
  'lake-balkhash': {
    en: 'A long lake with no outlet, narrowed in the middle by the Saryesik peninsula. The west, where the Ili comes in, is fresh; the east is salty.',
    kk: 'Ағып шықпайтын ұзын көл, ортасынан Сарыесік түбегі тарылтып тұр. Іле құятын батысы тұщы, шығысы тұзды.',
    ru: 'Длинное бессточное озеро, суженное посередине полуостровом Сарыесик. Западная часть, куда впадает Или, пресная, восточная солёная.',
  },
  'lake-alakol': {
    en: 'A salty lake between the Dzungarian Alatau and Tarbagatay mountains, near the border with China. It is a UNESCO biosphere reserve.',
    kk: 'Жетісу Алатауы мен Тарбағатай арасындағы, Қытай шекарасына жақын тұзды көл. ЮНЕСКО биосфералық резерваты.',
    ru: 'Солёное озеро между Джунгарским Алатау и Тарбагатаем, у границы с Китаем. Биосферный резерват ЮНЕСКО.',
  },
  'lake-zaysan': {
    en: 'A freshwater lake on the upper Irtysh. Since 1960 its level has been raised by the Bukhtarma dam.',
    kk: 'Ертістің жоғарғы ағысындағы тұщы көл. 1960 жылдан бері деңгейі Бұқтырма бөгетінің әсерінен көтерілген.',
    ru: 'Пресное озеро в верховьях Иртыша. С 1960 года его уровень поднят Бухтарминской плотиной.',
  },
  'lake-tengiz': {
    en: 'A very salty lake with no outlet, south-west of Astana. It is part of the Korgalzhyn nature reserve and the Saryarka World Heritage site.',
    kk: 'Астанадан оңтүстік-батыста жатқан, ағып шықпайтын өте тұзды көл. Қорғалжын қорығы мен «Сарыарқа» Бүкіләлемдік мұра нысанына кіреді.',
    ru: 'Очень солёное бессточное озеро к юго-западу от Астаны. Входит в Коргалжынский заповедник и объект Всемирного наследия «Сарыарка».',
  },
  'lake-sasykkol': {
    en: 'A shallow lake north-west of Alakol, joined to it by channels and marshes.',
    kk: 'Алакөлден солтүстік-батыста жатқан таяз көл, онымен арналар мен сазды жерлер арқылы жалғасады.',
    ru: 'Мелкое озеро к северо-западу от Алаколя, соединённое с ним протоками и болотами.',
  },
  'lake-seletyteniz': {
    en: 'A salt lake with no outlet, at the end of the Selety River in the north.',
    kk: 'Солтүстіктегі Сілеті өзені құятын, ағып шықпайтын тұзды көл.',
    ru: 'Бессточное солёное озеро на севере, в устье реки Селеты.',
  },
  'lake-markakol': {
    en: 'A mountain lake in the southern Altai, about 1,449 m above sea level, inside a nature reserve.',
    kk: 'Оңтүстік Алтайдағы таулы көл, теңіз деңгейінен шамамен 1 449 м биікте, қорық аумағында.',
    ru: 'Горное озеро на Южном Алтае, около 1 449 м над уровнем моря, на территории заповедника.',
  },
  'lake-kolsai': {
    en: 'Three mountain lakes in the Kungey Alatau, in a national park. No second source was checked.',
    kk: 'Күнгей Алатаудағы үш тау көлі, ұлттық парк аумағында. Екінші дереккөзбен тексерілмеген.',
    ru: 'Три горных озера в Кунгей-Алатау, в национальном парке. По второму источнику не проверено.',
  },
  'lake-bao': {
    en: 'A mountain lake above Almaty that supplies part of the city\'s drinking water.',
    kk: 'Алматыдан жоғары орналасқан тау көлі, қаланың ауызсуының бір бөлігін береді.',
    ru: 'Горное озеро выше Алматы, дающее часть питьевой воды города.',
  },
  'ramsar-korgalzhyn': {
    en: 'Ramsar site 107, listed in 1976. The Korgalzhyn lakes are among the northernmost places where greater flamingos nest.',
    kk: '№107 Рамсар алқабы, тізімге 1976 жылы енген. Қорғалжын көлдері — қызғылт қоқиқаз ұялайтын ең солтүстік жерлердің бірі.',
    ru: 'Рамсарское угодье № 107, включено в список в 1976 году. Коргалжынские озёра — одно из самых северных мест гнездования розового фламинго.',
  },
  'ramsar-irgiz-turgay': {
    en: 'Ramsar site 108, listed in 1976. Steppe lakes where waterbirds stop on migration.',
    kk: '№108 Рамсар алқабы, тізімге 1976 жылы енген. Жыл құстары аялдайтын дала көлдері.',
    ru: 'Рамсарское угодье № 108, включено в список в 1976 году. Степные озёра, где останавливаются перелётные водоплавающие птицы.',
  },
  'ramsar-ural-delta': {
    en: 'Ramsar site 1856, listed in 2009. The river delta and nearby coast, partly inside the Akzhaiyk reserve.',
    kk: '№1856 Рамсар алқабы, тізімге 2009 жылы енген. Өзен атырауы мен жақын жағалау, бір бөлігі «Ақжайық» резерватына кіреді.',
    ru: 'Рамсарское угодье № 1856, включено в список в 2009 году. Дельта реки и прилегающее побережье, частично в резервате «Акжайык».',
  },
  'ramsar-koibagar': {
    en: 'Ramsar site 1862, listed in 2009. Shallow steppe lakes used by migrating waterbirds.',
    kk: '№1862 Рамсар алқабы, тізімге 2009 жылы енген. Жыл құстары пайдаланатын таяз дала көлдері.',
    ru: 'Рамсарское угодье № 1862, включено в список в 2009 году. Мелкие степные озёра, важные для перелётных птиц.',
  },
  'ramsar-kulykol': {
    en: 'Ramsar site 1863, listed in 2009. Steppe lakes where geese and ducks stop on migration.',
    kk: '№1863 Рамсар алқабы, тізімге 2009 жылы енген. Қаздар мен үйректер аялдайтын дала көлдері.',
    ru: 'Рамсарское угодье № 1863, включено в список в 2009 году. Степные озёра, где останавливаются гуси и утки.',
  },
  'ramsar-zharsor-urkash': {
    en: 'Ramsar site 1873, listed in 2009. Salt lakes in the Turgay basin.',
    kk: '№1873 Рамсар алқабы, тізімге 2009 жылы енген. Торғай алабындағы тұзды көлдер.',
    ru: 'Рамсарское угодье № 1873, включено в список в 2009 году. Солёные озёра в бассейне Тургая.',
  },
  'ramsar-naurzum': {
    en: 'Ramsar site 1872, listed in 2009. Lakes in and around the Naurzum reserve, part of the Saryarka World Heritage site.',
    kk: '№1872 Рамсар алқабы, тізімге 2009 жылы енген. «Сарыарқа» Бүкіләлемдік мұра нысанына кіретін Наурызым қорығындағы және оның маңындағы көлдер.',
    ru: 'Рамсарское угодье № 1872, включено в список в 2009 году. Озёра Наурзумского заповедника и его окрестностей, часть объекта Всемирного наследия «Сарыарка».',
  },
  'ramsar-alakol-sasykkol': {
    en: 'Ramsar site 1892, listed in 2009. Lakes Alakol, Sasykkol and Koshkarkol and the marshes between them.',
    kk: '№1892 Рамсар алқабы, тізімге 2009 жылы енген. Алакөл, Сасықкөл, Қошқаркөл және олардың арасындағы сазды жерлер.',
    ru: 'Рамсарское угодье № 1892, включено в список в 2009 году. Озёра Алаколь, Сасыколь, Кошкарколь и болота между ними.',
  },
  'ramsar-ili-delta': {
    en: 'Ramsar site 2020, listed in 2012. The delta where the Ili reaches Lake Balkhash.',
    kk: '№2020 Рамсар алқабы, тізімге 2012 жылы енген. Іле Балқаш көліне құятын атырау.',
    ru: 'Рамсарское угодье № 2020, включено в список в 2012 году. Дельта, где Или впадает в озеро Балхаш.',
  },
  'ramsar-lesser-aral': {
    en: 'Ramsar site 2083, listed in 2012. The North Aral Sea and the delta of the Syr Darya.',
    kk: '№2083 Рамсар алқабы, тізімге 2012 жылы енген. Солтүстік Арал теңізі мен Сырдария атырауы.',
    ru: 'Рамсарское угодье № 2083, включено в список в 2012 году. Северное Аральское море и дельта Сырдарьи.',
  },
  'hq-aral': {
    en: 'Seat: Kyzylorda.',
    kk: 'Орналасқан жері: Қызылорда.',
    ru: 'Расположен в Кызылорде.',
  },
  'hq-balkhash': {
    en: 'Seat: Almaty.',
    kk: 'Орналасқан жері: Алматы.',
    ru: 'Расположен в Алматы.',
  },
  'hq-ertis': {
    en: 'Seat: Oskemen.',
    kk: 'Орналасқан жері: Өскемен.',
    ru: 'Расположен в Усть-Каменогорске.',
  },
  'hq-esil': {
    en: 'Seat: Astana.',
    kk: 'Орналасқан жері: Астана.',
    ru: 'Расположен в Астане.',
  },
  'hq-nura': {
    en: 'Seat: Karaganda.',
    kk: 'Орналасқан жері: Қарағанды.',
    ru: 'Расположен в Караганде.',
  },
  'hq-tobyl': {
    en: 'Seat: Kostanay.',
    kk: 'Орналасқан жері: Қостанай.',
    ru: 'Расположен в Костанае.',
  },
  'hq-zhayik': {
    en: 'Seat: Atyrau.',
    kk: 'Орналасқан жері: Атырау.',
    ru: 'Расположен в Атырау.',
  },
  'hq-shu': {
    en: 'Seat: Taraz.',
    kk: 'Орналасқан жері: Тараз.',
    ru: 'Расположен в Таразе.',
  },
};
