window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 15/21 (v0.6.4): ДАНЖИ 2.0 — 20 БИОМОВ, 1 000 СУЩЕСТВ,
// ПОЛНАЯ НЕИЗВЕСТНОСТЬ ВРАТ ДО ВХОДА И ФИКС ЛИЧНОЙ МОЩИ ИГРОКА!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.4";
}

// ==========================================
// 1. 20 УНИКАЛЬНЫХ БИОМОВ ВРАТ (СО СВОИМИ ЭФФЕКТАМИ СРЕДЫ)
// ==========================================
window.SL.data.biomes = [
  {
    id: "b_goblin_forest", name: "Тёмный Лес Гоблинов", icon: "🌲", svg: "blue",
    desc: "Сырая чаща с гниющими тотемами и засадами на ветвях.",
    effectDesc: "Частые засады: враги +8% крита • +10% Золота с трофеев.",
    effect: { enemyCritAdd: 8, goldMult: 1.10 },
    mobs: ["Гоблин-разведчик", "Гоблин-копейщик", "Гоблин-поджигатель", "Лесной хобгоблин", "Гоблин-шаман", "Дикий кабан-секач", "Болотный гремлин", "Волк-подлесок", "Тролль-дубинщик", "Кобольд-охотник"],
    mods: ["Болотный", "Бешеный", "Клыкастый", "Ядовитый"],
    minis: ["Вожак Хобгоблинов", "Тролль-Людоед", "Шаман Гнилого Тотема", "Альфа-Вепрь Чащи", "Гоблин-Бомбардир", "Костяной Охотник", "Король Кобольдов"],
    bosses: ["Грук, Вождь Лесной Орды", "Хобгоблин-Тиран Крагг", "Верховный Шаман Мрака", "Древний Леший-Пожиратель", "Император Гоблинов Зарг"]
  },
  {
    id: "b_ice_wastes", name: "Ледяная Пустошь Белых Ходоков", icon: "❄️", svg: "blue",
    desc: "Пронизывающая метель и вечный мороз, сковывающий броню.",
    effectDesc: "Лютый холод: +2% усталости за зал • Враги +10% брони • +15% камней.",
    effect: { fatPerRoom: 2, enemyDefMult: 1.10, stoneMult: 1.15 },
    mobs: ["Ледяной медведь", "Снежный волк", "Ледяной эльф-следопыт", "Морозный дух", "Йети-громила", "Хрустальный паук", "Северный олень-мутант", "Ледяной голем", "Снежная гарпия", "Крио-ящер"],
    mods: ["Морозный", "Вьюжный", "Лютый", "Обмороженный"],
    minis: ["Вожак Ледяных Медведей", "Эльфийский Капитан Метели", "Альфа-Йети Хребта", "Хранитель Вечного Льда", "Ледяной Палач", "Крио-Гидра", "Снежный Берсерк"],
    bosses: ["Барука, Владыка Метели", "Ледяной Титан Фростгард", "Королева Вечной Зимы", "Белый Медведь-Колосс", "Повелитель Бурана Хьялмар"]
  },
  {
    id: "b_lava_caldera", name: "Лавовая Кальдера Ифритов", icon: "🌋", svg: "red",
    desc: "Реки расплавленного базальта и раскалённый пепел, обжигающий лёгкие.",
    effectDesc: "Пекло: в конце боя -5% HP от жара • Огненные враги +12% атаки • +18% Золота.",
    effect: { heatBurnPct: 0.05, enemyAtkMult: 1.12, goldMult: 1.18 },
    mobs: ["Огненная саламандра", "Лавовый гончий", "Пепельный бес", "Магмовый голем", "Ифрит-копейщик", "Вулканический скорпион", "Пылающий элементаль", "Огненный змей", "Угольный тролль", "Пепельная гарпия"],
    mods: ["Раскалённый", "Магмовый", "Пепельный", "Пылающий"],
    minis: ["Магмовый Колосс", "Ифрит-Полководец", "Двуглавая Саламандра", "Кузнец Лавы", "Огненный Страж Жерла", "Инфернальный Волк", "Пожиратель Пепла"],
    bosses: ["Вулкан, Владыка Кальдеры", "Архи-Ифрит Сурт", "Дракон Расплавленного Ядра", "Король Пепла Игнис", "Титан Огненного Жерла"]
  },
  {
    id: "b_venom_swamp", name: "Болото Ядовитой Гидры", icon: "☠️", svg: "blue",
    desc: "Зловонные топи, кишащие кислотными тварями и ядовитыми спорами.",
    effectDesc: "Токсины: +15% шанс кровотока/яда у врагов • Хил снижен на -12% • +15% камней.",
    effect: { bleedBonus: 15, healMult: 0.88, stoneMult: 1.15 },
    mobs: ["Болотная гадюка", "Кислотная слизь", "Ядовитая жаба-гигант", "Топкий крокодил", "Споровый ползун", "Болотный утопленник", "Гнилостный комар", "Пиявка-переросток", "Трясинный ящер", "Чумная цапля"],
    mods: ["Кислотный", "Чумной", "Гнилостный", "Ядовитый"],
    minis: ["Матка Болотных Гадюк", "Трясинный Бегемот", "Ядовитый Тролле-Шаман", "Гигантская Пиявка-Кровосос", "Споровый Титан", "Король Топей", "Кислотный Василиск"],
    bosses: ["Син-Гидра, Мать Ядов", "Древний Василиск Трясины", "Повелитель Чумы Малгос", "Болотный Левиафан", "Владыка Гнили Скорн"]
  },
  {
    id: "b_sand_desert", name: "Пустыня Скорпионов и Мумий", icon: "🏜️", svg: "red",
    desc: "Бескрайние барханы, зыбучие пески и занесённые гробницы.",
    effectDesc: "Палящее солнце: -10% уворота • Враги быстрее пробивают защиту • +14% Золота.",
    effect: { dodgePen: 10, enemyAtkMult: 1.08, goldMult: 1.14 },
    mobs: ["Песчаный скорпион", "Дюнная многоножка", "Мумия-страж", "Шакал-оборотень", "Песчаный червь", "Гриф-падальщик", "Анубит-воин", "Барханный ящер", "Пылевой элементаль", "Костяной кочевник"],
    mods: ["Барханный", "Иссушённый", "Древний", "Золочёный"],
    minis: ["Императорский Скорпион", "Жрец Забытых Песков", "Песчаный Червь-Гигант", "Анубит-Палач", "Мумия-Полководец", "Сфинкс Гробницы", "Владыка Дюн"],
    bosses: ["Рамзес, Бессмертный Фараон", "Колосс Песчаной Бури", "Король Скорпионов Ксар", "Древний Сфинкс-Судья", "Повелитель Засухи Сет"]
  },
  {
    id: "b_spider_cavern", name: "Паучья Пещера Теней", icon: "🕸️", svg: "blue",
    desc: "Сырые туннели, наглухо затянутые стальной паутиной.",
    effectDesc: "Липкая паутина: побег -20% • Криты по врагам +8% • +16% камней.",
    effect: { fleePen: 20, playerCritAdd: 8, stoneMult: 1.16 },
    mobs: ["Пещерный паук", "Паук-плеватель", "Теневой шелкопряд", "Паук-скакун", "Светящийся клещ", "Коконный пожиратель", "Сколопендра глубин", "Летучая мышь-вампир", "Пещерный троглодит", "Панцирный жук"],
    mods: ["Хитиновый", "Плетущий", "Слепой", "Ядозубый"],
    minis: ["Чёрная Вдова Глубин", "Паук-Голиаф", "Королевский Шелкопряд", "Пожиратель Коконов", "Бронированная Сколопендра", "Паучий Алхимик", "Страж Кладки"],
    bosses: ["Арахна, Королева Паутины", "Гигантский Паук-Титан", "Мать Тысячи Коконов", "Ткач Бездны Шелоб", "Император Хитина"]
  },
  {
    id: "b_cursed_crypt", name: "Проклятый Склеп Некроманта", icon: "🏰", svg: "red",
    desc: "Сырые катакомбы, набитые ходячими костями и фиолетовым туманом.",
    effectDesc: "Некро-аура: магия игрока +12% • Враги +12% HP • +18% Золота.",
    effect: { playerMagicMult: 1.12, enemyHpMult: 1.12, goldMult: 1.18 },
    mobs: ["Скелет-мечник", "Скелет-лучник", "Гниющий зомби", "Упырь-берсерк", "Призрачный жнец", "Костяная гончая", "Чумной монах", "Рыцарь-скелет", "Лич-ученик", "Трупный голем"],
    mods: ["Проклятый", "Костяной", "Бессмертный", "Тленный"],
    minis: ["Командир Костяной Гвардии", "Архи-Упырь Катакомб", "Некро-Маг Склепа", "Мясник из Сшитых Тел", "Призрачный Палач", "Всадник без Головы", "Хранитель Урн"],
    bosses: ["Метус, Владыка Склепа", "Архилич Вечной Ночи", "Король-Скелет Мордред", "Повелитель Могил Каргус", "Тёмный Патриарх Костей"]
  },
  {
    id: "b_crimson_fort", name: "Крепость Багровых Рыцарей", icon: "⚔️", svg: "red",
    desc: "Готический замок, охраняемый безмолвными латниками в алых плащах.",
    effectDesc: "Стальной строй: у врагов +18% брони и +20% Стойки • +20% Золота.",
    effect: { enemyDefMult: 1.18, poiseMult: 1.20, goldMult: 1.20 },
    mobs: ["Багровый латник", "Рыцарь-алебардщик", "Замковый арбалетчик", "Маг-инквизитор", "Железный страж", "Дуэлянт в плаще", "Бронированный кавалерист", "Палач цитадели", "Знаменосец ордена", "Боевой автоматонт"],
    mods: ["Багровый", "Гвардейский", "Латный", "Железный"],
    minis: ["Капитан Алой Гвардии", "Мастер Алебарды", "Главный Инквизитор", "Тяжёлый Латник-Таран", "Командир Арбалетчиков", "Рыцарь-Берсерк", "Хранитель Тронного Зала"],
    bosses: ["Алый Командир Игрис-Фантом", "Магистр Багрового Ордена", "Железный Император Цитадели", "Палач Короны Вальдемар", "Бессмертный Чемпион Замка"]
  },
  {
    id: "b_high_orcs", name: "Цитадель Высших Орков", icon: "👹", svg: "red",
    desc: "Огромные каменные залы, гремящие боевыми барабанами красных великанов.",
    effectDesc: "Боевой клич: враги +15% атаки и +10% HP • +22% Золота и камней.",
    effect: { enemyAtkMult: 1.15, enemyHpMult: 1.10, goldMult: 1.22, stoneMult: 1.15 },
    mobs: ["Высший орк-воин", "Орк-берсерк с секирой", "Орк-шаман пламени", "Орк-щитоносец", "Орк-метатель копий", "Боевой варг орков", "Орк-палач", "Орк-барабанщик", "Орк-следопыт", "Орк-гладиатор"],
    mods: ["Кровавый", "Яростный", "Боевой", "Закалённый"],
    minis: ["Полководец Высших Орков", "Главный Огненный Шаман", "Орк-Джаггернаут", "Чемпион Арены Орков", "Повелитель Варгов", "Четверорукий Палач", "Страж Алтаря Крови"],
    bosses: ["Каргалган, Верховный Шаман", "Вождь Крови Громмаш", "Тиран Высших Орков", "Император Алой Орды", "Бог Войны Орков Тарг"]
  },
  {
    id: "b_ant_nest", name: "Муравейник Чеджу", icon: "🐜", svg: "red",
    desc: "Километры хитиновых тоннелей, где миллионы глаз следят из темноты.",
    effectDesc: "Рой муравьёв: +20% численности орд • Кровоток +12% • +24% камней.",
    effect: { hordeCountMult: 1.20, bleedBonus: 12, stoneMult: 1.24 },
    mobs: ["Муравей-солдат", "Крылатый муравей", "Кислотный рабочий", "Хитиновый жнец", "Муравей-разведчик", "Гвардеец матки", "Огненный термитоид", "Муравей-прыгун", "Панцирный таран", "Муравей-охотник"],
    mods: ["Крылатый", "Хитиновый", "Мутировавший", "Элитный"],
    minis: ["Королевский Гвардеец Чеджу", "Альфа-Крылатый Хищник", "Кислотная Матка-Офицер", "Чёрный Жнец Роя", "Бронированный Муравей-Титан", "Палач Улья", "Страж Яйцекладки"],
    bosses: ["Беру-Фантом, Король Муравьёв", "Императрица Улья Чеджу", "Абсолютный Хищник Роя", "Архи-Генерал Хитина", "Владыка Муравьиной Бездны"]
  },
  {
    id: "b_storm_peak", name: "Грозовой Пик Валькирий", icon: "⚡", svg: "blue",
    desc: "Парящие скалы, пронизанные молниями и ревущим ветром.",
    effectDesc: "Разряды молний: физ. урон +10%, магия +10% • Враги +10% крита.",
    effect: { playerPhysMult: 1.10, playerMagicMult: 1.10, enemyCritAdd: 10 },
    mobs: ["Грозовая гарпия", "Элементаль молнии", "Валькирия-копейщица", "Буревой грифон", "Громовой ящер", "Небесный голем", "Вихревой дух", "Орёл-молниекрыл", "Штормовой рыцарь", "Облачный хищник"],
    mods: ["Грозовой", "Молниеносный", "Штормовой", "Небесный"],
    minis: ["Архи-Валькирия Копья", "Король Грифонов", "Титан Громового Пика", "Повелитель Молний", "Буревой Паладин", "Грозовой Дракончик", "Страж Небесных Врат"],
    bosses: ["Торвальд, Владыка Бури", "Императрица Валькирий Фрейя", "Громовой Колосс Олимпа", "Дракон Небесной Молнии", "Архангел Шторма"]
  },
  {
    id: "b_sunken_ruins", name: "Затопленные Руины Левиафана", icon: "🌊", svg: "blue",
    desc: "Подводный храм с воздушными куполами, кораллами и тварями бездны.",
    effectDesc: "Давление глубин: расход MP -15% (возврат маны) • Враги +14% HP • +18% камней.",
    effect: { mpRefund: true, enemyHpMult: 1.14, stoneMult: 1.18 },
    mobs: ["Нага-гвардеец", "Сирена глубин", "Коралловый голем", "Акулолюд-берсерк", "Глубинный краб-танк", "Морской змей", "Утопленный рыцарь", "Электрический скат", "Осьминог-душитель", "Тритон-маг"],
    mods: ["Глубинный", "Коралловый", "Абиссальный", "Штормовой"],
    minis: ["Полководец Наг", "Гигантский Кракен-Отродье", "Акулолюд-Палач", "Королева Сирен", "Хранитель Жемчужного Алтаря", "Морской Тролль-Титан", "Абиссальный Маг"],
    bosses: ["Левиафан, Ужас Бездны", "Император Наг Вашар", "Древний Кракен Глубин", "Владыка Океана Посейдор", "Титан Затонувшего Храма"]
  },
  {
    id: "b_crystal_mines", name: "Кристальные Копи Големов", icon: "💎", svg: "blue",
    desc: "Сверкающие пещеры из чистой руды маны, где оживают каменные гиганты.",
    effectDesc: "Жилы маны: +30% магических камней! • Враги +22% брони (нужен пробой/магия).",
    effect: { stoneMult: 1.30, enemyDefMult: 1.22 },
    mobs: ["Кристальный голем", "Рудный паук", "Каменная горгулья", "Кварцевый элементаль", "Подземный гном-мутант", "Алмазный жук", "Магнетитовый страж", "Обсидиановый гончий", "Самоцветный змей", "Кристальный дух"],
    mods: ["Кварцевый", "Алмазный", "Обсидиановый", "Рудный"],
    minis: ["Алмазный Джаггернаут", "Хранитель Мана-Жилы", "Обсидиановая Горгулья", "Кристальная Гидра", "Пожиратель Самоцветов", "Рудный Колосс", "Архи-Голем Шахты"],
    bosses: ["Кристаллион, Сердце Копей", "Титан Живого Алмаза", "Обсидиановый Монарх", "Колосс Вечной Руды", "Владыка Подземных Кристаллов"]
  },
  {
    id: "b_blood_labyrinth", name: "Багровый Лабиринт Вампиров", icon: "🩸", svg: "red",
    desc: "Бесконечные коридоры алого мрамора, пропитанные запахом крови.",
    effectDesc: "Жажда крови: вампиризм игрока +4% • Враги +18% кровотока и +10% атаки.",
    effect: { playerLifesteal: 0.04, bleedBonus: 18, enemyAtkMult: 1.10 },
    mobs: ["Вампир-неонат", "Кровавая летучая мышь", "Слуга-вурдалак", "Алый дуэлянт", "Ночной кровопийца", "Багровый волк", "Кровавый маг", "Горгулья-кровосос", "Теневая куртизанка", "Охотник ночи"],
    mods: ["Багровый", "Ночной", "Кровожадный", "Древний"],
    minis: ["Граф Кровавого Зала", "Матриарх Вурдалаков", "Алый Палач Ночи", "Кровавый Рыцарь-Хранитель", "Верховный Кровомаг", "Чудовище Лабиринта", "Барон Теней"],
    bosses: ["Дракулис, Лорд Крови", "Королева Багровой Луны", "Первородный Вампир Носферату", "Император Ночи Влад", "Кровавый Серафим Бездны"]
  },
  {
    id: "b_predator_jungle", name: "Джунгли Хищных Лиан", icon: "🌿", svg: "blue",
    desc: "Древний тропический лес, где каждое растение и зверь — смертельная ловушка.",
    effectDesc: "Дикий рост: враги +12% HP • Игрок +10% физ. урона • +15% камней.",
    effect: { enemyHpMult: 1.12, playerPhysMult: 1.10, stoneMult: 1.15 },
    mobs: ["Хищная лиана", "Ягуар-призрак", "Гигантский богомол", "Ядовитый древолаз", "Дикий энт", "Тропическая анаконда", "Обезьяна-берсерк", "Цветок-людоед", "Джунглевый раптор", "Шипастый кабан"],
    mods: ["Дикий", "Шипастый", "Тропический", "Древний"],
    minis: ["Альфа-Ягуар Джунглей", "Древний Энт-Пожиратель", "Королевский Богомол", "Титановая Анаконда", "Вожак Рапторов", "Мать Хищных Лиан", "Хранитель Тотема Леса"],
    bosses: ["Вердана, Мать Диких Джунглей", "Древний Энт-Колосс", "Император Богомолов", "Тиранно-Ящер Зарослей", "Дух Первобытного Леса"]
  },
  {
    id: "b_mist_city", name: "Туманный Город Призраков", icon: "🌫️", svg: "blue",
    desc: "Мёртвая копия мегаполиса в сером тумане, населённая фантомами.",
    effectDesc: "Густой туман: у врагов -15% брони, но +12% крита • +20% Золота.",
    effect: { enemyDefMult: 0.85, enemyCritAdd: 12, goldMult: 1.20 },
    mobs: ["Фантом-убийца", "Банши переулков", "Туманный жнец", "Призрачный страж", "Тень прохожего", "Полтергейст руин", "Безликий сталкер", "Дух с цепями", "Кошмарная гончая", "Зеркальный двойник"],
    mods: ["Эфирный", "Безликий", "Воющий", "Кошмарный"],
    minis: ["Королева Банши", "Палач Туманных Улиц", "Архи-Фантом Часовой Башни", "Повелитель Кошмаров", "Безликий Мастер Клинков", "Зеркальный Титан", "Страж Мёртвого Города"],
    bosses: ["Фантом-Монарх Тумана", "Владыка Кошмаров Морфеус", "Призрачный Император Сеула", "Безликий Жнец Пустоты", "Король Забытого Города"]
  },
  {
    id: "b_ancient_temple", name: "Храм Древних Статуй", icon: "🏛️", svg: "red",
    desc: "Гигантский мраморный зал, где оживают десятиметровые статуи с мечами.",
    effectDesc: "Заповеди Храма: враги +20% Стойки и +15% брони • +25% Золота и камней!",
    effect: { poiseMult: 1.20, enemyDefMult: 1.15, goldMult: 1.25, stoneMult: 1.20 },
    mobs: ["Каменный страж-мечник", "Статуя-копейщик", "Мраморный трубач", "Рунный служитель", "Колосс-щитоносец", "Крылатый идол", "Ожившая кариатида", "Жрец-автоматон", "Монолит-лучник", "Страж алтаря"],
    mods: ["Мраморный", "Рунный", "Древний", "Священный"],
    minis: ["Командир Каменных Статуй", "Гигантский Идол с Секирой", "Хранитель Рунного Алтаря", "Шестирукий Мраморный Боец", "Колосс-Судья", "Крылатый Страж Свода", "Автоматон-Инквизитор"],
    bosses: ["Статуя Истинного Бога [Фантом]", "Верховный Судья Картенона", "Титановый Колосс Храма", "Архонт Древних Рун", "Хранитель Трёх Заповедей"]
  },
  {
    id: "b_demon_castle", name: "Адский Замок Демонов", icon: "🔥", svg: "red",
    desc: "Горящий город-башня, населённый кланами рогатых демонов и церберами.",
    effectDesc: "Адское пламя: враги +18% атаки • +25% Золота Системы!",
    effect: { enemyAtkMult: 1.18, goldMult: 1.25 },
    mobs: ["Адская гончая", "Демон-солдат", "Демон-маг огня", "Крылатый суккуб-воин", "Рогатый берсерк", "Адский рыцарь", "Демон-палач", "Пылающий стрелок", "Демон-знати", "Трёхглавый пёс"],
    mods: ["Адский", "Рогатый", "Багровый", "Инфернальный"],
    minis: ["Цербер, Страж Врат Ада", "Вулкан, Герцог Жадности", "Демон-Генерал Клана Радис", "Инфернальный Рыцарь-Командир", "Архи-Демон Пламени", "Палач Нижних Этажей", "Повелитель Гончих"],
    bosses: ["Баран, Король Белого Пламени [Эхо]", "Архидемон Бездны Астарот", "Владыка Адского Замка", "Князь Тьмы Мефистор", "Тиран Пылающего Трона"]
  },
  {
    id: "b_giant_valley", name: "Долина Каменных Гигантов", icon: "🗿", svg: "red",
    desc: "Циклопические ущелья, где каждый шаг врага вызывает землетрясение.",
    effectDesc: "Тяжесть титанов: враги +22% HP и +25% Стойки • +25% камней.",
    effect: { enemyHpMult: 1.22, poiseMult: 1.25, stoneMult: 1.25 },
    mobs: ["Каменный гигант", "Великан с молотом", "Циклоп-камнемёт", "Горный титан", "Бронированный огр", "Сейсмо-голем", "Гигантский мамонт", "Великан-берсерк", "Страж цепей", "Колосс ущелья"],
    mods: ["Циклопический", "Горный", "Закованный", "Исполинский"],
    minis: ["Вождь Каменных Гигантов", "Циклоп-Разрушитель", "Хранитель Цепей Легии", "Великан-Молотобоец", "Горный Бегемот", "Титан-Кузнец", "Генерал Исполинов"],
    bosses: ["Легия-Фантом, Монарх Гигантов", "Колосс Расколотой Горы", "Император Циклопов Полифем", "Титан Землетрясений Атлант", "Первородный Исполин"]
  },
  {
    id: "b_chaos_dragons", name: "Разлом Драконов Хаоса", icon: "🐉", svg: "red",
    desc: "Разорванное измерение, где парят виверны и дышат пламенем древние драконы.",
    effectDesc: "Драконий гнёт: враги +18% атаки, +18% HP • +35% Золота и +30% камней!",
    effect: { enemyAtkMult: 1.18, enemyHpMult: 1.18, goldMult: 1.35, stoneMult: 1.30 },
    mobs: ["Драконид-воин", "Виверна хаоса", "Огненный дрейк", "Драконид-маг", "Крылатый ящер", "Панцирный драконид", "Пепельный виверн", "Грозовой дрейк", "Костяной дракончик", "Страж гнезда"],
    mods: ["Древний", "Хаотический", "Чешуйчатый", "Багровый"],
    minis: ["Маршал Драконидов", "Двуглавая Виверна Хаоса", "Чёрный Дрейк-Пожиратель", "Драконид-Палач", "Хранитель Драконьего Ядра", "Альфа-Виверна Разлома", "Огненный Генерал Драконов"],
    bosses: ["Камиш-Фантом, Бедствие Человечества", "Антарес-Тень, Король Драконов", "Древний Дракон Хаоса Бахамут", "Владыка Чешуи Фафнир", "Пожиратель Звёзд Тиамат"]
  }
];

