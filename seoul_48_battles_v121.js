window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v1.2.1):
// 1. 🗺️ БОЛЬШОЙ СЕУЛ — 48 ТОЧЕК (1020×580, РЕКА ХАН, 7 МОСТОВ, 20 БАНД ПО 2–3 ТОЧКИ):
//    - Сохранены все 24 старых района + добавлены 24 новых района Большого Сеула!
//    - Кланы больше не захватывают карту мгновенно — настоящая долгая стратегическая война!
// 2. 📜 ПОДРОБНЫЕ ОТЧЁТЫ О БОЯХ И РАЗВЕДКА СИЛ НА ТОЧКАХ:
//    - На каждой вражеской и своей точке видно точное число боевиков и именных персонажей (офицеров/NPC).
//    - Каждый бой (ИИ vs ИИ, Авто-оборона гарнизона, Личный штурм/защита) сохраняет подробный
//      пошаговый отчёт: кто кого отправил, сколько бойцов, имена персонажей, 3 раунда, потери, MVP!
// 3. ⏳ 2 ДНЯ НА РЕАКЦИЮ + АВТОМАТИЧЕСКОЕ СРАЖЕНИЕ ГАРНИЗОНА:
//    - Если на твою точку напали и за 2 дня ты не явился лично — район НЕ сдаётся без боя!
//    - Точку защищают твои поставленные NPC, боевики, укрепления, модули и соседние подкрепления
//      в полноценном автоматическом 3-раундовом сражении с подробным Отчётом и уведомлением 🔔!
// 4. 🏴 +20 НОВЫХ МЕХАНИК ВОЙНЫ ЗА 48 ТОЧЕК И ГАРНИЗОНОВ (#109–#128, всего 128 механик!):
//    - Экстренный десант, Командир точки, Минное поле, Авто-турели, Тревожный маяк соседей,
//      Ветеранство гарнизона, Режим Засады, Полевой лазарет, Ракетница эвакуации, Боевая разведка,
//      Снайпер по командиру, Боевой дух гарнизона, Контратака после победы, Линии снабжения,
//      Авто-балансировка гарнизонов, Выжженная земля, Перехват подкреплений ИИ, Архив отчётов и MVP,
//      Статус «Неприступный бастион» и Тотальная оборона мегаполиса!
// 5. 🛠️ ФИКСЫ БАГОВ:
//    - Бонусы и ежедневные пайки 3 новых динамических Кланов, скидки Кланов на баррикады,
//      переход в Банк при откупе, восстановление раненых NPC, баннер незавершённой судьбы банды,
//      приоритет bizGuards в обороне бизнесов.
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.2.1";
}

// ==========================================
// 1. РАСШИРЕННАЯ БАЗА: 48 ТОЧЕК БОЛЬШОГО СЕУЛА (1020×580)
// ==========================================
window.SL.data.seoulDistricts24 = [
  {"id": "d_goyang", "name": "Коян", "tier": "poor", "x": 95, "y": 55, "income": 48000, "startOwner": "g_fog", "adj": ["d_eunpyeong", "d_sangam"]},
  {"id": "d_eunpyeong", "name": "Ынпхён", "tier": "poor", "x": 245, "y": 55, "income": 55000, "startOwner": "g_fog", "adj": ["d_goyang", "d_gangbuk", "d_seodaemun"]},
  {"id": "d_gangbuk", "name": "Канбук", "tier": "poor", "x": 400, "y": 55, "income": 56000, "startOwner": "g_north", "adj": ["d_eunpyeong", "d_dobong", "d_pyeongchang"]},
  {"id": "d_dobong", "name": "Тобон", "tier": "poor", "x": 555, "y": 55, "income": 54000, "startOwner": "g_north", "adj": ["d_gangbuk", "d_nowon", "d_seongbuk"]},
  {"id": "d_nowon", "name": "Новон", "tier": "poor", "x": 715, "y": 55, "income": 58000, "startOwner": "g_north", "adj": ["d_dobong", "d_uijeongbu", "d_jungnang"]},
  {"id": "d_uijeongbu", "name": "Ыйджонбу", "tier": "poor", "x": 885, "y": 55, "income": 52000, "startOwner": "g_east", "adj": ["d_nowon", "d_guri"]},
  {"id": "d_sangam", "name": "Санам DMC", "tier": "mid", "x": 105, "y": 118, "income": 112000, "startOwner": "g_neon_h", "adj": ["d_goyang", "d_seodaemun", "d_hongdae"]},
  {"id": "d_seodaemun", "name": "Содэмун", "tier": "mid", "x": 255, "y": 118, "income": 118000, "startOwner": "g_fog", "adj": ["d_eunpyeong", "d_sangam", "d_pyeongchang", "d_sinchon"]},
  {"id": "d_pyeongchang", "name": "Пхёнчхан", "tier": "rich", "x": 415, "y": 118, "income": 390000, "startOwner": "g_dragon_hq", "adj": ["d_gangbuk", "d_seodaemun", "d_seongbuk", "d_jongno"]},
  {"id": "d_seongbuk", "name": "Сонбук", "tier": "mid", "x": 575, "y": 118, "income": 135000, "startOwner": "g_lotus", "adj": ["d_dobong", "d_pyeongchang", "d_jungnang", "d_myeongdong"]},
  {"id": "d_jungnang", "name": "Чуннан", "tier": "poor", "x": 735, "y": 118, "income": 60000, "startOwner": "g_silk", "adj": ["d_nowon", "d_seongbuk", "d_guri", "d_dongdaemun"]},
  {"id": "d_guri", "name": "Кури", "tier": "poor", "x": 900, "y": 118, "income": 62000, "startOwner": "g_east", "adj": ["d_uijeongbu", "d_jungnang", "d_wangsimni"]},
  {"id": "d_hongdae", "name": "Хондэ", "tier": "mid", "x": 115, "y": 180, "income": 128000, "startOwner": "g_neon_h", "adj": ["d_sangam", "d_sinchon", "d_mapo"]},
  {"id": "d_sinchon", "name": "Синчхон", "tier": "mid", "x": 265, "y": 180, "income": 132000, "startOwner": "g_neon_h", "adj": ["d_seodaemun", "d_hongdae", "d_jongno", "d_gongdeok"]},
  {"id": "d_jongno", "name": "Чонно", "tier": "rich", "x": 420, "y": 180, "income": 335000, "startOwner": "g_lotus", "adj": ["d_pyeongchang", "d_sinchon", "d_myeongdong", "d_yongsan"]},
  {"id": "d_myeongdong", "name": "Мёндон", "tier": "rich", "x": 575, "y": 180, "income": 365000, "startOwner": "g_dragon_hq", "adj": ["d_seongbuk", "d_jongno", "d_dongdaemun", "d_itaewon"]},
  {"id": "d_dongdaemun", "name": "Тондэмун", "tier": "mid", "x": 735, "y": 180, "income": 178000, "startOwner": "g_silk", "adj": ["d_jungnang", "d_myeongdong", "d_wangsimni", "d_seongsu"]},
  {"id": "d_wangsimni", "name": "Вансимни", "tier": "mid", "x": 900, "y": 180, "income": 152000, "startOwner": "g_silk", "adj": ["d_guri", "d_dongdaemun", "d_kondae"]},
  {"id": "d_mapo", "name": "Мапхо", "tier": "mid", "x": 120, "y": 238, "income": 140000, "startOwner": "g_dock", "adj": ["d_hongdae", "d_gongdeok", "d_gangseo", "d_mokdong"]},
  {"id": "d_gongdeok", "name": "Кондок", "tier": "mid", "x": 275, "y": 238, "income": 146000, "startOwner": "g_dock", "adj": ["d_sinchon", "d_mapo", "d_yongsan", "d_yeouido"]},
  {"id": "d_yongsan", "name": "Йонсан", "tier": "mid", "x": 430, "y": 238, "income": 168000, "startOwner": "g_iron_y", "adj": ["d_jongno", "d_gongdeok", "d_itaewon", "d_yeouido", "d_dongjak"]},
  {"id": "d_itaewon", "name": "Итхэвон", "tier": "rich", "x": 580, "y": 238, "income": 260000, "startOwner": "g_viper", "adj": ["d_myeongdong", "d_yongsan", "d_seongsu", "d_apgujeong"]},
  {"id": "d_seongsu", "name": "Сонсу", "tier": "mid", "x": 740, "y": 238, "income": 182000, "startOwner": "g_forge", "adj": ["d_dongdaemun", "d_itaewon", "d_kondae", "d_cheongdam"]},
  {"id": "d_kondae", "name": "Кондэ", "tier": "mid", "x": 900, "y": 238, "income": 162000, "startOwner": "g_owl", "adj": ["d_wangsimni", "d_seongsu", "d_gwangjin"]},
  {"id": "d_gangseo", "name": "Кансо", "tier": "poor", "x": 82, "y": 302, "income": 64000, "startOwner": "g_dock", "adj": ["d_mapo", "d_mokdong", "d_gimpo"]},
  {"id": "d_yeouido", "name": "Ёыйдо", "tier": "rich", "x": 310, "y": 294, "income": 395000, "startOwner": "g_bank", "adj": ["d_gongdeok", "d_yongsan", "d_mokdong", "d_yeongdeungpo", "d_dongjak"]},
  {"id": "d_gwangjin", "name": "Кванджин", "tier": "mid", "x": 928, "y": 298, "income": 158000, "startOwner": "g_owl", "adj": ["d_kondae", "d_jamsil"]},
  {"id": "d_mokdong", "name": "Мокдон", "tier": "mid", "x": 155, "y": 356, "income": 148000, "startOwner": "g_rail", "adj": ["d_mapo", "d_gangseo", "d_yeouido", "d_yeongdeungpo", "d_guro"]},
  {"id": "d_yeongdeungpo", "name": "Ёндынпо", "tier": "poor", "x": 305, "y": 356, "income": 78000, "startOwner": "g_rail", "adj": ["d_yeouido", "d_mokdong", "d_dongjak", "d_guro", "d_sillim"]},
  {"id": "d_dongjak", "name": "Тонджак", "tier": "mid", "x": 455, "y": 356, "income": 142000, "startOwner": "g_iron_y", "adj": ["d_yongsan", "d_yeouido", "d_yeongdeungpo", "d_apgujeong", "d_seocho"]},
  {"id": "d_apgujeong", "name": "Апкуджон", "tier": "rich", "x": 605, "y": 350, "income": 410000, "startOwner": "g_crown", "adj": ["d_itaewon", "d_dongjak", "d_cheongdam", "d_seocho", "d_gangnam"]},
  {"id": "d_cheongdam", "name": "Чхондам", "tier": "rich", "x": 755, "y": 350, "income": 430000, "startOwner": "g_crown", "adj": ["d_seongsu", "d_apgujeong", "d_jamsil", "d_gangnam"]},
  {"id": "d_jamsil", "name": "Чамсиль", "tier": "rich", "x": 905, "y": 356, "income": 390000, "startOwner": "g_titan", "adj": ["d_gwangjin", "d_cheongdam", "d_songpa"]},
  {"id": "d_gimpo", "name": "Кимпхо-порт", "tier": "poor", "x": 82, "y": 416, "income": 58000, "startOwner": "g_rats", "adj": ["d_gangseo", "d_guro", "d_gwangmyeong"]},
  {"id": "d_guro", "name": "Куро", "tier": "poor", "x": 228, "y": 416, "income": 46000, "startOwner": "g_rats", "adj": ["d_mokdong", "d_yeongdeungpo", "d_gimpo", "d_sillim", "d_gwangmyeong", "d_geumcheon"]},
  {"id": "d_sillim", "name": "Силлим", "tier": "poor", "x": 382, "y": 416, "income": 54000, "startOwner": "g_sillim", "adj": ["d_yeongdeungpo", "d_guro", "d_seocho", "d_geumcheon", "d_sadang"]},
  {"id": "d_seocho", "name": "Сочхо", "tier": "rich", "x": 535, "y": 414, "income": 365000, "startOwner": "g_bank", "adj": ["d_dongjak", "d_apgujeong", "d_sillim", "d_gangnam", "d_sadang"]},
  {"id": "d_gangnam", "name": "Каннам", "tier": "rich", "x": 695, "y": 414, "income": 485000, "startOwner": "g_fox_hq", "adj": ["d_apgujeong", "d_cheongdam", "d_seocho", "d_songpa", "d_yangjae"]},
  {"id": "d_songpa", "name": "Сонпха", "tier": "rich", "x": 860, "y": 416, "income": 345000, "startOwner": "g_titan", "adj": ["d_jamsil", "d_gangnam", "d_gangdong"]},
  {"id": "d_gwangmyeong", "name": "Кванмён", "tier": "poor", "x": 145, "y": 476, "income": 52000, "startOwner": "g_rust", "adj": ["d_gimpo", "d_guro", "d_geumcheon", "d_anyang"]},
  {"id": "d_geumcheon", "name": "Кымчхон", "tier": "poor", "x": 305, "y": 476, "income": 50000, "startOwner": "g_rust", "adj": ["d_guro", "d_sillim", "d_gwangmyeong", "d_sadang", "d_anyang"]},
  {"id": "d_sadang", "name": "Садан", "tier": "mid", "x": 465, "y": 476, "income": 136000, "startOwner": "g_sillim", "adj": ["d_sillim", "d_seocho", "d_geumcheon", "d_yangjae", "d_gwacheon"]},
  {"id": "d_yangjae", "name": "Янджэ", "tier": "rich", "x": 645, "y": 476, "income": 325000, "startOwner": "g_fox_hq", "adj": ["d_gangnam", "d_sadang", "d_gangdong", "d_gwacheon", "d_bundang"]},
  {"id": "d_gangdong", "name": "Кандон", "tier": "mid", "x": 885, "y": 476, "income": 195000, "startOwner": "g_east", "adj": ["d_songpa", "d_yangjae", "d_hanam"]},
  {"id": "d_anyang", "name": "Анян", "tier": "poor", "x": 245, "y": 536, "income": 56000, "startOwner": "g_rust", "adj": ["d_gwangmyeong", "d_geumcheon", "d_gwacheon"]},
  {"id": "d_gwacheon", "name": "Квачхон", "tier": "mid", "x": 465, "y": 536, "income": 155000, "startOwner": "g_viper", "adj": ["d_sadang", "d_yangjae", "d_anyang", "d_bundang"]},
  {"id": "d_bundang", "name": "Пундан", "tier": "rich", "x": 685, "y": 536, "income": 375000, "startOwner": "g_fox_hq", "adj": ["d_yangjae", "d_gwacheon", "d_hanam"]},
  {"id": "d_hanam", "name": "Ханам", "tier": "mid", "x": 895, "y": 536, "income": 172000, "startOwner": "g_forge", "adj": ["d_gangdong", "d_bundang"]}
];

