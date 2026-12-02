window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1 (v0.5.0): РАСШИРЕННАЯ ХРОНОЛОГИЯ ДНЕЙ (46 ВЕХ + ЭПОХИ + МИРОВЫЕ ЭФФЕКТЫ)
// Поддержка канона и альтернативной истории при гибели Сон Джин-Ву!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.0";
}

window.SL.data.worldEras = [
  { id: "era_1", name: "Эпоха I: Пробуждение в тени",    minDay: 1,   maxDay: 24,  desc: "Сеул захлёстывают мелкие Врата. Простые охотники выживают на гроши, а в тени пробуждается Система." },
  { id: "era_2", name: "Эпоха II: Красные Врата",        minDay: 25,  maxDay: 65,  desc: "Аномальные разломы и прорывы участились. Крупные гильдии делят монополию, а на сцене появляются скрытые монстры." },
  { id: "era_3", name: "Эпоха III: Пламя Чеджу",         minDay: 66,  maxDay: 115, desc: "Остров Чеджу превращается в пороховую бочку Азии. Мировые гильдии США, Китая и Японии стягивают силы." },
  { id: "era_4", name: "Эпоха IV: Тени Монархов",        minDay: 116, maxDay: 165, desc: "Небо трещит от гигантских разломов. Гибнут охотники Национального уровня — мир на грани вторжения." },
  { id: "era_5", name: "Эпоха V: Война Конца",           minDay: 166, maxDay: 9999,desc: "Тотальная война против Монархов и передел мирового порядка. Судьба Земли зависит от сильнейших Игроков." }
];