// ==========================================
// 2. ГЕНЕРАЦИЯ РОВНО 1 000 УНИКАЛЬНЫХ СУЩЕСТВ (20 БИОМОВ × 50)
// 38 мобов + 7 предбоссов + 5 боссов в каждом биоме = 1 000 уникальных существ!
// ==========================================
(function() {
  var list = [];
  var byBiome = {};

  function hash32(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  SL.data.biomes.forEach(function(b, bIdx) {
    var bMobs = [], bMinis = [], bBosses = [];

    // 38 уникальных рядовых существ (10 базовых × 4 модификатора = 40, берём ровно 38!)
    var mobIdx = 0;
    for (var m = 0; m < b.mobs.length && mobIdx < 38; m++) {
      for (var md = 0; md < b.mods.length && mobIdx < 38; md++) {
        var name = (md === 0) ? b.mobs[m] : (b.mods[md] + " " + b.mobs[m].toLowerCase());
        var sd = hash32(b.id + "_m_" + mobIdx);
        var cr = {
          id: "cr_" + bIdx + "_m_" + mobIdx,
          biomeId: b.id,
          biomeName: b.name,
          biomeIcon: b.icon,
          tier: "mob",
          name: name,
          hpR: +(0.86 + (sd % 30) / 100).toFixed(2),
          atkR: +(0.88 + (Math.floor(sd / 7) % 28) / 100).toFixed(2),
          defR: +(0.85 + (Math.floor(sd / 13) % 32) / 100).toFixed(2),
          bleedChance: (b.effect.bleedBonus || 0) + (sd % 3 === 0 ? 15 : 0),
          injuryChance: 10 + (sd % 15),
          specialMult: 1.55 + (sd % 25) / 100,
          telegraph: name + " готовит яростный выпад!"
        };
        list.push(cr);
        bMobs.push(cr);
        mobIdx += 1;
      }
    }

    // 7 уникальных предбоссов биома
    b.minis.forEach(function(mn, i) {
      var sd = hash32(b.id + "_mb_" + i);
      var cr = {
        id: "cr_" + bIdx + "_mb_" + i,
        biomeId: b.id,
        biomeName: b.name,
        biomeIcon: b.icon,
        tier: "miniboss",
        isMiniboss: true,
        name: mn + " [ПРЕДБОСС]",
        hpR: +(1.0 + (sd % 18) / 100).toFixed(2),
        atkR: +(1.0 + (Math.floor(sd / 5) % 16) / 100).toFixed(2),
        defR: +(1.0 + (Math.floor(sd / 11) % 16) / 100).toFixed(2),
        bleedChance: 25 + (b.effect.bleedBonus || 0),
        injuryChance: 40,
        specialMult: 2.05,
        telegraph: mn + " собирает разрушительную волну маны!"
      };
      list.push(cr);
      bMinis.push(cr);
    });

    // 5 уникальных боссов биома
    b.bosses.forEach(function(bn, i) {
      var sd = hash32(b.id + "_b_" + i);
      var cr = {
        id: "cr_" + bIdx + "_b_" + i,
        biomeId: b.id,
        biomeName: b.name,
        biomeIcon: b.icon,
        tier: "boss",
        isBoss: true,
        name: bn,
        hpR: +(1.0 + (sd % 16) / 100).toFixed(2),
        atkR: +(1.0 + (Math.floor(sd / 5) % 14) / 100).toFixed(2),
        defR: +(1.0 + (Math.floor(sd / 11) % 15) / 100).toFixed(2),
        bleedChance: 35 + (b.effect.bleedBonus || 0),
        injuryChance: 60,
        specialMult: 2.25,
        telegraph: bn + " высвобождает сокрушительную ульту хозяина Врат!"
      };
      list.push(cr);
      bBosses.push(cr);
    });

    byBiome[b.id] = { biome: b, mobs: bMobs, minibosses: bMinis, bosses: bBosses };
  });

  window.SL.data.creatures1000 = list; // Ровно 1000 существ!
  window.SL.data.creaturesByBiome = byBiome;
})();

// Базовые эталоны статов по рангам (E..SS) для масштабирования любого из 1000 существ
SL.core.dungeons = {
  RANK_SCALES: {
    E:  { mobHp: 38,    mobAtk: 10,  mobDef: 2,   mobGold: 18,    mobExp: 24,   mobSt: 1,   mbHp: 110,   mbAtk: 19,  mbDef: 6,   bHp: 135,   bAtk: 21,   bDef: 7,   bGold: 75,    bExp: 82,    bSt: 5 },
    D:  { mobHp: 105,   mobAtk: 25,  mobDef: 8,   mobGold: 52,    mobExp: 65,   mobSt: 2,   mbHp: 280,   mbAtk: 44,  mbDef: 15,  bHp: 390,   bAtk: 50,   bDef: 18,  bGold: 220,   bExp: 210,   bSt: 12 },
    C:  { mobHp: 280,   mobAtk: 58,  mobDef: 20,  mobGold: 145,   mobExp: 160,  mobSt: 4,   mbHp: 740,   mbAtk: 96,  mbDef: 34,  bHp: 1050,  bAtk: 112,  bDef: 42,  bGold: 620,   bExp: 520,   bSt: 26 },
    B:  { mobHp: 720,   mobAtk: 124, mobDef: 45,  mobGold: 380,   mobExp: 390,  mobSt: 9,   mbHp: 1850,  mbAtk: 195, mbDef: 72,  bHp: 2700,  bAtk: 228,  bDef: 86,  bGold: 1650,  bExp: 1250,  bSt: 58 },
    A:  { mobHp: 1850,  mobAtk: 245, mobDef: 92,  mobGold: 1050,  mobExp: 920,  mobSt: 20,  mbHp: 4600,  mbAtk: 375, mbDef: 142, bHp: 6800,  bAtk: 440,  bDef: 165, bGold: 4600,  bExp: 3100,  bSt: 135 },
    S:  { mobHp: 4800,  mobAtk: 495, mobDef: 185, mobGold: 3200,  mobExp: 2300, mobSt: 45,  mbHp: 11500, mbAtk: 740, mbDef: 275, bHp: 17500, bAtk: 880,  bDef: 320, bGold: 14500, bExp: 7800,  bSt: 320 },
    SS: { mobHp: 12500, mobAtk: 960, mobDef: 350, mobGold: 10500, mobExp: 6000, mobSt: 110, mbHp: 29000, mbAtk: 1380,mbDef: 510, bHp: 44000, bAtk: 1680, bDef: 590, bGold: 48000, bExp: 22000, bSt: 850 }
  },

  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.seenBiomes)) s.seenBiomes = [];
    if (!Array.isArray(s.seenCreatures)) s.seenCreatures = [];
  },

  getBiomeById: function(id) {
    return (SL.data.biomes || []).find(function(b) { return b.id === id; }) || SL.data.biomes[0];
  },

  pickRandomBiome: function(rank) {
    // Полный рандом из всех 20 биомов (игрок не знает, куда попадёт!)
    var list = SL.data.biomes || [];
    return list[Math.floor(Math.random() * list.length)];
  },

  recordDiscovery: function(s, biomeId, creatureId) {
    if (!s) return;
    this.ensureFields(s);
    if (biomeId && s.seenBiomes.indexOf(biomeId) === -1) s.seenBiomes.push(biomeId);
    if (creatureId && s.seenCreatures.indexOf(creatureId) === -1) s.seenCreatures.push(creatureId);
  },

  buildTemplateFromCreature: function(cr, rank) {
    var sc = this.RANK_SCALES[rank] || this.RANK_SCALES.E;
    var biome = this.getBiomeById(cr.biomeId);
    var ef = biome ? (biome.effect || {}) : {};

    var hpM = ef.enemyHpMult || 1.0;
    var atkM = ef.enemyAtkMult || 1.0;
    var defM = ef.enemyDefMult || 1.0;
    var gM = ef.goldMult || 1.0;
    var stM = ef.stoneMult || 1.0;

    if (cr.tier === "boss") {
      return {
        id: cr.id, creatureId: cr.id, biomeId: cr.biomeId, isBoss: true,
        name: cr.name, rank: rank,
        hp: Math.round(sc.bHp * cr.hpR * hpM),
        atk: Math.round(sc.bAtk * cr.atkR * atkM),
        def: Math.round(sc.bDef * cr.defR * defM),
        crit: 16 + (ef.enemyCritAdd || 0),
        gold: Math.round(sc.bGold * gM),
        exp: sc.bExp,
        stones: Math.max(1, Math.round(sc.bSt * stM)),
        telegraph: cr.telegraph, specialMult: cr.specialMult,
        bleedChance: cr.bleedChance, injuryChance: cr.injuryChance
      };
    }
    if (cr.tier === "miniboss") {
      return {
        id: cr.id, creatureId: cr.id, biomeId: cr.biomeId, isMiniboss: true,
        name: cr.name, rank: rank,
        hp: Math.round(sc.mbHp * cr.hpR * hpM),
        atk: Math.round(sc.mbAtk * cr.atkR * atkM),
        def: Math.round(sc.mbDef * cr.defR * defM),
        crit: 14 + (ef.enemyCritAdd || 0),
        gold: Math.round(sc.mobGold * 2.6 * gM),
        exp: Math.round(sc.mobExp * 2.4),
        stones: Math.max(2, Math.round(sc.mobSt * 2.5 * stM)),
        telegraph: cr.telegraph, specialMult: cr.specialMult,
        bleedChance: cr.bleedChance, injuryChance: cr.injuryChance
      };
    }
    return {
      id: cr.id, creatureId: cr.id, biomeId: cr.biomeId,
      name: cr.name, rank: rank,
      hp: Math.round(sc.mobHp * cr.hpR * hpM),
      atk: Math.round(sc.mobAtk * cr.atkR * atkM),
      def: Math.round(sc.mobDef * cr.defR * defM),
      crit: 10 + (ef.enemyCritAdd || 0),
      gold: Math.round(sc.mobGold * gM),
      exp: sc.mobExp,
      stones: Math.max(1, Math.round(sc.mobSt * stM)),
      telegraph: cr.telegraph, specialMult: cr.specialMult,
      bleedChance: cr.bleedChance, injuryChance: cr.injuryChance
    };
  },

  openBestiaryModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var seenB = s.seenBiomes || [], seenC = s.seenCreatures || [];

    var bCards = SL.data.biomes.map(function(b) {
      var opened = seenB.indexOf(b.id) !== -1;
      var pool = SL.data.creaturesByBiome[b.id];
      var foundInB = 0;
      if (pool) {
        var allB = pool.mobs.concat(pool.minibosses, pool.bosses);
        allB.forEach(function(c) { if (seenC.indexOf(c.id) !== -1) foundInB += 1; });
      }
      return '<div class="card" style="font-size:11px;' + (opened ? "border-color:var(--accent);" : "opacity:0.55;") + '">' +
        '<div class="row-between"><b>' + (opened ? b.icon + " " + b.name : "❓ Неизведанный биом") + '</b><span class="pill">' + foundInB + '/50</span></div>' +
        '<div class="txt-dim" style="font-size:10.5px;margin-top:2px;">' + (opened ? b.effectDesc : "Откроется при случайном попадании в этот биом Врат.") + '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ 📖 БЕСТИАРИЙ ВРАТ (20 БИОМОВ • 1 000 СУЩЕСТВ) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:11.5px;"><span>Открыто биомов: <b class="txt-accent">' + seenB.length + '/20</b></span><span>Существ: <b class="txt-gold">' + seenC.length + '/1 000</b></span></div>' +
        '<div class="stack" style="max-height:58vh;overflow-y:auto;padding-right:2px;">' + bCards + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// 3. ФИКС ЛИЧНОЙ МОЩИ ИГРОКА (БЕЗ НАПАРНИКОВ!) + НЕИЗВЕСТНОСТЬ ВРАТ + БИОМЫ
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.dungeons.ensureFields(s);
    s.version = "0.6.4";
    return s;
  };

  // 2. СТРОГИЙ ФИКС: НАПАРНИКИ ДЕЙСТВУЮТ ТОЛЬКО В ДАНЖАХ ИЛИ КОМАНДНЫХ БОЯХ НА АРЕНЕ!
  SL.core.world.isTeamBattleContext = function() {
    var s = SL.core.state.run;
    if (!s) return false;
    if (s.currentGate) return true;
    if (s.combat && (s.combat.mode === "gate" || s.combat.isTeamBattle)) return true;
    return false;
  };

  SL.core.world.getActiveSquadMembers = function() {
    var s = SL.core.state.run;
    if (!s) return [];
    if (s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
      return s.currentGate.raidSquad.filter(function(m) { return m.alive !== false && !m.fled; });
    }
    if (s.combat && s.combat.isTeamBattle && Array.isArray(s.combat.teamAllies)) {
      return s.combat.teamAllies.filter(function(m) { return m.alive !== false && !m.fled; });
    }
    return [];
  };

  // getPartyBonuses с поддержкой явного membersOverride (для UI вкладки «👥 Отряд»)
  var origGetPB = SL.core.world.getPartyBonuses;
  SL.core.world.getPartyBonuses = function(membersOverride) {
    var members = membersOverride || this.getActiveSquadMembers();
    var b = {
      partyPower: 0, atkPct: 0, defPct: 0, hpPct: 0, mpPct: 0,
      crit: 0, dodge: 0, goldPct: 0, expPct: 0, flee: 0, healAfterPct: 0,
      hasHealer: false, hasTank: false, hasScout: false, traitorRisk: 0
    };
    if (!members || !members.length) return b;
    members.forEach(function(m) {
      b.partyPower += (m.power || 0);
      var rk = m.roleKey || "fighter";
      var tk = m.traitKey || "brave";
      var rel = SL.core.relations ? SL.core.relations.getRel(m.id) : (m.relation || 0);
      if (rk === "tank") { b.hasTank = true; b.defPct += 12; b.hpPct += 8; }
      else if (rk === "healer") { b.hasHealer = true; b.healAfterPct += 0.14; }
      else if (rk === "mage") { b.atkPct += 10; b.mpPct += 10; }
      else if (rk === "assassin") { b.atkPct += 12; b.crit += 8; }
      else if (rk === "ranger") { b.crit += 10; b.atkPct += 6; }
      else if (rk === "scout") { b.hasScout = true; b.goldPct += 8; b.flee += 10; }
      else { b.atkPct += 8; }

      if (tk === "loyal") { b.hpPct += 5; }
      else if (tk === "brave") { b.atkPct += 5; }
      else if (tk === "tactical") { b.dodge += 5; b.flee += 6; }
      else if (tk === "psycho") { b.crit += 7; if (rel < 20) b.traitorRisk += 0.08; }
      else if (tk === "greedy") { b.goldPct += 6; if (rel < 15) b.traitorRisk += 0.12; }
      else if (tk === "coward") { b.flee += 8; if (rel < 10) b.traitorRisk += 0.10; }
    });
    b.traitorRisk = Math.min(0.45, b.traitorRisk);
    return b;
  };

  // ЛИЧНАЯ МОЩЬ ИГРОКА ДЛЯ РЕЙТИНГОВ, ПЕРЕОЦЕНКИ И АРЕНЫ — СТРОГО БЕЗ НАПАРНИКОВ!
  SL.core.state.getPowerRating = function() {
    var s = this.run; if (!s) return 0;
    var w = this.getWeapon(), a = this.getArmor();
    // Считаем пассивы временно вне командного контекста, чтобы напарники и их перки НЕ попадали в личный рейтинг!
    var savedGate = s.currentGate;
    var savedCombat = s.combat;
    s.currentGate = null;
    if (s.combat && (s.combat.mode === "gate" || s.combat.isTeamBattle)) s.combat = null;
    var pass;
    try { pass = this.getPassiveTotals(); }
    finally { s.currentGate = savedGate; s.combat = savedCombat; }

    var artCnt = (s.ringId ? 1 : 0) + (s.amuletId ? 1 : 0) + (s.runeId ? 1 : 0);
    return Math.floor(
      (s.stats.str + pass.str + s.stats.agi + pass.agi + s.stats.vit + pass.vit + s.stats.int + pass.int + s.stats.per + pass.per) * 2.4 +
      w.atk * 2.6 + (a.def + pass.def) * 2.6 + s.equippedSkills.length * 18 + artCnt * 22 + s.level * 12
    );
  };

  // Обновляем отображение силы отряда во вкладке 👥 Отряд (показываем личную силу и силу отряда раздельно!)
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld.call(this);
    if (this.worldTab === "my_party") {
      var pMembers = SL.core.world.getPartyMembers();
      var pBon = SL.core.world.getPartyBonuses(pMembers);
      var mySoloP = SL.core.state.getPowerRating();
      html = html.replace("Сила напарников: 0", "Сила напарников (в данжах): " + pBon.partyPower.toLocaleString("ru-RU"));
      html = html.replace("Общая сила " + mySoloP.toLocaleString("ru-RU"), "Личная сила: " + mySoloP.toLocaleString("ru-RU") + " • С отрядом в данже: " + (mySoloP + pBon.partyPower).toLocaleString("ru-RU"));
    }
    return html;
  };

  // 3. ПОЛНАЯ НЕИЗВЕСТНОСТЬ ВРАТ ДО ВХОДА (Вкладка 🌀 Врата и Лобби!)
  SL.ui.tabGates = function() {
    var s = SL.core.state.run, myRankIdx = SL.core.state.getRankIndex(s.rank);
    SL.core.dungeons.ensureFields(s);
    var list = s.activeGates.map(function(g) {
      var cfg = SL.core.raid.getGateConfig(g.rank);
      var rankLocked = SL.core.state.getRankIndex(g.rank) > myRankIdx;
      var teamBadge = cfg.soloAllowed ? '<span class="pill">Соло / Отряд</span>' : '<span class="pill pill-gold">👥 Команда ' + cfg.minTeam + '–8</span>';
      // НЕ СПОЙЛЕРИМ ни Красные Врата, ни биом, ни количество залов, ни предбоссов до входа!
      var titleText = g.isCrisis ? g.district : ("Врата " + g.rank + "-ранга • " + g.district);
      return '<div class="card stack ' + (rankLocked ? "card-locked" : (g.isCrisis ? "card-danger" : "")) + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>' + (rankLocked ? "🔒 " : "") + titleText + '</b></div>' +
        '<span class="pill ' + (g.daysLeft <= 2 ? "pill-danger" : "") + '">Прорыв: ' + g.daysLeft + ' дн.</span></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span class="txt-dim">Биом / Залы / Монстры: <b>??? (Неизвестно)</b> • Лиц.: ' + (g.entryFee ? (g.entryFee >= 1000000 ? (g.entryFee / 1000000).toFixed(1) + "М ₩" : (g.entryFee / 1000) + "к ₩") : "Бесплатно") + '</span>' + teamBadge + '</div>' +
        (rankLocked
          ? '<button class="btn btn-ghost" disabled>🔒 НУЖНА ПЕРЕОЦЕНКА НА ' + g.rank + '-РАНГ</button>'
          : '<button class="btn ' + (g.isCrisis ? "btn-danger" : "btn-primary") + '" onclick="SL.core.raid.openLobby(\'' + g.id + '\')">📋 РЕГИСТРАЦИЯ В РЕЙД (' + (cfg.soloAllowed ? "1–8" : cfg.minTeam + "–8") + ' чел.)</button>') +
      '</div>';
    }).join("");

    return this.renderBanner("gate_blue.jpg", "blue", "РАДАР МАНЫ • ДОПУСК: " + s.rank + "-РАНГ", "Неизведанные Врата Сеула", "Датчики видят лишь ранг — что и кто внутри, узнаешь только войдя!") +
      '<button class="btn btn-violet" onclick="SL.core.dungeons.openBestiaryModal()">📖 Бестиарий Врат: Биомы ' + s.seenBiomes.length + '/20 • Существа ' + s.seenCreatures.length + '/1 000 ▸</button>' +
      '<div class="stack">' + list + '</div>';
  };

  // Скрываем спойлер Красных Врат и числа залов в Лобби до самого входа!
  if (SL.core.raid && SL.core.raid.viewLobby) {
    var origLobby = SL.core.raid.viewLobby;
    SL.core.raid.viewLobby = function() {
      var html = origLobby.call(this);
      html = html.replace(/КРАСНЫЕ ВРАТА • /g, "ВРАТА • ");
      html = html.replace(/КРАСНЫЕ ВРАТА!/g, "Неизведанный разлом (возможна аномалия!)");
      html = html.replace(/Ходов: \d+/g, "Глубина: ???");
      return html;
    };
  }

  // 4. ПРИ ВХОДЕ ВО ВРАТА — СЛУЧАЙНЫЙ БИОМ ИЗ 20, НЕОЖИДАННОЕ ЗАХЛОПЫВАНИЕ КРАСНЫХ ВРАТ И ПЕРЕСЧЁТ КОМАНДНЫХ СТАТОВ!
  var origLaunch = SL.core.raid.launchGate;
  SL.core.raid.launchGate = function() {
    origLaunch.call(this);
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!g) return;

    // Пересчитываем HP/MP с учётом командных бонусов отряда на входе в данж!
    SL.core.state.recalcDerived(false);

    if (!g.isCrisis) {
      var biome = SL.core.dungeons.pickRandomBiome(g.rank);
      g.biomeId = biome.id;
      g.biomeName = biome.name;
      g.biomeIcon = biome.icon;
      g.biomeEffectDesc = biome.effectDesc;
      SL.core.dungeons.recordDiscovery(s, biome.id, null);

      var redWarning = g.isRed
        ? '<br><b class="txt-danger">🚨 ЛОВУШКА! ПОРТАЛ ЗА СПИНОЙ ПОКРАСНЕЛ И ЗАПЕЧАТАЛСЯ — ЭТО КРАСНЫЕ ВРАТА! ВЫХОДА НЕТ, ПОКА НЕ ПАДЁТ БОСС!</b>'
        : '';
      g.roomText = biome.icon + ' <b>Вход в неизведанный биом: «' + biome.name + '»!</b><br>' + biome.desc +
        '<br><span class="txt-accent">' + biome.effectDesc + '</span>' + redWarning;

      if (g.isRed) {
        SL.ui.toast("🚨 ПОРТАЛ ЗАПЕЧАТАЛСЯ! ЭТО КРАСНЫЕ ВРАТА!", "danger");
        SL.ui.triggerShake();
      } else {
        SL.ui.toast("Биом: " + biome.icon + " " + biome.name, "gold");
      }
      SL.core.state.saveRun();
      SL.ui.render();
    }
  };

  // При выходе из Врат (раннем или после босса) пересчитываем личные статы обратно без отряда!
  var origLeave = SL.core.world.leaveGateEarly;
  SL.core.world.leaveGateEarly = function() {
    origLeave.call(this);
    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
  };

  // 5. ИССЛЕДОВАНИЕ КОМНАТ ВРАТ — ИСПОЛЬЗУЕМ 1 000 СУЩЕСТВ ИЗ ВЫПАВШЕГО БИОМА!
  var origExplore = SL.core.world.exploreGateRoom;
  SL.core.world.exploreGateRoom = function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!g || g.isCrisis || !g.biomeId) return origExplore.call(this);

    var bPool = SL.data.creaturesByBiome[g.biomeId];
    if (!bPool) return origExplore.call(this);
    var cfg = SL.core.raid.getGateConfig(g.rank);
    var biome = bPool.biome;

    // Усталость от холодного биома
    if (biome.effect && biome.effect.fatPerRoom) {
      s.fatigue = Math.min(100, s.fatigue + biome.effect.fatPerRoom);
    }

    // Финальный зал Босса биома (случайный из 5 боссов биома!)
    if (g.room >= g.roomsTotal) {
      var bossCr = bPool.bosses[Math.floor(Math.random() * bPool.bosses.length)];
      SL.core.dungeons.recordDiscovery(s, g.biomeId, bossCr.id);
      SL.core.combat.start(SL.core.dungeons.buildTemplateFromCreature(bossCr, g.rank), true);
      return;
    }

    // Предбосс биома (случайный из 7 предбоссов биома!)
    var mRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms : cfg.minibossRooms;
    if (mRooms.indexOf(g.room) !== -1) {
      var mbCr = bPool.minibosses[Math.floor(Math.random() * bPool.minibosses.length)];
      SL.core.dungeons.recordDiscovery(s, g.biomeId, mbCr.id);
      SL.core.combat.start(SL.core.dungeons.buildTemplateFromCreature(mbCr, g.rank), false);
      return;
    }

    var roll = Math.random();
    if (roll < 0.64) {
      var mobCr = bPool.mobs[Math.floor(Math.random() * bPool.mobs.length)];
      SL.core.dungeons.recordDiscovery(s, g.biomeId, mobCr.id);
      SL.core.combat.start(SL.core.dungeons.buildTemplateFromCreature(mobCr, g.rank), false);
    } else if (roll < 0.83 && SL.core.raid.triggerRaidEvent()) {
      return;
    } else if (roll < 0.93) {
      var pb = SL.core.world.getPartyBonuses();
      var stM = (biome.effect && biome.effect.stoneMult) ? biome.effect.stoneMult : 1.0;
      var found = Math.max(1, Math.round(cfg.stoneFind * stM * (pb.hasScout ? 1.35 : 1.0)));
      g.lootStones += found;
      g.roomText = biome.icon + " Жила кристаллов в биоме «" + biome.name + "»! Отряд добыл +" + found + " магических камней.";
      g.room += 1; s.fatigue = Math.min(100, s.fatigue + 3);
      SL.core.state.saveRun(); SL.ui.render();
    } else {
      var pass = SL.core.state.getPassiveTotals(), pbT = SL.core.world.getPartyBonuses();
      if (pbT.hasScout || (s.stats.per + pass.per + Math.random() * 10 >= 15)) {
        g.lootGold += cfg.trapGold;
        g.roomText = (pbT.hasScout ? "Разведчик отряда" : "Твоё Восприятие") + " вскрыл ловушку биома! +" + cfg.trapGold + " 🪙 Золота.";
      } else {
        var dmg = cfg.trapDmg; s.hp -= dmg; SL.ui.triggerShake();
        g.roomText = "ЛОВУШКА БИОМА полоснула тебя на -" + dmg + " HP!";
        if (s.hp <= 0) { SL.core.state.triggerDefeat("Тяжело ранен в ловушке биома «" + biome.name + "»."); return; }
      }
      g.room += 1; SL.core.state.saveRun(); SL.ui.render();
    }
  };

  // 6. ЭФФЕКТЫ СРЕДЫ БИОМА В БОЮ (calcDamage, start, onVictory)
  var origCStart = SL.core.combat.start;
  SL.core.combat.start = function(template, isBoss) {
    origCStart.call(this, template, isBoss);
    var s = SL.core.state.run, g = s ? s.currentGate : null, c = s ? s.combat : null;
    if (g && g.biomeId && c && c.enemy) {
      var biome = SL.core.dungeons.getBiomeById(g.biomeId);
      var ef = biome ? (biome.effect || {}) : {};
      if (ef.poiseMult && c.enemy.maxPoise) {
        c.enemy.maxPoise = Math.round(c.enemy.maxPoise * ef.poiseMult);
        c.enemy.poise = c.enemy.maxPoise;
      }
      if (ef.mpRefund) {
        var rMp = Math.max(4, Math.floor(s.maxMp * 0.12));
        s.mp = Math.min(s.maxMp, s.mp + rMp);
      }
      c.log.unshift({ type: "neutral", text: biome.icon + " Биом «" + biome.name + "»: " + biome.effectDesc });
      SL.core.state.saveRun();
    }
  };

  var origCalcDmg = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalcDmg.call(this, opts);
    var s = SL.core.state.run, g = s ? s.currentGate : null, c = s ? s.combat : null;
    if (c && c.mode === "gate" && g && g.biomeId) {
      var ef = SL.core.dungeons.getBiomeById(g.biomeId).effect || {};
      if (opts && opts.ignoreArmor && ef.playerMagicMult) out.dmg = Math.max(2, Math.floor(out.dmg * ef.playerMagicMult));
      if ((!opts || !opts.ignoreArmor) && ef.playerPhysMult) out.dmg = Math.max(2, Math.floor(out.dmg * ef.playerPhysMult));
      if (!out.isCrit && ef.playerCritAdd && Math.random() * 100 < ef.playerCritAdd) {
        out.isCrit = true; out.dmg = Math.floor(out.dmg * 1.6);
      }
      if (ef.playerLifesteal && s.hp > 0) {
        s.hp = Math.min(s.maxHp, s.hp + Math.max(1, Math.floor(out.dmg * ef.playerLifesteal)));
      }
    }
    return out;
  };

  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null, c = s ? s.combat : null;
    var wasGateBoss = !!(c && c.mode === "gate" && c.isBoss);
    var biomeEf = (c && c.mode === "gate" && g && g.biomeId) ? (SL.core.dungeons.getBiomeById(g.biomeId).effect || {}) : null;
    origVic.call(this);
    if (s && biomeEf && biomeEf.heatBurnPct && !wasGateBoss && s.hp > 1) {
      var burn = Math.max(2, Math.floor(s.maxHp * biomeEf.heatBurnPct));
      s.hp = Math.max(1, s.hp - burn);
    }
    if (wasGateBoss) {
      SL.core.state.recalcDerived(false);
      SL.core.state.saveRun();
    }
  };

  // 7. ОТОБРАЖЕНИЕ БИОМА И НЕИЗВЕСТНОЙ ГЛУБИНЫ В viewGate (разведчик видит примерный остаток!)
  var origViewGate = SL.ui.viewGate;
  SL.ui.viewGate = function() {
    var html = origViewGate.call(this);
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!g) return html;
    var hasScout = SL.core.world.getPartyBonuses().hasScout;
    if (g.biomeId) {
      var bCard = '<div class="card" style="padding:6px 8px;font-size:11px;border-color:var(--accent);"><b>' + g.biomeIcon + ' Биом: ' + g.biomeName + '</b><div class="txt-dim" style="font-size:10px;">' + g.biomeEffectDesc + '</div></div>';
      html = html.replace('<div class="sys-divider"></div>', bCard + '<div class="sys-divider"></div>');
    }
    if (!hasScout && g.room < g.roomsTotal) {
      html = html.replace("Ход " + g.room + " из " + g.roomsTotal, "Зал " + g.room + " • Глубина: ???");
      html = html.replace("▶ ИДТИ ДАЛЬШЕ (" + g.room + "/" + g.roomsTotal + ")", "▶ ИДТИ ВГЛУБЬ (Зал " + g.room + ")");
      html = html.replace("🔥 ЗАЛ ПРЕДБОССА (" + g.room + "/" + g.roomsTotal + ")", "▶ ИДТИ ВГЛУБЬ (Зал " + g.room + " • Опасная аура!)");
    }
    return html;
  };

  // 8. Подзаголовок Главного Меню v0.6.4
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.3 (Этап 14/20) • Система Перков Компаньонов (50 / 80 / 100)",
      "v0.6.4 (Этап 15/21) • 20 Биомов, 1 000 Существ, Неизвестные Врата и Фикс Личной Мощи"
    );
  };
})();