// Именные офицеры/капо каждой из 20 ИИ-банд (чтобы в отчётах и на точках были живые персонажи!)
window.SL.data.gangOfficers20 = {
  g_rats:      [{ name: "Ким «Хвост» Чхоль", rank: "E", role: "Главарь" }, { name: "Пак «Крыс» Сок", rank: "E", role: "Капо" }, { name: "Ли «Сыч» Хо", rank: "E", role: "Налётчик" }],
  g_rust:      [{ name: "Пак «Ключ» До Ман", rank: "D", role: "Главарь" }, { name: "Чхве «Болт» Гын", rank: "E", role: "Механик" }, { name: "Сон «Лом» Тхэ", rank: "E", role: "Громила" }],
  g_sillim:    [{ name: "Чо «Нож» Бён Су", rank: "D", role: "Главарь" }, { name: "Кан «Бритва» У", rank: "D", role: "Ассасин" }, { name: "О «Тень» Мин", rank: "E", role: "Разведчик" }],
  g_rail:      [{ name: "Сон «Шпала» Гун", rank: "D", role: "Главарь" }, { name: "Юн «Семафор» Джэ", rank: "D", role: "Конвоир" }, { name: "Ан «Рельс» Су", rank: "D", role: "Щитовик" }],
  g_north:     [{ name: "Хан «Клык» Джи Хо", rank: "D", role: "Главарь" }, { name: "Пэк «Вой» Сон", rank: "D", role: "Охотник" }, { name: "Им «Снег» Ра", rank: "D", role: "Снайпер" }],
  g_fog:       [{ name: "Ли «Дым» Сон У", rank: "D", role: "Главарь" }, { name: "Со «Туман» Ми", rank: "D", role: "Иллюзионист" }, { name: "Квон «Тихий» Хо", rank: "D", role: "Вор" }],
  g_neon_h:    [{ name: "Юн «Бит» Ми Рэ", rank: "C", role: "Главарь" }, { name: "Ким «Неон» Джин", rank: "C", role: "Маг" }, { name: "Чон «Диджей» У", rank: "D", role: "Штурмовик" }],
  g_dock:      [{ name: "Кан «Якорь» Тхэ Су", rank: "C", role: "Главарь" }, { name: "Пак «Трос» Хён", rank: "C", role: "Танк" }, { name: "Ли «Шторм» До", rank: "C", role: "Боец" }],
  g_viper:     [{ name: "Виктор «Яд» Пак", rank: "C", role: "Главарь" }, { name: "Елена «Кобра» Ким", rank: "C", role: "Алхимик" }, { name: "Чхве «Жало» Сок", rank: "C", role: "Киллеp" }],
  g_iron_y:    [{ name: "О «Цепь» Мин Хёк", rank: "B", role: "Главарь" }, { name: "Мун «Молот» Гён", rank: "C", role: "Джаггернаут" }, { name: "Син «Штык» Ён", rank: "C", role: "Штурмовик" }],
  g_forge:     [{ name: "Чхве «Молот» Сок", rank: "B", role: "Главарь" }, { name: "Го «Наковальня» Тхэ", rank: "C", role: "Бронебой" }, { name: "Но «Искра» Ми", rank: "C", role: "Пиромант" }],
  g_owl:       [{ name: "Пэк «Филин» Хён", rank: "B", role: "Главарь" }, { name: "Ан «Клюв» Со", rank: "C", role: "Снайпер" }, { name: "Хан «Ночь» Су", rank: "C", role: "Хакер-маг" }],
  g_silk:      [{ name: "Мадам Чон Хва", rank: "B", role: "Главарь" }, { name: "Ким «Шёлк» Ра", rank: "B", role: "Дуэлянт" }, { name: "Ли «Фонарь» У", rank: "C", role: "Капо" }],
  g_east:      [{ name: "Со «Коготь» Джин", rank: "B", role: "Главарь" }, { name: "Пак «Крыло» Хо", rank: "B", role: "Рейдер" }, { name: "Чо «Ветер» Мин", rank: "C", role: "Разведчик" }],
  g_lotus:     [{ name: "Мастер Чхве Гван", rank: "A", role: "Главарь" }, { name: "Юн «Лепесток» Со", rank: "B", role: "Мечник" }, { name: "Кан «Сталь» Хён", rank: "B", role: "Страж" }],
  g_bank:      [{ name: "Ан «Вексель» До Юн", rank: "A", role: "Главарь" }, { name: "Син «Сейф» Джэ", rank: "B", role: "Танк" }, { name: "Мун «Процент» Ми", rank: "B", role: "Маг" }],
  g_crown:     [{ name: "Ким «Карат» Со Ра", rank: "A", role: "Главарь" }, { name: "Пэк «Алмаз» Тхэ", rank: "A", role: "Палач" }, { name: "О «Блеск» Хва", rank: "B", role: "Ассасин" }],
  g_titan:     [{ name: "Ли «Колосс» Ган", rank: "A", role: "Главарь" }, { name: "Го «Атлант» Су", rank: "A", role: "Титан" }, { name: "Чхве «Скала» У", rank: "B", role: "Щитовик" }],
  g_dragon_hq: [{ name: "Патриарх Хван Тхэ", rank: "S", role: "Патриарх" }, { name: "Ким «Чешуя» До", rank: "A", role: "Генерал" }, { name: "Пак «Пламя» Джун", rank: "A", role: "Командир" }],
  g_fox_hq:    [{ name: "Архитектор «Ноль»", rank: "S", role: "Архитектор" }, { name: "Ли «Призрак» Со", rank: "A", role: "Ликвидатор" }, { name: "Хан «Мираж» Ён", rank: "A", role: "Тактик" }]
};