window.SL.data.canonTimeline = [
  // === ЭПОХА I: ДНИ 1–24 ===
  {
    day: 1, id: "c_01", era: "era_1", tag: "МИР",
    jinwooStatus: "E-ранг «Слабейший охотник человечества»", jinwooPower: 12,
    headline: "В Сеуле учащаются Врата E и D рангов. Ассоциация поднимает сборы, а бедные охотники рискуют жизнью ради аренды.",
    altHeadline: "В Сеуле учащаются Врата E и D рангов. Охотники-новички массово штурмуют дешёвые подземелья."
  },
  {
    day: 3, id: "c_02", era: "era_1", tag: "РЫНОК",
    jinwooStatus: "Подлечивается после очередного рейда E-ранга", jinwooPower: 14,
    headline: "Корпорации скупают магические кристаллы для электростанций. Курс камней на бирже Сеула пошёл вверх!",
    altHeadline: "Корпорации скупают магические кристаллы для электростанций. Курс камней на бирже Сеула пошёл вверх!",
    worldEffect: { id: "we_stone_boom", name: "Спрос корпораций на кристаллы", days: 4, stoneDelta: 3200, desc: "Цена камней выросла (+3 200 ₩)." }
  },
  {
    day: 6, id: "c_03", era: "era_1", tag: "КАНОН",
    jinwooStatus: "Выжил в Двойном Подземелье Картенона (Активировал Систему!)", jinwooPower: 45,
    headline: "ТРАГЕДИЯ В D-ВРАТАХ: Найдено Двойное Подземелье со статуями. Погибли почти все, среди выживших — E-ранг Сон Джин-Ву.",
    altHeadline: "ТРАГЕДИЯ В D-ВРАТАХ: Обнаружено Двойное Подземелье Картенона. Весь рейд Сон Чи-Ёля погиб без следа — Ассоциация засекретила отчёт."
  },
  {
    day: 9, id: "c_04", era: "era_1", tag: "СЕУЛ",
    jinwooStatus: "Проходит ежедневные квесты Системы в госпитале", jinwooPower: 75,
    headline: "Инспекторы Отдела Надзора усилили патрули в переулках Хондэ после серии нелегальных продаж артефактов.",
    altHeadline: "Отдел Надзора усилил облавы в Хондэ — на Чёрном Рынке шепчутся о новом безжалостном Игроке."
  },
  {
    day: 11, id: "c_05", era: "era_1", tag: "КАНОН",
    jinwooStatus: "Тайно зачистил инстанс-данж на станции Хапчжон (Победил Касаку)", jinwooPower: 120,
    headline: "СЛУХИ: В районе станции Хапчжон ночью пропал синий разлом без регистрации Ассоциации. Найдены следы яда гигантской змеи.",
    altHeadline: "ПРОРЫВ В МЕТРО: На станции Хапчжон вырвалась стая ядовитых змей Касаки — движение остановлено, рейд гильдии «Жнецы» закрыл дыру."
  },
  {
    day: 14, id: "c_06", era: "era_1", tag: "КАНОН",
    jinwooStatus: "Пережил предательство Хван Дон Сока и победил Паука C-ранга", jinwooPower: 195,
    headline: "РАССЛЕДОВАНИЕ: Ударный отряд Хван Дон Сока (C-ранг) полностью погиб в подземелье. Выжили лишь Сон Джин-Ву и Ю Джин Хо.",
    altHeadline: "СКАНДАЛ: «Ящеры» Хван Дон Сока пойманы с поличным при попытке убить новичков в C-вратах — гильдии требуют ужесточить лицензии."
  },
  {
    day: 17, id: "c_07", era: "era_1", tag: "МИР",
    jinwooStatus: "Вдвоём с Ю Джин Хо скупает права на C-врата", jinwooPower: 260,
    headline: "Гильдия «Белый Тигр» объявила набор новобранцев B и C рангов. Конкуренция между корейскими гильдиями обостряется.",
    altHeadline: "Гильдия «Белый Тигр» объявила экстренный набор наёмников. В Сеуле растёт спрос на опытные отряды."
  },
  {
    day: 20, id: "c_08", era: "era_1", tag: "ЭКОНОМИКА",
    jinwooStatus: "Зачищает серию подземелий C-ранга, скрывая реальную мощь", jinwooPower: 340,
    headline: "Министерство финансов Кореи пересматривает сборы с подземелий. Спекулянты обвалили цену на мелкие кристаллы.",
    altHeadline: "Спекулянты на бирже Ассоциации временно обвалили цену на магические камни.",
    worldEffect: { id: "we_stone_dip", name: "Демпинг биржи камней", days: 3, stoneDelta: -2800, desc: "Курс камней просел (-2 800 ₩)." }
  },
  {
    day: 24, id: "c_09", era: "era_1", tag: "КАНОН",
    jinwooStatus: "Скрытый B-ранг. Убил инспектора-убийцу Кан Тхэ Шика", jinwooPower: 490,
    headline: "ЧП В АССОЦИАЦИИ: Инспектор Отдела Надзора Кан Тхэ Шик погиб в D-вратах при загадочных обстоятельствах. Выжившие молчат.",
    altHeadline: "ТЕРРОР В D-ВРАТАХ: Инспектор Кан Тхэ Шик устроил бойню заключённых в рейде и скрылся в подполье — объявлен розыск!"
  },

  // === ЭПОХА II: ДНИ 25–65 ===
  {
    day: 27, id: "c_10", era: "era_2", tag: "МИР",
    jinwooStatus: "Вошёл во Врата Смены Класса (Крепость Рыцарей)", jinwooPower: 640,
    headline: "США: Охотник S-ранга Хван Дон Су из гильдии «Падальщики» запросил визу в Южную Корею по личным счётам.",
    altHeadline: "США: Хван Дон Су из гильдии «Падальщики» прибыл в Сеул, расследуя аномальную смерть корейских охотников."
  },
  {
    day: 31, id: "c_11", era: "era_2", tag: "КАНОН",
    jinwooStatus: "Победил Кроваво-Красного Командира Игриса!", jinwooPower: 890,
    headline: "МАГНИТНАЯ БУРЯ МАНЫ: Спутники зафиксировали мощнейший выброс тёмной энергии на окраине Сеула. Источник исчез за час.",
    altHeadline: "АНОМАЛИЯ: В промзоне Сеула проявилась пустая крепость багровых рыцарей и тут же схлопнулась, оставив след тёмной маны.",
    worldEffect: { id: "we_mana_storm", name: "Магнитная буря маны", days: 4, stoneDelta: 3500, desc: "Врата активнее, камни подорожали (+3 500 ₩)." }
  },
  {
    day: 36, id: "c_12", era: "era_2", tag: "КАНОН",
    jinwooStatus: "МОНАРХ ТЕНЕЙ (Пробудил Армию Теней и Игриса!)", jinwooPower: 1350,
    headline: "СЛУХИ ПОДПОЛЬЯ: Ночные охотники клянутся, что видели в разломах чёрных солдат с фиолетовыми глазами, подчиняющихся человеку.",
    altHeadline: "СЛУХИ ПОДПОЛЬЯ: После гибели Сон Джин-Ву по Сеулу ползут легенды о Втором Игроке, способном переписать законы Системы."
  },
  {
    day: 40, id: "c_13", era: "era_2", tag: "МИР",
    jinwooStatus: "Тайно тренирует теневых солдат в подземельях", jinwooPower: 1750,
    headline: "ЯПОНИЯ: Гильдия «Обнажённый Меч» Гото Рюдзи объявила о готовности «помочь» Корее с островом Чеджу.",
    altHeadline: "ЯПОНИЯ: Гильдия «Обнажённый Меч» Гото Рюдзи усиливает давление на Ассоциацию Кореи, требуя доли в рейде на Чеджу."
  },
  {
    day: 45, id: "c_14", era: "era_2", tag: "КАНОН",
    jinwooStatus: "Закрыл Красные Врата Белого Тигра (Убил Баруку и Танка)", jinwooPower: 2300,
    headline: "СЕНСАЦИЯ: Неизвестный охотник вывел выживших из Красных Врат гильдии «Белый Тигр». A-ранг Ким Чхоль числится пропавшим.",
    altHeadline: "ТРАГЕДИЯ «БЕЛОГО ТИГРА»: Отряд новобранцев Пэк Юн Хо полностью погиб в Красных Вратах Ледяных Эльфов!"
  },
  {
    day: 49, id: "c_15", era: "era_2", tag: "РЫНОК",
    jinwooStatus: "Штурмует нижние этажи Замка Демонов (Победил Цербера)", jinwooPower: 2900,
    headline: "Кризис лечебных зелий в Сеуле: из-за серии Красных Врат гильдии массово скупают эликсиры и камни возврата.",
    altHeadline: "Паника среди гильдий после гибели отряда «Белого Тигра»: цены на магические кристаллы резко выросли.",
    worldEffect: { id: "we_red_panic", name: "Лихорадка Красных Врат", days: 5, stoneDelta: 4200, desc: "Острый дефицит кристаллов (+4 200 ₩)." }
  },
  {
    day: 54, id: "c_16", era: "era_2", tag: "КАНОН",
    jinwooStatus: "Зачистил 75 этажей Замка Демонов (Вулкан и Метус повержены)", jinwooPower: 3800,
    headline: "Остров Чеджу: спутники зафиксировали крылатую особь муравьёв. Появились первые сообщения о монстрах у побережья Японии.",
    altHeadline: "Остров Чеджу: муравьи эволюционировали и обрели крылья. Береговая охрана Японии ввела режим тревоги."
  },
  {
    day: 59, id: "c_17", era: "era_2", tag: "КАНОН",
    jinwooStatus: "Прошёл повторную оценку — признан 10-м S-рангом Кореи!", jinwooPower: 5200,
    headline: "ЭКСТРЕННЫЙ ВЫПУСК: Прибор оценки маны сломался при замере! В Южной Корее появился 10-й охотник S-ранга — Сон Джин-Ву!",
    altHeadline: "АССОЦИАЦИЯ В ШОКЕ: Председатель Го Гун Хи заявил, что Корее критически не хватает нового S-ранга перед бурей на Чеджу."
  },
  {
    day: 63, id: "c_18", era: "era_2", tag: "КАНОН",
    jinwooStatus: "Спас ударный отряд гильдии «Охотники» от Высших Орков Каргалгана", jinwooPower: 6400,
    headline: "ШОК В ГИЛЬДИИ «ОХОТНИКИ»: A-врата оказались логовом Высших Орков. Сон Джин-Ву в одиночку спас всю элитную команду Сон Ки Хуна!",
    altHeadline: "РАЗГРОМ В A-ВРАТАХ: Второй отряд гильдии «Охотники» понёс тяжелейшие потери от шамана Высших Орков Каргалгана!"
  },

  // === ЭПОХА III: ДНИ 66–115 ===
  {
    day: 67, id: "c_19", era: "era_3", tag: "КАНОН",
    jinwooStatus: "Покорил 100-й этаж Замка Демонов (Победил Короля Демонов Барана!)", jinwooPower: 8200,
    headline: "Сенсация в медицине: в Сеуле зафиксирован случай необъяснимого полного исцеления от «Вечного Сна».",
    altHeadline: "Международная гильдия «Падальщики» (США) открыла филиал в Сеуле, переманивая сильнейших корейских A-охотников."
  },
  {
    day: 72, id: "c_20", era: "era_3", tag: "МИР",
    jinwooStatus: "Официально 10-й S-ранг Кореи. Отказывает топ-гильдиям.", jinwooPower: 9400,
    headline: "Товарищеский спарринг Кореи и Японии: японские S-ранги прибыли в Сеул для подготовки 4-го рейда на остров Чеджу.",
    altHeadline: "Японские S-ранги во главе с Гото Рюдзи прибыли в Сеул — их условия помощи Корее граничат с ультиматумом."
  },
  {
    day: 77, id: "c_21", era: "era_3", tag: "КАНОН",
    jinwooStatus: "ВМЕШАЛСЯ В РЕЙД НА ЧЕДЖУ — УНИЧТОЖИЛ КОРОЛЯ МУРАВЬЁВ БЕРУ!", jinwooPower: 13500,
    headline: "ПРЯМОЙ ЭФИР С ЧЕДЖУ: Король Муравьёв перебил японский авангард и ранил S-рангов Кореи, но Сон Джин-Ву сокрушил чудовище в одиночку!",
    altHeadline: "КАТАСТРОФА НА ЧЕДЖУ: Четвёртый рейд захлебнулся в крови! Гото Рюдзи погиб, выжившие корейские S-ранги чудом эвакуировались!",
    worldEffect: { id: "we_jeju_shock", name: "Шок после Острова Чеджу", days: 6, stoneDelta: 5000, desc: "Мировые рынки в панике, камни +5 000 ₩." }
  },
  {
    day: 82, id: "c_22", era: "era_3", tag: "МИР",
    jinwooStatus: "Мировая знаменитость. Обрёл тень генерала Беру.", jinwooPower: 15200,
    headline: "ЯПОНИЯ В КРИЗИСЕ: После гибели половины S-рангов на Чеджу гильдия «Обнажённый Меч» рухнула. Врата по всей Японии остаются без защиты.",
    altHeadline: "ЯПОНИЯ В КРИЗИСЕ: После провала на Чеджу «Обнажённый Меч» распадается — Азия срочно ищет нового лидера среди охотников."
  },
  {
    day: 86, id: "c_23", era: "era_3", tag: "КАНОН",
    jinwooStatus: "Основывает собственную гильдию «Аджин» с Ю Джин Хо", jinwooPower: 16800,
    headline: "НОВАЯ СИЛА В КОРЕЕ: Сон Джин-Ву отклонил предложения всех гильдий и США, подав заявку на создание гильдии «Аджин».",
    altHeadline: "ПЕРЕДЕЛ В КОРЕЕ: После потерь на Чеджу гильдия «Охотники» теряет монополию — наверх рвутся новые независимые гильдии."
  },
  {
    day: 91, id: "c_24", era: "era_3", tag: "КАНОН",
    jinwooStatus: "Закрыл школьный прорыв Орков, спасая сестру", jinwooPower: 18400,
    headline: "ПРОРЫВ В ШКОЛЕ СЕУЛА: Врата открылись прямо в учебном здании! Орки были перебиты до прибытия полиции.",
    altHeadline: "ПРОРЫВ В ШКОЛЕ СЕУЛА: Ассоциация ввела комендантский час для незарегистрированных охотников после нападения орков в жилом квартале."
  },
  {
    day: 96, id: "c_25", era: "era_3", tag: "МИР",
    jinwooStatus: "Получил Чёрный Ключ от Храма Картенона", jinwooPower: 20500,
    headline: "Бюро Охотников США (ФБР) тайно пригласило в Корею Норму Сельнер («Улучшительницу») для вербовки элитных S-рангов.",
    altHeadline: "Бюро Охотников США направило в Сеул агентов и «Улучшительницу» Норму Сельнер — они ищут загадочного Второго Игрока."
  },
  {
    day: 102, id: "c_26", era: "era_3", tag: "КАНОН",
    jinwooStatus: "Вернулся в Двойное Подземелье и разгромил Архитектора Системы!", jinwooPower: 25000,
    headline: "ТАЙНА КАРТЕНОНА: Повторное появление Двойного Подземелья потрясло Сеул. Неизвестная сила разорвала барьер изнутри.",
    altHeadline: "АНОМАЛИЯ КАРТЕНОНА: Древний храм вновь материализовался в Сеуле — датчики Системы гудят, призывая Второго Игрока."
  },
  {
    day: 108, id: "c_27", era: "era_3", tag: "ЭКОНОМИКА",
    jinwooStatus: "Обрёл Чёрное Сердце — безграничный резерв маны", jinwooPower: 28500,
    headline: "Мировой саммит гильдий в Вашингтоне: Китай, США и Европа создают единый реестр охотников Национального уровня.",
    altHeadline: "Мировой саммит в Вашингтоне: крупнейшие державы обсуждают угрозу гигантских S-врат в Тихом океане.",
    worldEffect: { id: "we_summit_grants", name: "Субсидии Мирового Саммита", days: 5, stoneDelta: 2600, desc: "Биржа стабилизировалась (+2 600 ₩/камень)." }
  },
  {
    day: 114, id: "c_28", era: "era_3", tag: "ТРЕВОГА",
    jinwooStatus: "Готовится к экспедиции в Токио", jinwooPower: 31000,
    headline: "МОЛНИЯ ИЗ ЯПОНИИ: В центре Токио открылись колоссальные S-врата высотой с небоскрёб! Японское правительство просит помощи у всего мира.",
    altHeadline: "МОЛНИЯ ИЗ ЯПОНИИ: Гигантские S-врата разорвали небо над Токио! Мир замер в ожидании катастрофы."
  },

  // === ЭПОХА IV: ДНИ 116–165 ===
  {
    day: 118, id: "c_29", era: "era_4", tag: "КАНОН",
    jinwooStatus: "Вошёл в Токийские Врата и поверг Монарха Начала Легию!", jinwooPower: 38000,
    headline: "ЧУДО В ТОКИО: Охотник Юрий Орлов пал, пытаясь удержать барьер, но Сон Джин-Ву вошёл внутрь и уничтожил армию Гигантов и их Короля!",
    altHeadline: "ПАДЕНИЕ ТОКИО: Юрий Орлов погиб при прорыве Гигантских Врат! Десятки гигантов разрушают побережье Японии — Азия в огне!",
    worldEffect: { id: "we_tokyo_fall", name: "Токийский кризис маны", days: 6, stoneDelta: 5500, desc: "Кристаллы на вес золота (+5 500 ₩)." }
  },
  {
    day: 124, id: "c_30", era: "era_4", tag: "КАНОН",
    jinwooStatus: "Признан охотником уровня Национальной Власти", jinwooPower: 43000,
    headline: "ШОК В США: Охотник Национального уровня Кристофер Рид сожжён заживо в своём особняке тремя неизвестными монстрами в облике людей!",
    altHeadline: "ШОК В США: Охотник Национального уровня Кристофер Рид убит таинственными Монархами — ФБР вводит высший уровень угрозы!"
  },
  {
    day: 130, id: "c_31", era: "era_4", tag: "МИР",
    jinwooStatus: "Прибыл на Международную Конференцию Гильдий в США", jinwooPower: 47000,
    headline: "МЕЖДУНАРОДНАЯ КОНФЕРЕНЦИЯ В США: Все пять выживших охотников Национального уровня и главы топ-гильдий съехались на экстренный совет.",
    altHeadline: "КОНФЕРЕНЦИЯ В США: Лидеры мировых гильдий спорят о том, кто способен заменить павшего Кристофера Рида."
  },
  {
    day: 136, id: "c_32", era: "era_4", tag: "КАНОН",
    jinwooStatus: "Разгромил гильдию «Падальщики» и самого Томаса Андре!", jinwooPower: 55000,
    headline: "БИТВА ТИТАНОВ В АМЕРИКЕ: Сон Джин-Ву в одиночку разгромил всю гильдию «Падальщики» и победил Томаса Андре в честном бою!",
    altHeadline: "КОНФЛИКТ ГИГАНТОВ: Томас Андре и Лю Чжигэн обменялись резкими угрозами на саммите — мировой альянс трещит по швам."
  },
  {
    day: 142, id: "c_33", era: "era_4", tag: "КАНОН",
    jinwooStatus: "Клянётся отомстить Ледяному Монарху за Председателя", jinwooPower: 61000,
    headline: "НАЦИОНАЛЬНЫЙ ТРАУР В КОРЕЕ: Ледяной Монарх вторгся прямо в кабинет Ассоциации. Председатель Го Гун Хи героически погиб в бою.",
    altHeadline: "НАЦИОНАЛЬНЫЙ ТРАУР В КОРЕЕ: Неизвестный Ледяной Монарх атаковал штаб Ассоциации! Председатель Го Гун Хи пал, защищая Сеул."
  },
  {
    day: 148, id: "c_34", era: "era_4", tag: "ТРЕВОГА",
    jinwooStatus: "Охотится на Монархов, защищая Томаса Андре и Леннарта Нирманна", jinwooPower: 69000,
    headline: "БОЙНЯ В СЕУЛЕ: Трое Монархов (Зверей, Льда и Чумы) устроили засаду в центре города! Небо над Каннамом разорвано молниями.",
    altHeadline: "БОЙНЯ В СЕУЛЕ: Монархи Зверей и Льда вышли в центр мегаполиса! Гильдии Кореи несут колоссальные потери, сдерживая прорыв.",
    worldEffect: { id: "we_monarch_siege", name: "Осада Монархов", days: 7, stoneDelta: 6500, desc: "Военное положение: камни +6 500 ₩." }
  },
  {
    day: 155, id: "c_35", era: "era_4", tag: "КАНОН",
    jinwooStatus: "ИСТИННЫЙ МОНАРХ ТЕНЕЙ (Полное пробуждение Ашборна!)", jinwooPower: 85000,
    headline: "ЧЁРНОЕ СОЛНЦЕ НАД СЕУЛОМ: Монархи Чумы, Зверей и Льда уничтожены! Гигантская волна фиолетовой маны накрыла всю Корею.",
    altHeadline: "ТЕМНЕЮЩЕЕ НЕБО: Из-за гибели Монарха Теней в прошлом баланс сил рухнул — Монархи Хаоса ускоряют вторжение на Землю!"
  },
  {
    day: 162, id: "c_36", era: "era_4", tag: "КАТАСТРОФА",
    jinwooStatus: "Созывает все армии Земли перед приходом Антареса", jinwooPower: 96000,
    headline: "ВОСЕМЬ ГИГАНТСКИХ ВРАТ В НЕБЕ: По всему земному шару одновременно зависли колоссальные разломы. Население эвакуируется в убежища.",
    altHeadline: "ВОСЕМЬ ГИГАНТСКИХ ВРАТ В НЕБЕ: Небо над всеми континентами раскололось! Правительства передают власть сильнейшим охотникам."
  },

  // === ЭПОХА V: ДНИ 166–220+ ===
  {
    day: 168, id: "c_37", era: "era_5", tag: "КАНОН",
    jinwooStatus: "Армия Беллиона (100 000 теней) прибыла из разлома Сеула!", jinwooPower: 112000,
    headline: "ИЗ ВРАТ СЕУЛА ВЫШЛА АРМИЯ ТЕНЕЙ: Но они не атакуют людей — стотысячный легион преклонил колено перед своим Повелителем!",
    altHeadline: "ИЗ ВРАТ СЕУЛА ВЫРВАЛИСЬ ТЕНЕВЫЕ ЛЕГИОНЫ БЕЗ ХОЗЯИНА: Оставшись без Монарха, древние воины ищут того, кто несёт Ядро Системы!"
  },
  {
    day: 175, id: "c_38", era: "era_5", tag: "КАТАСТРОФА",
    jinwooStatus: "Встречает авангард Драконов Разрушения в Канаде", jinwooPower: 125000,
    headline: "ПАДЕНИЕ КАНАДЫ: Из северных Врат хлынули миллионы Драконов и гигантов Антареса. Весь мир вступает в Последнюю Войну.",
    altHeadline: "ПАДЕНИЕ КАНАДЫ: Армия Драконов Антареса выжгла северный фронт. Томас Андре и Лю Чжигэн держат последнюю линию обороны.",
    worldEffect: { id: "we_final_war", name: "Последняя Война Человечества", days: 10, stoneDelta: 8000, desc: "Тотальная мобилизация: камни +8 000 ₩." }
  },
  {
    day: 184, id: "c_39", era: "era_5", tag: "КАНОН",
    jinwooStatus: "Сражается с Антаресом, Монархом Разрушения, на острове в океане", jinwooPower: 145000,
    headline: "ГРОМ НАД ОКЕАНОМ: Спутники зафиксировали столкновение двух божественных сущностей. Землетрясения ощущаются от Сеула до Нью-Йорка!",
    altHeadline: "ОГНЕННЫЙ ГОРИЗОНТ: Антарес приближается к Корейскому полуострову — только Второй Игрок способен остановить Короля Драконов!"
  },
  {
    day: 192, id: "c_40", era: "era_5", tag: "МИР",
    jinwooStatus: "Одолел Антареса при помощи Правителей Небес", jinwooPower: 160000,
    headline: "ПЕРЕЛОМ В ВОЙНЕ: Небесные Правители спустились через золотые врата, добивая остатки армий Хаоса. Человечество выстояло!",
    altHeadline: "РЕШАЮЩИЙ ЧАС: Правители Небес вступили в войну на стороне выживших гильдий — судьба планеты висит на волоске."
  },
  {
    day: 200, id: "c_41", era: "era_5", tag: "ЭПИЛОГ",
    jinwooStatus: "Отказался от Чаши Перерождения — остался в этом мире", jinwooPower: 175000,
    headline: "ДЕНЬ 200 — НОВАЯ ЭРА: Мир начинает восстанавливаться после Войны Монархов, но Врата не исчезли. Начинается эпоха Империй Охотников!",
    altHeadline: "ДЕНЬ 200 — ЭРА ВТОРОГО ИГРОКА: Канон навсегда изменён. Старый порядок пал — теперь историю Сеула и мира пишешь только ты!"
  },
  {
    day: 208, id: "c_42", era: "era_5", tag: "МИР",
    jinwooStatus: "Патрулирует внешние разломы измерений", jinwooPower: 185000,
    headline: "Ассоциация Охотников реформирована в Мировой Совет Безопасности. Ветераны войны получают беспрецедентные привилегии.",
    altHeadline: "Мировой Совет Охотников ищет новых лидеров: бывшие супергильдии ослаблены и готовы к переделу сфер влияния."
  },
  {
    day: 214, id: "c_43", era: "era_5", tag: "РЫНОК",
    jinwooStatus: "Исследует глубинные пространственные трещины", jinwooPower: 195000,
    headline: "Эпоха Реконструкции: цены на высокоранговые артефакты и магические кристаллы вышли на исторический максимум.",
    altHeadline: "Эпоха Реконструкции: чёрный и белый рынки Сеула захлёстывает золотая лихорадка кристаллов.",
    worldEffect: { id: "we_gold_rush", name: "Золотая лихорадка кристаллов", days: 7, stoneDelta: 6000, desc: "Сверхвысокий спрос на камни (+6 000 ₩)." }
  },
  {
    day: 220, id: "c_44", era: "era_5", tag: "ЛЕГЕНДА",
    jinwooStatus: "Страж Границы Миров", jinwooPower: 210000,
    headline: "ЛЕТОПИСЬ ЧЕЛОВЕЧЕСТВА: Имена сильнейших охотников высечены на Монументе Сеула. Но из глубин космоса уже тянутся Внешние Боги...",
    altHeadline: "ЛЕТОПИСЬ ВТОРОГО ИГРОКА: Твоё имя стало символом страха и надежды по всей планете. Из пустоты космоса приближаются новые разломы..."
  }
];

