window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3 (v0.9.2): ЗОЛОТОЙ МАГАЗИН СИСТЕМЫ (120 ЭКСКЛЮЗИВОВ SOLO LEVELING)
// + 7-ДНЕВНЫЙ АУКЦИОН ИГРОКА (НЕТ ПРЯМОЙ ПРОДАЖИ ЗА ВОНЫ!)
// 1. 120 уникальных предметов из мира Solo Leveling (6 категорий × 20 предметов)
//    покупаются ИСКЛЮЧИТЕЛЬНО за Золото Системы (🪙) по высоким ценам (650 – 68 000 🪙)
// 2. 5 выделенных слотов Системного Арсенала (Оружие, Броня, 2 Реликвии/Руны, Трофей)
//    + 20 мощных расходуемых Эликсиров Системы (Святая Вода Жизни, Кровь Касаки и др.)
// 3. Прямая продажа за Воны УБРАНА — любой системный предмет можно выставить на
//    7-дневный Аукцион Охотников Сеула (3 стратегии цены, живые ставки гильдий и
//    S-рангов каждый день, выкуп через неделю или возврат лота!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.2";
}

// ==========================================
// 1. БАЗА ИЗ 120 УНИКАЛЬНЫХ ПРЕДМЕТОВ SOLO LEVELING (6 КАТЕГОРИЙ × 20 ШТ.)
// ==========================================
(function() {
  // Формат записи: [id, cat, rank, ico, name, goldCost, modsOrUse, desc]
  // Категории: weapon | armor | relic | rune | elixir | trophy
  var RAW_ITEMS = [
    // === 1. ОРУЖИЕ СИСТЕМЫ (20 ШТ.) ===
    ["gs_w01","weapon","C","🗡️","Сломанный Клинок Картенона",700,{atkPct:5,crit:3},"Осколок меча из Храма Статуй, пропитанный остаточной маной."],
    ["gs_w02","weapon","C","⚔️","Стальной Кинжал Ликана",950,{atkPct:6,agi:2},"Лёгкий клинок из клыка стального волка-ликана."],
    ["gs_w03","weapon","C","🗡️","Ядовитый Клык Касаки",1350,{atkPct:8,crit:5},"Канонический кинжал из клыка Синего Змея. Парализует и травит."],
    ["gs_w04","weapon","B","⚔️","Клинок Арахнида-Стража",1950,{atkPct:10,agi:3},"Выкован из хитина гигантского паука С-ранговых Врат."],
    ["gs_w05","weapon","B","🗡️","Убийца Рыцарей (Knight Killer)",2600,{atkPct:12,crit:6,str:3},"Легендарный кинжал против тяжелобронированных рыцарей."],
    ["gs_w06","weapon","B","⚔️","Меч Огненного Цербера",3100,{atkPct:13,str:4},"Опалённый адским пламенем клинок стража врат Замка Демонов."],
    ["gs_w07","weapon","B","🗡️","Кинжал Ледяного Эльфа",3600,{atkPct:14,agi:5,crit:6},"Холодное лезвие Красных Врат, режущее броню на морозе."],
    ["gs_w08","weapon","A","⚔️","Кинжал Баруки (Танто)",5200,{atkPct:17,agi:7,crit:8},"Оружие правителя Ледяных Эльфов. Невероятная лёгкость и скорость."],
    ["gs_w09","weapon","A","🪓","Секира Вождя Высших Орков",6100,{atkPct:19,str:8},"Тяжёлый топор, способный рассечь колонну одним ударом."],
    ["gs_w10","weapon","A","🦯","Посох Шамана Каргалгана",6800,{magicPct:22,int:9,mpPct:10},"Усиливает заклинания проклятия, огня и гравитации."],
    ["gs_w11","weapon","A","⚔️","Багровый Двуручник Игриса",7800,{atkPct:21,str:7,crit:9},"Тяжёлый рыцарский меч Кроваво-Красного Командира."],
    ["gs_w12","weapon","A","🗡️","Когти Муравья-Стража Чеджу",8900,{atkPct:22,agi:8,lifesteal:0.04},"Зазубренные хитиновые лезвия острова Чеджудо."],
    ["gs_w13","weapon","S","🗡️","Кинжалы Короля Демонов (Баран)",14500,{atkPct:28,agi:11,crit:12},"Парные клинки Белого Пламени с молниевым разрядом."],
    ["gs_w14","weapon","S","⚔️","Длинный Меч Белого Пламени",16800,{atkPct:26,magicPct:20,str:9},"Выпускает волну белых молний Короля Демонов."],
    ["gs_w15","weapon","S","🗡️","Жало Короля Муравьёв (Беру)",19500,{atkPct:30,agi:13,lifesteal:0.06},"Абсолютная скорость хищника с вампиризмом эссенции."],
    ["gs_w16","weapon","S","⚔️","Святой Клинок Статуи Архитектора",22500,{atkPct:31,magicPct:24,per:10},"Оружие из чистого золотого сплава создателя Системы."],
    ["gs_w17","weapon","S","🔱","Трезубец Гигантов Токио",25000,{atkPct:33,str:14,hpPct:10},"Колоссальное оружие гигантов из S-Врат Японии."],
    ["gs_w18","weapon","SS","🗡️","Гнев Камиша (Пара Клинков)",42000,{atkPct:44,agi:16,crit:18,per:12},"Сильнейшие кинжалы человечества из клыков величайшего дракона!"],
    ["gs_w19","weapon","SS","⚔️","Копьё Правителя Света",52000,{atkPct:46,magicPct:38,crit:16,def:25},"Небесное копьё Фрагмента Сияющего Света, разрывающее тьму."],
    ["gs_w20","weapon","SS","🔥","Клинок Разрушения Антареса",66000,{atkPct:55,magicPct:45,crit:22,lifesteal:0.08},"Эхо пламени Короля Драконов — вершина арсенала Системы!"],

    // === 2. БРОНЯ И ПЛАЩИ СИСТЕМЫ (20 ШТ.) ===
    ["gs_a01","armor","C","🛡️","Кожаный Жилет Скрытности",680,{def:10,dodge:3},"Бесшумная экипировка разведчиков первых Врат."],
    ["gs_a02","armor","C","🥾","Сапоги Прыжка Ликана",920,{def:12,agi:3,dodge:4},"Ускоряют рывок и смягчают падения в подземелье."],
    ["gs_a03","armor","C","🧤","Перчатки Железной Хватки",1250,{def:14,str:3,atkPct:3},"Не дают оружию выскользнуть даже под ударом босса."],
    ["gs_a04","armor","B","🛡️","Нагрудник Каменного Голема",1850,{def:22,vit:4,hpPct:6},"Высечен из живого базальта големов B-Врат."],
    ["gs_a05","armor","B","🧥","Плащ Теней Красного Рыцаря",2450,{def:24,dodge:6,agi:4},"Алый плащ, сбивающий прицел вражеских лучников."],
    ["gs_a06","armor","B","⛑️","Шлем Командира Стражи",3000,{def:28,vit:5,hpPct:8},"Защищает разум от страха и ментальных проклятий."],
    ["gs_a07","armor","B","🛡️","Панцирь Высшего Орка",3650,{def:32,str:5,hpPct:9},"Костяная броня элитной гвардии Врат Охотников."],
    ["gs_a08","armor","A","⛑️","Шлем Кроваво-Красного Игриса",5100,{def:38,str:6,vit:6,hpPct:11},"Канонический шлем рыцаря с длинным алым гребнем."],
    ["gs_a09","armor","A","🛡️","Кираса Железного Тела (Айрон)",5900,{def:46,vit:8,hpPct:14},"Сверхпрочная броня для тех, кто стоит на первой линии."],
    ["gs_a10","armor","A","🧥","Шуба Морозного Барса",6700,{def:40,dodge:9,agi:7,mpPct:8},"Холодный плащ из Красных Врат, дарующий лёгкость."],
    ["gs_a11","armor","A","🛡️","Латы Демонического Клана Радис",7900,{def:50,str:7,atkPct:8,hpPct:12},"Тёмная броня аристократов нижних этажей Замка Демонов."],
    ["gs_a12","armor","A","🧥","Мантия Архимага Замка Демонов",9100,{def:42,int:11,magicPct:14,mpPct:16},"Ткань, впитывающая ману из воздуха при каждом заклинании."],
    ["gs_a13","armor","S","🛡️","Хитиновый Доспех Короля Муравьёв",14200,{def:64,agi:10,hpPct:16,dodge:8},"Легчайший, но прочнее титана — трофей острова Чеджудо."],
    ["gs_a14","armor","S","🧥","Плащ Короля Демонов Барана",16900,{def:60,magicPct:18,atkPct:12,mpPct:18},"Искрит белыми молниями при каждом движении владельца."],
    ["gs_a15","armor","S","🛡️","Доспех Гиганта-Стража",19800,{def:76,vit:14,hpPct:22},"Монолитные пластины, выдерживающие обвал подземелья."],
    ["gs_a16","armor","S","🛡️","Броня из Чешуи Камиша",23500,{def:86,vit:15,hpPct:24,atkPct:10},"Огнеупорная драконья чешуя — гордость гильдий S-ранга."],
    ["gs_a17","armor","S","🧥","Облачение Архитектора Системы",26000,{def:78,int:16,magicPct:22,mpPct:24},"Золото-лазурная мантия с рунами мироздания."],
    ["gs_a18","armor","SS","🧥","Плащ Монарха Теней",41000,{def:96,dodge:16,atkPct:18,magicPct:18,hpPct:24},"Соткан из чистой бездны — частично растворяет удары врагов."],
    ["gs_a19","armor","SS","🛡️","Эгида Небесных Правителей",53000,{def:118,vit:20,hpPct:32,mpPct:22},"Несокрушимая сияющая броня защитников Вселенной."],
    ["gs_a20","armor","SS","🔥","Доспех Драконьего Императора",65000,{def:132,str:20,vit:20,hpPct:35,atkPct:22},"Абсолютная броня, рождённая в сердце пламени Антареса."],

    // === 3. КОЛЬЦА, АМУЛЕТЫ И РЕЛИКВИИ (20 ШТ.) ===
    ["gs_r01","relic","C","💍","Кольцо Новичка Системы",650,{per:3,crit:3},"Первое кольцо, дарующее острое зрение в темноте Врат."],
    ["gs_r02","relic","C","📿","Оберег из Зуба Гоблина",880,{goldPct:8,agi:2},"Притягивает мелкую добычу и усиливает чутьё на монеты."],
    ["gs_r03","relic","C","📿","Ожерелье Хранителя Врат",1300,{agi:4,per:4,dodge:3},"Трофей Цербера — ускоряет реакцию на смертельные выпады."],
    ["gs_r04","relic","B","💍","Перстень Ядовитого Клыка",1900,{atkPct:6,crit:5,lifesteal:0.03},"Капает невидимым ядом на каждый удар владельца."],
    ["gs_r05","relic","B","🔮","Малая Сфера Маны",2500,{int:5,mpPct:12,magicPct:8},"Кристальный шар, расширяющий сосуд маны охотника."],
    ["gs_r06","relic","B","📿","Амулет Огненного Сердца",3150,{str:5,vit:5,hpPct:9},"Согревает кровь даже в ледяных Красных Вратах."],
    ["gs_r07","relic","B","💍","Кольцо Сталкера Подземелий",3700,{per:7,crit:7,goldPct:10},"Помогает находить сокровища и слабые места монстров."],
    ["gs_r08","relic","A","🔮","Сфера Алчности (Orb of Avarice)",5800,{magicPct:24,int:10,mpPct:14},"Знаменитый артефакт Вулкан-босса: удваивает поток магии!"],
    ["gs_r09","relic","A","💍","Кольцо Демонического Монарха",6600,{per:9,int:9,crit:9,goldPct:12},"Часть сета Барана — дарит сверхъестественную интуицию."],
    ["gs_r10","relic","A","📿","Ожерелье Демонического Монарха",7400,{agi:9,vit:9,dodge:7,hpPct:10},"Часть сета Барана — ускоряет рефлексы до предела."],
    ["gs_r11","relic","A","✨","Серьга Демонического Монарха",8200,{str:10,vit:8,atkPct:12},"Завершает сет Барана — наливает мышцы мощью демонов."],
    ["gs_r12","relic","A","📿","Браслет Четырёх Ветров",9200,{agi:11,dodge:9,crit:8},"Вокруг рук кружат невидимые вихри воздушной маны."],
    ["gs_r13","relic","S","💍","Перстень Национального Охотника",14800,{atkPct:15,magicPct:15,goldPct:18,crit:10},"Символ статуса вершины мирового рейтинга."],
    ["gs_r14","relic","S","📿","Амулет Статуи Улыбающегося Бога",17500,{hpPct:18,mpPct:18,def:30,per:11},"Холодная улыбка из Двойного Подземелья, хранящая носителя."],
    ["gs_r15","relic","S","🔮","Сердце Вулкана",20500,{str:14,atkPct:20,lifesteal:0.06},"Пылающий рубин из груди владыки нижних этажей."],
    ["gs_r16","relic","S","👑","Диадема Королевы Муравьёв",23800,{int:15,magicPct:24,lifesteal:0.07},"Позволяет вытягивать жизненную силу из павших врагов."],
    ["gs_r17","relic","S","💍","Кольцо Каннамского Магната",26000,{goldPct:32,per:14,crit:12},"Любая добыча в руках владельца превращается в чистое золото."],
    ["gs_r18","relic","SS","🖤","Чёрное Сердце Ашборна (Эхо)",44000,{mpPct:45,magicPct:32,int:20,atkPct:18},"Бесконечный резервуар тёмной маны Первого Монарха Теней!"],
    ["gs_r19","relic","SS","👁️","Око Правителя Сияния",54000,{per:24,crit:22,dodge:14,atkPct:20},"Видит будущее на секунду вперёд — почти каждый удар критический!"],
    ["gs_r20","relic","SS","⏳","Печать Времени Системы",64000,{str:16,agi:16,vit:16,int:16,per:16,goldPct:25},"Абсолютная реликвия баланса: +16 ко ВСЕМ 5 характеристикам!"],

    // === 4. РУНЫ И ЯДРА МАНЫ СИСТЕМЫ (20 ШТ.) ===
    ["gs_u01","rune","C","🔷","Руна Ускоренного Рывка",750,{agi:4,dodge:3},"Гравировка скорости на предплечье."],
    ["gs_u02","rune","C","🔷","Руна Острого Лезвия",1050,{atkPct:7,crit:4},"Покрывает любое оружие тончайшей аурой маны."],
    ["gs_u03","rune","C","🔷","Руна Каменной Кожи",1380,{def:16,hpPct:6},"Укрепляет тело при получении тяжёлых ударов."],
    ["gs_u04","rune","B","🟣","Руна Жажды Крови",2100,{atkPct:9,lifesteal:0.04},"Усиливает ярость и вытягивает HP с каждой раны врага."],
    ["gs_u05","rune","B","🟣","Руна Скрытности Убийцы",2650,{agi:6,dodge:7,crit:6},"Стирает присутствие носителя в пылу битвы."],
    ["gs_u06","rune","B","🟣","Руна Магического Потока",3250,{int:7,mpPct:14,magicPct:10},"Снижает сопротивление мане в каналах тела."],
    ["gs_u07","rune","B","🟣","Руна Охотничьего Чутья",3800,{per:8,crit:8,goldPct:10},"Обостряет восприятие кладов и уязвимых точек."],
    ["gs_u08","rune","A","🔮","Руна Власти Правителя",5400,{atkPct:14,magicPct:14,def:22},"Телекинез, позволяющий швырять врагов и отражать удары."],
    ["gs_u09","rune","A","🔮","Руна Теневого Обмена",6300,{agi:10,dodge:10,crit:9},"Мгновенное смещение сквозь тень прямо за спину цели."],
    ["gs_u10","rune","A","🔮","Ядро Красного Рыцаря",7200,{str:9,atkPct:16,def:20},"Пылающее рунное ядро, дарующее выдержку элитного рыцаря."],
    ["gs_u11","rune","A","🔮","Руна Громового Разреза",8400,{atkPct:16,magicPct:12,crit:11},"Наполняет удары цепной молнией."],
    ["gs_u12","rune","A","🔮","Руна Ледяного Дыхания",9400,{magicPct:18,int:10,def:24},"Замораживает воздух вокруг носителя, гася вражеский натиск."],
    ["gs_u13","rune","S","💎","Ядро Высшего Орка Каргалгана",14500,{magicPct:24,hpPct:14,mpPct:18},"Концентрированная мощь проклятий верховного шамана."],
    ["gs_u14","rune","S","💎","Руна Монарха Зверей",17200,{str:14,agi:12,lifesteal:0.07,atkPct:18},"Пробуждает звериную регенерацию и звериный рывок."],
    ["gs_u15","rune","S","💎","Руна Монарха Мороза",20000,{int:15,magicPct:26,dodge:10},"Холод абсолютного нуля в каждом заклинании."],
    ["gs_u16","rune","S","💎","Руна Монарха Железного Тела",23200,{vit:18,def:65,hpPct:26},"Превращает плоть в живой монолит, не знающий боли."],
    ["gs_u17","rune","S","💎","Ядро Дракона Камиша",25800,{atkPct:24,magicPct:24,crit:14},"Кристалл маны, способный питать целый квартал Сеула!"],
    ["gs_u18","rune","SS","🌌","Руна «Восстань» (Первоисточник)",43000,{magicPct:36,mpPct:36,int:18,lifesteal:0.08},"Священная руна повелителя мёртвых и теней."],
    ["gs_u19","rune","SS","🌌","Руна Прорыва Лимита Игрока",55000,{str:15,agi:15,vit:15,int:15,per:15,crit:16},"Снимает человеческие ограничения развития Системы!"],
    ["gs_u20","rune","SS","🌌","Ядро Абсолютного Существа",68000,{atkPct:40,magicPct:40,hpPct:30,mpPct:30,def:60},"Верховная руна Творца — абсолютная мощь во всех боях!"],

    // === 5. ЭЛИКСИРЫ И РАСХОДНИКИ СИСТЕМЫ (20 ШТ., АКТИВИРУЮТСЯ НАВСЕГДА!) ===
    ["gs_e01","elixir","C","🧪","Эликсир Бодрости Системы",500,{use:"restore_full"},"Мгновенно восстанавливает 100% HP/MP, 100% сытости и снимает усталость."],
    ["gs_e02","elixir","C","🧪","Настойка Силы Ликана",850,{use:"stat_str_2"},"Навсегда повышает Силу (STR) на +2!"],
    ["gs_e03","elixir","C","🧪","Настойка Скорости Змеи",850,{use:"stat_agi_2"},"Навсегда повышает Ловкость (AGI) на +2!"],
    ["gs_e04","elixir","C","🧪","Настойка Твёрдости Голема",850,{use:"stat_vit_2"},"Навсегда повышает Живучесть (VIT) на +2!"],
    ["gs_e05","elixir","C","🧪","Настойка Ясности Мага",850,{use:"stat_int_2"},"Навсегда повышает Интеллект (INT) на +2!"],
    ["gs_e06","elixir","C","🧪","Настойка Орлиного Взора",850,{use:"stat_per_2"},"Навсегда повышает Восприятие (PER) на +2!"],
    ["gs_e07","elixir","B","🩸","Флакон Крови Касаки",2100,{use:"stat_all_2"},"Навсегда даёт +2 ко ВСЕМ 5 характеристикам и снимает все травмы!"],
    ["gs_e08","elixir","B","🗝️","Ключ Башни Демонов (B-ранг)",2400,{use:"solo_key_B"},"Создаёт Ключ Соло-Подземелья B-ранга прямо в сумке!"],
    ["gs_e09","elixir","B","📜","Свиток Опыта Системы (×1)",2800,{use:"stat_pts_5"},"Мгновенно даёт +5 свободных Очков Характеристик!"],
    ["gs_e10","elixir","B","🌟","Эссенция Славы Охотника",3200,{use:"rep_250"},"Мгновенно добавляет +250 Репутации в мире Сеула!"],
    ["gs_e11","elixir","A","🧪","Эликсир Очищения Демона",5200,{use:"stat_all_4"},"Навсегда даёт +4 ко ВСЕМ 5 характеристикам и лечит все травмы!"],
    ["gs_e12","elixir","A","🗝️","Ключ Башни Демонов (A-ранг)",5900,{use:"solo_key_A"},"Создаёт редкий Ключ Соло-Подземелья A-ранга!"],
    ["gs_e13","elixir","A","🎁","Запечатанный Сундук Системы (×2)",6800,{use:"lootbox_2"},"Мгновенно выдаёт +2 🎁 Лут-бокса Системы!"],
    ["gs_e14","elixir","A","📜","Том Мгновенного Роста",7900,{use:"stat_pts_12"},"Мгновенно даёт +12 свободных Очков Характеристик!"],
    ["gs_e15","elixir","A","⚖️","Эликсир Очищения Души (+25 Кармы)",8500,{use:"karma_plus_25"},"Смывает грехи (+25 Кармы) и лечит 100% HP/MP."],
    ["gs_e16","elixir","S","💧","Святая Вода Жизни (Holy Water)",14500,{use:"holy_water"},"Канонический эликсир Системы: +8 ко ВСЕМ статам, полное исцеление и +200 Реп.!"],
    ["gs_e17","elixir","S","🗝️","Ключ Цитадели Демонов (S-ранг)",16500,{use:"solo_key_S"},"Создаёт элитный Ключ Соло-Подземелья S-ранга!"],
    ["gs_e18","elixir","S","🎁","Императорский Ларь Лут-боксов (×4)",19500,{use:"lootbox_4"},"Мгновенно выдаёт +4 🎁 Лут-бокса Системы!"],
    ["gs_e19","elixir","SS","🧬","Благословение Кандиару (Истинное)",36000,{use:"stat_all_15"},"Легендарная сыворотка бессмертия: навсегда +15 ко ВСЕМ 5 характеристикам!"],
    ["gs_e20","elixir","SS","👑","Эссенция Второго Пробуждения",52000,{use:"double_awaken"},"Пробуждает скрытый потенциал: +25 Очков Статов, +3 🎁 Лут-бокса и +500 Реп.!"],

    // === 6. ТРОФЕИ И ОСОБЫЕ РЕЛИКВИИ МИРА (20 ШТ., ЦЕНА НА АУКЦИОНЕ — КОСМОС!) ===
    ["gs_t01","trophy","C","🦴","Клык Синего Змея (Целый)",780,{atkPct:4,goldPct:8},"Редкий трофей из инстанс-данжа метро Хапчжон."],
    ["gs_t02","trophy","C","🕯️","Синий Факел Подземелья",1050,{per:4,goldPct:10},"Горит вечным холодным огнём маны — мечта коллекционеров."],
    ["gs_t03","trophy","C","🗿","Осколок Алтаря Картенона",1400,{int:4,mpPct:8},"Фрагмент древнего камня с рунами неизвестного языка."],
    ["gs_t04","trophy","B","🐺","Голова Альфа-Ликана (Кристалл)",2100,{str:5,goldPct:12},"Законсервированный в мане трофей стаи красных волков."],
    ["gs_t05","trophy","B","🛡️","Герб Павшего Ордена Рыцарей",2750,{def:18,hpPct:8},"Знамя рыцарей из испытания смены профессии."],
    ["gs_t06","trophy","B","📖","Дневник Разведчика Красных Врат",3300,{per:7,dodge:5},"Записи о выживании в ледяном лесу эльфов."],
    ["gs_t07","trophy","B","💎","Идеальный Мана-Сапфир B-Врат",3850,{goldPct:18,mpPct:10},"Чистейший кристалл без единого изъяна. Безумно ценится на аукционе!"],
    ["gs_t08","trophy","A","📕","Гримуар Высшего Орка Каргалгана",5600,{magicPct:16,int:9},"Содержит гимны огня, страха и ярости орков."],
    ["gs_t09","trophy","A","⚔️","Знамя Гильдии Замка Демонов",6500,{atkPct:13,goldPct:16},"Трофей с 80-го этажа пылающей башни."],
    ["gs_t10","trophy","A","🪶","Перо Пламенного Кайсела",7600,{agi:10,dodge:8},"Чёрное перо виверны, переливающееся фиолетовым пламенем."],
    ["gs_t11","trophy","A","💎","Кристалл Врат Острова Чеджу",8700,{goldPct:22,hpPct:12,mpPct:12},"Редчайшая реликвия четвёртого рейда на Чеджудо."],
    ["gs_t12","trophy","A","👑","Скипетр Демонического Лорда",9500,{atkPct:14,magicPct:14,goldPct:20},"Символ власти высших демонов башни."],
    ["gs_t13","trophy","S","🐉","Рог Виверны Кайсела (Цельный)",14500,{agi:14,atkPct:16,dodge:10},"Гильдии готовы отдать десятки миллионов Вон за этот трофей!"],
    ["gs_t14","trophy","S","💀","Череп Короля Демонов Барана",17800,{magicPct:22,crit:12,goldPct:24},"Пульсирует остатками белого пламени и молний."],
    ["gs_t15","trophy","S","📜","Скрижаль Законов Храма Картенона",21000,{per:16,int:14,hpPct:16},"Три заповеди Храма, высеченные в вечном золоте."],
    ["gs_t16","trophy","S","🐉","Клык Камиша (Необработанный)",24500,{str:18,atkPct:22,goldPct:28},"Главное сокровище Америки — стоит целое состояние на аукционе!"],
    ["gs_t17","trophy","S","🏛️","Трон Архитектора (Миниатюра)",26500,{def:50,hpPct:20,mpPct:20},"Модель зала испытаний, излучающая ауру Системы."],
    ["gs_t18","trophy","SS","🏺","Осколок Чаши Возрождения",44000,{hpPct:28,mpPct:28,dodge:14,goldPct:35},"Фрагмент артефакта Правителей, способного повернуть время вспять!"],
    ["gs_t19","trophy","SS","🏴","Знамя Армии Теней (Оригинал)",56000,{atkPct:30,magicPct:30,crit:16,lifesteal:0.07},"Символ абсолютного владыки — все гильдии мира мечтают увидеть его!"],
    ["gs_t20","trophy","SS","👑","Корона Вечного Монарха",68000,{atkPct:36,magicPct:36,hpPct:26,def:55,goldPct:40},"Величайший экспонат Системы. На аукционе за него развязывают войны!"]
  ];

  window.SL.data.goldShopItems = RAW_ITEMS.map(function(r) {
    return {
      id: r[0], cat: r[1], rank: r[2], ico: r[3], name: r[4],
      goldCost: r[5], data: r[6], desc: r[7]
    };
  });

  window.SL.data.auctionBuyers = [
    "🏛️ Гильдия «Охотники» (Чхве Чон Ин)",
    "🐅 Гильдия «Белый Тигр» (Пэк Юн Хо)",
    "🇺🇸 Томас Андре (Гильдия «Падальщики»)",
    "🇨🇳 Лю Чжиган (Национальный Охотник)",
    "💎 Ю Джин Хо (Юджин Констракшн)",
    "⚔️ Гильдия «Рыцари» (Пусан)",
    "🇯🇵 Японский Консорциум «Обнажённый Меч»",
    "🇩🇪 Леннарт Нирманн (Рихтер)",
    "🕵️ Бюро Охотников США",
    "👑 Анонимный Магнат Каннама",
    "🏛️ Фонд Ассоциации Охотников Кореи",
    "☠️ Теневой Коллекционер Инчхона"
  ];
})();