// ==========================================
// 2. ЯДРО 48 ТОЧЕК, ОТЧЁТОВ О БОЯХ, АВТО-ОБОРОНЫ И +20 МЕХАНИК (#109–#128)
// ==========================================
SL.core.seoul48 = {
  EXTRA_MECH_20: [
    [109, "Экстренный десант резерва"],
    [110, "Командир точки (Капо-комендант)"],
    [111, "Минное поле периметра"],
    [112, "Автономные мана-турели"],
    [113, "Тревожный маяк (Подмога соседей)"],
    [114, "Учебный плац (Ветераны Ур.1–3)"],
    [115, "Режим Засады на подходе"],
    [116, "Полевой лазарет точки"],
    [117, "Ракетница «Отход без потерь»"],
    [118, "Боевая разведка всех 48 точек"],
    [119, "Снайперский удар по командиру"],
    [120, "Боевой дух гарнизона (+20%)"],
    [121, "Контратака гарнизона после победы"],
    [122, "Линии снабжения кластера (4+ точек)"],
    [123, "Авто-балансировка всех гарнизонов"],
    [124, "Приказ «Выжженная земля»"],
    [125, "Перехват подкреплений ИИ"],
    [126, "Архив боевых отчётов и MVP"],
    [127, "Статус «Неприступный бастион»"],
    [128, "Тотальная оборона мегаполиса (5+ точек)"]
  ],

  ensureFields: function(s) {
    if (!s) return;
    if (SL.core.seoulMap) SL.core.seoulMap.ensureFields(s);
    if (SL.core.worldV120) SL.core.worldV120.ensureFields(s);
    var m = s.seoulMap24;
    if (!m) return;

    // Дозаполняем все 48 точек (сохраняя старые 24 в целости!)
    SL.data.seoulDistricts24.forEach(function(d) {
      if (!m.owners[d.id]) m.owners[d.id] = d.startOwner;
      if (typeof m.defense[d.id] !== "number") m.defense[d.id] = d.tier === "rich" ? 80 : (d.tier === "mid" ? 65 : 55);
    });

    if (!Array.isArray(m.battleReports)) m.battleReports = []; // до 25 подробных отчётов о боях!
    if (!m.pointUpgrades || typeof m.pointUpgrades !== "object") m.pointUpgrades = {}; // { distId: { commanderId, mines, turrets, beacon, vetLv, ambush, hospital, evacFlare, moraleUntil, scorched, defWins } }
    if (!m.aiPointGarrisons || typeof m.aiPointGarrisons !== "object") m.aiPointGarrisons = {}; // { distId: { fighters, officers } }
    if (!m.npcRecovery || typeof m.npcRecovery !== "object") m.npcRecovery = {}; // { npcId: recoverDay }
    if (typeof m.intel48Unlocked !== "boolean") m.intel48Unlocked = false;
    if (!m.pendingCounterRaid) m.pendingCounterRaid = null; // { targetDistId, enemyId, expiresDay }

    // Пересчитываем гарнизоны ИИ на каждой вражеской точке
    this.syncAiPointGarrisons(s);
  },

  getPointUpgrades: function(s, distId) {
    this.ensureFields(s);
    if (!s.seoulMap24.pointUpgrades[distId]) {
      s.seoulMap24.pointUpgrades[distId] = {
        commanderId: null, mines: false, turrets: false, beacon: false,
        vetLv: 0, ambush: false, hospital: false, evacFlare: false,
        moraleUntil: -1, scorched: false, defWins: 0
      };
    }
    return s.seoulMap24.pointUpgrades[distId];
  },

  // Распределяем боевиков и офицеров каждой ИИ-банды по её точкам (реалистично и прозрачно!)
  syncAiPointGarrisons: function(s) {
    var m = s.seoulMap24;
    if (!m) return;
    SL.data.seoulGangs20.forEach(function(g) {
      var dists = SL.core.seoulMap.getGangDistricts(s, g.id);
      if (!dists.length) return;
      var liveG = SL.core.turfAI ? SL.core.turfAI.getLiveGangData(s, g.id) : g;
      var totalF = Math.max(8, liveG.members || g.members || 14);
      var officers = (SL.data.gangOfficers20 && SL.data.gangOfficers20[g.id]) ? SL.data.gangOfficers20[g.id] : [{ name: g.leader, rank: "C", role: "Главарь" }];
      var perDist = Math.max(4, Math.floor(totalF / dists.length));
      var rem = Math.max(0, totalF - perDist * dists.length);

      dists.forEach(function(d, idx) {
        var fCnt = perDist + (idx === 0 ? rem : 0);
        // На первую (главную) точку ставим Главаря + 1 офицера, на остальные — по 1 офицеру!
        var offList = [];
        if (idx === 0 && officers[0]) offList.push(officers[0]);
        if (officers[(idx + 1) % officers.length] && offList.indexOf(officers[(idx + 1) % officers.length]) === -1) {
          offList.push(officers[(idx + 1) % officers.length]);
        }
        m.aiPointGarrisons[d.id] = { fighters: fCnt, officers: offList };
      });
    });
  },

  // #122 Линии снабжения (BFS-кластер смежных районов игрока!)
  getSupplyClusterSize: function(s, distId) {
    var m = s.seoulMap24;
    if (!m || m.owners[distId] !== "player") return 0;
    var vis = {};
    var q = [distId];
    vis[distId] = true;
    var cnt = 0;
    while (q.length) {
      var cur = q.shift();
      cnt += 1;
      var dObj = SL.core.seoulMap.getDistrictById(cur);
      if (!dObj) continue;
      (dObj.adj || []).forEach(function(nb) {
        if (!vis[nb] && m.owners[nb] === "player") {
          vis[nb] = true;
          q.push(nb);
        }
      });
    }
    return cnt;
  },

  isNpcInjured: function(s, npcId) {
    if (!s || !s.seoulMap24 || !s.seoulMap24.npcRecovery) return false;
    return (s.seoulMap24.npcRecovery[npcId] || 0) > s.day;
  },

  // Полный расчёт боевой мощи гарнизона игрока на точке (с учётом всех 20 новых механик!)
  calcFullPointDefense: function(s, distId) {
    this.ensureFields(s);
    var m = s.seoulMap24;
    var garr = SL.core.worldV120.getDistrictGarrison(s, distId);
    var up = this.getPointUpgrades(s, distId);
    var baseDef = m.defense[distId] || 70;
    var self = this;

    var activeNpcs = (garr.npcs || []).filter(function(nid) { return !self.isNpcInjured(s, nid); });
    var npcList = activeNpcs.map(function(nid) { return SL.core.worldV120.getGangNpcInfo(nid); }).filter(Boolean);

    var rankPwr = { E: 45, D: 65, C: 90, B: 125, A: 165, S: 225, "S+": 280, SS: 340 };
    var npcPower = 0;
    npcList.forEach(function(info) { npcPower += (rankPwr[info.rank] || 75); });

    // Ветераны (#114): +15% силы боевиков за уровень (до +45%)
    var vetMult = 1 + (up.vetLv || 0) * 0.15;
    var fighterPower = Math.round((garr.fighters || 0) * 16 * vetMult);

    // Соседняя подмога через Тревожный маяк (#113)
    var backupFighters = 0;
    var backupFrom = [];
    if (up.beacon) {
      var dObj = SL.core.seoulMap.getDistrictById(distId);
      (dObj ? dObj.adj : []).forEach(function(nbId) {
        if (m.owners[nbId] !== "player") return;
        var nbG = SL.core.worldV120.getDistrictGarrison(s, nbId);
        var send = Math.floor((nbG.fighters || 0) * 0.35);
        if (send > 0) {
          backupFighters += send;
          var nbD = SL.core.seoulMap.getDistrictById(nbId);
          backupFrom.push((nbD ? nbD.name : nbId) + " (+" + send + ")");
        }
      });
    }
    var backupPower = backupFighters * 15;

    // Турели (#112)
    var turretPower = up.turrets ? 75 : 0;

    // Общий множитель: Командир (#110), Мораль (#120), Линия снабжения (#122), Бастион (#127), Тотальная оборона (#128)
    var mult = 1.0;
    var modsUsed = [];
    if (up.commanderId && activeNpcs.indexOf(up.commanderId) !== -1) { mult += 0.25; modsUsed.push("⭐ Командир точки (+25%)"); }
    if (up.vetLv > 0) modsUsed.push("🎖️ Ветераны Ур." + up.vetLv + " (+" + (up.vetLv * 15) + "%)");
    if (up.turrets) modsUsed.push("🤖 Мана-турели (+75)");
    if (up.beacon && backupFighters > 0) modsUsed.push("📡 Подмога маяка (+" + backupFighters + " бойц.)");
    if (up.moraleUntil >= s.day) { mult += 0.20; modsUsed.push("🔥 Боевой дух (+20%)"); }
    var clusterSz = this.getSupplyClusterSize(s, distId);
    if (clusterSz >= 4) {
      mult += 0.15;
      modsUsed.push("🔗 Линия снабжения " + clusterSz + " тчк (+15%)");
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 122);
    }
    if ((up.defWins || 0) >= 2) {
      mult += 0.20;
      modsUsed.push("🏰 Неприступный бастион (+20%)");
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 127);
    }
    // #128 Тотальная оборона (гарнизоны на 5+ точках)
    var guardedCount = SL.core.seoulMap.getGangDistricts(s, "player").filter(function(d) {
      var gg = SL.core.worldV120.getDistrictGarrison(s, d.id);
      return (gg.fighters > 0 || (gg.npcs && gg.npcs.length > 0));
    }).length;
    if (guardedCount >= 5) {
      mult += 0.15;
      modsUsed.push("🛡️ Тотальная оборона (+15%)");
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 128);
    }
    if (s.clanState && s.clanState.patronId === "clan_phoenix") { mult += 0.20; modsUsed.push("🦅 Клан Феникса (+20%)"); }

    var fortBonus = Math.round(baseDef * 0.85);
    var totalPower = Math.round((fighterPower + npcPower + backupPower + turretPower + fortBonus) * mult);

    return {
      totalPower: totalPower,
      fighters: garr.fighters || 0,
      backupFighters: backupFighters,
      backupFrom: backupFrom,
      npcs: npcList,
      fortBonus: fortBonus,
      modsUsed: modsUsed,
      clusterSz: clusterSz,
      up: up
    };
  },

  saveBattleReport: function(s, rep) {
    this.ensureFields(s);
    var m = s.seoulMap24;
    m.battleReports.unshift(rep);
    if (m.battleReports.length > 25) m.battleReports.length = 25;
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 126);
  },

  // ==========================================
  // 3. АВТОМАТИЧЕСКОЕ СРАЖЕНИЕ ГАРНИЗОНА (ПО ИСТЕЧЕНИИ 2 ДНЕЙ ИЛИ ВРУЧНУЮ!)
  // ==========================================
  runAutoDefenseBattle: function(s, pd, isTimeoutAuto) {
    this.ensureFields(s);
    var m = s.seoulMap24;
    var d = SL.core.seoulMap.getDistrictById(pd.targetDistId);
    var fromD = SL.core.seoulMap.getDistrictById(pd.fromDistId);
    var atkG = SL.core.turfAI ? SL.core.turfAI.getLiveGangData(s, pd.attackerId) : SL.core.seoulMap.getGangById(pd.attackerId);
    var defInfo = this.calcFullPointDefense(s, pd.targetDistId);
    var up = defInfo.up;

    // Параметры атакующего отряда врага (учитываем Снайпера #119 и Перехват #125!)
    var atkFighters = pd.attackersSent || Math.max(6, Math.round((atkG ? atkG.members : 16) * 0.65));
    var atkOfficers = Array.isArray(pd.attackerOfficers) && pd.attackerOfficers.length
      ? pd.attackerOfficers
      : ((SL.data.gangOfficers20 && SL.data.gangOfficers20[pd.attackerId]) ? SL.data.gangOfficers20[pd.attackerId].slice(0, 2) : [{ name: atkG ? atkG.leader : "Главарь", rank: "C", role: "Главарь" }]);
    var atkLv = atkG ? atkG.lv : (pd.attackerLv || 2);
    var atkPower = Math.round(atkLv * 34 + atkFighters * 15 + atkOfficers.length * 55);
    if (pd.sniped) atkPower = Math.round(atkPower * 0.75);
    if (pd.intercepted) atkPower = Math.round(atkPower * 0.70);

    var rounds = [];
    var curAtkP = atkPower;
    var curDefP = defInfo.totalPower;
    var atkFLeft = atkFighters;
    var defFLeft = defInfo.fighters;
    var modsTriggered = defInfo.modsUsed.slice();

    // --- РАУНД 1: ПОДХОД, МИНЫ (#111), ЗАСАДА (#115) И БАРРИКАДЫ ---
    var r1Text = "";
    if (up.mines) {
      up.mines = false; // Одноразовые мины сработали!
      var mineKill = Math.min(atkFLeft, Math.max(2, Math.round(atkFighters * 0.22)));
      atkFLeft -= mineKill;
      curAtkP = Math.round(curAtkP * 0.80);
      modsTriggered.push("💣 Минное поле (-" + mineKill + " врагов)");
      r1Text += "💣 Минное поле периметра подорвало авангард «" + (atkG ? atkG.name : "врага") + "» (-" + mineKill + " боевиков)! ";
    }
    if (up.ambush && (defInfo.fighters > 0 || defInfo.npcs.length > 0)) {
      curAtkP = Math.round(curAtkP * 0.82);
      modsTriggered.push("🌿 Засада (+30% удара)");
      r1Text += "🌿 Гарнизон ударил из засады на подходе! ";
    }
    if (!r1Text) {
      r1Text = (defInfo.fighters + defInfo.npcs.length === 0 && !up.turrets)
        ? "⚠️ На точке не оказалось гарнизона — местные дозорные пытаются задержать штурмовиков за баррикадами!"
        : ("🔥 Штурмовики «" + (atkG ? atkG.name : "врага") + "» (" + atkFighters + " бойц.) пошли на прорыв укреплений «" + (d ? d.name : "точки") + "»!");
    }
    rounds.push("Раунд 1 (Подход): " + r1Text);

    // --- РАУНД 2: СТОЛКНОВЕНИЕ ОФИЦЕРОВ И NPC + ПОДМОГА МАЯКА (#113) ---
    var mvpName = defInfo.npcs.length ? defInfo.npcs[0].name : (defInfo.fighters > 0 ? "Отряд боевиков точки" : "Авто-турели");
    var r2AtkRoll = curAtkP * (0.85 + Math.random() * 0.30);
    var r2DefRoll = curDefP * (0.85 + Math.random() * 0.30);
    if (defInfo.backupFighters > 0) {
      rounds.push("Раунд 2 (Фланг): 📡 По сигналу Тревожного маяка подошла подмога из " + defInfo.backupFrom.join(", ") + "! " + (defInfo.npcs.length ? ("Твои NPC (" + defInfo.npcs.map(function(n) { return n.name.split(" ")[0]; }).join(", ") + ") сцепились с офицерами врага!") : "Боевики держат перекрёсток!"));
    } else if (defInfo.npcs.length > 0) {
      rounds.push("Раунд 2 (Схватка лидеров): ⚔️ Твои NPC (" + defInfo.npcs.map(function(n) { return n.name + " [" + n.rank + "]"; }).join(", ") + ") вступили в жёсткий бой с " + atkOfficers.map(function(o) { return o.name; }).join(", ") + "!");
    } else {
      rounds.push("Раунд 2 (Перестрелка): 🔫 Идёт ожесточённый штурм квартала (Сила атаки ~" + Math.round(r2AtkRoll) + " против обороны ~" + Math.round(r2DefRoll) + ").");
    }

    // --- РАУНД 3: РЕШАЮЩИЙ ИСХОД ---
    var totalScoreDef = r2DefRoll + curDefP * (0.88 + Math.random() * 0.24);
    var totalScoreAtk = r2AtkRoll + curAtkP * (0.88 + Math.random() * 0.24);
    var defWon = totalScoreDef >= totalScoreAtk;

    var atkLost = Math.min(atkFLeft, Math.max(1, Math.round(atkFighters * (defWon ? (0.42 + Math.random() * 0.25) : (0.15 + Math.random() * 0.18)))));
    var defLost = 0;
    var injuredNpcs = [];
    var lootWon = 0;

    if (defWon) {
      var rawDefLost = Math.min(defFLeft, Math.floor(defFLeft * (0.12 + Math.random() * 0.15)));
      if (up.hospital) rawDefLost = Math.floor(rawDefLost * 0.5);
      defLost = rawDefLost;

      up.defWins = (up.defWins || 0) + 1;
      if (up.defWins >= 2 && SL.core.gangWar100) SL.core.gangWar100.mark(s, 127);

      lootWon = Math.round((75000 + atkLv * 65000) / 1000) * 1000;
      s.won += lootWon;
      if (defLost > 0) {
        m.garrisons[pd.targetDistId].fighters = Math.max(0, m.garrisons[pd.targetDistId].fighters - defLost);
        s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - defLost);
      }
      if (m.gangStats[pd.attackerId]) {
        m.gangStats[pd.attackerId].members = Math.max(8, m.gangStats[pd.attackerId].members - atkLost);
        m.gangStats[pd.attackerId].losses = (m.gangStats[pd.attackerId].losses || 0) + 1;
      }
      // #121 Контратака гарнизона доступна в течение 2 дней!
      m.pendingCounterRaid = { targetDistId: pd.fromDistId, enemyId: pd.attackerId, fromPlayerDistId: pd.targetDistId, expiresDay: s.day + 2 };

      rounds.push("Раунд 3 (Победа!): 🛡️ Гарнизон сломал строй «" + (atkG ? atkG.name : "врага") + "» и обратил их в бегство! Враг потерял -" + atkLost + " бойц., твои потери: -" + defLost + " боевик. Трофей: +₩" + lootWon.toLocaleString("ru-RU") + "!");
    } else {
      // Поражение гарнизона -> точка переходит врагу!
      if (up.evacFlare) {
        up.evacFlare = false;
        defLost = 0;
        modsTriggered.push("🎇 Ракетница эвакуации (0 потерь!)");
        rounds.push("Раунд 3 (Отход): 🎇 Ракетница «Отход без потерь» спасла всех твоих бойцов и NPC при отступлении! Район «" + (d ? d.name : "") + "» заняла «" + (atkG ? atkG.name : "враг") + "».");
      } else {
        var rawLoss = Math.min(defFLeft, Math.max(defFLeft > 0 ? 1 : 0, Math.round(defFLeft * (0.35 + Math.random() * 0.20))));
        if (up.hospital) rawLoss = Math.floor(rawLoss * 0.5);
        defLost = rawLoss;
        if (defLost > 0 && s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - defLost);
        // Ранения NPC (если нет Полевого лазарета #116!)
        if (!up.hospital && defInfo.npcs.length > 0) {
          var recDays = (SL.core.gangWar100 && s.gangWar100 && s.gangWar100.unlocked[128]) ? 1 : 2;
          defInfo.npcs.forEach(function(n) {
            if (Math.random() < 0.45) {
              m.npcRecovery[n.id] = s.day + recDays;
              injuredNpcs.push(n.name + " (отдых " + recDays + "д)");
            }
          });
        }
        rounds.push("Раунд 3 (Прорыв): ☠️ Враг продавил оборону и захватил «" + (d ? d.name : "") + "»! Потери: твоих -" + defLost + " боевик., у врага -" + atkLost + " бойц." + (injuredNpcs.length ? (" Легко ранены: " + injuredNpcs.join(", ") + ".") : ""));
      }

      // #124 Выжженная земля!
      var newDef = 55 + atkLv * 8;
      if (up.scorched) {
        newDef = 15;
        atkLost += 4;
        if (m.gangStats[pd.attackerId]) m.gangStats[pd.attackerId].members = Math.max(8, m.gangStats[pd.attackerId].members - 4);
        modsTriggered.push("🔥 Выжженная земля (врагу 15% обороны, -4 бойца!)");
        rounds.push("🔥 Сработал приказ «Выжженная земля»: склады подорваны — захватчик остался с 15% обороны и потерял ещё 4 бойцов!");
      }

      m.owners[pd.targetDistId] = pd.attackerId;
      m.defense[pd.targetDistId] = newDef;
      delete m.garrisons[pd.targetDistId];
      delete m.pointUpgrades[pd.targetDistId];
      if (m.gangStats[pd.attackerId]) {
        m.gangStats[pd.attackerId].lastCaptureDay = s.day;
        m.gangStats[pd.attackerId].wins = (m.gangStats[pd.attackerId].wins || 0) + 1;
      }
    }

    m.pendingDefense = null;

    var reportId = "br_" + s.day + "_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    var rep = {
      id: reportId,
      day: s.day,
      distId: pd.targetDistId,
      distName: d ? d.name : pd.targetDistId,
      fromName: fromD ? fromD.name : "соседи",
      kind: isTimeoutAuto ? "auto_defense_timeout" : "auto_defense",
      outcome: defWon ? "defender_won" : "attacker_won",
      attacker: {
        gangId: pd.attackerId, name: atkG ? atkG.name : "Вражеская банда", ico: atkG ? atkG.ico : "🏴",
        color: atkG ? atkG.color : "#f43f5e", lv: atkLv,
        fightersSent: atkFighters, officersSent: atkOfficers, power: atkPower
      },
      defender: {
        gangId: "player", name: (s.gangState && s.gangState.name) ? s.gangState.name : "Твоя банда", ico: "👑",
        color: "#a855f7", lv: (s.gangState && s.gangState.level) ? s.gangState.level : 1,
        fightersDef: defInfo.fighters + defInfo.backupFighters,
        officersDef: defInfo.npcs.map(function(n) { return { name: n.name, rank: n.rank, role: n.role || "Гарнизон" }; }),
        fortBonus: defInfo.fortBonus, modulesUsed: modsTriggered, power: defInfo.totalPower
      },
      rounds: rounds,
      casualties: { atkLost: atkLost, defLost: defLost, injuredNpcs: injuredNpcs, mvpName: mvpName },
      lootWon: lootWon
    };

    this.saveBattleReport(s, rep);

    var feedLine = "Д" + s.day + ": " + (defWon
      ? ("🛡️ Авто-бой: твой гарнизон отбил «" + rep.distName + "» у «" + rep.attacker.name + "»!")
      : ("☠️ Авто-бой: «" + rep.attacker.name + "» прорвала гарнизон на «" + rep.distName + "»!"));
    m.lastWarFeed.unshift({ text: feedLine, reportId: reportId, distId: pd.targetDistId });
    if (m.lastWarFeed.length > 18) m.lastWarFeed.length = 18;

    SL.core.state.addLog(defWon ? "good" : "bad", (isTimeoutAuto ? "⏳ [2 ДНЯ ИСТЕКЛИ — АВТО-БОЙ ГАРНИЗОНА!] " : "🤖 [АВТО-БОЙ ГАРНИЗОНА] ") + feedLine);
    if (SL.core.notify) {
      SL.core.notify.push({
        tag: defWon ? "ГАРНИЗОН ПОБЕДИЛ!" : "ТОЧКА ПАЛА В БОЮ!",
        ico: defWon ? "🛡️" : "☠️",
        tone: defWon ? "gold" : "danger",
        title: (defWon ? "Гарнизон удержал " : "Гарнизон потерял ") + rep.distName + "!",
        text: "Враг отправил " + atkFighters + " бойц. против твоих " + rep.defender.fightersDef + " бойц. и " + rep.defender.officersDef.length + " NPC. Открой «📜 Отчёты»!",
        action: "empire"
      });
    }
    SL.core.state.saveRun();
    return rep;
  },

  // ==========================================
  // 4. МОДАЛЬНОЕ ОКНО ПОДРОБНОГО ОТЧЁТА О БОЕ (📜)
  // ==========================================
  openBattleReportModal: function(reportId) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24) return;
    this.ensureFields(s);
    var rep = (s.seoulMap24.battleReports || []).find(function(r) { return r.id === reportId; });
    if (!rep) { SL.ui.toast("Отчёт о бое не найден.", "warn"); return; }

    var atkOffHtml = (rep.attacker.officersSent || []).length
      ? rep.attacker.officersSent.map(function(o) { return '<div style="font-size:10.5px;">👤 <b>' + o.name + '</b> [' + (o.rank || "C") + ']</div>'; }).join("")
      : '<div class="txt-dim" style="font-size:10px;">Без именных офицеров</div>';

    var defOffHtml = (rep.defender.officersDef || []).length
      ? rep.defender.officersDef.map(function(o) { return '<div style="font-size:10.5px;">🛡️ <b>' + o.name + '</b> [' + (o.rank || "C") + ']</div>'; }).join("")
      : '<div class="txt-dim" style="font-size:10px;">Без именных NPC</div>';

    var modsHtml = (rep.defender.modulesUsed && rep.defender.modulesUsed.length)
      ? '<div class="garr-pill-row">' + rep.defender.modulesUsed.map(function(t) { return '<span class="garr-biz-chip">' + t + '</span>'; }).join("") + '</div>'
      : '';

    var roundsHtml = (rep.rounds || []).map(function(r) { return '<div class="br-round-row">' + r + '</div>'; }).join("");

    var isDefWin = rep.outcome === "defender_won";
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 📜 ОТЧЁТ БОЯ • ДЕНЬ ' + rep.day + ' • ' + rep.distName.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card ' + (isDefWin ? "" : "card-danger") + '" style="text-align:center;font-weight:900;font-size:13px;">' +
          (isDefWin ? ('🛡️ ПОБЕДА ОБОРОНЫ: ' + rep.defender.ico + ' ' + rep.defender.name + ' удержала «' + rep.distName + '»!') : ('🏴 ПОБЕДА ШТУРМА: ' + rep.attacker.ico + ' ' + rep.attacker.name + ' захватила «' + rep.distName + '»!')) +
        '</div>' +
        '<div class="br-sides-grid">' +
          '<div class="br-side-box">' +
            '<b style="color:#fda4af;">⚔️ ШТУРМ: ' + rep.attacker.ico + ' ' + rep.attacker.name + '</b>' +
            '<div>Ур.' + rep.attacker.lv + ' • Мощь: <b>' + rep.attacker.power + '</b></div>' +
            '<div>🔫 Отправлено боевиков: <b class="txt-gold">' + rep.attacker.fightersSent + '</b></div>' +
            '<div>👥 Персонажи (' + (rep.attacker.officersSent ? rep.attacker.officersSent.length : 0) + '):</div>' +
            atkOffHtml +
            '<div style="color:#fda4af;margin-top:3px;">Потери: <b>-' + (rep.casualties ? rep.casualties.atkLost : 0) + ' бойц.</b></div>' +
          '</div>' +
          '<div class="br-side-box bs-def">' +
            '<b style="color:#7dd3fc;">🛡️ ОБОРОНА: ' + rep.defender.ico + ' ' + rep.defender.name + '</b>' +
            '<div>Ур.' + rep.defender.lv + ' • Мощь: <b>' + rep.defender.power + '</b></div>' +
            '<div>🔫 Защищало боевиков: <b class="txt-gold">' + rep.defender.fightersDef + '</b></div>' +
            '<div>👥 Персонажи (' + (rep.defender.officersDef ? rep.defender.officersDef.length : 0) + '):</div>' +
            defOffHtml +
            '<div style="color:#fda4af;margin-top:3px;">Потери: <b>-' + (rep.casualties ? rep.casualties.defLost : 0) + ' бойц.</b></div>' +
          '</div>' +
        '</div>' +
        modsHtml +
        '<div class="sys-title"><span class="txt-accent">Ход сражения</span></div>' +
        '<div class="stack" style="gap:5px;">' + roundsHtml + '</div>' +
        '<div class="card row-between" style="font-size:11.5px;">' +
          '<span>⭐ MVP боя: <b class="txt-gold">' + (rep.casualties && rep.casualties.mvpName ? rep.casualties.mvpName : "Отряд") + '</b></span>' +
          (rep.lootWon > 0 ? ('<span class="txt-success">Трофеи: <b>+₩' + rep.lootWon.toLocaleString("ru-RU") + '</b></span>') : '<span>Отчёт в архиве</span>') +
        '</div>' +
      '</div>'
    );
  },

  // ==========================================
  // 5. РЕАЛИЗАЦИЯ ВСЕХ +20 ТАКТИЧЕСКИХ МЕХАНИК (#109–#128)
  // ==========================================
  execPointMechanic: function(distId, act, arg) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Модули точки")) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    var up = this.getPointUpgrades(s, distId);
    var disc = (s.clanState && s.clanState.patronId === "clan_exiles") ? 0.75 : 1.0;

    function pay(amt, label) {
      var real = Math.round((amt * disc) / 1000) * 1000;
      if (s.won < real) { SL.core.bankPlus.promptTakeLoan(real, label); return false; }
      s.won -= real;
      return true;
    }

    if (act === "set_commander") { // #110
      up.commanderId = (up.commanderId === arg) ? null : arg;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 110);
      SL.ui.toast(up.commanderId ? "⭐ Назначен Командир точки (+25% защиты и +10% дохода)!" : "Командир точки снят.", "gold");
    } else if (act === "buy_mines") { // #111
      if (up.mines) { SL.ui.toast("Минное поле уже установлено!", "warn"); return; }
      if (!pay(65000, "минное поле")) return;
      up.mines = true;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 111);
      SL.ui.toast("💣 Минное поле установлено (-20% силы врага в начале осады)!", "gold");
    } else if (act === "buy_turrets") { // #112
      if (up.turrets) { SL.ui.toast("Турели уже стоят!", "warn"); return; }
      if (!pay(195000, "автономные мана-турели")) return;
      up.turrets = true;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 112);
      SL.ui.toast("🤖 Мана-турели установлены (+75 постоянной мощи обороны)!", "gold");
    } else if (act === "buy_beacon") { // #113
      if (up.beacon) { SL.ui.toast("Тревожный маяк уже установлен!", "warn"); return; }
      if (!pay(135000, "тревожный маяк")) return;
      up.beacon = true;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 113);
      SL.ui.toast("📡 Тревожный маяк установлен: соседние точки пришлют 35% бойцов на подмогу!", "gold");
    } else if (act === "train_vet") { // #114
      if ((up.vetLv || 0) >= 3) { SL.ui.toast("Гарнизон уже элитные Ветераны Ур.3!", "warn"); return; }
      var vCost = 90000 * ((up.vetLv || 0) + 1);
      if (!pay(vCost, "тренировка ветеранов")) return;
      up.vetLv = (up.vetLv || 0) + 1;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 114);
      SL.ui.toast("🎖️ Ветеранство гарнизона повышено до Ур." + up.vetLv + " (+" + (up.vetLv * 15) + "% силы бойцов)!", "gold");
    } else if (act === "toggle_ambush") { // #115
      up.ambush = !up.ambush;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 115);
      SL.ui.toast(up.ambush ? "🌿 Включён Режим Засады на точке (-18% силы врага в 1-м раунде)!" : "Режим Засады выключен.", "gold");
    } else if (act === "buy_hospital") { // #116
      if (up.hospital) { SL.ui.toast("Полевой лазарет уже построен!", "warn"); return; }
      if (!pay(160000, "полевой лазарет")) return;
      up.hospital = true;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 116);
      SL.ui.toast("🏥 Полевой лазарет построен (-50% потерь, 0 ранений NPC)!", "gold");
    } else if (act === "buy_evac") { // #117
      if (up.evacFlare) { SL.ui.toast("Ракетница эвакуации уже заряжена!", "warn"); return; }
      if (!pay(75000, "ракетница эвакуации")) return;
      up.evacFlare = true;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 117);
      SL.ui.toast("🎇 Ракетница «Отход без потерь» заряжена!", "gold");
    } else if (act === "boost_morale") { // #120
      if (!pay(60000, "премия гарнизону")) return;
      up.moraleUntil = s.day + 5;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 120);
      SL.ui.toast("🔥 Боевой дух гарнизона поднят на 5 дней (+20% мощи)!", "gold");
    } else if (act === "toggle_scorched") { // #124
      up.scorched = !up.scorched;
      if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 124);
      SL.ui.toast(up.scorched ? "🔥 Включён приказ «Выжженная земля» на случай падения точки!" : "Приказ «Выжженная земля» отменён.", "warn");
    }

    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.saveRun();
    this.openPointModulesModal(distId);
    SL.ui.render();
  },

  // #109 Экстренный десант резерва на осаждённую точку!
  emergencyAirDrop: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    this.ensureFields(s);
    var pd = s.seoulMap24.pendingDefense;
    var free = SL.core.worldV120.getFreeReserveFighters(s);
    if (free <= 0) { SL.ui.toast("В резерве нет свободных боевиков — сними бойцов с тыловых точек!", "warn"); return; }
    var g = SL.core.worldV120.getDistrictGarrison(s, pd.targetDistId);
    g.fighters += free;
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 109);
    SL.ui.toast("⚡ Экстренный десант: +" + free + " боевиков мгновенно переброшены на осаждённую точку!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // #119 Снайперский удар по командиру врага до начала штурма!
  snipeIncomingCommander: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    var pd = s.seoulMap24.pendingDefense;
    if (pd.sniped) { SL.ui.toast("Снайперский удар уже выполнен!", "warn"); return; }
    if (s.won < 95000) { SL.core.bankPlus.promptTakeLoan(95000, "снайперский удар"); return; }
    s.won -= 95000;
    pd.sniped = true;
    pd.attackersSent = Math.max(4, Math.round((pd.attackersSent || 12) * 0.80));
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 119);
    SL.ui.toast("🎯 Снайпер вывел из строя командира врага: -25% мощи штурма!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // #125 Перехват подкреплений ИИ на дороге!
  interceptIncomingReinforcements: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    var pd = s.seoulMap24.pendingDefense;
    if (pd.intercepted) { SL.ui.toast("Перехват подкреплений уже проведён!", "warn"); return; }
    if (s.won < 115000) { SL.core.bankPlus.promptTakeLoan(115000, "перехват подкреплений"); return; }
    s.won -= 115000;
    pd.intercepted = true;
    pd.attackersSent = Math.max(3, Math.round((pd.attackersSent || 12) * 0.72));
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 125);
    SL.ui.toast("🚧 Подкрепления врага перехвачены на мосту: -30% штурмовой группы!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // #121 Контратака гарнизона после успешной авто-обороны!
  launchCounterRaid: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingCounterRaid) return;
    this.ensureFields(s);
    var cr = s.seoulMap24.pendingCounterRaid;
    var tD = SL.core.seoulMap.getDistrictById(cr.targetDistId);
    s.seoulMap24.defense[cr.targetDistId] = Math.max(15, (s.seoulMap24.defense[cr.targetDistId] || 60) - 25);
    if (s.seoulMap24.gangStats[cr.enemyId]) s.seoulMap24.gangStats[cr.enemyId].members = Math.max(8, s.seoulMap24.gangStats[cr.enemyId].members - 3);
    s.won += 110000;
    s.gold += 25;
    s.seoulMap24.pendingCounterRaid = null;
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 121);
    SL.core.state.addLog("good", "⚡ [КОНТРАТАКА ГАРНИЗОНА] Твои защитники преследовали врага до «" + (tD ? tD.name : "базы") + "»: -25% обороны врага, +₩110к, +25 🪙!");
    SL.ui.toast("⚡ Контратака удалась: -25% обороны врага, +₩110к, +25 🪙!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // #123 Авто-балансировка гарнизонов по всем пограничным (фронтовым) точкам!
  autoBalanceFrontlineGarrisons: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.gangState) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    var myDists = SL.core.seoulMap.getGangDistricts(s, "player");
    if (!myDists.length) { SL.ui.toast("Сначала захвати хотя бы 1 район!", "warn"); return; }

    var frontline = myDists.filter(function(d) {
      return (d.adj || []).some(function(nb) { return m.owners[nb] && m.owners[nb] !== "player"; });
    });
    var targets = frontline.length ? frontline : myDists;

    // Снимаем всех обычных боевиков с точек и делим поровну по фронтовым точкам!
    myDists.forEach(function(d) { SL.core.worldV120.getDistrictGarrison(s, d.id).fighters = 0; });
    var totalF = s.gangState.fighters || 0;
    var per = Math.floor(totalF / targets.length);
    var rem = totalF - per * targets.length;
    targets.forEach(function(d, idx) {
      SL.core.worldV120.getDistrictGarrison(s, d.id).fighters = per + (idx < rem ? 1 : 0);
    });
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 123);
    SL.ui.toast("⚖️ Все " + totalF + " боевиков распределены по " + targets.length + " фронтовым точкам!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // #118 Купить полную разведсеть всех 48 точек Сеула!
  unlockIntel48: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24) return;
    this.ensureFields(s);
    if (s.seoulMap24.intel48Unlocked) return;
    if (s.won < 140000) { SL.core.bankPlus.promptTakeLoan(140000, "разведсеть 48 точек"); return; }
    s.won -= 140000;
    s.seoulMap24.intel48Unlocked = true;
    if (SL.core.gangWar100) SL.core.gangWar100.mark(s, 118);
    SL.ui.toast("🔭 Боевая разведсеть 48 точек открыта: видна точная мощь и состав каждой вражеской точки!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // Модалка «⚙️ Модули и тактика точки (#110–#124)»
  openPointModulesModal: function(distId) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || s.seoulMap24.owners[distId] !== "player") return;
    this.ensureFields(s);
    var d = SL.core.seoulMap.getDistrictById(distId);
    var up = this.getPointUpgrades(s, distId);
    var defInfo = this.calcFullPointDefense(s, distId);
    var garr = SL.core.worldV120.getDistrictGarrison(s, distId);
    var disc = (s.clanState && s.clanState.patronId === "clan_exiles") ? 0.75 : 1.0;
    var p = function(v) { return Math.round((v * disc) / 1000) + "к"; };

    var cmdBtns = (garr.npcs || []).map(function(nid) {
      var info = SL.core.worldV120.getGangNpcInfo(nid);
      if (!info) return "";
      var isCmd = up.commanderId === nid;
      return '<button class="chip ' + (isCmd ? "active" : "") + '" onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'set_commander\',\'' + nid + '\')">' + (isCmd ? "⭐ " : "") + info.name.split(" ")[0] + ' [' + info.rank + ']</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚙️ ТАКТИКА И МОДУЛИ: ' + (d ? d.name.toUpperCase() : "ТОЧКА") + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="garr-box">' +
          '<div class="row-between"><b>Боевая мощь авто-обороны: <span class="txt-gold">' + defInfo.totalPower + '</span></b><span class="supply-pill ' + (defInfo.clusterSz >= 4 ? "" : "isolated") + '">' + (defInfo.clusterSz >= 4 ? ("🔗 Снабжение (" + defInfo.clusterSz + " тчк +15%)") : ("Кластер: " + defInfo.clusterSz + "/4 тчк")) + '</span></div>' +
          '<div class="txt-dim" style="font-size:10.5px;">Успешных оборон: <b>' + (up.defWins || 0) + '</b> ' + ((up.defWins || 0) >= 2 ? '<b class="txt-gold">(🏰 БАСТИОН +20%!)</b>' : '(2 победы = Бастион!)') + '</div>' +
        '</div>' +
        '<div class="mod20-card ' + (up.commanderId ? "m-on" : "") + '"><b>⭐ #110 Командир точки (+25% защиты, +10% дохода)</b>' + (cmdBtns ? '<div class="chip-row">' + cmdBtns + '</div>' : '<div class="txt-dim" style="font-size:11px;">Сначала поставь хотя бы 1 именного NPC в гарнизон этой точки!</div>') + '</div>' +
        '<div class="grid-2">' +
          '<div class="mod20-card ' + (up.mines ? "m-on" : "") + '"><b>💣 #111 Минное поле</b><div class="txt-dim" style="font-size:10.5px;">-20% силы врага в 1-м раунде!</div><button class="btn ' + (up.mines ? "btn-ghost" : "btn-danger") + '" style="min-height:34px;padding:4px;font-size:11px;" ' + (up.mines ? "disabled" : "") + ' onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'buy_mines\')">' + (up.mines ? "✔ Заминировано" : ("-₩" + p(65000))) + '</button></div>' +
          '<div class="mod20-card ' + (up.turrets ? "m-on" : "") + '"><b>🤖 #112 Мана-турели</b><div class="txt-dim" style="font-size:10.5px;">+75 мощи (даже без людей!)</div><button class="btn ' + (up.turrets ? "btn-ghost" : "btn-primary") + '" style="min-height:34px;padding:4px;font-size:11px;" ' + (up.turrets ? "disabled" : "") + ' onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'buy_turrets\')">' + (up.turrets ? "✔ Активны" : ("-₩" + p(195000))) + '</button></div>' +
          '<div class="mod20-card ' + (up.beacon ? "m-on" : "") + '"><b>📡 #113 Маяк подмоги</b><div class="txt-dim" style="font-size:10.5px;">Соседи шлют 35% бойцов!</div><button class="btn ' + (up.beacon ? "btn-ghost" : "btn-gold") + '" style="min-height:34px;padding:4px;font-size:11px;" ' + (up.beacon ? "disabled" : "") + ' onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'buy_beacon\')">' + (up.beacon ? "✔ Построен" : ("-₩" + p(135000))) + '</button></div>' +
          '<div class="mod20-card ' + (up.vetLv >= 3 ? "m-on" : "") + '"><b>🎖️ #114 Ветераны (' + (up.vetLv || 0) + '/3)</b><div class="txt-dim" style="font-size:10.5px;">+15% силы боевиков/ур.</div><button class="btn ' + (up.vetLv >= 3 ? "btn-ghost" : "btn-violet") + '" style="min-height:34px;padding:4px;font-size:11px;" ' + (up.vetLv >= 3 ? "disabled" : "") + ' onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'train_vet\')">' + (up.vetLv >= 3 ? "✔ Макс (+45%)" : ("Ур." + ((up.vetLv || 0) + 1) + " -₩" + p(90000 * ((up.vetLv || 0) + 1)))) + '</button></div>' +
          '<div class="mod20-card ' + (up.hospital ? "m-on" : "") + '"><b>🏥 #116 Лазарет</b><div class="txt-dim" style="font-size:10.5px;">-50% потерь, 0 ранений NPC</div><button class="btn ' + (up.hospital ? "btn-ghost" : "btn-success-ui") + '" style="min-height:34px;padding:4px;font-size:11px;" ' + (up.hospital ? "disabled" : "") + ' onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'buy_hospital\')">' + (up.hospital ? "✔ Построен" : ("-₩" + p(160000))) + '</button></div>' +
          '<div class="mod20-card ' + (up.evacFlare ? "m-on" : "") + '"><b>🎇 #117 Эвакуация</b><div class="txt-dim" style="font-size:10.5px;">0 потерь при поражении!</div><button class="btn ' + (up.evacFlare ? "btn-ghost" : "btn-gold") + '" style="min-height:34px;padding:4px;font-size:11px;" ' + (up.evacFlare ? "disabled" : "") + ' onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'buy_evac\')">' + (up.evacFlare ? "✔ Заряжена" : ("-₩" + p(75000))) + '</button></div>' +
          '<div class="mod20-card ' + (up.ambush ? "m-on" : "") + '"><b>🌿 #115 Засада</b><div class="txt-dim" style="font-size:10.5px;">Удар в спину в 1-м раунде</div><button class="btn ' + (up.ambush ? "btn-success-ui" : "btn-ghost") + '" style="min-height:34px;padding:4px;font-size:11px;" onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'toggle_ambush\')">' + (up.ambush ? "✔ ВКЛ" : "Включить") + '</button></div>' +
          '<div class="mod20-card ' + (up.scorched ? "m-on" : "") + '"><b>🔥 #124 Выжж. земля</b><div class="txt-dim" style="font-size:10.5px;">При сдаче -4 врага, 15% об.</div><button class="btn ' + (up.scorched ? "btn-danger" : "btn-ghost") + '" style="min-height:34px;padding:4px;font-size:11px;" onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'toggle_scorched\')">' + (up.scorched ? "✔ ВКЛ" : "Включить") + '</button></div>' +
        '</div>' +
        '<button class="btn btn-gold" style="min-height:40px;padding:6px;font-size:12px;" onclick="SL.core.seoul48.execPointMechanic(\'' + distId + '\',\'boost_morale\')">🔥 #120 Боевой дух гарнизона (+20% на 5 дн. • -₩' + p(60000) + ')' + (up.moraleUntil >= s.day ? (' [АКТИВЕН до Д' + up.moraleUntil + ']') : '') + '</button>' +
      '</div>'
    );
  },

  // ==========================================
  // 6. ЧИСТЫЙ РЕНДЕР 48-ТОЧЕЧНОЙ КАРТЫ СЕУЛА (1020×580 + АНИМАЦИИ + ОТЧЁТЫ + ГАРНИЗОНЫ)
  // ==========================================
  renderMap48: function(s) {
    this.ensureFields(s);
    var m = s.seoulMap24;
    var sm = SL.core.seoulMap;
    var self = this;
    var myCnt = sm.getPlayerDistrictCount(s);
    var mapInc = sm.calcDailyMapIncome(s);
    var aliveGangs = SL.data.seoulGangs20.filter(function(g) { return sm.getGangDistricts(s, g.id).length > 0; }).length;
    var repCnt = (m.battleReports || []).length;

    // 1. Баннер незавершённой судьбы выбитой банды (фикс бага перезагрузки!)
    var fateBanner = "";
    if (m.pendingFate && m.pendingFate.gangId) {
      fateBanner = '<div class="ai-defend-banner" style="border-color:#fde047;"><b style="color:#fef08a;">⚖️ Ожидает решение судьбы выбитой банды!</b><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.worldV120.openEliminatedGangFateModal(\'' + m.pendingFate.gangId + '\',\'' + (m.pendingFate.distName || "") + '\')">⚖️ Выбрать: Уничтожить или Отпустить ▸</button></div>';
    }

    // 2. Баннер Контратаки гарнизона (#121)!
    var counterBanner = "";
    if (m.pendingCounterRaid && s.day <= m.pendingCounterRaid.expiresDay) {
      var crD = sm.getDistrictById(m.pendingCounterRaid.targetDistId);
      counterBanner = '<div class="garr-box" style="border-color:#fde047;"><div class="row-between"><b class="txt-gold">⚡ #121 Доступна Контратака гарнизона!</b><span class="pill pill-gold">до Д' + m.pendingCounterRaid.expiresDay + '</span></div><div class="txt-dim" style="font-size:11px;">Твои защитники могут ударить в ответ по вражеской точке «' + (crD ? crD.name : "базе") + '» (-25% обороны врага, +₩110к, +25 🪙)!</div><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.seoul48.launchCounterRaid()">⚡ Нанести ответный удар!</button></div>';
    }

    // 3. Баннер ШТУРМА района игрока (2 дня + точный состав врага + тактика #109/#119/#125 + авто-бой!)
    var defBanner = "";
    if (m.pendingDefense) {
      var pd = m.pendingDefense;
      var tD = sm.getDistrictById(pd.targetDistId);
      var fD = sm.getDistrictById(pd.fromDistId);
      var atkG = SL.core.turfAI ? SL.core.turfAI.getLiveGangData(s, pd.attackerId) : sm.getGangById(pd.attackerId);
      var dLeft = Math.max(0, pd.dueDay - s.day);
      var fee = Math.max(90000, (pd.attackerLv || 2) * 85000);
      var defInfo = this.calcFullPointDefense(s, pd.targetDistId);
      var atkOffNames = (pd.attackerOfficers || []).map(function(o) { return o.name + " [" + o.rank + "]"; }).join(", ");
      defBanner =
        '<div class="ai-defend-banner">' +
          '<div class="row-between"><b style="color:#ffe4e6;">🚨 ШТУРМ «' + (tD ? tD.name.toUpperCase() : "ТОЧКИ") + '»!</b><span class="pill pill-danger">⏳ ' + dLeft + ' дн. до авто-боя</span></div>' +
          '<div style="font-size:11.5px;color:#fecdd3;">' +
            '<b>Враг:</b> ' + (atkG ? (atkG.ico + ' ' + atkG.name + ' [Ур.' + atkG.lv + ']') : 'Банда') + ' идёт из <b>' + (fD ? fD.name : 'соседей') + '</b>.<br>' +
            '⚔️ <b>Идут на штурм:</b> <b>' + (pd.attackersSent || 12) + ' боевиков</b>' + (atkOffNames ? (' + офицеры: <b>' + atkOffNames + '</b>') : '') + '<br>' +
            '🛡️ <b>Твой гарнизон там:</b> <b>' + defInfo.fighters + ' боевиков</b>' + (defInfo.backupFighters > 0 ? (' (+' + defInfo.backupFighters + ' маяк)') : '') + ' и <b>' + defInfo.npcs.length + ' NPC</b> (Мощь: ' + defInfo.totalPower + ').<br>' +
            '<span style="font-size:10.5px;opacity:0.9;">Если не явишься лично за 2 дня — гарнизон примет автоматический бой с подробным отчётом!</span>' +
          '</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-danger" style="min-height:40px;padding:6px;font-size:11.5px;" onclick="SL.core.turfAI.startDefenseBattle()">⚔️ Лично в бой!</button>' +
            '<button class="btn btn-success-ui" style="min-height:40px;padding:6px;font-size:11.5px;" onclick="SL.core.seoul48.triggerImmediateAutoDef()">🤖 Авто-бой гарнизона</button>' +
          '</div>' +
          '<div class="font-switch-row" style="grid-template-columns:repeat(3,1fr);">' +
            '<button class="btn btn-gold" style="min-height:34px;padding:4px;font-size:10px;" onclick="SL.core.seoul48.emergencyAirDrop()">⚡ Десант</button>' +
            '<button class="btn btn-violet" style="min-height:34px;padding:4px;font-size:10px;" ' + (pd.sniped ? "disabled" : "") + ' onclick="SL.core.seoul48.snipeIncomingCommander()">' + (pd.sniped ? "✔ Снайпер" : "🎯 -95к") + '</button>' +
            '<button class="btn btn-primary" style="min-height:34px;padding:4px;font-size:10px;" ' + (pd.intercepted ? "disabled" : "") + ' onclick="SL.core.seoul48.interceptIncomingReinforcements()">' + (pd.intercepted ? "✔ Перехв." : "🚧 -115к") + '</button>' +
          '</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-ghost" style="min-height:34px;padding:5px;font-size:11px;" onclick="SL.core.worldV120.openDistrictGarrisonModal(\'' + pd.targetDistId + '\')">🛡️ Усилить гарнизон</button>' +
            '<button class="btn btn-ghost" style="min-height:34px;padding:5px;font-size:11px;" onclick="SL.core.turfAI.payOffDefense()">💸 Откуп (-₩' + Math.round(fee / 1000) + 'к)</button>' +
          '</div>' +
        '</div>';
    }

    var filterBar = '<div class="sm-filter-row row-6">' +
      [["all","🗺 Все 48"],["poor","🏚 Бедн."],["mid","🏙 Средн."],["rich","💎 Богат."],["gangs20","🏴 Банды"],["reports","📜 Бои(" + repCnt + ")"]].map(function(p) {
        return '<button class="chip ' + (sm._filter === p[0] ? "active" : "") + '" onclick="SL.core.seoulMap.setFilter(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    // === ВКЛАДКА «📜 АРХИВ ОТЧЁТОВ О БОЯХ» (#126) ===
    if (sm._filter === "reports") {
      var brCards = (m.battleReports || []).map(function(rep) {
        var isPl = rep.attacker.gangId === "player" || rep.defender.gangId === "player";
        var plWon = (rep.attacker.gangId === "player" && rep.outcome === "attacker_won") || (rep.defender.gangId === "player" && rep.outcome === "defender_won");
        return '<button class="br-card ' + (isPl ? (plWon ? "br-win" : "br-loss") : "") + '" onclick="SL.core.seoul48.openBattleReportModal(\'' + rep.id + '\')">' +
          '<div class="row-between"><b>📜 Д' + rep.day + ' • ' + rep.distName + '</b><span class="pill ' + (rep.outcome === "defender_won" ? "pill-gold" : "pill-danger") + '">' + (rep.outcome === "defender_won" ? "🛡️ ОТБИТО" : "🏴 ЗАХВАТ") + '</span></div>' +
          '<div style="font-size:11px;color:#cbd5e1;">' +
            rep.attacker.ico + ' <b>' + rep.attacker.name + '</b> (' + rep.attacker.fightersSent + ' бойц., ' + (rep.attacker.officersSent ? rep.attacker.officersSent.length : 0) + ' перс.) <b>VS</b> ' +
            rep.defender.ico + ' <b>' + rep.defender.name + '</b> (' + rep.defender.fightersDef + ' бойц., ' + (rep.defender.officersDef ? rep.defender.officersDef.length : 0) + ' перс.)' +
          '</div>' +
          '<div class="txt-dim" style="font-size:10.5px;">Нажми, чтобы посмотреть все раунды, имена бойцов и потери ▸</div>' +
        '</button>';
      }).join("");
      return '<div class="stack" style="gap:7px;">' + fateBanner + defBanner + filterBar +
        '<div class="card txt-dim" style="font-size:11.5px;">Здесь хранятся последние 25 сражений по всему Сеулу (твои штурмы, авто-бои гарнизонов и стычки 20 ИИ-банд).</div>' +
        (brCards || '<div class="card txt-dim">Пока не было сражений. Наступит новый день или начни штурм!</div>') +
      '</div>';
    }

    // === ВКЛАДКА «🏴 20 БАНД» ===
    if (sm._filter === "gangs20") {
      var cards20 = SL.data.seoulGangs20.map(function(g) {
        var liveG = SL.core.turfAI ? SL.core.turfAI.getLiveGangData(s, g.id) : g;
        var dists = sm.getGangDistricts(s, g.id);
        var elim = dists.length === 0;
        var clanId = (m.gangClanOverride && m.gangClanOverride[g.id]) || g.clan;
        var clanObj = clanId ? SL.data.greatClans[clanId] : null;
        var fate = m.gangFate ? m.gangFate[g.id] : null;
        var uArr = (m.gangUnions && m.gangUnions[g.id]) ? m.gangUnions[g.id] : [];
        var tag = fate === "released" ? ' <span class="union-badge">🏃 Отпущена</span>' : (fate === "merged" ? ' <span class="union-badge">🤝 В союзе</span>' : (uArr.length ? (' <span class="union-badge">🤝 Союз ' + (1 + uArr.length) + '</span>') : ""));
        return '<div class="gang20-card ' + (elim ? "g20-eliminated" : "") + '" style="border-color:' + (elim ? "rgba(148,163,184,0.28)" : g.color) + ';">' +
          '<div class="row-between"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span class="gang20-color-bar" style="background:' + g.color + ';color:' + g.color + ';"></span><b>' + g.ico + ' ' + g.name + '</b>' + tag + '</div><span class="pill ' + (elim ? "pill-danger" : "pill-gold") + '">' + (elim ? (fate === "destroyed" ? "☠️ СТЕРТА" : "🏃 ВЫБИТА") : ("Ур." + liveG.lv + " • " + dists.length + " тчк")) + '</span></div>' +
          '<div style="font-size:11px;color:#cbd5e1;">Босс: <b>' + g.leader + '</b> • Состав: <b>' + liveG.members + ' бойц.</b>' + (clanObj ? (' • <span style="color:' + clanObj.color + ';font-weight:900;">' + clanObj.ico + ' ' + clanObj.name.split("«")[1].replace("»", "") + '</span>') : ' • Независимые') + '</div>' +
          (dists.length ? '<div style="font-size:10.5px;color:#7dd3fc;">Точки: ' + dists.map(function(d) { return d.name; }).join(", ") + '</div>' : '<div class="txt-dim" style="font-size:10.5px;">' + (fate === "released" ? "Скрывается в тени и ищет банду для объединения..." : "Потеряла все территории.") + '</div>') +
        '</div>';
      }).join("");
      return '<div class="stack" style="gap:7px;">' + fateBanner + defBanner + filterBar +
        '<div class="card row-between" style="font-size:12px;"><span>🏴 Активных банд: <b class="txt-gold">' + aliveGangs + '/20</b></span><span class="txt-dim">48 точек Большого Сеула</span></div>' +
        '<div class="stack" style="gap:6px;">' + cards20 + '</div>' +
      '</div>';
    }

    // === ОСНОВНАЯ 48-ТОЧЕЧНАЯ КАРТА (1020×580) ===
    var drawnPairs = {};
    var roadLines = "";
    SL.data.seoulDistricts24.forEach(function(d) {
      (d.adj || []).forEach(function(nbId) {
        var key = d.id < nbId ? (d.id + "_" + nbId) : (nbId + "_" + d.id);
        if (drawnPairs[key]) return;
        drawnPairs[key] = true;
        var nb = sm.getDistrictById(nbId);
        if (!nb) return;
        var isBridge = (d.y <= 245 && nb.y >= 290) || (nb.y <= 245 && d.y >= 290) || (d.id === "d_yeouido" || nb.id === "d_yeouido");
        roadLines += '<line x1="' + d.x + '" y1="' + d.y + '" x2="' + nb.x + '" y2="' + nb.y + '" stroke="' + (isBridge ? "rgba(251,191,36,0.55)" : "rgba(148,163,184,0.26)") + '" stroke-width="' + (isBridge ? "3" : "1.6") + '" ' + (isBridge ? '' : 'stroke-dasharray="4 3"') + ' />';
      });
    });

    // Анимации маршей ИИ + угрозы игроку!
    var animLinesSvg = "";
    var animDomOverlays = "";
    var allMoves = (m.activeMoves || []).slice();
    if (m.pendingDefense) {
      allMoves.push({ id: "th_pl", fromId: m.pendingDefense.fromDistId, toId: m.pendingDefense.targetDistId, color: "#f43f5e", ico: "🚨", outcome: "threat", isThreat: true });
    }
    allMoves.forEach(function(mv, idx) {
      var fD = sm.getDistrictById(mv.fromId), tD = sm.getDistrictById(mv.toId);
      if (!fD || !tD) return;
      var col = mv.isThreat ? "#fb7185" : (mv.color || "#fde047");
      animLinesSvg += '<line class="ai-march-line ' + (mv.isThreat ? "is-player-threat" : "") + '" x1="' + fD.x + '" y1="' + fD.y + '" x2="' + tD.x + '" y2="' + tD.y + '" stroke="' + col + '" stroke-width="' + (mv.isThreat ? "4" : "3") + '" stroke-linecap="round" />';
      animDomOverlays += '<div class="ai-troop-dot" style="left:' + fD.x + 'px;top:' + fD.y + 'px;--dx:' + (tD.x - fD.x) + 'px;--dy:' + (tD.y - fD.y) + 'px;background:' + col + ';color:' + col + ';animation-delay:' + (idx * 0.4) + 's;">' + mv.ico + '</div>';
      animDomOverlays += '<div class="ai-shock-ring" style="left:' + tD.x + 'px;top:' + tD.y + 'px;border-color:' + col + ';"></div>' +
        '<div class="ai-clash-badge" style="left:' + tD.x + 'px;top:' + (tD.y - 25) + 'px;border-color:' + col + ';">' + (mv.isThreat ? "🚨 ШТУРМ!" : (mv.outcome === "captured" ? "🏴 ЗАХВАТ!" : "🛡️ ОТБИТО")) + '</div>';
    });

    var svgLayer =
      '<svg class="seoul-mega-svg map-48" viewBox="0 0 1020 580" preserveAspectRatio="none">' +
        '<path d="M 35,120 Q 180,12 510,14 Q 840,16 985,115 Q 1008,290 982,470 Q 830,570 500,568 Q 165,570 32,465 Q 12,290 35,120 Z" fill="rgba(30,41,59,0.26)" stroke="rgba(56,189,248,0.22)" stroke-width="2" />' +
        '<path d="M 0,275 Q 190,305 335,296 Q 550,278 740,282 Q 890,286 1020,264" fill="none" stroke="rgba(14,165,233,0.30)" stroke-width="40" stroke-linecap="round" />' +
        '<path class="han-river-flow" d="M 0,275 Q 190,305 335,296 Q 550,278 740,282 Q 890,286 1020,264" fill="none" stroke="rgba(125,211,252,0.58)" stroke-width="4" stroke-linecap="round" />' +
        '<text x="455" y="290" fill="rgba(186,230,253,0.55)" font-size="12" font-weight="900" letter-spacing="4">≈ РЕКА ХАН (ХАНГАН) ≈</text>' +
        '<text x="38" y="26" fill="rgba(148,163,184,0.52)" font-size="11" font-weight="900">СЕВЕР • КАНБУК (Клан Дракона 🐉)</text>' +
        '<text x="690" y="568" fill="rgba(251,191,36,0.55)" font-size="11" font-weight="900">ЮГ • КАННАМ (Неоновый Синдикат 🦊)</text>' +
        roadLines + animLinesSvg +
      '</svg>';

    var nodesHtml = SL.data.seoulDistricts24.map(function(d) {
      var ownerId = m.owners[d.id];
      var owner = sm.getGangById(ownerId);
      var col = owner ? owner.color : "#94a3b8";
      var isPl = ownerId === "player";
      var isSel = sm._selectedDist === d.id;
      var atkChk = sm.canPlayerAttackDistrict(s, d.id);
      var dimmed = (sm._filter !== "all" && d.tier !== sm._filter);
      var tierTag = d.tier === "rich" ? "💎" : (d.tier === "mid" ? "🏙" : "🏚");
      var tierCls = d.tier === "rich" ? "sm-tier-rich" : (d.tier === "mid" ? "sm-tier-mid" : "sm-tier-poor");
      var underSiege = !!(m.pendingDefense && m.pendingDefense.targetDistId === d.id);

      var badges = "";
      var subGarr = "";
      if (isPl) {
        var pg = SL.core.worldV120.getDistrictGarrison(s, d.id);
        var totG = (pg.fighters || 0) + (pg.npcs ? pg.npcs.length : 0);
        if (totG > 0) badges += '<span class="sm-garr-badge">🛡️' + totG + '</span>';
        var upD = self.getPointUpgrades(s, d.id);
        if ((upD.defWins || 0) >= 2) badges += '<span class="sm-bastion-badge">🏰</span>';
      } else if (m.intel48Unlocked && m.aiPointGarrisons[d.id]) {
        var ag = m.aiPointGarrisons[d.id];
        subGarr = '<div class="sm-enemy-garr-sub">🔫' + ag.fighters + ' 👤' + (ag.officers ? ag.officers.length : 1) + '</div>';
      }

      return '<button class="sm-node ' + (isPl ? "sm-player" : "") + ' ' + (isSel ? "sm-selected" : "") + ' ' + (underSiege ? "sm-under-siege" : "") + ' ' + (atkChk.ok ? "sm-can-attack" : "") + ' ' + (dimmed ? "sm-dim" : "") + '" style="left:' + d.x + 'px;top:' + d.y + 'px;border-color:' + col + ';background:linear-gradient(160deg,' + col + '44, rgba(10,14,28,0.95));" onclick="SL.core.seoulMap.selectDist(\'' + d.id + '\')">' +
        badges +
        '<div class="sm-node-top"><span>' + (owner ? owner.ico : "🏴") + '</span><span class="sm-tier-dot ' + tierCls + '">' + tierTag + ' Ур.' + (owner ? owner.lv : 1) + '</span></div>' +
        '<div class="sm-node-name">' + d.name + '</div>' + subGarr +
      '</button>';
    }).join("");

    // Карточка выбранной точки под картой!
    var selD = sm.getDistrictById(sm._selectedDist) || SL.data.seoulDistricts24[0];
    var selOwnerId = m.owners[selD.id];
    var selOwner = sm.getGangById(selOwnerId);
    var selOwnerDists = sm.getGangDistricts(s, selOwnerId).length;
    var selClan = (selOwner && selOwner.clan) ? SL.data.greatClans[selOwner.clan] : null;
    var atkChkSel = sm.canPlayerAttackDistrict(s, selD.id);
    var tierName = selD.tier === "rich" ? "💎 Богатый" : (selD.tier === "mid" ? "🏙 Средний" : "🏚 Бедный");

    var selBottomHtml = "";
    if (selOwnerId === "player") {
      var curDef = m.defense[selD.id] || 75;
      var garrS = SL.core.worldV120.getDistrictGarrison(s, selD.id);
      var defInfoS = this.calcFullPointDefense(s, selD.id);
      var npcChips = (garrS.npcs || []).map(function(nid) {
        var info = SL.core.worldV120.getGangNpcInfo(nid);
        var inj = self.isNpcInjured(s, nid);
        return '<span class="garr-npc-chip">' + (inj ? "🩹" : "👤") + ' ' + (info ? info.name.split(" ")[0] : "NPC") + ' [' + (info ? info.rank : "C") + ']</span>';
      }).join("");
      var fortCost = (s.clanState && s.clanState.patronId === "clan_dragon") ? 59500 : ((s.clanState && s.clanState.patronId === "clan_exiles") ? 63750 : 85000);
      selBottomHtml =
        '<div class="garr-box">' +
          '<div class="row-between"><b>👑 Твоя точка • Мощь обороны: <span class="txt-gold">' + defInfoS.totalPower + '</span></b><span class="supply-pill ' + (defInfoS.clusterSz >= 4 ? "" : "isolated") + '">' + (defInfoS.clusterSz >= 4 ? ("🔗 Снабжение +15%") : ("Кластер " + defInfoS.clusterSz + "/4")) + '</span></div>' +
          '<div style="font-size:11px;">Укрепления: <b>' + curDef + '%</b> • Боевики: <b>' + garrS.fighters + '</b> • NPC: <b>' + garrS.npcs.length + '/4</b></div>' +
          (npcChips ? '<div class="garr-pill-row">' + npcChips + '</div>' : '') +
          '<div class="grid-2">' +
            '<button class="btn btn-success-ui" style="min-height:38px;padding:5px;font-size:11.5px;" onclick="SL.core.worldV120.openDistrictGarrisonModal(\'' + selD.id + '\')">🛡️ Гарнизон (NPC/Бойцы)</button>' +
            '<button class="btn btn-violet" style="min-height:38px;padding:5px;font-size:11.5px;" onclick="SL.core.seoul48.openPointModulesModal(\'' + selD.id + '\')">⚙️ Модули точки</button>' +
          '</div>' +
          '<button class="btn btn-primary" style="min-height:36px;padding:5px;font-size:11.5px;" ' + (curDef >= 150 ? "disabled" : "") + ' onclick="SL.core.turfAI.fortifyDistrict(\'' + selD.id + '\')">' + (curDef >= 150 ? "🛡️ Макс. баррикады (150%)" : ("🛡️ Укрепить баррикады (+25% • -₩" + Math.round(fortCost / 1000) + "к)")) + '</button>' +
        '</div>';
    } else {
      var aiGarr = m.aiPointGarrisons[selD.id] || { fighters: 8, officers: [] };
      var aiOffTxt = (aiGarr.officers || []).map(function(o) { return o.name + " [" + o.rank + "]"; }).join(", ");
      selBottomHtml =
        '<div class="card" style="padding:8px 10px !important;border-color:rgba(244,63,94,0.45);font-size:11px;">' +
          '<b>🔭 Гарнизон врага на точке:</b> 🔫 <b>' + aiGarr.fighters + ' боевиков</b> • Оборона: <b>' + (m.defense[selD.id] || 60) + '%</b>' +
          (aiOffTxt ? ('<br>👤 <b>Командиры на точке:</b> ' + aiOffTxt) : '') +
        '</div>' +
        (atkChkSel.ok
          ? '<button class="btn btn-danger" onclick="SL.core.seoulMap.attackDistrict(\'' + selD.id + '\')">⚔️ НАЧАТЬ ЗАХВАТ ТОЧКИ «' + selD.name.toUpperCase() + '»</button>'
          : '<button class="btn btn-ghost" disabled>🔒 ' + atkChkSel.reason + '</button>');
    }

    var selCard =
      '<div class="card stack" style="gap:6px;border-color:' + (selOwner ? selOwner.color : "#38bdf8") + ';">' +
        '<div class="row-between"><b style="font-size:14px;">📍 ' + selD.name + '</b><span class="pill pill-gold">' + tierName + ' • +₩' + Math.round(selD.income / 1000) + 'к/д</span></div>' +
        '<div style="font-size:11.5px;">Владелец: <span class="gang20-color-bar" style="background:' + (selOwner ? selOwner.color : "#94a3b8") + ';color:' + (selOwner ? selOwner.color : "#94a3b8") + ';vertical-align:middle;"></span> <b>' + (selOwner ? (selOwner.ico + ' ' + selOwner.name + ' [Ур.' + selOwner.lv + ']') : 'Ничей') + '</b> • Всего точек: <b>' + selOwnerDists + '</b></div>' +
        (selClan ? '<div style="font-size:11px;color:' + selClan.color + ';font-weight:900;">' + selClan.ico + ' Под флагом: ' + selClan.name + '</div>' : '') +
        '<div class="txt-dim" style="font-size:10.5px;">Соседи: ' + selD.adj.map(function(id) { var x = sm.getDistrictById(id); return x ? x.name : id; }).join(", ") + '</div>' +
        selBottomHtml +
      '</div>';

    // Кликабельная Лента Фронта (тап открывает Отчёт боя, если он есть!)
    var feedRows = (m.lastWarFeed || []).slice(0, 6).map(function(entry) {
      var txt = (typeof entry === "string") ? entry : entry.text;
      var repId = (typeof entry === "object" && entry.reportId) ? entry.reportId : null;
      var hitDist = (typeof entry === "object" && entry.distId) ? entry.distId : null;
      var clickJs = repId
        ? ('SL.core.seoul48.openBattleReportModal(\'' + repId + '\')')
        : (hitDist ? ('SL.core.seoulMap.selectDist(\'' + hitDist + '\')') : 'SL.core.turfAI.replayAnimations()');
      return '<button class="ai-feed-item" onclick="' + clickJs + '"><span>' + txt + '</span><span class="txt-gold" style="flex-shrink:0;">' + (repId ? "📜 Отчёт" : "📍") + '</span></button>';
    }).join("");

    var quickTools =
      '<div class="grid-2">' +
        '<button class="btn btn-primary" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.seoul48.autoBalanceFrontlineGarrisons()">⚖️ #123 Авто-баланс гарнизонов</button>' +
        (!m.intel48Unlocked
          ? '<button class="btn btn-violet" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.seoul48.unlockIntel48()">🔭 #118 Разведка всех 48 (-₩140к)</button>'
          : '<button class="btn btn-gold" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.seoulMap.setFilter(\'reports\')">📜 Архив боёв (' + repCnt + ') ▸</button>') +
      '</div>';

    return '<div class="stack" style="gap:7px;">' +
      fateBanner + counterBanner + defBanner +
      '<div class="card row-between" style="font-size:12px;padding:8px 10px !important;">' +
        '<span>👑 Точки: <b class="txt-gold">' + myCnt + '/48</b></span>' +
        '<span>💰 Дань: <b class="txt-success">+₩' + mapInc.toLocaleString("ru-RU") + '/д</b></span>' +
        '<span>🏴 Банд: <b>' + aliveGangs + '/20</b></span>' +
      '</div>' +
      filterBar +
      quickTools +
      '<div class="seoul-mega-map-wrap">' +
        '<div class="seoul-mega-scroll map-48-scroll">' +
          '<div class="seoul-mega-canvas map-48">' + svgLayer + nodesHtml + animDomOverlays + '</div>' +
        '</div>' +
        '<div class="sm-legend-row">' +
          '<span>👆 Свайпай карту 48 точек во все стороны</span>' +
          '<span>🛡️ Гарнизон • 🏰 Бастион • 🟡 Мосты</span>' +
        '</div>' +
      '</div>' +
      selCard +
      '<div class="ai-feed-box">' +
        '<div class="row-between"><b class="txt-gold" style="font-size:12px;">📰 СВОДКА ФРОНТА (ТАП = ОТЧЁТ БОЯ 📜)</b><button class="chip" style="padding:3px 7px !important;font-size:10px !important;" onclick="SL.core.turfAI.replayAnimations()">🎬</button></div>' +
        (feedRows || '<div class="txt-dim" style="font-size:11px;">Наступит новый день — 20 банд начнут битву за 48 точек Большого Сеула!</div>') +
      '</div>' +
    '</div>';
  },

  triggerImmediateAutoDef: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    var rep = this.runAutoDefenseBattle(s, s.seoulMap24.pendingDefense, false);
    SL.ui.render();
    if (rep) this.openBattleReportModal(rep.id);
  }
};