// Процедурные сводки между ключевыми датами (чтобы мир жил постоянно, даже после 220 дня!)
window.SL.data.periodicNewsPool = [
  { tag: "СЕУЛ", text: "Гильдия «Охотники» закрыла сложные B-врата в Каннаме без потерь. Акции гильдии выросли.", stoneDelta: 800 },
  { tag: "РЫНОК", text: "Аналитики биржи маны прогнозируют рост спроса на кристаллы из-за осенних пиков разломов.", stoneDelta: 1800 },
  { tag: "РЫНОК", text: "Крупная партия кристаллов из Китая временно сбила цены на бирже Сеула.", stoneDelta: -1600 },
  { tag: "ПОДПОЛЬЕ", text: "На Чёрном Рынке Хондэ вспыхнула перестрелка между скупщиками проклятых артефактов.", stoneDelta: 0 },
  { tag: "МИР", text: "В Европе закрыты двойные A-врата: гильдия «Рыцари Рихтера» потеряла трёх разведчиков.", stoneDelta: 1200 },
  { tag: "МИР", text: "СМИ обсуждают рост числа одиночек, пытающихся прорваться в рейтинги Кореи.", stoneDelta: 0 },
  { tag: "АССОЦИАЦИЯ", text: "Ассоциация Охотников напомнила о запрете на одиночные походы во Врата выше E-ранга.", stoneDelta: 0 },
  { tag: "СЛУХИ", text: "Наёмники в таверне Мапо спорят, кто из топ-10 Кореи первым возьмёт новые SS-врата.", stoneDelta: 900 }
];