// ==========================================
// 2. ЯДРО ЗОЛОТОГО МАГАЗИНА И 7-ДНЕВНОГО АУКЦИОНА (SL.core.goldShop)
// ==========================================
SL.core.goldShop = {
  MAX_AUCTION_LOTS: 4,
  AUCTION_DAYS: 7,
  PAGE_SIZE: 10,

  CATS: [
    { id: "ALL",    ico: "✨", lbl: "Все (120)" },
    { id: "weapon", ico: "⚔️", lbl: "Оружие" },
    { id: "armor",  ico: "🛡️", lbl: "Броня" },
    { id: "relic",  ico: "💍", lbl: "Реликвии" },
    { id: "rune",   ico: "🔮", lbl: "Руны" },
    { id: "elixir", ico: "🧪", lbl: "Эликсиры" },
    { id: "trophy", ico: "👑", lbl: "Трофеи" }
  ],

  STRATEGIES: {
    market:  { id: "market",  ico: "🟢", name: "Рыночная цена",   startMult: 1.00, bidChancePerDay: 0.42, desc: "Высокий спрос (~90% продажа за 7 дней), уверенные торги" },
    premium: { id: "premium", ico: "🟡", name: "Премиум (+35%)",  startMult: 1.35, bidChancePerDay: 0.24, desc: "Выше итоговый куш (~75% продажа), ставки приходят реже" },
    greedy:  { id: "greedy",  ico: "🔴", name: "Космос (+75%)",   startMult: 1.75, bidChancePerDay: 0.11, desc: "Безумная наценка (~45% продажа), велик риск возврата!" }
  },

  _mode: "catalog", // "catalog" | "bag" | "auction"
  _cat: "ALL",
  _rank: "ALL",
  _search: "",
  _page: 1,

  ensureFields: function(s) {
    if (!s) return;
    if (!s.goldShopState || typeof s.goldShopState !== "object") {
      s.goldShopState = {
        bag: {}, // { itemId: count }
        equipped: { weapon: null, armor: null, relic1: null, relic2: null, trophy: null },
        lots: [], // [{ uid, itemId, itemName, itemIco, itemRank, listedDay, endDay, startPrice, currentBid, bidsCount, topBidder, strategyId, status: "active"|"sold"|"expired" }]
        totalBought: 0,
        totalAuctionSold: 0,
        totalAuctionWon: 0
      };
    }
    var g = s.goldShopState;
    if (!g.bag) g.bag = {};
    if (!g.equipped) g.equipped = { weapon: null, armor: null, relic1: null, relic2: null, trophy: null };
    if (!Array.isArray(g.lots)) g.lots = [];
  },

  getItemById: function(id) {
    if (!id) return null;
    return (SL.data.goldShopItems || []).find(function(x) { return x.id === id; }) || null;
  },

  // Базовая аукционная оценка в Вонах (вещи не продаются в обычном мире -> стоят миллионы Вон!)
  getBaseAuctionWon: function(item) {
    if (!item) return 500000;
    var rankBonus = { C: 1200, B: 1450, A: 1750, S: 2150, SS: 2600 }[item.rank] || 1400;
    if (item.cat === "trophy") rankBonus = Math.round(rankBonus * 1.28); // Трофеи коллекционеры сметают дороже!
    return Math.round((item.goldCost * rankBonus) / 10000) * 10000;
  },

  formatMods: function(mods) {
    if (!mods || mods.use) return "";
    var labels = {
      atkPct: ["Физ.урон", "%"], magicPct: ["Магия", "%"], hpPct: ["maxHP", "%"], mpPct: ["maxMP", "%"],
      def: ["Защита", ""], crit: ["Крит", "%"], dodge: ["Уворот", "%"], goldPct: ["Золото", "%"],
      str: ["STR", ""], agi: ["AGI", ""], vit: ["VIT", ""], int: ["INT", ""], per: ["PER", ""],
      lifesteal: ["Вампиризм", "%"]
    };
    return Object.keys(mods).map(function(k) {
      var l = labels[k];
      if (!l) return "";
      var val = k === "lifesteal" ? Math.round(mods[k] * 100) : mods[k];
      return "+" + val + l[1] + " " + l[0];
    }).filter(Boolean).join(" • ");
  },

  getEquippedCountForItem: function(s, itemId) {
    if (!s || !s.goldShopState || !s.goldShopState.equipped) return 0;
    var eq = s.goldShopState.equipped, c = 0;
    Object.keys(eq).forEach(function(k) { if (eq[k] === itemId) c += 1; });
    return c;
  },

  getTotalBagItemsCount: function(s) {
    if (!s || !s.goldShopState || !s.goldShopState.bag) return 0;
    var sum = 0;
    Object.keys(s.goldShopState.bag).forEach(function(k) { sum += (s.goldShopState.bag[k] || 0); });
    return sum;
  },

  // === ПОКУПКА ЗА ЗОЛОТО СИСТЕМЫ (🪙) ===
  buyGoldItem: function(itemId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var it = this.getItemById(itemId);
    if (!it) return;
    if (s.gold < it.goldCost) {
      SL.ui.toast("Не хватает Золота Системы (нужно " + it.goldCost.toLocaleString("ru-RU") + " 🪙)!", "danger");
      return;
    }

    s.gold -= it.goldCost;
    s.goldShopState.bag[it.id] = (s.goldShopState.bag[it.id] || 0) + 1;
    s.goldShopState.totalBought = (s.goldShopState.totalBought || 0) + 1;

    if (SL.core.audio) SL.core.audio.playSfx(it.rank === "SS" || it.rank === "S" ? "mythic_drop" : "coin");
    SL.core.state.addLog("sys", "🪙 ЗОЛОТОЙ МАГАЗИН: куплен эксклюзив " + it.ico + " «" + it.name + "» [" + it.rank + "] за " + it.goldCost.toLocaleString("ru-RU") + " 🪙!");
    SL.ui.toast("✨ Куплено: " + it.name + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЭКИПИРОВКА В СИСТЕМНЫЕ СЛОТЫ АРСЕНАЛА ===
  equipGoldItem: function(itemId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var it = this.getItemById(itemId);
    if (!it || it.cat === "elixir" || (g.bag[itemId] || 0) <= 0) return;

    var slot = it.cat;
    if (it.cat === "relic" || it.cat === "rune") {
      if (g.equipped.relic1 === itemId || g.equipped.relic2 === itemId) {
        if (g.equipped.relic1 === itemId) g.equipped.relic1 = null;
        else g.equipped.relic2 = null;
        SL.core.state.recalcDerived(false);
        SL.ui.toast("Снято: " + it.name);
        SL.core.state.saveRun();
        SL.ui.render();
        return;
      }
      slot = !g.equipped.relic1 ? "relic1" : (!g.equipped.relic2 ? "relic2" : "relic1");
    } else if (g.equipped[slot] === itemId) {
      g.equipped[slot] = null;
      SL.core.state.recalcDerived(false);
      SL.ui.toast("Снято: " + it.name);
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    g.equipped[slot] = itemId;
    SL.core.state.recalcDerived(false);
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.ui.toast("✔ Надето в Системный Арсенал: " + it.name + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ПРИМЕНЕНИЕ ЭЛИКСИРОВ СИСТЕМЫ ===
  useGoldElixir: function(itemId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var it = this.getItemById(itemId);
    if (!it || it.cat !== "elixir" || (g.bag[itemId] || 0) <= 0) return;

    g.bag[itemId] -= 1;
    if (g.bag[itemId] <= 0) delete g.bag[itemId];

    var u = it.data.use;
    var msg = "";
    if (u === "restore_full") {
      s.hp = s.maxHp; s.mp = s.maxMp; s.hunger = 100; s.fatigue = 0;
      msg = "100% HP/MP, 100% сытости и 0 усталости!";
    } else if (u === "stat_str_2") { s.stats.str += 2; msg = "+2 Силы (STR) навсегда!"; }
    else if (u === "stat_agi_2") { s.stats.agi += 2; msg = "+2 Ловкости (AGI) навсегда!"; }
    else if (u === "stat_vit_2") { s.stats.vit += 2; msg = "+2 Живучести (VIT) навсегда!"; }
    else if (u === "stat_int_2") { s.stats.int += 2; msg = "+2 Интеллекта (INT) навсегда!"; }
    else if (u === "stat_per_2") { s.stats.per += 2; msg = "+2 Восприятия (PER) навсегда!"; }
    else if (u === "stat_all_2" || u === "stat_all_4" || u === "stat_all_15") {
      var add = u === "stat_all_15" ? 15 : (u === "stat_all_4" ? 4 : 2);
      ["str", "agi", "vit", "int", "per"].forEach(function(k) { s.stats[k] += add; });
      s.injuries = [];
      msg = "+" + add + " ко ВСЕМ 5 характеристикам навсегда и сняты все травмы!";
    } else if (u === "stat_pts_5" || u === "stat_pts_12") {
      var pts = u === "stat_pts_12" ? 12 : 5;
      s.statPoints += pts;
      msg = "+" + pts + " свободных Очков Характеристик!";
    } else if (u === "rep_250") {
      SL.core.state.addReputation(250);
      msg = "+250 Репутации!";
    } else if (u === "karma_plus_25") {
      SL.core.state.addKarma(25);
      s.hp = s.maxHp; s.mp = s.maxMp;
      msg = "+25 Кармы и полное исцеление!";
    } else if (u === "holy_water") {
      ["str", "agi", "vit", "int", "per"].forEach(function(k) { s.stats[k] += 8; });
      s.injuries = []; s.fatigue = 0; s.hunger = 100;
      SL.core.state.addReputation(200);
      SL.core.state.recalcDerived(true);
      s.hp = s.maxHp; s.mp = s.maxMp;
      msg = "СВЯТАЯ ВОДА ЖИЗНИ: +8 ко ВСЕМ статам, 100% HP/MP, 0 травм и +200 Реп.!";
    } else if (u === "solo_key_B" || u === "solo_key_A" || u === "solo_key_S") {
      var kr = u.slice(-1);
      if (SL.core.repSolo && SL.core.repSolo.grantSoloKey) {
        SL.core.repSolo.ensureFields(s);
        SL.core.repSolo.grantSoloKey(s, kr, it.name);
      }
      msg = "Получен Ключ Соло-Подземелья [" + kr + "]!";
    } else if (u === "lootbox_2" || u === "lootbox_4") {
      var bc = u === "lootbox_4" ? 4 : 2;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + bc;
      msg = "Получено +" + bc + " 🎁 Лут-боксов Системы!";
    } else if (u === "double_awaken") {
      s.statPoints += 25;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 3;
      SL.core.state.addReputation(500);
      msg = "ВТОРОЕ ПРОБУЖДЕНИЕ: +25 Очков Статов, +3 🎁 Лут-бокса и +500 Реп.!";
    }

    SL.core.state.recalcDerived(false);
    if (SL.core.audio) SL.core.audio.playSfx("level_up");
    SL.core.state.addLog("sys", it.ico + " ПРИМЕНЁН ЭЛИКСИР «" + it.name + "»: " + msg);
    SL.ui.toast(it.ico + " " + msg, "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // ==========================================
  // 3. 7-ДНЕВНЫЙ АУКЦИОН ИГРОКА (НЕТ ПРЯМОЙ ПРОДАЖИ ЗА ВОНЫ!)
  // ==========================================
  openListAuctionModal: function(itemId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var it = this.getItemById(itemId);
    if (!it) return;

    var freeCount = (g.bag[itemId] || 0) - this.getEquippedCountForItem(s, itemId);
    if (freeCount <= 0) {
      SL.ui.toast("Сначала сними этот предмет с Системного Арсенала, чтобы выставить его на Аукцион!", "warn");
      return;
    }

    var activeLots = g.lots.filter(function(l) { return l.status === "active"; }).length;
    if (activeLots >= this.MAX_AUCTION_LOTS) {
      SL.ui.toast("На Аукционе уже максимум " + this.MAX_AUCTION_LOTS + " активных лота!", "warn");
      return;
    }

    var baseWon = this.getBaseAuctionWon(it);
    var stratBtns = Object.keys(this.STRATEGIES).map(function(sk) {
      var st = SL.core.goldShop.STRATEGIES[sk];
      var startP = Math.round((baseWon * st.startMult) / 10000) * 10000;
      return '<button class="biz-vector-btn ' + (sk === "market" ? "bv-safe" : (sk === "premium" ? "bv-risk" : "bv-tech")) + '" onclick="SL.core.goldShop.confirmListAuction(\'' + itemId + '\',\'' + sk + '\')">' +
        '<div style="font-size:13.5px;font-weight:900;">' + st.ico + ' ' + st.name + ' — Старт: <span class="txt-gold">' + startP.toLocaleString("ru-RU") + ' ₩</span></div>' +
        '<div style="font-size:11.5px;color:#cbd5e1;">' + st.desc + '</div>' +
      '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🔨 ВЫСТАВИТЬ НА АУКЦИОН (7 ДНЕЙ) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card">' +
          '<span class="rank-badge rank-' + it.rank + '">' + it.rank + '</span> <b>' + it.ico + ' ' + it.name + '</b>' +
          '<div class="txt-dim" style="margin-top:4px;font-size:12px;">Прямой скупки нет: торги идут <b>ровно 7 дней (неделю)</b>. Гильдии и S-ранги будут делать ставки. Если за 7 дней никто не выкупит — лот вернётся тебе в Сумку!</div>' +
        '</div>' +
        '<div class="stack" style="gap:7px;">' + stratBtns + '</div>' +
      '</div>'
    );
  },

  confirmListAuction: function(itemId, stratKey) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var it = this.getItemById(itemId);
    var st = this.STRATEGIES[stratKey] || this.STRATEGIES.market;
    if (!it) return;

    var freeCount = (g.bag[itemId] || 0) - this.getEquippedCountForItem(s, itemId);
    if (freeCount <= 0) return;

    g.bag[itemId] -= 1;
    if (g.bag[itemId] <= 0) delete g.bag[itemId];

    var startPrice = Math.round((this.getBaseAuctionWon(it) * st.startMult) / 10000) * 10000;
    g.lots.unshift({
      uid: "lot_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      itemId: it.id,
      itemName: it.name,
      itemIco: it.ico,
      itemRank: it.rank,
      listedDay: s.day,
      endDay: s.day + this.AUCTION_DAYS,
      startPrice: startPrice,
      currentBid: 0,
      bidsCount: 0,
      topBidder: null,
      strategyId: st.id,
      status: "active"
    });

    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.addLog("sys", "🔨 ЛОТ НА АУКЦИОНЕ (7 дн.): " + it.ico + " «" + it.name + "» [" + it.rank + "] выставлен со стартом " + startPrice.toLocaleString("ru-RU") + " ₩!");
    SL.ui.toast("🔨 Выставлено на 7 дней! Торги начались!", "gold");
    this._mode = "auction";
    SL.ui.closeModal();
    SL.core.state.saveRun();
    SL.ui.render();
  },

  cancelAuctionLot: function(uid) {
    var s = SL.core.state.run;
    if (!s || !s.goldShopState) return;
    var lots = s.goldShopState.lots;
    var idx = lots.findIndex(function(l) { return l.uid === uid; });
    if (idx === -1) return;
    var lot = lots[idx];
    if (lot.status === "active" && lot.bidsCount > 0) {
      SL.ui.toast("По лоту уже есть ставки — отменить нельзя, жди окончания 7 дней!", "warn");
      return;
    }
    s.goldShopState.bag[lot.itemId] = (s.goldShopState.bag[lot.itemId] || 0) + 1;
    lots.splice(idx, 1);
    SL.ui.toast("📦 Предмет возвращён в Сумку Системы.");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  claimAuctionLot: function(uid) {
    var s = SL.core.state.run;
    if (!s || !s.goldShopState) return;
    var lots = s.goldShopState.lots;
    var idx = lots.findIndex(function(l) { return l.uid === uid; });
    if (idx === -1) return;
    var lot = lots[idx];

    if (lot.status === "sold") {
      var payout = lot.currentBid || lot.startPrice;
      s.won += payout;
      s.goldShopState.totalAuctionSold = (s.goldShopState.totalAuctionSold || 0) + 1;
      s.goldShopState.totalAuctionWon = (s.goldShopState.totalAuctionWon || 0) + payout;
      lots.splice(idx, 1);
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
      SL.core.state.addLog("good", "💰 ВЫРУЧКА С АУКЦИОНА: +₩" + payout.toLocaleString("ru-RU") + " за «" + lot.itemName + "» (покупатель: " + (lot.topBidder || "Коллекционер") + ")!");
      SL.ui.toast("💰 Получено +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else if (lot.status === "expired") {
      s.goldShopState.bag[lot.itemId] = (s.goldShopState.bag[lot.itemId] || 0) + 1;
      lots.splice(idx, 1);
      SL.ui.toast("📦 Непроданный лот возвращён в Сумку Системы.");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЕЖЕДНЕВНЫЙ ТИК 7-ДНЕВНЫХ ТОРГОВ ===
  tickDailyAuction: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    if (!g.lots.length) return;
    var buyers = SL.data.auctionBuyers || ["Коллекционер Каннама"];
    var self = this;

    g.lots.forEach(function(lot) {
      if (lot.status !== "active") return;
      var st = self.STRATEGIES[lot.strategyId] || self.STRATEGIES.market;
      var repBonus = Math.min(0.10, (s.reputation || 0) / 12000);
      var rankBonus = (lot.itemRank === "S" || lot.itemRank === "SS") ? 0.08 : 0;
      var ch = Math.min(0.75, st.bidChancePerDay + repBonus + rankBonus);

      // Каждый день возможна новая ставка (или перебитие текущей!)
      if (Math.random() < ch) {
        var bidder = buyers[Math.floor(Math.random() * buyers.length)];
        if (lot.bidsCount === 0) {
          lot.currentBid = lot.startPrice;
        } else {
          var stepPct = 0.08 + Math.random() * 0.10; // +8%..+18% за перебитие!
          lot.currentBid = Math.round((lot.currentBid * (1 + stepPct)) / 10000) * 10000;
        }
        lot.bidsCount += 1;
        lot.topBidder = bidder;
        SL.core.state.addLog("sys", "🔨 СТАВКА НА АУКЦИОНЕ: " + bidder + " предложил ₩" + lot.currentBid.toLocaleString("ru-RU") + " за «" + lot.itemName + "»!");
      }

      // Проверка окончания 7-дневного срока!
      if (s.day >= lot.endDay) {
        if (lot.bidsCount > 0) {
          lot.status = "sold";
          SL.core.state.addLog("good", "🔨 ПРОДАНО НА АУКЦИОНЕ! «" + lot.itemName + "» ушёл за ₩" + lot.currentBid.toLocaleString("ru-RU") + " (" + lot.topBidder + ")! Забери деньги в Рынке!");
          if (lot.itemRank === "S" || lot.itemRank === "SS") {
            s.news.unshift({ day: s.day, tag: "АУКЦИОН", kind: "personal", headline: "СЕНСАЦИЯ АУКЦИОНА: «" + lot.itemName + "» продан за ₩" + lot.currentBid.toLocaleString("ru-RU") + " — покупатель " + lot.topBidder + "!" });
          }
          if (SL.core.notify) {
            SL.core.notify.push({
              tag: "АУКЦИОН ЗАВЕРШЁН!", ico: "🔨", tone: "gold",
              title: "Лот «" + lot.itemName + "» ПРОДАН!",
              text: "Выручка: ₩" + lot.currentBid.toLocaleString("ru-RU") + " — забери в Золотом Магазине / Аукционе!",
              action: "gold_auction"
            });
          }
        } else {
          lot.status = "expired";
          SL.core.state.addLog("warn", "🔨 Торги (7 дн.) по «" + lot.itemName + "» завершились без ставок — забери предмет обратно.");
          if (SL.core.notify) {
            SL.core.notify.push({
              tag: "ЛОТ НЕ КУПЛЕН", ico: "📦", tone: "info",
              title: "«" + lot.itemName + "» не купили за 7 дней",
              text: "Верни предмет в Сумку и попробуй выставить по рыночной цене!",
              action: "gold_auction"
            });
          }
        }
      }
    });
  },

  // ==========================================
  // 4. UI ЗОЛОТОГО МАГАЗИНА, СУМКИ СИСТЕМЫ И 7-ДНЕВНОГО АУКЦИОНА
  // ==========================================
  setMode: function(m) { this._mode = m; this._page = 1; SL.ui.render(); window.scrollTo(0, 0); },
  setCat: function(c) { this._cat = c; this._page = 1; SL.ui.render(); },
  setRank: function(r) { this._rank = r; this._page = 1; SL.ui.render(); },
  setSearch: function(q) { this._search = q || ""; this._page = 1; SL.ui.render(); },
  setPage: function(p) { this._page = Math.max(1, p); SL.ui.render(); window.scrollTo(0, 0); },

  renderGoldShopView: function(s) {
    this.ensureFields(s);
    var g = s.goldShopState;
    var self = this;
    var backBar = SL.core.uiHubs.renderBackBar("🪙 Золотой Магазин и Аукцион", "SL.core.uiHubs.backShop()");
    var bagCnt = this.getTotalBagItemsCount(s);
    var lotsReady = g.lots.filter(function(l) { return l.status !== "active"; }).length;

    var header =
      '<div class="gshop-hero-bar">' +
        '<div class="row-between"><b style="font-size:14.5px;color:#fef08a;">🪙 ЗОЛОТОЙ МАГАЗИН СИСТЕМЫ</b><span class="pill pill-gold">🪙 ' + s.gold.toLocaleString("ru-RU") + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">120 эксклюзивных артефактов Solo Leveling — не продаются в обычном мире! Прямой продажи за ₩ нет: лишние вещи выставляй на <b>7-дневный Аукцион</b>!</div>' +
        '<div class="font-switch-row">' +
          '<button class="chip ' + (this._mode === "catalog" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.goldShop.setMode(\'catalog\')">🪙 Каталог (120)</button>' +
          '<button class="chip ' + (this._mode === "bag" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.goldShop.setMode(\'bag\')">🎒 Сумка (' + bagCnt + ')</button>' +
          '<button class="chip ' + (this._mode === "auction" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.goldShop.setMode(\'auction\')">🔨 Аукцион (' + g.lots.length + (lotsReady ? '!' : '') + ')</button>' +
        '</div>' +
      '</div>';

    var body = "";

    if (this._mode === "catalog") {
      var catBar = '<div class="gshop-cat-grid">' + this.CATS.map(function(c) {
        return '<button class="chip ' + (self._cat === c.id ? "active" : "") + '" onclick="SL.core.goldShop.setCat(\'' + c.id + '\')">' + c.ico + ' ' + c.lbl + '</button>';
      }).join("") + '</div>';

      var rankBar = '<div class="gshop-rank-row">' + ["ALL", "C", "B", "A", "S", "SS"].map(function(rk) {
        return '<button class="chip ' + (self._rank === rk ? "active" : "") + '" onclick="SL.core.goldShop.setRank(\'' + rk + '\')">' + (rk === "ALL" ? "Все" : rk) + '</button>';
      }).join("") + '</div>';

      var searchBar = '<input class="sys-input" style="padding:9px 11px !important;font-size:13.5px !important;" placeholder="🔎 Поиск: Камиш, Касаки, Баран, Святая Вода..." value="' + this._search.replace(/"/g, "&quot;") + '" onchange="SL.core.goldShop.setSearch(this.value)" />';

      var q = this._search.trim().toLowerCase();
      var list = SL.data.goldShopItems.filter(function(it) {
        if (self._cat !== "ALL" && it.cat !== self._cat) return false;
        if (self._rank !== "ALL" && it.rank !== self._rank) return false;
        if (q && it.name.toLowerCase().indexOf(q) === -1 && it.desc.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      var totalPages = Math.max(1, Math.ceil(list.length / this.PAGE_SIZE));
      if (this._page > totalPages) this._page = totalPages;
      var slice = list.slice((this._page - 1) * this.PAGE_SIZE, this._page * this.PAGE_SIZE);

      var cards = slice.map(function(it) {
        var owned = g.bag[it.id] || 0;
        var canBuy = s.gold >= it.goldCost;
        var aucEst = self.getBaseAuctionWon(it);
        var modsTxt = self.formatMods(it.data);

        return '<div class="gshop-item-card gs-r-' + it.rank + '">' +
          '<div class="row-between">' +
            '<div><span class="rank-badge rank-' + it.rank + '">' + it.rank + '</span> <b>' + it.ico + ' ' + it.name + '</b></div>' +
            (owned > 0 ? '<span class="pill pill-gold">Есть: ' + owned + '</span>' : '') +
          '</div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + it.desc + '</div>' +
          (modsTxt ? '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ ' + modsTxt + '</div>' : '') +
          '<div class="row-between" style="font-size:11px;color:#fde68a;">' +
            '<span>Цена Системы: <b>' + it.goldCost.toLocaleString("ru-RU") + ' 🪙</b></span>' +
            '<span>Оценка Аукциона: ~<b>' + (aucEst >= 1000000 ? (aucEst / 1000000).toFixed(1) + "М ₩" : Math.round(aucEst / 1000) + "к ₩") + '</b></span>' +
          '</div>' +
          '<button class="btn ' + (canBuy ? "btn-gold" : "btn-ghost") + '" style="min-height:42px;padding:8px;" ' + (canBuy ? "" : "disabled") + ' onclick="SL.core.goldShop.buyGoldItem(\'' + it.id + '\')">🪙 Купить за ' + it.goldCost.toLocaleString("ru-RU") + ' Золота Системы</button>' +
        '</div>';
      }).join("");

      var pager = '<div class="gshop-pager">' +
        '<button class="btn btn-ghost" style="width:auto;min-height:40px;padding:6px 12px;" ' + (this._page <= 1 ? "disabled" : "") + ' onclick="SL.core.goldShop.setPage(' + (this._page - 1) + ')">← Пред.</button>' +
        '<span class="txt-dim" style="font-size:12px;">Стр. <b>' + this._page + '/' + totalPages + '</b> (' + list.length + ' шт.)</span>' +
        '<button class="btn btn-ghost" style="width:auto;min-height:40px;padding:6px 12px;" ' + (this._page >= totalPages ? "disabled" : "") + ' onclick="SL.core.goldShop.setPage(' + (this._page + 1) + ')">След. →</button>' +
      '</div>';

      body = catBar + rankBar + searchBar + (cards ? ('<div class="stack">' + cards + '</div>' + pager) : '<div class="card txt-dim" style="text-align:center;">Ничего не найдено по фильтру.</div>');
    } else if (this._mode === "bag") {
      // 5 Системных слотов экипировки
      var eq = g.equipped;
      function slotTxt(id, lbl) {
        var o = self.getItemById(id);
        return '<div class="gshop-slot-pill"><div class="txt-dim">' + lbl + '</div><b>' + (o ? (o.ico + " " + o.name) : "— Пусто —") + '</b></div>';
      }
      var slotsBox = '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚡ СИСТЕМНЫЙ АРСЕНАЛ (5 СЛОТОВ) ]</span></div>' +
        '<div class="gshop-slot-grid">' +
          slotTxt(eq.weapon, "⚔️ Оружие Системы") +
          slotTxt(eq.armor, "🛡️ Броня Системы") +
          slotTxt(eq.relic1, "💍 Реликвия / Руна 1") +
          slotTxt(eq.relic2, "🔮 Реликвия / Руна 2") +
        '</div>' +
        slotTxt(eq.trophy, "👑 Трофей Системы") +
      '</div>';

      var ownedIds = Object.keys(g.bag).filter(function(id) { return (g.bag[id] || 0) > 0; });
      var bagCards = ownedIds.map(function(id) {
        var it = self.getItemById(id);
        if (!it) return "";
        var cnt = g.bag[id];
        var eqCnt = self.getEquippedCountForItem(s, id);
        var isEq = eqCnt > 0;
        var freeCnt = cnt - eqCnt;
        var modsTxt = self.formatMods(it.data);
        var aucEst = self.getBaseAuctionWon(it);

        return '<div class="gshop-item-card gs-r-' + it.rank + ' ' + (isEq ? "gs-equipped" : "") + '">' +
          '<div class="row-between">' +
            '<div><span class="rank-badge rank-' + it.rank + '">' + it.rank + '</span> <b>' + it.ico + ' ' + it.name + '</b></div>' +
            '<span class="pill ' + (isEq ? "pill-gold" : "") + '">' + (isEq ? "✔ НАДЕТО" : ("×" + cnt)) + '</span>' +
          '</div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + it.desc + '</div>' +
          (modsTxt ? '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ ' + modsTxt + '</div>' : '') +
          '<div class="grid-2">' +
            (it.cat === "elixir"
              ? '<button class="btn btn-success-ui" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.goldShop.useGoldElixir(\'' + it.id + '\')">🧪 Применить</button>'
              : '<button class="btn ' + (isEq ? "btn-ghost" : "btn-primary") + '" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.goldShop.equipGoldItem(\'' + it.id + '\')">' + (isEq ? "Снять" : "⚡ Надеть") + '</button>') +
            '<button class="btn btn-gold" style="min-height:42px;padding:7px;font-size:12px;" ' + (freeCnt <= 0 ? "disabled" : "") + ' onclick="SL.core.goldShop.openListAuctionModal(\'' + it.id + '\')">🔨 Аукцион (~' + (aucEst >= 1000000 ? (aucEst / 1000000).toFixed(1) + "М" : Math.round(aucEst / 1000) + "к") + ')</button>' +
          '</div>' +
        '</div>';
      }).join("");

      body = slotsBox + (bagCards ? ('<div class="stack">' + bagCards + '</div>') : '<div class="card txt-dim" style="text-align:center;">Сумка Системы пуста. Покупай уникальные артефакты в Каталоге за Золото Системы 🪙!</div>');
    } else {
      // 7-ДНЕВНЫЙ АУКЦИОН ИГРОКА
      var statsBar = '<div class="card row-between" style="font-size:12px;">' +
        '<span>Активных лотов: <b>' + g.lots.filter(function(l) { return l.status === "active"; }).length + '/' + this.MAX_AUCTION_LOTS + '</b></span>' +
        '<span>Продано: <b class="txt-gold">' + (g.totalAuctionSold || 0) + '</b> (₩' + (g.totalAuctionWon || 0).toLocaleString("ru-RU") + ')</span>' +
      '</div>';

      var lotCards = g.lots.map(function(lot) {
        var dLeft = Math.max(0, lot.endDay - s.day);
        var stObj = self.STRATEGIES[lot.strategyId] || self.STRATEGIES.market;
        var cls = lot.status === "sold" ? "auc-sold" : (lot.status === "expired" ? "auc-expired" : "");
        var statusPill = lot.status === "sold"
          ? '<span class="pill pill-gold">✔ ПРОДАНО!</span>'
          : (lot.status === "expired" ? '<span class="pill pill-danger">НЕ КУПЛЕНО</span>' : '<span class="pill">⏳ Осталось ' + dLeft + ' дн.</span>');

        var bidInfo = lot.bidsCount > 0
          ? '<div style="font-size:12.5px;color:#6ee7b7;font-weight:900;">💰 Текущая ставка: ₩' + lot.currentBid.toLocaleString("ru-RU") + ' (' + lot.bidsCount + ' ст.)</div><div class="txt-dim" style="font-size:11.5px;">Лидер: <b>' + lot.topBidder + '</b></div>'
          : '<div class="txt-dim" style="font-size:12px;">Старт: <b>₩' + lot.startPrice.toLocaleString("ru-RU") + '</b> • Ставок пока нет (' + stObj.ico + ' ' + stObj.name + ')</div>';

        var btnHtml = lot.status === "sold"
          ? '<button class="btn btn-success-ui" onclick="SL.core.goldShop.claimAuctionLot(\'' + lot.uid + '\')">💰 Забрать выручку (+₩' + lot.currentBid.toLocaleString("ru-RU") + ')</button>'
          : (lot.status === "expired"
            ? '<button class="btn btn-primary" onclick="SL.core.goldShop.claimAuctionLot(\'' + lot.uid + '\')">📦 Вернуть предмет в Сумку</button>'
            : (lot.bidsCount === 0
              ? '<button class="btn btn-ghost" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.goldShop.cancelAuctionLot(\'' + lot.uid + '\')">↩ Снять лот (пока нет ставок)</button>'
              : '<div class="txt-gold" style="font-size:11px;font-weight:800;">🔒 Идут живые торги — выплата в День ' + lot.endDay + '!</div>'));

        return '<div class="auc-lot-card ' + cls + '">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + lot.itemRank + '">' + lot.itemRank + '</span> <b>' + lot.itemIco + ' ' + lot.itemName + '</b></div>' + statusPill + '</div>' +
          bidInfo + btnHtml +
        '</div>';
      }).join("");

      body = statsBar +
        '<div class="card txt-dim" style="font-size:11.5px;">Здесь идут <b>7-дневные торги</b> за выставленные тобой артефакты Системы. Каждый новый день гильдии и топ-охотники мира могут делать ставки!</div>' +
        (lotCards ? ('<div class="stack">' + lotCards + '</div>') : '<div class="card txt-dim" style="text-align:center;">У тебя пока нет лотов на Аукционе. Зайди в <b>🎒 Сумку Системы</b> и нажми «🔨 Аукцион» на любом свободном предмете!</div>');
    }

    return backBar + header + body;
  }
};

// ==========================================
// 5. ИНТЕГРАЦИЯ ЗОЛОТОГО МАГАЗИНА И АУКЦИОНА В РЫНОК, СТАТЫ, ПРОФИЛЬ И ДНИ (v0.9.2)
// ==========================================
(function() {
  // 1. Миграция
  var origMig92 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig92.call(this, raw);
    SL.core.goldShop.ensureFields(s);
    s.version = "0.9.2";
    return s;
  };

  // 2. Пассивные бонусы от 5 слотов Системного Арсенала в getPassiveTotals!
  var origPass92 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass92.call(this);
    var s = this.run;
    if (!s || !s.goldShopState || !s.goldShopState.equipped) return p;
    var eq = s.goldShopState.equipped;
    ["weapon", "armor", "relic1", "relic2", "trophy"].forEach(function(slot) {
      var id = eq[slot];
      if (!id) return;
      var it = SL.core.goldShop.getItemById(id);
      if (it && it.data && !it.data.use) {
        Object.keys(it.data).forEach(function(k) {
          p[k] = (p[k] || 0) + it.data[k];
        });
      }
    });
    return p;
  };

  // 3. Ежедневный тик 7-дневного Аукциона
  var origNewDay92 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay92.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.goldShop.tickDailyAuction(s);
    }
  };

  // 4. Подключение в хаб «🛍 Рынок Сеула» (tabShop + openShop)
  if (SL.core.uiHubs && SL.core.uiHubs.openShop) {
    var origOpenShop92 = SL.core.uiHubs.openShop;
    SL.core.uiHubs.openShop = function(id) {
      if (id === "gold_shop" || id === "gold_auction") {
        SL.core.goldShop._mode = (id === "gold_auction") ? "auction" : "catalog";
        this.shopView = "gold_shop";
        SL.ui.render();
        window.scrollTo(0, 0);
        return;
      }
      return origOpenShop92.call(this, id);
    };
  }

  var origTabShop92 = SL.ui.tabShop;
  SL.ui.tabShop = function() {
    var s = SL.core.state.run;
    if (!s) return origTabShop92.call(this);
    SL.core.goldShop.ensureFields(s);
    var hubs = SL.core.uiHubs;

    if (hubs && hubs.shopView === "gold_shop") {
      return SL.core.goldShop.renderGoldShopView(s);
    }

    var html = origTabShop92.call(this);
    if (hubs && !hubs.shopView) {
      var g = s.goldShopState;
      var readyLots = g.lots.filter(function(l) { return l.status !== "active"; }).length;
      var activeLots = g.lots.filter(function(l) { return l.status === "active"; }).length;

      var goldRow = hubs.renderHubRow({
        ico: "🪙", title: "Золотой Магазин Системы (120)",
        sub: "Эксклюзивы Solo Leveling только за 🪙 • Сумка и 5 слотов Арсенала",
        badge: s.gold.toLocaleString("ru-RU") + " 🪙", badgeCls: "pill-gold", cls: "hub-gold",
        onclick: "SL.core.uiHubs.openShop('gold_shop')"
      });

      var aucRow = hubs.renderHubRow({
        ico: "🔨", title: "Твой Аукцион (Торги 7 дней)",
        sub: "Выставляй редкие вещи из Золотого Магазина за миллионы ₩!",
        badge: readyLots > 0 ? ("💰 " + readyLots + " ГОТОВО!") : (activeLots + "/4 лот."),
        badgeCls: readyLots > 0 ? "pill-danger" : "pill-gold",
        cls: readyLots > 0 ? "hub-green" : "hub-violet",
        onclick: "SL.core.uiHubs.openShop('gold_auction')"
      });

      var listPos = html.indexOf('<div class="hub-list">');
      if (listPos !== -1) {
        html = html.slice(0, listPos + 22) + goldRow + aucRow + html.slice(listPos + 22);
      }
    }
    return html;
  };

  // 5. Поддержка перехода из Центра Уведомлений 🔔 по action === "gold_auction"
  if (SL.core.notify && SL.core.notify.triggerAction) {
    var origNotifAct92 = SL.core.notify.triggerAction;
    SL.core.notify.triggerAction = function(notifId, action) {
      if (action === "gold_auction") {
        var s = SL.core.state.run;
        if (s && Array.isArray(s.notifications)) {
          s.notifications.forEach(function(n) { if (n.id === notifId) n.read = true; });
          SL.core.state.saveRun();
        }
        SL.ui.closeModal();
        if (SL.core.state.screen !== "combat" && SL.core.state.screen !== "gate") {
          SL.core.state.screen = "main";
          SL.core.state.tab = "shop";
          SL.core.uiHubs._skipReset = true;
          SL.core.uiHubs.openShop("gold_auction");
        }
        return;
      }
      return origNotifAct92.call(this, notifId, action);
    };
  }

  // 6. Плашка Системного Арсенала в Профиле (viewProfile)
  var origProf92 = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProf92.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.goldShop.ensureFields(s);
    var eq = s.goldShopState.equipped;
    var eqCnt = ["weapon", "armor", "relic1", "relic2", "trophy"].filter(function(k) { return !!eq[k]; }).length;
    var tile =
      '<button class="equip-tile eq-stand" style="border-color:#fde047;" onclick="SL.core.state.screen=\'main\';SL.core.state.tab=\'shop\';SL.core.uiHubs.openShop(\'gold_shop\');SL.core.goldShop.setMode(\'bag\')">' +
        '<div class="equip-tile-head"><span>🪙 СИСТЕМНЫЙ АРСЕНАЛ (ЗОЛОТОЙ МАГАЗИН)</span><span class="pill pill-gold">' + eqCnt + '/5 надето</span></div>' +
        '<div class="equip-tile-name">120 эксклюзивов Solo Leveling • 7-дневный Аукцион ▸</div>' +
      '</button>';
    var pos = html.indexOf('<button class="karma-pill-btn');
    if (pos !== -1) html = html.slice(0, pos) + tile + html.slice(pos);
    return html;
  };

  // 7. Версия v0.9.2 на Титульном экране
  var origViewTitle92 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle92.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.2 • Золотой Магазин Системы (120 предметов) и 7-дневный Аукцион"
    );
  };
})();