// ==========================================
// 7. ПОДКЛЮЧЕНИЕ ВСЕХ ХУКОВ И ФИКСОВ БАГОВ (v1.2.1)
// ==========================================
(function() {
  // 1. Добавляем +20 новых механик (#109–#128) в трекер Штаба Войны!
  if (SL.core.gangWar100 && Array.isArray(SL.core.gangWar100.MECHANICS_108)) {
    SL.core.seoul48.EXTRA_MECH_20.forEach(function(item) {
      if (!SL.core.gangWar100.MECHANICS_108.some(function(x) { return x[0] === item[0]; })) {
        SL.core.gangWar100.MECHANICS_108.push(item);
      }
    });
    // Обновляем заголовок трекера 108 -> 128!
    var origHub121 = SL.core.gangWar100.openWarHubModal;
    SL.core.gangWar100.openWarHubModal = function() {
      origHub121.call(this);
      var box = document.getElementById("modal-box");
      if (box) box.innerHTML = box.innerHTML.replace(/\/108/g, "/128").replace(/108\/108/g, "128/128");
    };
    if (SL.core.gangsV2 && SL.core.gangsV2.renderGangLevelAndOpsCard) {
      var origOps121 = SL.core.gangsV2.renderGangLevelAndOpsCard;
      SL.core.gangsV2.renderGangLevelAndOpsCard = function(s) {
        return origOps121.call(this, s).replace(/108 Механик/g, "128 Механик").replace(/\/108\)/g, "/128)");
      };
    }
    // Титул Монарха Подполья теперь учитывает масштаб 48 точек!
    SL.core.gangWar100.getCurrentEmperorTitle = function(s) {
      var cnt = SL.core.seoulMap ? SL.core.seoulMap.getPlayerDistrictCount(s) : 0;
      if (cnt >= 48) return "👑 Абсолютный Монарх Большого Сеула";
      if (cnt >= 32) return "🏴 Теневой Император Сеула";
      if (cnt >= 20) return "🌊 Владыка Хангана";
      if (cnt >= 12) return "🌙 Король Ночного Сеула";
      if (cnt >= 6)  return "🌉 Барон Переправ";
      if (cnt >= 3)  return "🏚 Хозяин Трущоб";
      if (cnt >= 1)  return "🔪 Уличный Авторитет";
      return "👤 Новичок Подполья";
    };
  }

  // 2. Обновляем лимиты районов по 10 уровням банды под 48 точек!
  if (SL.core.gangsV2 && SL.core.gangsV2.getLevelCfg) {
    var origLv121 = SL.core.gangsV2.getLevelCfg;
    SL.core.gangsV2.getLevelCfg = function(lv) {
      var cfg = Object.assign({}, origLv121.call(this, lv));
      var l = Math.max(1, Math.min(10, lv || 1));
      var caps48 = [0, 4, 8, 13, 18, 24, 30, 36, 40, 44, 48];
      cfg.maxDistricts = caps48[l];
      return cfg;
    };
  }

  // 3. Заменяем renderSeoulMegaMap на чистый 48-точечный рендер (убирает все хрупкие строковые вставки!)
  if (SL.core.seoulMap) {
    SL.core.seoulMap.renderSeoulMegaMap = function(s) {
      return SL.core.seoul48.renderMap48(s);
    };

    // Бонус дохода точки от Командира (#110 +10%), Линии снабжения (#122 +15%), Бастиона (#127 +15%) и Динамических Кланов (+25..28%)!
    var origMapInc121 = SL.core.seoulMap.calcDailyMapIncome;
    SL.core.seoulMap.calcDailyMapIncome = function(s) {
      var val = origMapInc121.call(this, s);
      if (val > 0 && s && s.seoulMap24) {
        var extraPct = 0;
        var myDists = this.getGangDistricts(s, "player");
        myDists.forEach(function(d) {
          var up = SL.core.seoul48.getPointUpgrades(s, d.id);
          if (up.commanderId) extraPct += 2;
          if ((up.defWins || 0) >= 2) extraPct += 3;
        });
        if (s.clanState && s.clanState.patronId) {
          if (s.clanState.patronId === "clan_exiles") extraPct += 25;
          else if (s.clanState.patronId === "clan_phoenix") extraPct += 26;
          else if (s.clanState.patronId === "clan_scorpion") extraPct += 28;
        }
        val = Math.round(val * (1 + extraPct / 100));
      }
      return val;
    };

    // Сохраняем подробный Отчёт боя при ЛИЧНОМ штурме игрока на 48-карте!
    var origMapVic121 = SL.core.seoulMap.onMapWarVictory;
    SL.core.seoulMap.onMapWarVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var distId = c ? c.mapDistId : null;
      var prevOwner = c ? c.mapPrevOwner : null;
      var d = distId ? this.getDistrictById(distId) : null;
      var oldG = prevOwner ? this.getGangById(prevOwner) : null;
      var aiGarr = (s && s.seoulMap24 && s.seoulMap24.aiPointGarrisons && distId) ? s.seoulMap24.aiPointGarrisons[distId] : { fighters: 10, officers: [] };
      var mySquad = (s && s.currentGate && Array.isArray(s.currentGate.raidSquad)) ? s.currentGate.raidSquad : [];
      var ret = origMapVic121.call(this);
      if (s && distId && oldG) {
        var repId = "br_pl_" + s.day + "_" + Date.now();
        SL.core.seoul48.saveBattleReport(s, {
          id: repId, day: s.day, distId: distId, distName: d ? d.name : distId, kind: "player_attack", outcome: "attacker_won",
          attacker: {
            gangId: "player", name: (s.gangState && s.gangState.name) ? s.gangState.name : "Твоя банда", ico: "👑", color: "#a855f7",
            lv: (s.gangState && s.gangState.level) ? s.gangState.level : 1,
            fightersSent: SL.core.worldV120.getFreeReserveFighters(s),
            officersSent: [{ name: s.name + " (Ты)", rank: s.rank || "E", role: "Босс" }].concat(mySquad.slice(0, 4).map(function(u) { return { name: u.name, rank: u.rank || "C", role: u.role || "Отряд" }; })),
            power: SL.core.state.getPowerRating ? SL.core.state.getPowerRating() : 500
          },
          defender: {
            gangId: prevOwner, name: oldG.name, ico: oldG.ico, color: oldG.color, lv: oldG.lv,
            fightersDef: aiGarr.fighters || 10, officersDef: aiGarr.officers || [], fortBonus: 65, modulesUsed: [], power: oldG.lv * 90
          },
          rounds: [
            "Раунд 1: Ты лично возглавил штурм точки «" + (d ? d.name : distId) + "»!",
            "Раунд 2: Твой отряд сломал оборону " + (aiGarr.fighters || 10) + " боевиков «" + oldG.name + "»!",
            "Раунд 3: Точка полностью захвачена и перешла под контроль твоей банды!"
          ],
          casualties: { atkLost: 0, defLost: aiGarr.fighters || 10, injuredNpcs: [], mvpName: s.name },
          lootWon: 0
        });
        if (s.seoulMap24.lastWarFeed.length && typeof s.seoulMap24.lastWarFeed[0] === "string") {
          s.seoulMap24.lastWarFeed[0] = { text: s.seoulMap24.lastWarFeed[0], reportId: repId, distId: distId };
        }
        SL.core.state.saveRun();
      }
      return ret;
    };
  }

  // 4. ФИКС: КЛАНОВЫЕ СКИДКИ НА БАРРИКАДЫ + ПЕРЕХОД В БАНК ПРИ ОТКУПЕ + ПОЛНЫЙ TICK DAILY AI (С АВТО-СРАЖЕНИЕМ ПО ИСТЕЧЕНИИ 2 ДНЕЙ И ОТЧЁТАМИ ИИ vs ИИ!)
  if (SL.core.turfAI) {
    SL.core.turfAI.fortifyDistrict = function(distId) {
      var s = SL.core.state.run;
      if (!s || !SL.core.seoulMap) return;
      SL.core.seoul48.ensureFields(s);
      var m = s.seoulMap24;
      if (m.owners[distId] !== "player") return;
      var cur = m.defense[distId] || 70;
      if (cur >= 150) { SL.ui.toast("🛡️ Баррикады уже максимальны (150%)!", "warn"); return; }
      var cost = (s.clanState && s.clanState.patronId === "clan_dragon") ? 59500 : ((s.clanState && s.clanState.patronId === "clan_exiles") ? 63750 : 85000);
      if (s.won < cost) { SL.core.bankPlus.promptTakeLoan(cost, "укрепление баррикад"); return; }
      s.won -= cost;
      m.defense[distId] = Math.min(150, cur + 25);
      if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      SL.ui.toast("🛡️ Баррикады укреплены до " + m.defense[distId] + "% (-₩" + cost.toLocaleString("ru-RU") + ")!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
    };

    SL.core.turfAI.payOffDefense = function() {
      var s = SL.core.state.run;
      if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
      var pd = s.seoulMap24.pendingDefense;
      var fee = Math.max(90000, (pd.attackerLv || 2) * 85000);
      if (s.won < fee) { SL.core.bankPlus.promptTakeLoan(fee, "откуп от штурма"); return; }
      s.won -= fee;
      s.seoulMap24.pendingDefense = null;
      SL.core.state.addLog("warn", "💸 Откуп выплачен (-₩" + fee.toLocaleString("ru-RU") + ") — враги отступили.");
      SL.ui.toast("💸 Атака остановлена откупом (-₩" + fee.toLocaleString("ru-RU") + ")", "warn");
      SL.core.state.saveRun();
      SL.ui.render();
    };

    // === ОБНОВЛЁННЫЙ ЕЖЕДНЕВНЫЙ ТИК ИИ НА 48 ТОЧКАХ: АВТО-БОЙ ГАРНИЗОНА ЧЕРЕЗ 2 ДНЯ + ОТЧЁТЫ КАЖДОГО БОЯ ИИ! ===
    SL.core.turfAI.tickDailyAI = function(s) {
      if (!s || !SL.core.seoulMap) return;
      SL.core.seoul48.ensureFields(s);
      SL.core.gangWar100.ensureFields(s);
      var m = s.seoulMap24;
      var self = this;

      SL.data.seoulGangs20.forEach(function(g, idx) {
        var st = m.gangStats[g.id];
        if (st && typeof st.lastCaptureDay !== "number") st.lastCaptureDay = (s.day || 1) - 10 + (idx % 9);
      });

      // 1. ЕСЛИ ПРОШЛО 2 ДНЯ И ИГРОК НЕ ЯВИЛСЯ -> ПОЛНОЦЕННОЕ АВТОМАТИЧЕСКОЕ СРАЖЕНИЕ ГАРНИЗОНА!
      if (m.pendingDefense && s.day > m.pendingDefense.dueDay) {
        if (m.owners[m.pendingDefense.targetDistId] === "player") {
          SL.core.seoul48.runAutoDefenseBattle(s, m.pendingDefense, true);
        } else {
          m.pendingDefense = null;
        }
      }

      // 2. Чистим старые анимации
      m.activeMoves = (m.activeMoves || []).filter(function(mv) { return (s.day - mv.day) <= 1; });

      // 3. Ходы ИИ-банд (строго КД 10 дней на каждую банду!)
      var readyIds = SL.data.seoulGangs20.map(function(g) { return g.id; }).filter(function(gid) {
        if (SL.core.seoulMap.getGangDistricts(s, gid).length <= 0) return false;
        var st = m.gangStats[gid];
        return !st || (s.day - (st.lastCaptureDay || -99)) >= 10;
      });

      var shuffled = readyIds.slice().sort(function() { return Math.random() - 0.5; });
      var movesBudget = Math.min(shuffled.length, 2 + (s.day % 2));
      var capturedToday = [];

      for (var i = 0; i < shuffled.length && i < movesBudget; i++) {
        var gid = shuffled[i];
        var gang = this.getLiveGangData(s, gid);
        if (!gang) continue;
        var myDists = SL.core.seoulMap.getGangDistricts(s, gid);
        if (!myDists.length) continue;

        var stObj = m.gangStats[gid];
        var maxCap = Math.min(48, 14 + gang.lv * 3 + myDists.length * 2);
        if (stObj && stObj.members < maxCap) stObj.members = Math.min(maxCap, stObj.members + 2);

        var cands = [];
        myDists.forEach(function(fromD) {
          (fromD.adj || []).forEach(function(nbId) {
            var defOwner = m.owners[nbId];
            if (!defOwner || defOwner === gid || defOwner === "player") return;
            var defG = self.getLiveGangData(s, defOwner);
            if (!defG) return;
            if (gang.clan && defG.clan && gang.clan === defG.clan) return;
            var lvDiff = gang.lv - defG.lv;
            if (lvDiff < -3) return;
            var nbD = SL.core.seoulMap.getDistrictById(nbId);
            var score = 20 + lvDiff * 14 + (nbD && nbD.tier === "rich" ? 18 : 8) + (gang.clan && defG.clan && gang.clan !== defG.clan ? 24 : 0);
            cands.push({ fromD: fromD, toD: nbD, defId: defOwner, defG: defG, score: score });
          });
        });

        if (!cands.length) continue;
        cands.sort(function(a, b) { return b.score - a.score; });
        var pick = cands[Math.floor(Math.random() * Math.min(2, cands.length))];

        // Точный состав отправленных и защищающих сил для Отчёта боя!
        var atkSentF = Math.max(5, Math.round(gang.members * (0.45 + Math.random() * 0.25)));
        var atkOff = (SL.data.gangOfficers20 && SL.data.gangOfficers20[gid]) ? SL.data.gangOfficers20[gid].slice(0, 2) : [{ name: gang.leader, rank: "C", role: "Главарь" }];
        var defGarr = m.aiPointGarrisons[pick.toD.id] || { fighters: Math.max(5, Math.round(pick.defG.members * 0.5)), officers: [{ name: pick.defG.leader, rank: "C", role: "Главарь" }] };

        var atkPower = Math.round(gang.lv * 30 + atkSentF * 14 + atkOff.length * 45 + Math.random() * 55);
        var defPower = Math.round(pick.defG.lv * 30 + defGarr.fighters * 14 + defGarr.officers.length * 45 + ((m.defense[pick.toD.id] || 60) * 0.7) + Math.random() * 55);
        var won = atkPower > defPower;

        if (stObj) stObj.lastCaptureDay = s.day;
        var defSt = m.gangStats[pick.defId];
        var atkLost = Math.max(1, Math.min(atkSentF, Math.round(atkSentF * (won ? 0.22 : 0.42))));
        var defLost = Math.max(1, Math.min(defGarr.fighters, Math.round(defGarr.fighters * (won ? 0.48 : 0.20))));
        var feedText = "";

        if (won) {
          m.owners[pick.toD.id] = gid;
          m.defense[pick.toD.id] = 48 + gang.lv * 8;
          if (stObj) {
            stObj.wins = (stObj.wins || 0) + 1;
            if (stObj.wins % 3 === 0 && stObj.level < 10) stObj.level += 1;
          }
          if (defSt) { defSt.losses = (defSt.losses || 0) + 1; defSt.members = Math.max(8, defSt.members - defLost); }
          var leftD = SL.core.seoulMap.getGangDistricts(s, pick.defId).length;
          feedText = "Д" + s.day + ": " + gang.ico + " «" + gang.name + "» (" + atkSentF + " бойц.) захватила " + pick.toD.name + " у «" + pick.defG.name + "»" + (leftD === 0 ? " (☠️ ВЫБИТА!)" : "!");
          capturedToday.push({ gA: gang, tD: pick.toD, isWipe: leftD === 0 });
        } else {
          m.defense[pick.toD.id] = Math.max(25, (m.defense[pick.toD.id] || 60) - 12);
          if (stObj) stObj.members = Math.max(8, stObj.members - atkLost);
          feedText = "Д" + s.day + ": 🛡️ «" + pick.defG.name + "» (" + defGarr.fighters + " бойц.) отбила штурм «" + gang.name + "» на " + pick.toD.name + "!";
        }

        // Сохраняем подробный Отчёт боя ИИ vs ИИ!
        var repId = "br_ai_" + s.day + "_" + i + "_" + Math.floor(Math.random() * 999);
        SL.core.seoul48.saveBattleReport(s, {
          id: repId, day: s.day, distId: pick.toD.id, distName: pick.toD.name, fromName: pick.fromD.name,
          kind: "ai_vs_ai", outcome: won ? "attacker_won" : "defender_won",
          attacker: { gangId: gid, name: gang.name, ico: gang.ico, color: gang.color, lv: gang.lv, fightersSent: atkSentF, officersSent: atkOff, power: atkPower },
          defender: { gangId: pick.defId, name: pick.defG.name, ico: pick.defG.ico, color: pick.defG.color, lv: pick.defG.lv, fightersDef: defGarr.fighters, officersDef: defGarr.officers, fortBonus: Math.round((m.defense[pick.toD.id] || 60) * 0.7), modulesUsed: [], power: defPower },
          rounds: [
            "Раунд 1: " + gang.ico + " «" + gang.name + "» выдвинула " + atkSentF + " боевиков из " + pick.fromD.name + " во главе с " + atkOff[0].name + ".",
            "Раунд 2: Защитники «" + pick.defG.name + "» (" + defGarr.fighters + " бойц. + " + defGarr.officers.map(function(o) { return o.name; }).join(", ") + ") встретили штурм на улицах " + pick.toD.name + ".",
            "Раунд 3: " + (won ? ("Штурмовики прорвали периметр и подняли флаг «" + gang.name + "»!") : ("Оборона «" + pick.defG.name + "» устояла и отбросила нападавших!"))
          ],
          casualties: { atkLost: atkLost, defLost: defLost, injuredNpcs: [], mvpName: won ? atkOff[0].name : (defGarr.officers[0] ? defGarr.officers[0].name : pick.defG.leader) },
          lootWon: 0
        });

        m.activeMoves.push({ id: "mv_" + repId, day: s.day, fromId: pick.fromD.id, toId: pick.toD.id, atkId: gid, defId: pick.defId, color: gang.color, ico: gang.ico, outcome: won ? "captured" : "repelled", msg: feedText });
        m.lastWarFeed.unshift({ text: feedText, reportId: repId, distId: pick.toD.id });
      }

      if (m.lastWarFeed.length > 18) m.lastWarFeed.length = 18;
      if (m.activeMoves.length > 8) m.activeMoves = m.activeMoves.slice(-8);

      if (SL.core.notify && capturedToday.length > 0 && s.gangState && s.gangState.created && !(SL.core.prison && SL.core.prison.isInPrison(s))) {
        var hl = capturedToday[0];
        SL.core.notify.push({
          tag: hl.isWipe ? "БАНДА ВЫБИТА!" : "ВОЙНА ЗА 48 ТОЧЕК",
          ico: hl.isWipe ? "☠️" : hl.gA.ico, tone: hl.isWipe ? "danger" : "violet",
          title: hl.gA.name + " захватила " + hl.tD.name + "!",
          text: "Открой Карту Сеула или «📜 Бои», чтобы увидеть кто сколько бойцов отправил!",
          action: "empire"
        });
      }

      // 4. Нападение ИИ-банды на район игрока (КД 10 дней, запись точного отряда врага и 2 дня на реакцию!)
      var inPrison = !!(SL.core.prison && SL.core.prison.isInPrison(s));
      var myPlayerDists = SL.core.seoulMap.getGangDistricts(s, "player");
      var patId = (s.clanState && s.clanState.patronId) ? s.clanState.patronId : null;
      if (!inPrison && s.gangState && s.gangState.created && myPlayerDists.length > 0 && !m.pendingDefense && (s.day - (m.lastPlayerAttackedDay || -99)) >= 10) {
        var borderThreats = [];
        myPlayerDists.forEach(function(pd) {
          (pd.adj || []).forEach(function(nbId) {
            var ow = m.owners[nbId];
            if (!ow || ow === "player") return;
            if (SL.core.gangWar100.hasPactWith(s, ow)) return;
            var eg = self.getLiveGangData(s, ow);
            if (!eg) return;
            if (patId && eg.clan === patId) return;
            var eSt = m.gangStats[ow];
            if (eSt && (s.day - (eSt.lastCaptureDay || -99)) < 10) return;
            borderThreats.push({ fromId: nbId, targetId: pd.id, enemyId: ow, enemy: eg });
          });
        });

        if (borderThreats.length > 0 && Math.random() < 0.36) {
          var tr = borderThreats[Math.floor(Math.random() * borderThreats.length)];
          var tD = SL.core.seoulMap.getDistrictById(tr.targetId);
          var sendF = Math.max(6, Math.round(tr.enemy.members * (0.50 + Math.random() * 0.25)));
          var sendOff = (SL.data.gangOfficers20 && SL.data.gangOfficers20[tr.enemyId]) ? SL.data.gangOfficers20[tr.enemyId].slice(0, 2) : [{ name: tr.enemy.leader, rank: "C", role: "Главарь" }];
          m.pendingDefense = {
            fromDistId: tr.fromId, targetDistId: tr.targetId,
            attackerId: tr.enemyId, attackerLv: tr.enemy.lv,
            attackersSent: sendF, attackerOfficers: sendOff,
            sniped: false, intercepted: false,
            startDay: s.day, dueDay: s.day + 2
          };
          m.lastPlayerAttackedDay = s.day;
          if (m.gangStats[tr.enemyId]) m.gangStats[tr.enemyId].lastCaptureDay = s.day;
          var alertMsg = "Д" + s.day + ": 🚨 «" + tr.enemy.name + "» отправила " + sendF + " бойц. на твою точку " + (tD ? tD.name : "") + " (2 дня до боя)!";
          m.lastWarFeed.unshift({ text: alertMsg, reportId: null, distId: tr.targetId });
          SL.core.state.addLog("bad", "🚨 [ТРЕВОГА!] " + alertMsg);
          if (SL.core.notify) {
            SL.core.notify.push({
              tag: "ШТУРМ ТВОЕЙ ТОЧКИ!", ico: "🚨", tone: "danger",
              title: "«" + tr.enemy.name + "» (" + sendF + " бойц.) идёт на " + (tD ? tD.name : "точку") + "!",
              text: "У тебя 2 дня! Если не явишься лично — гарнизон точки примет авто-бой!",
              action: "empire"
            });
          }
        }
      }

      SL.core.seoul48.syncAiPointGarrisons(s);
    };
  }

  // 5. ФИКС ДИНАМИЧЕСКИХ КЛАНОВ: ежедневные пайки + умный выбор враждебного Клана!
  if (SL.core.greatClansCore && SL.core.greatClansCore.tickDailyClans) {
    var origClans121 = SL.core.greatClansCore.tickDailyClans;
    SL.core.greatClansCore.tickDailyClans = function(s) {
      origClans121.call(this, s);
      if (!s || !s.clanState || !s.clanState.patronId || (SL.core.prison && SL.core.prison.isInPrison(s))) return;
      if (!s.inventory) s.inventory = {};
      if (s.clanState.patronId === "clan_phoenix" && s.day % 2 === 0) {
        s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;
        SL.core.state.addLog("good", "🦅 [КЛАН ФЕНИКСА] В Сумку боя доставлена +1 💣 Бомба Брони!");
      } else if (s.clanState.patronId === "clan_scorpion" && s.day % 2 === 0) {
        s.gold += 60;
        SL.core.state.addLog("good", "🦂 [КЛАН СКОРПИОНА] Теневой откат: +60 🪙 Золота Системы!");
      }
    };
  }

  // 6. ФИКС: приоритет назначенных bizGuards на бизнесе при защите бизнеса!
  if (SL.ui && SL.ui.render) {
    var origRen121 = SL.ui.render;
    var _bizGInjected = null;
    SL.ui.render = function() {
      var s = SL.core.state ? SL.core.state.run : null;
      var g = s ? s.currentGate : null;
      if (s && g && g.isBizRaid && Array.isArray(g.raidSquad) && _bizGInjected !== g.id) {
        _bizGInjected = g.id;
        SL.core.worldV120.ensureFields(s);
        var bgMap = (s.empire && s.empire.bizGuards) ? s.empire.bizGuards : {};
        var allGuardIds = [];
        Object.keys(bgMap).forEach(function(k) { (bgMap[k] || []).forEach(function(id) { if (allGuardIds.indexOf(id) === -1) allGuardIds.push(id); }); });
        allGuardIds.forEach(function(id) {
          if (g.raidSquad.some(function(u) { return u.id === id; }) || g.raidSquad.length >= 6) return;
          var lw = SL.core.worldV120.getBizNpcInfo(id);
          if (lw) g.raidSquad.unshift({ id: lw.id, name: "🛡️ " + lw.name, rank: lw.rank, role: "Охрана объекта", roleKey: lw.roleKey || "tank", hp: lw.hp, maxHp: lw.hp, atk: lw.atk, def: lw.def, crit: 18, lootShare: 0, isRandom: false, alive: true, fled: false });
        });
      }
      return origRen121.call(this);
    };
  }


  // 8. ПОЛНАЯ ИНТЕГРАЦИЯ РУЧНОЙ ОБОРОНЫ (ОТЧЁТЫ БОЁВ + БАСТИОН #127 + КОНТРАТАКА #121 + МИНЫ/СНАЙПЕР/ПЕРЕХВАТ В РУЧНОМ БОЮ!)
  if (SL.core.turfAI) {
    if (SL.core.turfAI.startDefenseBattle) {
      var origStartDef121 = SL.core.turfAI.startDefenseBattle;
      SL.core.turfAI.startDefenseBattle = function() {
        var s = SL.core.state.run;
        var pd = (s && s.seoulMap24) ? s.seoulMap24.pendingDefense : null;
        var ret = origStartDef121.call(this);
        if (s && pd && s.combat && s.combat.isSeoulDefenseWar && s.combat.enemy) {
          var up = SL.core.seoul48.getPointUpgrades(s, pd.targetDistId);
          var mult = 1.0;
          var notes = [];
          if (pd.sniped) { mult *= 0.75; notes.push("🎯 Снайпер -25%"); }
          if (pd.intercepted) { mult *= 0.70; notes.push("🚧 Перехват -30%"); }
          if (up.mines) { up.mines = false; mult *= 0.80; notes.push("💣 Мины -20%"); }
          if (up.turrets) { mult *= 0.88; notes.push("🤖 Турели -12%"); }
          if (mult < 1.0) {
            s.combat.enemy.hp = Math.max(100, Math.round(s.combat.enemy.hp * mult));
            s.combat.enemy.maxHp = s.combat.enemy.hp;
            s.combat.enemy.atk = Math.max(20, Math.round(s.combat.enemy.atk * mult));
            s.combat.log.push({ type: "good", text: "⚙️ [МОДУЛИ ТОЧКИ] Штурмовики врага ослаблены: " + notes.join(", ") + "!" });
          }
          // Сохраняем мета-данные для Отчёта боя после завершения ручной обороны!
          s.combat._defMeta121 = {
            distId: pd.targetDistId, fromDistId: pd.fromDistId, attackerId: pd.attackerId,
            attackersSent: pd.attackersSent || 12, attackerOfficers: pd.attackerOfficers || []
          };
        }
        return ret;
      };
    }

    if (SL.core.turfAI.onDefenseVictory) {
      var origDefVic121 = SL.core.turfAI.onDefenseVictory;
      SL.core.turfAI.onDefenseVictory = function() {
        var s = SL.core.state.run, c = s ? s.combat : null;
        var meta = c ? c._defMeta121 : null;
        var ret = origDefVic121.call(this);
        if (s && meta && s.seoulMap24) {
          var d = SL.core.seoulMap.getDistrictById(meta.distId);
          var atkG = SL.core.seoulMap.getGangById(meta.attackerId);
          var defInfo = SL.core.seoul48.calcFullPointDefense(s, meta.distId);
          var up = SL.core.seoul48.getPointUpgrades(s, meta.distId);
          up.defWins = (up.defWins || 0) + 1;
          if (up.defWins >= 2 && SL.core.gangWar100) SL.core.gangWar100.mark(s, 127);
          s.seoulMap24.pendingCounterRaid = { targetDistId: meta.fromDistId, enemyId: meta.attackerId, fromPlayerDistId: meta.distId, expiresDay: s.day + 2 };

          var repId = "br_mdef_" + s.day + "_" + Date.now();
          SL.core.seoul48.saveBattleReport(s, {
            id: repId, day: s.day, distId: meta.distId, distName: d ? d.name : meta.distId, kind: "manual_defense", outcome: "defender_won",
            attacker: { gangId: meta.attackerId, name: atkG ? atkG.name : "Банда", ico: atkG ? atkG.ico : "🏴", color: atkG ? atkG.color : "#f43f5e", lv: atkG ? atkG.lv : 2, fightersSent: meta.attackersSent, officersSent: meta.attackerOfficers, power: (atkG ? atkG.lv : 2) * 90 },
            defender: { gangId: "player", name: (s.gangState && s.gangState.name) ? s.gangState.name : "Твоя банда", ico: "👑", color: "#a855f7", lv: (s.gangState && s.gangState.level) ? s.gangState.level : 1, fightersDef: defInfo.fighters, officersDef: [{ name: s.name + " (Ты)", rank: s.rank || "E", role: "Босс" }].concat(defInfo.npcs.map(function(n) { return { name: n.name, rank: n.rank, role: "Гарнизон" }; })), fortBonus: defInfo.fortBonus, modulesUsed: defInfo.modsUsed, power: defInfo.totalPower },
            rounds: ["Раунд 1: Ты лично вышел на баррикады «" + (d ? d.name : "") + "»!", "Раунд 2: Вместе с гарнизоном разбит штурмовой отряд (" + meta.attackersSent + " бойц.)!", "Раунд 3: Враг бежал! Доступна Контратака гарнизона (#121)!"],
            casualties: { atkLost: meta.attackersSent, defLost: 0, injuredNpcs: [], mvpName: s.name }, lootWon: 0
          });
          if (s.seoulMap24.lastWarFeed.length && typeof s.seoulMap24.lastWarFeed[0] === "string") {
            s.seoulMap24.lastWarFeed[0] = { text: s.seoulMap24.lastWarFeed[0], reportId: repId, distId: meta.distId };
          }
          SL.core.state.saveRun();
        }
        return ret;
      };
    }

    if (SL.core.turfAI.onDefenseLoss) {
      var origDefLoss121 = SL.core.turfAI.onDefenseLoss;
      SL.core.turfAI.onDefenseLoss = function() {
        var s = SL.core.state.run, c = s ? s.combat : null;
        var meta = c ? c._defMeta121 : null;
        var ret = origDefLoss121.call(this);
        if (s && meta && s.seoulMap24) {
          delete s.seoulMap24.garrisons[meta.distId];
          delete s.seoulMap24.pointUpgrades[meta.distId];
          SL.core.state.saveRun();
        }
        return ret;
      };
    }
  }

  // 9. Обновляем определение берегов Хангана (север y < 280, юг y > 300) для вехи #90 на 48-точечной карте!
  if (SL.core.gangWar100 && SL.core.gangWar100.checkAutoMilestones) {
    var origMile121 = SL.core.gangWar100.checkAutoMilestones;
    SL.core.gangWar100.checkAutoMilestones = function(s) {
      origMile121.call(this, s);
      if (!s || !SL.core.seoulMap) return;
      var myDists = SL.core.seoulMap.getGangDistricts(s, "player");
      var hasN = myDists.some(function(d) { return d.y < 280; });
      var hasS = myDists.some(function(d) { return d.y > 300; });
      if (hasN && hasS) this.mark(s, 90);
      if (myDists.length >= 48) this.mark(s, 104);
    };
  }

  // 7. Миграция + версия v1.2.1
  var origMig121 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig121.call(this, raw);
    SL.core.seoul48.ensureFields(s);
    s.version = "1.2.1";
    return s;
  };

  var origViewTitle121 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle121.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.2.1 • 48 Точек Сеула, Отчёты Боёв, Авто-Оборона и 128 Механик"
    );
  };
})();