SL.core.chronicle = {
  filter: "all", // all | canon | personal

  getCurrentEra: function(day) {
    var d = day || 1;
    var eras = SL.data.worldEras || [];
    for (var i = 0; i < eras.length; i++) {
      if (d >= eras[i].minDay && d <= eras[i].maxDay) return eras[i];
    }
    return eras[eras.length - 1];
  },

  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.activeWorldEffect === "undefined") s.activeWorldEffect = null;
    if (typeof s.lastPeriodicNewsDay !== "number") s.lastPeriodicNewsDay = 0;
  },

  tickWorldEffect: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.activeWorldEffect) {
      s.activeWorldEffect.daysLeft -= 1;
      if (s.activeWorldEffect.daysLeft <= 0) {
        var oldName = s.activeWorldEffect.name;
        s.activeWorldEffect = null;
        SL.core.state.addLog("neutral", "Мировой эффект «" + oldName + "» завершился.");
      }
    }
    // Каждые 4 дня, если нет крупного канонического события, добавляем живую сводку города/мира
    var hasTodayCanon = SL.data.canonTimeline.some(function(ev) { return ev.day === s.day; });
    if (!hasTodayCanon && s.day > 1 && (s.day - s.lastPeriodicNewsDay >= 4)) {
      s.lastPeriodicNewsDay = s.day;
      var pool = SL.data.periodicNewsPool;
      var pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick.stoneDelta) {
        s.stonePrice = Math.max(10500, Math.min(55000, s.stonePrice + pick.stoneDelta));
      }
      s.news.unshift({ day: s.day, tag: pick.tag, kind: "world", headline: pick.text });
      if (s.news.length > 80) s.news.pop();
    }
  },

  setFilter: function(f) {
    this.filter = f;
    SL.ui.render();
  },

  renderChronicleTab: function() {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var era = this.getCurrentEra(s.day);
    var jw = SL.core.world.getCurrentJinWoo();
    var myP = SL.core.state.getPowerRating();
    var totalMilestones = SL.data.canonTimeline.length;
    var reachedCount = SL.data.canonTimeline.filter(function(ev) { return s.day >= ev.day; }).length;
    var nextEv = SL.data.canonTimeline.find(function(ev) { return ev.day > s.day; });

    var effCard = s.activeWorldEffect
      ? '<div class="card card-danger row-between" style="font-size:11.5px;"><span>🌐 <b>Эффект мира:</b> ' + s.activeWorldEffect.name + ' (' + s.activeWorldEffect.desc + ')</span><span class="pill pill-danger">' + s.activeWorldEffect.daysLeft + ' дн.</span></div>'
      : '';

    var eraCard = '<div class="sys-panel pad stack" style="border-color:var(--accent);">' +
      '<div class="sys-title"><span>[ ' + era.name + ' ]</span><span class="pill">День ' + s.day + ' • Вехи ' + reachedCount + '/' + totalMilestones + '</span></div>' +
      '<div class="txt-dim" style="font-size:11.5px;">' + era.desc + '</div>' +
      (nextEv ? '<div class="txt-accent" style="font-size:11px;">⏳ Следующий переломный день мира: <b>День ' + nextEv.day + '</b> (через ' + (nextEv.day - s.day) + ' дн.)</div>' : '<div class="txt-gold" style="font-size:11px;">✦ Все 44 канонические вехи пройдены — мир вошёл в открытую бесконечную Эру!</div>') +
      effCard +
    '</div>';

    var jwCard = '<div class="sys-panel pad stack card-violet">' +
      '<div class="sys-title"><span>[ ' + (s.jinwooDead ? "АЛЬТЕРНАТИВНЫЙ КАНОН (ДЖИН-ВУ МЁРТВ)" : "СОН ДЖИН-ВУ") + ' ]</span>' +
      '<button class="btn btn-violet" style="width:auto;padding:4px 9px;font-size:10.5px;" onclick="SL.ui.showHunterDossier(\'kr_jinwoo\')">Досье ▸</button></div>' +
      '<div style="font-size:12.5px;"><b>Статус:</b> ' + jw.jinwooStatus + '</div>' +
      '<div class="row-between txt-dim" style="font-size:12px;"><span>Сила Джин-Ву: <b class="txt-danger">' + (jw.jinwooPower || 0).toLocaleString("ru-RU") + '</b></span><span>Твоя сила: <b class="txt-accent">' + myP.toLocaleString("ru-RU") + '</b></span></div>' +
    '</div>';

    var flt = this.filter;
    var fChips = [
      { id: "all", lbl: "Все сводки (" + s.news.length + ")" },
      { id: "canon", lbl: "📜 Вехи мира" },
      { id: "personal", lbl: "★ Твои деяния" }
    ].map(function(c) {
      return '<button class="chip ' + (flt === c.id ? "active" : "") + '" onclick="SL.core.chronicle.setFilter(\'' + c.id + '\')">' + c.lbl + '</button>';
    }).join("");

    var filteredNews = s.news.filter(function(n) {
      if (flt === "canon") return n.kind === "canon" || n.kind === "world" || !!n.tag;
      if (flt === "personal") return !n.kind || n.kind === "personal";
      return true;
    }).slice(0, 30);

    var newsHtml = !filteredNews.length
      ? '<div class="card txt-dim" style="font-size:11.5px;">Записей в этой категории пока нет.</div>'
      : filteredNews.map(function(n) {
        var tagBadge = n.tag ? '<span class="pill ' + (n.tag === "КАТАСТРОФА" || n.tag === "ТРЕВОГА" ? "pill-danger" : (n.tag === "КАНОН" ? "pill-violet" : "pill-gold")) + '">' + n.tag + '</span>' : '<span class="pill">СВОДКА</span>';
        return '<div class="card" style="font-size:11.5px;">' +
          '<div class="row-between"><span class="pill">ДЕНЬ ' + n.day + '</span>' + tagBadge + '</div>' +
          '<div style="margin-top:5px;">' + n.headline + '</div>' +
        '</div>';
      }).join("");

    return eraCard + jwCard +
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ЛЕТОПИСЬ МИРА ]</span></div>' +
        '<div class="chip-row">' + fChips + '</div>' +
        '<div class="stack">' + newsHtml + '</div>' +
      '</div>';
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ХРОНОЛОГИИ В ДВИЖОК (v0.5.0)
// ==========================================
(function() {
  // 1. Обновляем checkCanonEvents для поддержки 44 вех, альтернативной истории и мировых эффектов!
  SL.core.world.checkCanonEvents = function() {
    var s = SL.core.state.run;
    if (!s) return;
    SL.core.chronicle.ensureFields(s);
    SL.data.canonTimeline.forEach(function(ev) {
      if (s.day >= ev.day && s.triggeredCanon.indexOf(ev.id) === -1) {
        s.triggeredCanon.push(ev.id);
        var text = (s.jinwooDead && ev.altHeadline) ? ev.altHeadline : ev.headline;
        var tag = (s.jinwooDead && ev.tag === "КАНОН") ? "АЛЬТ-КАНОН" : (ev.tag || "МИР");
        s.news.unshift({
          day: s.day,
          tag: tag,
          kind: "canon",
          headline: text,
          jinwooStatus: s.jinwooDead ? "☠ Убит Вторым Игроком" : ev.jinwooStatus
        });
        if (s.news.length > 80) s.news.pop();
        SL.core.state.addLog("sys", "ХРОНИКА ДНЯ " + s.day + " [" + tag + "]: " + text);

        if (ev.worldEffect) {
          var we = ev.worldEffect;
          if (we.stoneDelta) {
            s.stonePrice = Math.max(10500, Math.min(55000, s.stonePrice + we.stoneDelta));
          }
          s.activeWorldEffect = {
            id: we.id, name: we.name, desc: we.desc, daysLeft: we.days || 4
          };
          SL.core.state.addLog("warn", "🌐 МИРОВОЙ ЭФФЕКТ: " + we.name + " — " + we.desc);
        }
      }
    });
  };

  // 2. Авто-обновление getCurrentJinWoo под новую шкалу (до 220 дня, S-ранг с 59 дня!)
  SL.core.world.getCurrentJinWoo = function() {
    var s = SL.core.state.run;
    if (s && s.jinwooDead) return { jinwooStatus: "☠ УБИТ ВТОРЫМ ИГРОКОМ (Альтернативный канон!)", jinwooPower: 0 };
    var cur = SL.data.canonTimeline[0];
    if (!s) return cur;
    SL.data.canonTimeline.forEach(function(ev) { if (s.day >= ev.day) cur = ev; });
    return cur;
  };

  // 3. Миграция: подтягиваем новые хронологические вехи для старых сохранений и версию 0.5.0
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.chronicle.ensureFields(s);
    s.version = "0.5.0";
    // Заселяем прошедшие вехи в triggeredCanon тихо, если игрок загрузил старый сейв на позднем дне
    SL.data.canonTimeline.forEach(function(ev) {
      if (s.day > ev.day && s.triggeredCanon.indexOf(ev.id) === -1) {
        s.triggeredCanon.push(ev.id);
      }
    });
    return s;
  };

  // 4. Ежедневный тик мировых эффектов и периодических сводок
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.chronicle.tickWorldEffect();
    }
  };

  // 5. Подмена подвкладки 📜 Хроника на расширенный вид + плашка Эпохи/Эффекта в Сеуле
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    if (this.worldTab === "canon") {
      var s = SL.core.state.run;
      var crisisDot = (s && s.worldCrisis) ? " 🚨" : "";
      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "my_party", lbl: "👥 Отряд (" + (1 + SL.core.world.getPartyMembers().length) + "/8)" },
        { id: "npcs", lbl: "🤝 Биржа NPC" },
        { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
        { id: "world_hunters", lbl: "🏆 Топ Мира" },
        { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
        { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
        { id: "canon", lbl: "📜 Хроника" }
      ].map(function(t) {
        return '<button class="chip ' + (SL.ui.worldTab === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>';
      }).join("");
      var era = SL.core.chronicle.getCurrentEra(s.day);
      return this.renderBanner("guild_district.jpg", "city", era.name.toUpperCase(), "Хронология Мира Охотников", "День " + s.day + " • 44 канонические и альтернативные вехи") +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + SL.core.chronicle.renderChronicleTab() + '</div>';
    }
    return origTabWorld.call(this);
  };

  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (s && s.activeWorldEffect) {
      var effBar = '<div class="card row-between" style="border-color:var(--gold);background:rgba(251,191,36,0.08);font-size:11.5px;cursor:pointer;" onclick="SL.ui.worldTab=\'canon\';SL.ui.goTab(\'world\')">' +
        '<span>🌐 <b>' + s.activeWorldEffect.name + ':</b> ' + s.activeWorldEffect.desc + '</span>' +
        '<span class="pill pill-gold">' + s.activeWorldEffect.daysLeft + ' дн.</span></div>';
      html = html.replace('<div class="sys-panel pad stack">', effBar + '<div class="sys-panel pad stack">');
    }
    return html;
  };

  // 6. Обновляем подзаголовок Главного Меню
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.4.0 ФИНАЛ • Мировые Кризисы, Войны Гильдий, Сюжет Джин-Ву и Отряд 8 vs Орды",
      "v0.5.0 (Этап 1/15) • 44 вехи Хронологии, 5 Эпох и Живые эффекты мира"
    );
  };
})();
