window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v0.9.8): ЕДИНАЯ ЭКИПИРОВКА ОСНОВНОГО ПЕРСОНАЖА,
// ЗОЛОТОЙ МАГАЗИН СИСТЕМЫ (120 ПРЕДМЕТОВ), ПРОДАЖА ЗА ₩ / 🪙 И АУКЦИОН (РАЗ В 7 ДН.)
// 1. Никакой отдельной «Сумки / Системного Арсенала»! Все 100 экипируемых предметов
//    Золотого Магазина встроены в основные слоты персонажа (Оружие, Броня, Кольцо, Амулет, Руна)!
// 2. Покупаешь за Золото (🪙) -> предмет сразу надевается на основного персонажа и
//    отображается в Профиле!
// 3. Честные правила продажи:
//    - Куплено за Воны (₩) -> продаётся за Воны (₩, 60% от цены).
//    - Куплено за Золото (🪙) -> продаётся ТОЛЬКО за Золото (🪙, 60% от цены)
//      ИЛИ выставляется на 7-дневный Аукцион за Воны (₩) 1 раз в 7 дней!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.8";
}

// ==========================================
// 1. БАЗА 120 ПРЕДМЕТОВ SOLO LEVELING + КОНВЕРТАЦИЯ В ОСНОВНУЮ ЭКИПИРОВКУ
// ==========================================
(function() {
  // Формат: [id, cat, rank, ico, name, goldCost, modsOrUse, desc]
  var RAW_ITEMS = [
    // === 1. ОРУЖИЕ СИСТЕМЫ (20 ШТ. -> слот ⚔️ ОРУЖИЕ) ===
    ["gs_w01","weapon","C","🗡️","Сломанный Клинок Картенона",700,{atk:36,crit:5,atkPct:5},"Осколок меча из Храма Статуй, пропитанный остаточной маной."],
    ["gs_w02","weapon","C","⚔️","Стальной Кинжал Ликана",950,{atk:48,crit:6,bonusAgi:2,atkPct:6},"Лёгкий клинок из клыка стального волка-ликана."],
    ["gs_w03","weapon","C","🗡️","Ядовитый Клык Касаки",1350,{atk:64,crit:9,atkPct:8},"Канонический кинжал из клыка Синего Змея. Парализует и травит."],
    ["gs_w04","weapon","B","⚔️","Клинок Арахнида-Стража",1950,{atk:92,crit:10,bonusAgi:3,atkPct:9},"Выкован из хитина гигантского паука C-ранговых Врат."],
    ["gs_w05","weapon","B","🗡️","Убийца Рыцарей (Knight Killer)",2600,{atk:120,crit:13,bonusStr:4,atkPct:10},"Легендарный кинжал против тяжелобронированных рыцарей."],
    ["gs_w06","weapon","B","⚔️","Меч Огненного Цербера",3100,{atk:142,crit:12,bonusStr:5,atkPct:11},"Опалённый адским пламенем клинок стража врат Замка Демонов."],
    ["gs_w07","weapon","B","🗡️","Кинжал Ледяного Эльфа",3600,{atk:164,crit:15,bonusAgi:6,atkPct:12},"Холодное лезвие Красных Врат, режущее броню на морозе."],
    ["gs_w08","weapon","A","⚔️","Кинжал Баруки (Танто)",5200,{atk:235,crit:18,bonusAgi:8,atkPct:14},"Оружие правителя Ледяных Эльфов. Невероятная лёгкость и скорость."],
    ["gs_w09","weapon","A","🪓","Секира Вождя Высших Орков",6100,{atk:275,crit:14,bonusStr:10,atkPct:15},"Тяжёлый топор, способный рассечь колонну одним ударом."],
    ["gs_w10","weapon","A","🦯","Посох Шамана Каргалгана",6800,{atk:260,crit:16,bonusInt:12,magicPct:22,mpPct:10},"Усиливает заклинания проклятия, огня и гравитации."],
    ["gs_w11","weapon","A","⚔️","Багровый Двуручник Игриса",7800,{atk:335,crit:20,bonusStr:9,atkPct:16},"Тяжёлый рыцарский меч Кроваво-Красного Командира."],
    ["gs_w12","weapon","A","🗡️","Когти Муравья-Стража Чеджу",8900,{atk:375,crit:21,bonusAgi:9,lifesteal:0.06,atkPct:17},"Зазубренные хитиновые лезвия острова Чеджудо."],
    ["gs_w13","weapon","S","🗡️","Кинжалы Короля Демонов (Баран)",14500,{atk:520,crit:24,bonusAgi:12,atkPct:20},"Парные клинки Белого Пламени с молниевым разрядом."],
    ["gs_w14","weapon","S","⚔️","Длинный Меч Белого Пламени",16800,{atk:575,crit:22,bonusStr:11,magicPct:20,atkPct:18},"Выпускает волну белых молний Короля Демонов."],
    ["gs_w15","weapon","S","🗡️","Жало Короля Муравьёв (Беру)",19500,{atk:640,crit:26,bonusAgi:14,lifesteal:0.09,atkPct:22},"Абсолютная скорость хищника с вампиризмом эссенции."],
    ["gs_w16","weapon","S","⚔️","Святой Клинок Статуи Архитектора",22500,{atk:710,crit:25,bonusPer:12,magicPct:24,atkPct:22},"Оружие из чистого золотого сплава создателя Системы."],
    ["gs_w17","weapon","S","🔱","Трезубец Гигантов Токио",25000,{atk:780,crit:23,bonusStr:16,hpPct:12,atkPct:24},"Колоссальное оружие гигантов из S-Врат Японии."],
    ["gs_w18","weapon","SS","🗡️","Гнев Камиша (Пара Клинков)",42000,{atk:1040,crit:34,bonusAgi:18,bonusPer:14,lifesteal:0.10,atkPct:30},"Сильнейшие кинжалы человечества из клыков величайшего дракона!"],
    ["gs_w19","weapon","SS","⚔️","Копьё Правителя Света",52000,{atk:1160,crit:32,bonusStr:16,bonusInt:16,magicPct:34,atkPct:32},"Небесное копьё Фрагмента Сияющего Света, разрывающее тьму."],
    ["gs_w20","weapon","SS","🔥","Клинок Разрушения Антареса",66000,{atk:1320,crit:38,bonusStr:20,bonusAgi:18,lifesteal:0.14,magicPct:38,atkPct:36},"Эхо пламени Короля Драконов — вершина арсенала Системы!"],

    // === 2. БРОНЯ И ПЛАЩИ СИСТЕМЫ (20 ШТ. -> слот 🛡️ БРОНЯ) ===
    ["gs_a01","armor","C","🛡️","Кожаный Жилет Скрытности",680,{def:16,hp:85,mp:15,dodge:4},"Бесшумная экипировка разведчиков первых Врат."],
    ["gs_a02","armor","C","🥾","Сапоги Прыжка Ликана",920,{def:22,hp:110,mp:20,dodge:6,agi:3},"Ускоряют рывок и смягчают падения в подземелье."],
    ["gs_a03","armor","C","🧤","Перчатки Железной Хватки",1250,{def:28,hp:145,mp:20,dodge:3,atkPct:4},"Не дают оружию выскользнуть даже под ударом босса."],
    ["gs_a04","armor","B","🛡️","Нагрудник Каменного Голема",1850,{def:44,hp:240,mp:25,dodge:2,hpPct:6},"Высечен из живого базальта големов B-Врат."],
    ["gs_a05","armor","B","🧥","Плащ Теней Красного Рыцаря",2450,{def:52,hp:280,mp:40,dodge:8},"Алый плащ, сбивающий прицел вражеских лучников."],
    ["gs_a06","armor","B","⛑️","Шлем Командира Стражи",3000,{def:64,hp:350,mp:45,dodge:4,hpPct:7},"Защищает разум от страха и ментальных проклятий."],
    ["gs_a07","armor","B","🛡️","Панцирь Высшего Орка",3650,{def:76,hp:420,mp:45,dodge:3,atkPct:6},"Костяная броня элитной гвардии Врат Охотников."],
    ["gs_a08","armor","A","⛑️","Шлем Кроваво-Красного Игриса",5100,{def:108,hp:620,mp:70,dodge:6,hpPct:10},"Канонический шлем рыцаря с длинным алым гребнем."],
    ["gs_a09","armor","A","🛡️","Кираса Железного Тела (Айрон)",5900,{def:128,hp:760,mp:60,dodge:4,hpPct:12},"Сверхпрочная броня для тех, кто стоит на первой линии."],
    ["gs_a10","armor","A","🧥","Шуба Морозного Барса",6700,{def:118,hp:680,mp:110,dodge:11,mpPct:8},"Холодный плащ из Красных Врат, дарующий лёгкость."],
    ["gs_a11","armor","A","🛡️","Латы Демонического Клана Радис",7900,{def:148,hp:880,mp:95,dodge:6,atkPct:9},"Тёмная броня аристократов нижних этажей Замка Демонов."],
    ["gs_a12","armor","A","🧥","Мантия Архимага Замка Демонов",9100,{def:132,hp:780,mp:220,dodge:8,magicPct:14,mpPct:14},"Ткань, впитывающая ману из воздуха при каждом заклинании."],
    ["gs_a13","armor","S","🛡️","Хитиновый Доспех Короля Муравьёв",14200,{def:220,hp:1350,mp:140,dodge:12,hpPct:14},"Легчайший, но прочнее титана — трофей острова Чеджудо."],
    ["gs_a14","armor","S","🧥","Плащ Короля Демонов Барана",16900,{def:235,hp:1450,mp:260,dodge:10,magicPct:18,atkPct:12},"Искрит белыми молниями при каждом движении владельца."],
    ["gs_a15","armor","S","🛡️","Доспех Гиганта-Стража",19800,{def:285,hp:1850,mp:160,dodge:5,hpPct:18},"Монолитные пластины, выдерживающие обвал подземелья."],
    ["gs_a16","armor","S","🛡️","Броня из Чешуи Камиша",23500,{def:330,hp:2150,mp:200,dodge:8,atkPct:12,hpPct:20},"Огнеупорная драконья чешуя — гордость гильдий S-ранга."],
    ["gs_a17","armor","S","🧥","Облачение Архитектора Системы",26000,{def:310,hp:1950,mp:380,dodge:11,magicPct:22,mpPct:22},"Золото-лазурная мантия с рунами мироздания."],
    ["gs_a18","armor","SS","🧥","Плащ Монарха Теней",41000,{def:420,hp:2750,mp:360,dodge:18,atkPct:18,magicPct:18},"Соткан из чистой бездны — частично растворяет удары врагов."],
    ["gs_a19","armor","SS","🛡️","Эгида Небесных Правителей",53000,{def:495,hp:3350,mp:400,dodge:12,hpPct:26,mpPct:20},"Несокрушимая сияющая броня защитников Вселенной."],
    ["gs_a20","armor","SS","🔥","Доспех Драконьего Императора",65000,{def:555,hp:3850,mp:420,dodge:14,atkPct:22,hpPct:30},"Абсолютная броня, рождённая в сердце пламени Антареса."],

    // === 3. РЕЛИКВИИ (20 ШТ. -> слоты 💍 КОЛЬЦО / 📿 АМУЛЕТ) ===
    ["gs_r01","ring","C","💍","Кольцо Новичка Системы",650,{per:3,crit:3},"Первое кольцо, дарующее острое зрение в темноте Врат."],
    ["gs_r02","amulet","C","📿","Оберег из Зуба Гоблина",880,{goldPct:8,agi:2},"Притягивает мелкую добычу и усиливает чутьё на монеты."],
    ["gs_r03","amulet","C","📿","Ожерелье Хранителя Врат",1300,{agi:4,per:4,dodge:3},"Трофей Цербера — ускоряет реакцию на смертельные выпады."],
    ["gs_r04","ring","B","💍","Перстень Ядовитого Клыка",1900,{atkPct:6,crit:5,lifesteal:0.03},"Капает невидимым ядом на каждый удар владельца."],
    ["gs_r05","amulet","B","🔮","Малая Сфера Маны",2500,{int:5,mpPct:12,magicPct:8},"Кристальный шар, расширяющий сосуд маны охотника."],
    ["gs_r06","amulet","B","📿","Амулет Огненного Сердца",3150,{str:5,vit:5,hpPct:9},"Согревает кровь даже в ледяных Красных Вратах."],
    ["gs_r07","ring","B","💍","Кольцо Сталкера Подземелий",3700,{per:7,crit:7,goldPct:10},"Помогает находить сокровища и слабые места монстров."],
    ["gs_r08","amulet","A","🔮","Сфера Алчности (Orb of Avarice)",5800,{magicPct:24,int:10,mpPct:14},"Знаменитый артефакт Вулкан-босса: удваивает поток магии!"],
    ["gs_r09","ring","A","💍","Кольцо Демонического Монарха",6600,{per:9,int:9,crit:9,goldPct:12},"Часть сета Барана — дарит сверхъестественную интуицию."],
    ["gs_r10","amulet","A","📿","Ожерелье Демонического Монарха",7400,{agi:9,vit:9,dodge:7,hpPct:10},"Часть сета Барана — ускоряет рефлексы до предела."],
    ["gs_r11","amulet","A","✨","Серьга Демонического Монарха",8200,{str:10,vit:8,atkPct:12},"Завершает сет Барана — наливает мышцы мощью демонов."],
    ["gs_r12","ring","A","📿","Браслет Четырёх Ветров",9200,{agi:11,dodge:9,crit:8},"Вокруг рук кружат невидимые вихри воздушной маны."],
    ["gs_r13","ring","S","💍","Перстень Национального Охотника",14800,{atkPct:15,magicPct:15,goldPct:18,crit:10},"Символ статуса вершины мирового рейтинга."],
    ["gs_r14","amulet","S","📿","Амулет Статуи Улыбающегося Бога",17500,{hpPct:18,mpPct:18,def:30,per:11},"Холодная улыбка из Двойного Подземелья, хранящая носителя."],
    ["gs_r15","amulet","S","🔮","Сердце Вулкана",20500,{str:14,atkPct:20,lifesteal:0.06},"Пылающий рубин из груди владыки нижних этажей."],
    ["gs_r16","amulet","S","👑","Диадема Королевы Муравьёв",23800,{int:15,magicPct:24,lifesteal:0.07},"Позволяет вытягивать жизненную силу из павших врагов."],
    ["gs_r17","ring","S","💍","Кольцо Каннамского Магната",26000,{goldPct:32,per:14,crit:12},"Любая добыча в руках владельца превращается в чистое золото."],
    ["gs_r18","amulet","SS","🖤","Чёрное Сердце Ашборна (Эхо)",44000,{mpPct:45,magicPct:32,int:20,atkPct:18},"Бесконечный резервуар тёмной маны Первого Монарха Теней!"],
    ["gs_r19","ring","SS","👁️","Око Правителя Сияния",54000,{per:24,crit:22,dodge:14,atkPct:20},"Видит будущее на секунду вперёд — почти каждый удар критический!"],
    ["gs_r20","ring","SS","⏳","Печать Времени Системы",64000,{str:16,agi:16,vit:16,int:16,per:16,goldPct:25},"Абсолютная реликвия баланса: +16 ко ВСЕМ 5 характеристикам!"],

    // === 4. РУНЫ И ЯДРА МАНЫ (20 ШТ. -> слот 🔮 РУНА ЯДРА) ===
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

    // === 5. ЭЛИКСИРЫ И РАСХОДНИКИ СИСТЕМЫ (20 ШТ.) ===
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

    // === 6. ТРОФЕИ И ОСОБЫЕ РЕЛИКВИИ МИРА (20 ШТ. -> надеваются в Амулет / Руну / Кольцо!) ===
    ["gs_t01","trophy","C","🦴","Клык Синего Змея (Целый)",780,{slot:"amulet",atkPct:4,goldPct:8},"Редкий трофей из инстанс-данжа метро Хапчжон."],
    ["gs_t02","trophy","C","🕯️","Синий Факел Подземелья",1050,{slot:"rune",per:4,goldPct:10},"Горит вечным холодным огнём маны — мечта коллекционеров."],
    ["gs_t03","trophy","C","🗿","Осколок Алтаря Картенона",1400,{slot:"rune",int:4,mpPct:8},"Фрагмент древнего камня с рунами неизвестного языка."],
    ["gs_t04","trophy","B","🐺","Голова Альфа-Ликана (Кристалл)",2100,{slot:"amulet",str:5,goldPct:12},"Законсервированный в мане трофей стаи красных волков."],
    ["gs_t05","trophy","B","🛡️","Герб Павшего Ордена Рыцарей",2750,{slot:"amulet",def:18,hpPct:8},"Знамя рыцарей из испытания смены профессии."],
    ["gs_t06","trophy","B","📖","Дневник Разведчика Красных Врат",3300,{slot:"ring",per:7,dodge:5},"Записи о выживании в ледяном лесу эльфов."],
    ["gs_t07","trophy","B","💎","Идеальный Мана-Сапфир B-Врат",3850,{slot:"rune",goldPct:18,mpPct:10},"Чистейший кристалл без единого изъяна. Безумно ценится на аукционе!"],
    ["gs_t08","trophy","A","📕","Гримуар Высшего Орка Каргалгана",5600,{slot:"rune",magicPct:16,int:9},"Содержит гимны огня, страха и ярости орков."],
    ["gs_t09","trophy","A","⚔️","Знамя Гильдии Замка Демонов",6500,{slot:"amulet",atkPct:13,goldPct:16},"Трофей с 80-го этажа пылающей башни."],
    ["gs_t10","trophy","A","🪶","Перо Пламенного Кайсела",7600,{slot:"amulet",agi:10,dodge:8},"Чёрное перо виверны, переливающееся фиолетовым пламенем."],
    ["gs_t11","trophy","A","💎","Кристалл Врат Острова Чеджу",8700,{slot:"rune",goldPct:22,hpPct:12,mpPct:12},"Редчайшая реликвия четвёртого рейда на Чеджудо."],
    ["gs_t12","trophy","A","👑","Скипетр Демонического Лорда",9500,{slot:"amulet",atkPct:14,magicPct:14,goldPct:20},"Символ власти высших демонов башни."],
    ["gs_t13","trophy","S","🐉","Рог Виверны Кайсела (Цельный)",14500,{slot:"amulet",agi:14,atkPct:16,dodge:10},"Гильдии готовы отдать десятки миллионов Вон за этот трофей!"],
    ["gs_t14","trophy","S","💀","Череп Короля Демонов Барана",17800,{slot:"rune",magicPct:22,crit:12,goldPct:24},"Пульсирует остатками белого пламени и молний."],
    ["gs_t15","trophy","S","📜","Скрижаль Законов Храма Картенона",21000,{slot:"rune",per:16,int:14,hpPct:16},"Три заповеди Храма, высеченные в вечном золоте."],
    ["gs_t16","trophy","S","🐉","Клык Камиша (Необработанный)",24500,{slot:"amulet",str:18,atkPct:22,goldPct:28},"Главное сокровище Америки — стоит целое состояние на аукционе!"],
    ["gs_t17","trophy","S","🏛️","Трон Архитектора (Миниатюра)",26500,{slot:"rune",def:50,hpPct:20,mpPct:20},"Модель зала испытаний, излучающая ауру Системы."],
    ["gs_t18","trophy","SS","🏺","Осколок Чаши Возрождения",44000,{slot:"amulet",hpPct:28,mpPct:28,dodge:14,goldPct:35},"Фрагмент артефакта Правителей, способного повернуть время вспять!"],
    ["gs_t19","trophy","SS","🏴","Знамя Армии Теней (Оригинал)",56000,{slot:"rune",atkPct:30,magicPct:30,crit:16,lifesteal:0.07},"Символ абсолютного владыки — все гильдии мира мечтают увидеть его!"],
    ["gs_t20","trophy","SS","👑","Корона Вечного Монарха",68000,{slot:"amulet",atkPct:36,magicPct:36,hpPct:26,def:55,goldPct:40},"Величайший экспонат Системы. На аукционе за него развязывают войны!"]
  ];

  var weapons = [], armors = [], artifacts = [];

  // v1.4.3: Цены ВСЕХ 120 товаров Золотого Магазина увеличены в ×6 раз, характеристики оригинальные (без космической имбы)!
  // v1.7.5: Цены Золотого Магазина дополнительно увеличены в ×2 (итого ×12 от базовых)!
  var GOLD_PRICE_MULT_143 = 12;

  window.SL.data.goldShopItems = RAW_ITEMS.map(function(r) {
    var id = r[0], rawCat = r[1], rank = r[2], ico = r[3], name = r[4], goldCost = Math.round(r[5] * GOLD_PRICE_MULT_143), data = r[6], desc = r[7];
    var displayCat = (rawCat === "ring" || rawCat === "amulet") ? "relic" : rawCat;
    var equipSlot = null; // "weapon" | "armor" | "ring" | "amulet" | "rune"

    if (rawCat === "weapon") {
      equipSlot = "weapon";
      weapons.push({
        id: id, rank: rank, kind: "Эксклюзив Системы", name: ico + " " + name,
        atk: data.atk || 35, crit: data.crit || 5,
        bonusStr: data.bonusStr || 0, bonusAgi: data.bonusAgi || 0,
        bonusVit: data.bonusVit || 0, bonusInt: data.bonusInt || 0, bonusPer: data.bonusPer || 0,
        lifesteal: data.lifesteal || 0,
        price: 0, goldCost: goldCost, _isGoldShop: true,
        extraMods: { atkPct: data.atkPct || 0, magicPct: data.magicPct || 0, hpPct: data.hpPct || 0, mpPct: data.mpPct || 0 },
        desc: desc
      });
    } else if (rawCat === "armor") {
      equipSlot = "armor";
      armors.push({
        id: id, rank: rank, kind: "Эксклюзив Системы", name: ico + " " + name,
        def: data.def || 16, hp: data.hp || 80, mp: data.mp || 15, dodge: data.dodge || 3,
        price: 0, goldCost: goldCost, _isGoldShop: true,
        extraMods: { atkPct: data.atkPct || 0, magicPct: data.magicPct || 0, hpPct: data.hpPct || 0, mpPct: data.mpPct || 0, agi: data.agi || 0 },
        desc: desc
      });
    } else if (rawCat === "ring" || rawCat === "amulet" || rawCat === "rune" || rawCat === "trophy") {
      equipSlot = (rawCat === "trophy") ? (data.slot || "amulet") : rawCat;
      var modsClean = Object.assign({}, data);
      delete modsClean.slot;
      artifacts.push({
        id: id, rank: rank, slot: equipSlot, name: ico + " " + name,
        price: 0, goldCost: goldCost, _isGoldShop: true,
        mods: modsClean, desc: desc
      });
    }

    return {
      id: id, cat: displayCat, equipSlot: equipSlot, rank: rank, ico: ico, name: name,
      goldCost: goldCost, data: data, desc: desc
    };
  });

  window.SL.data.goldShopNative = { weapons: weapons, armors: armors, artifacts: artifacts };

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
// 2. ЯДРО ЗОЛОТОГО МАГАЗИНА, ПРОДАЖИ (₩ / 🪙) И АУКЦИОНА (РАЗ В 7 ДН.)
// ==========================================
SL.core.goldShop = {
  AUCTION_DAYS: 7,
  AUCTION_COOLDOWN_DAYS: 7, // Выставлять на аукцион за Воны можно 1 раз в 7 дней!
  SELL_REFUND_PCT: 0.60,    // 60% возврат при прямой продаже (₩->₩ или 🪙->🪙)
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

  SLOT_LABEL: {
    weapon: "⚔️ Оружие",
    armor:  "🛡️ Броня",
    ring:   "💍 Кольцо",
    amulet: "📿 Амулет",
    rune:   "🔮 Руна Ядра"
  },

  STRATEGIES: {
    market:  { id: "market",  ico: "🟢", name: "Рыночная цена",   startMult: 1.00, bidChancePerDay: 0.44, desc: "Высокий спрос (~92% продажа за 7 дней)" },
    premium: { id: "premium", ico: "🟡", name: "Премиум (+35%)",  startMult: 1.35, bidChancePerDay: 0.25, desc: "Выше итоговый куш (~75% продажа)" },
    greedy:  { id: "greedy",  ico: "🔴", name: "Космос (+75%)",   startMult: 1.75, bidChancePerDay: 0.12, desc: "Огромная наценка (~45% продажа, риск возврата)" }
  },

  _mode: "catalog", // "catalog" | "owned" | "auction"
  _cat: "ALL",
  _rank: "ALL",
  _search: "",
  _page: 1,
  _gearModalFilter: "ALL", // "ALL" | "weapon" | "armor" | "ring" | "amulet" | "rune"

  ensureFields: function(s) {
    if (!s) return;
    if (!s.goldShopState || typeof s.goldShopState !== "object") {
      s.goldShopState = {
        bag: {},           // Купленные предметы Золотого Магазина { itemId: count }
        wonOwned: {},      // Купленные предметы за Воны { itemId: { slot, count } }
        lots: [],          // Лоты 7-дневного Аукциона
        lastAuctionListDay: -99,
        totalBought: 0,
        totalAuctionSold: 0,
        totalAuctionWon: 0
      };
    }
    var g = s.goldShopState;
    if (!g.bag) g.bag = {};
    if (!g.wonOwned) g.wonOwned = {};
    if (!Array.isArray(g.lots)) g.lots = [];
    if (typeof g.lastAuctionListDay !== "number") g.lastAuctionListDay = -99;

    // === АВТО-МИГРАЦИЯ СО СТАРОЙ v0.9.2 («Системный Арсенал» -> РЕАЛЬНЫЕ СЛОТЫ ПЕРСОНАЖА!) ===
    if (g.equipped && typeof g.equipped === "object") {
      var self = this;
      ["weapon", "armor", "relic1", "relic2", "trophy"].forEach(function(oldSlot) {
        var id = g.equipped[oldSlot];
        if (!id) return;
        var it = self.getItemById(id);
        if (it && it.equipSlot) {
          self.setMainSlotId(s, it.equipSlot, id);
        }
      });
      delete g.equipped;
    }

    // Авто-запоминание текущих надетых вещей за Воны (чтобы при смене они не пропадали!)
    this.syncCurrentlyEquippedWonGear(s);
  },

  syncCurrentlyEquippedWonGear: function(s) {
    if (!s || !s.goldShopState) return;
    var g = s.goldShopState;
    var map = [
      { key: "weaponId", slot: "weapon", list: SL.core.state.getAllWeapons ? SL.core.state.getAllWeapons() : [] },
      { key: "armorId",  slot: "armor",  list: SL.core.state.getAllArmors ? SL.core.state.getAllArmors() : [] },
      { key: "ringId",   slot: "ring",   list: SL.core.state.getAllArtifacts ? SL.core.state.getAllArtifacts() : [] },
      { key: "amuletId", slot: "amulet", list: SL.core.state.getAllArtifacts ? SL.core.state.getAllArtifacts() : [] },
      { key: "runeId",   slot: "rune",   list: SL.core.state.getAllArtifacts ? SL.core.state.getAllArtifacts() : [] }
    ];
    map.forEach(function(m) {
      var id = s[m.key];
      if (!id) return;
      var obj = m.list.find(function(x) { return x && x.id === id; });
      if (obj && !obj._isGoldShop && (obj.price || 0) > 0) {
        if (!g.wonOwned[id]) g.wonOwned[id] = { slot: m.slot, count: 1 };
      }
    });
  },

  getMainSlotProp: function(slot) {
    return { weapon: "weaponId", armor: "armorId", ring: "ringId", amulet: "amuletId", rune: "runeId" }[slot] || null;
  },

  setMainSlotId: function(s, slot, itemId) {
    var prop = this.getMainSlotProp(slot);
    if (!prop || !s) return;
    s[prop] = itemId || null;
  },

  isEquippedOnMain: function(s, itemId) {
    if (!s || !itemId) return false;
    return s.weaponId === itemId || s.armorId === itemId || s.ringId === itemId || s.amuletId === itemId || s.runeId === itemId;
  },

  unequipFromMainIfNeeded: function(s, itemId) {
    if (!s || !itemId) return;
    ["weaponId", "armorId", "ringId", "amuletId", "runeId"].forEach(function(prop) {
      if (s[prop] === itemId) s[prop] = null;
    });
  },

  getItemById: function(id) {
    if (!id) return null;
    return (SL.data.goldShopItems || []).find(function(x) { return x.id === id; }) || null;
  },

  getNativeGearById: function(id, slotHint) {
    if (!id) return null;
    var lists = [];
    if (!slotHint || slotHint === "weapon") lists.push({ slot: "weapon", arr: SL.core.state.getAllWeapons ? SL.core.state.getAllWeapons() : [] });
    if (!slotHint || slotHint === "armor")  lists.push({ slot: "armor",  arr: SL.core.state.getAllArmors ? SL.core.state.getAllArmors() : [] });
    if (!slotHint || slotHint === "ring" || slotHint === "amulet" || slotHint === "rune") {
      lists.push({ slot: "artifact", arr: SL.core.state.getAllArtifacts ? SL.core.state.getAllArtifacts() : [] });
    }
    for (var i = 0; i < lists.length; i++) {
      var found = lists[i].arr.find(function(x) { return x && x.id === id; });
      if (found) {
        return { item: found, slot: found.slot || lists[i].slot };
      }
    }
    return null;
  },

  getBaseAuctionWon: function(item) {
    if (!item) return 500000;
    var rankBonus = { C: 360, B: 440, A: 540, S: 680, SS: 850 }[item.rank] || 420;
    if (item.cat === "trophy") rankBonus = Math.round(rankBonus * 1.28);
    return Math.round((item.goldCost * rankBonus) / 10000) * 10000;
  },

  getGoldSellRefund: function(item) {
    if (!item) return 0;
    return Math.max(10, Math.round(item.goldCost * this.SELL_REFUND_PCT));
  },

  getWonSellRefund: function(nativeItem) {
    if (!nativeItem || !nativeItem.price) return 0;
    return Math.max(1000, Math.round((nativeItem.price * this.SELL_REFUND_PCT) / 1000) * 1000);
  },

  formatMods: function(mods) {
    if (!mods || mods.use) return "";
    var labels = {
      atk: ["ATK", ""], def: ["Защ.", ""], hp: ["HP", ""], mp: ["MP", ""],
      atkPct: ["Физ.урон", "%"], magicPct: ["Магия", "%"], hpPct: ["maxHP", "%"], mpPct: ["maxMP", "%"],
      crit: ["Крит", "%"], dodge: ["Уворот", "%"], goldPct: ["Золото", "%"],
      str: ["STR", ""], agi: ["AGI", ""], vit: ["VIT", ""], int: ["INT", ""], per: ["PER", ""],
      bonusStr: ["STR", ""], bonusAgi: ["AGI", ""], bonusVit: ["VIT", ""], bonusInt: ["INT", ""], bonusPer: ["PER", ""],
      lifesteal: ["Вампиризм", "%"]
    };
    return Object.keys(mods).map(function(k) {
      var l = labels[k];
      if (!l || !mods[k]) return "";
      var val = k === "lifesteal" ? Math.round(mods[k] * 100) : mods[k];
      return "+" + val + l[1] + " " + l[0];
    }).filter(Boolean).join(" • ");
  },

  // === ПОКУПКА ЗА ЗОЛОТО СИСТЕМЫ (🪙) -> СРАЗУ НАДЕВАЕТСЯ НА ОСНОВНОГО ПЕРСОНАЖА! ===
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

    // Если экипируемый предмет — сразу надеваем на ОСНОВНОГО персонажа!
    var eqMsg = "";
    if (it.equipSlot) {
      this.syncCurrentlyEquippedWonGear(s); // сохраняем старый предмет за Воны, чтобы не пропал!
      this.setMainSlotId(s, it.equipSlot, it.id);
      SL.core.state.recalcDerived(false);
      eqMsg = " и надето в слот " + (this.SLOT_LABEL[it.equipSlot] || it.equipSlot) + "!";
    }

    if (SL.core.audio) SL.core.audio.playSfx(it.rank === "SS" || it.rank === "S" ? "mythic_drop" : "coin");
    SL.core.state.addLog("sys", "🪙 ЗОЛОТОЙ МАГАЗИН: куплен " + it.ico + " «" + it.name + "» [" + it.rank + "] за " + it.goldCost.toLocaleString("ru-RU") + " 🪙" + eqMsg);
    SL.ui.toast("✨ Куплено" + eqMsg, "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === НАДЕТЬ / СНЯТЬ НА ОСНОВНОГО ПЕРСОНАЖА (И ЗОЛОТЫЕ, И ВОНОВЫЕ, И МОНАРХОВ!) ===
  equipOnMain: function(itemId, slotHint) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);

    var gsIt = this.getItemById(itemId);
    var slot = gsIt ? gsIt.equipSlot : slotHint;
    if (!slot) {
      var nat = this.getNativeGearById(itemId, slotHint);
      if (nat) slot = nat.slot;
    }
    if (!slot) return;

    var prop = this.getMainSlotProp(slot);
    if (!prop) return;

    if (s[prop] === itemId) {
      s[prop] = null;
      SL.core.state.recalcDerived(false);
      SL.ui.toast("Снято со слота " + (this.SLOT_LABEL[slot] || slot));
    } else {
      this.syncCurrentlyEquippedWonGear(s);
      s[prop] = itemId;
      SL.core.state.recalcDerived(false);
      if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      var nm = gsIt ? gsIt.name : (this.getNativeGearById(itemId, slot) ? this.getNativeGearById(itemId, slot).item.name : "Предмет");
      SL.ui.toast("✔ Надето на персонажа: " + nm + "!", "gold");
    }
    SL.core.state.saveRun();
    SL.ui.render();
    // Если открыто модальное окно снаряжения — обновляем его!
    var mb = document.getElementById("modal-box");
    var mo = document.getElementById("modal-overlay");
    if (mb && mo && !mo.classList.contains("hidden") && mb.textContent.indexOf("СНАРЯЖЕНИЕ И ПРОДАЖА") !== -1) {
      this.openGearManagerModal(this._gearModalFilter);
    }
  },

  // === ПРЯМАЯ ПРОДАЖА ЗОЛОТОГО ПРЕДМЕТА ТОЛЬКО ЗА ЗОЛОТО СИСТЕМЫ (🪙, 60%) ===
  sellGoldItemForGold: function(itemId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var it = this.getItemById(itemId);
    if (!it || (g.bag[itemId] || 0) <= 0) return;

    var refund = this.getGoldSellRefund(it);
    g.bag[itemId] -= 1;
    if (g.bag[itemId] <= 0) {
      delete g.bag[itemId];
      this.unequipFromMainIfNeeded(s, itemId);
    }
    s.gold += refund;
    SL.core.state.recalcDerived(false);

    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.addLog("sys", "🪙 ПРОДАЖА СИСТЕМЕ: «" + it.name + "» продан за +" + refund.toLocaleString("ru-RU") + " 🪙 Золота Системы!");
    SL.ui.toast("🪙 Продано за +" + refund.toLocaleString("ru-RU") + " Золота Системы!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
    var mb = document.getElementById("modal-box");
    var mo = document.getElementById("modal-overlay");
    if (mb && mo && !mo.classList.contains("hidden") && mb.textContent.indexOf("СНАРЯЖЕНИЕ И ПРОДАЖА") !== -1) {
      this.openGearManagerModal(this._gearModalFilter);
    }
  },

  // === ПРЯМАЯ ПРОДАЖА ВОНОВОГО ПРЕДМЕТА ТОЛЬКО ЗА ВОНЫ (₩, 60%) ===
  sellWonItemForWon: function(itemId, slotHint) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var nat = this.getNativeGearById(itemId, slotHint);
    if (!nat || !nat.item || nat.item._isGoldShop || !(nat.item.price > 0)) {
      SL.ui.toast("Этот предмет нельзя продать за Воны!", "danger");
      return;
    }

    var refund = this.getWonSellRefund(nat.item);
    this.unequipFromMainIfNeeded(s, itemId);
    if (g.wonOwned[itemId]) {
      g.wonOwned[itemId].count = (g.wonOwned[itemId].count || 1) - 1;
      if (g.wonOwned[itemId].count <= 0) delete g.wonOwned[itemId];
    }
    // Если в базовом движке есть массивы ownedWeapons/ownedArmors/ownedArtifacts — убираем и оттуда
    ["ownedWeapons", "ownedArmors", "ownedArtifacts"].forEach(function(arrKey) {
      if (Array.isArray(s[arrKey])) {
        var idx = s[arrKey].indexOf(itemId);
        if (idx !== -1) s[arrKey].splice(idx, 1);
      }
    });

    s.won += refund;
    SL.core.state.recalcDerived(false);
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.addLog("good", "💰 ПРОДАЖА СНАРЯЖЕНИЯ: «" + nat.item.name + "» продан за +₩" + refund.toLocaleString("ru-RU") + "!");
    SL.ui.toast("💰 Продано за +₩" + refund.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
    var mb = document.getElementById("modal-box");
    var mo = document.getElementById("modal-overlay");
    if (mb && mo && !mo.classList.contains("hidden") && mb.textContent.indexOf("СНАРЯЖЕНИЕ И ПРОДАЖА") !== -1) {
      this.openGearManagerModal(this._gearModalFilter);
    }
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
    } else if (u === "stat_str_2") { s.stats.str += 2; msg = "+2 Силы навсегда!"; }
    else if (u === "stat_agi_2") { s.stats.agi += 2; msg = "+2 Ловкости навсегда!"; }
    else if (u === "stat_vit_2") { s.stats.vit += 2; msg = "+2 Живучести навсегда!"; }
    else if (u === "stat_int_2") { s.stats.int += 2; msg = "+2 Интеллекта навсегда!"; }
    else if (u === "stat_per_2") { s.stats.per += 2; msg = "+2 Восприятия навсегда!"; }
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
      msg = "СВЯТАЯ ВОДА ЖИЗНИ: +8 ко ВСЕМ статам, 100% ОЗ/Маны, 0 травм и +200 Реп.!";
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
  // 3. АУКЦИОН ЗОЛОТЫХ ВЕЩЕЙ ЗА ВОНЫ (ВЫСТАВЛЕНИЕ 1 РАЗ В 7 ДНЕЙ!)
  // ==========================================
  getAuctionCooldownLeft: function(s) {
    if (!s || !s.goldShopState) return 0;
    return Math.max(0, this.AUCTION_COOLDOWN_DAYS - (s.day - (s.goldShopState.lastAuctionListDay || -99)));
  },

  openListAuctionModal: function(itemId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.goldShopState;
    var it = this.getItemById(itemId);
    if (!it || (g.bag[itemId] || 0) <= 0) return;

    var cd = this.getAuctionCooldownLeft(s);
    if (cd > 0) {
      SL.ui.toast("🔨 Выставлять золотой предмет на Аукцион за Воны можно 1 раз в 7 дней! Осталось: " + cd + " дн.", "warn");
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
        '<div class="sys-title"><span class="txt-gold">[ 🔨 АУКЦИОН ЗА ВОНЫ (РАЗ В 7 ДНЕЙ) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card">' +
          '<span class="rank-badge rank-' + it.rank + '">' + it.rank + '</span> <b>' + it.ico + ' ' + it.name + '</b>' +
          '<div class="txt-dim" style="margin-top:4px;font-size:12px;">Золотые вещи нельзя продать напрямую за Воны, но можно <b>1 раз в 7 дней</b> выставить на 7-дневный Аукцион! Если предмет надет — он автоматически снимется со слота персонажа.</div>' +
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
    if (!it || (g.bag[itemId] || 0) <= 0) return;
    if (this.getAuctionCooldownLeft(s) > 0) return;

    g.bag[itemId] -= 1;
    if (g.bag[itemId] <= 0) {
      delete g.bag[itemId];
      this.unequipFromMainIfNeeded(s, itemId);
    }
    g.lastAuctionListDay = s.day;

    var startPrice = Math.round((this.getBaseAuctionWon(it) * st.startMult) / 10000) * 10000;
    g.lots.unshift({
      uid: "lot_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      itemId: it.id, itemName: it.name, itemIco: it.ico, itemRank: it.rank,
      listedDay: s.day, endDay: s.day + this.AUCTION_DAYS,
      startPrice: startPrice, currentBid: 0, bidsCount: 0, topBidder: null,
      strategyId: st.id, status: "active"
    });

    SL.core.state.recalcDerived(false);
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
    SL.ui.toast("📦 Предмет возвращён в твоё снаряжение.");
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
      SL.core.state.addLog("good", "💰 ВЫРУЧКА С АУКЦИОНА: +₩" + payout.toLocaleString("ru-RU") + " за «" + lot.itemName + "»!");
      SL.ui.toast("💰 Получено +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else if (lot.status === "expired") {
      s.goldShopState.bag[lot.itemId] = (s.goldShopState.bag[lot.itemId] || 0) + 1;
      lots.splice(idx, 1);
      SL.ui.toast("📦 Непроданный лот возвращён тебе.");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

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

      if (Math.random() < ch) {
        var bidder = buyers[Math.floor(Math.random() * buyers.length)];
        if (lot.bidsCount === 0) lot.currentBid = lot.startPrice;
        else lot.currentBid = Math.round((lot.currentBid * (1 + 0.08 + Math.random() * 0.10)) / 10000) * 10000;
        lot.bidsCount += 1;
        lot.topBidder = bidder;
        SL.core.state.addLog("sys", "🔨 СТАВКА НА АУКЦИОНЕ: " + bidder + " предложил ₩" + lot.currentBid.toLocaleString("ru-RU") + " за «" + lot.itemName + "»!");
      }

      if (s.day >= lot.endDay) {
        if (lot.bidsCount > 0) {
          lot.status = "sold";
          SL.core.state.addLog("good", "🔨 ПРОДАНО НА АУКЦИОНЕ! «" + lot.itemName + "» ушёл за ₩" + lot.currentBid.toLocaleString("ru-RU") + "!");
          if (SL.core.notify) {
            SL.core.notify.push({
              tag: "АУКЦИОН ЗАВЕРШЁН!", ico: "🔨", tone: "gold",
              title: "Лот «" + lot.itemName + "» ПРОДАН!",
              text: "Выручка: ₩" + lot.currentBid.toLocaleString("ru-RU") + " — забери в Рынке!",
              action: "gold_auction"
            });
          }
        } else {
          lot.status = "expired";
          SL.core.state.addLog("warn", "🔨 Торги (7 дн.) по «" + lot.itemName + "» завершились без ставок — забери предмет обратно.");
        }
      }
    });
  },

  // ==========================================
  // 4. ЕДИНОЕ ОКНО «🎒 СНАРЯЖЕНИЕ И ПРОДАЖА» (НАДЕТЬ НА ПЕРСОНАЖА + ПРОДАТЬ ЗА ₩ / 🪙 / АУКЦИОН!)
  // ==========================================
  collectAllOwnedGear: function(s) {
    this.ensureFields(s);
    var g = s.goldShopState;
    var out = [];
    var seen = {};
    var self = this;

    // 1. Все купленные предметы Золотого Магазина (кроме эликсиров)
    Object.keys(g.bag).forEach(function(id) {
      if ((g.bag[id] || 0) <= 0) return;
      var it = self.getItemById(id);
      if (!it || it.cat === "elixir") return;
      seen[id] = true;
      var gRfLv = (SL.core.balance130 && SL.core.balance130.getReforgeLevel) ? SL.core.balance130.getReforgeLevel(s, id) : 0;
      var gNat = self.getNativeGearById(id, it.equipSlot);
      var gDisp = (gRfLv > 0 && gNat && gNat.item && SL.core.balance130 && SL.core.balance130.applyReforgeToItem)
        ? SL.core.balance130.applyReforgeToItem(gNat.item, it.equipSlot, s, gRfLv)
        : null;
      var gModsTxt = gDisp
        ? (it.equipSlot === "weapon"
          ? ("АТК +" + (gDisp.atk || 0) + " • Крит +" + (gDisp.crit || 0) + "% • Заточка +" + gRfLv)
          : (it.equipSlot === "armor"
            ? ("Защ. +" + (gDisp.def || 0) + " • ОЗ +" + (gDisp.hp || 0) + " • Заточка +" + gRfLv)
            : self.formatMods(gDisp.mods || {})))
        : self.formatMods(it.data);
      out.push({
        id: id, slot: it.equipSlot, rank: it.rank, name: it.ico + " " + it.name + (gRfLv > 0 ? " [+" + gRfLv + "]" : ""),
        desc: it.desc, modsTxt: gModsTxt,
        currency: "gold", goldItem: it, nativeItem: null,
        count: g.bag[id], equipped: self.isEquippedOnMain(s, id)
      });
    });

    // 2. Все купленные предметы за Воны (из wonOwned + текущие надетые + ownedWeapons/Armors/Artifacts если есть)
    var wonIds = Object.keys(g.wonOwned || {});
    ["weaponId", "armorId", "ringId", "amuletId", "runeId"].forEach(function(k) {
      if (s[k] && wonIds.indexOf(s[k]) === -1) wonIds.push(s[k]);
    });
    ["ownedWeapons", "ownedArmors", "ownedArtifacts"].forEach(function(ak) {
      if (Array.isArray(s[ak])) {
        s[ak].forEach(function(id) { if (id && wonIds.indexOf(id) === -1) wonIds.push(id); });
      }
    });
    if (Array.isArray(s.monarchRelicsOwned)) {
      s.monarchRelicsOwned.forEach(function(id) { if (id && wonIds.indexOf(id) === -1) wonIds.push(id); });
    }
    if (s.endgame130 && Array.isArray(s.endgame130.mythicsCrafted)) {
      s.endgame130.mythicsCrafted.forEach(function(mi) {
        if (mi && mi.id && wonIds.indexOf(mi.id) === -1) wonIds.push(mi.id);
      });
    }

    wonIds.forEach(function(id) {
      if (!id || seen[id]) return;
      var nat = self.getNativeGearById(id);
      if (!nat || !nat.item || nat.item._isGoldShop) return;
      var isMythicCraft = !!(nat.item.isMythicCraft || (id && id.indexOf("myth_") === 0));
      var isMonarchOrSpecial = isMythicCraft || !(nat.item.price > 0);
      // Пропускаем базовые голые кулаки/пустую броню
      if (/кулак|нет брони|fists|none/i.test(nat.item.name || nat.item.id || "")) return;
      seen[id] = true;
      var dispItem = (SL.core.balance130 && SL.core.balance130.applyReforgeToItem)
        ? SL.core.balance130.applyReforgeToItem(nat.item, nat.slot, s)
        : nat.item;
      var statsTxt = nat.slot === "weapon"
        ? ("АТК +" + (dispItem.atk || 0) + " • Крит +" + (dispItem.crit || 0) + "%" + (dispItem.bonusStr ? " • Сила +" + dispItem.bonusStr : "") + (dispItem.bonusInt ? " • Инт +" + dispItem.bonusInt : ""))
        : (nat.slot === "armor"
          ? ("Защ. +" + (dispItem.def || 0) + " • ОЗ +" + (dispItem.hp || 0) + (dispItem.mp ? " • Мана +" + dispItem.mp : ""))
          : self.formatMods(dispItem.mods || {}));
      out.push({
        id: id, slot: nat.slot, rank: dispItem.rank || "E", name: dispItem.name,
        desc: dispItem.desc || "", modsTxt: statsTxt,
        currency: isMythicCraft ? "mythic_craft" : (isMonarchOrSpecial ? "relic_boss" : "won"),
        goldItem: null, nativeItem: nat.item,
        count: (g.wonOwned[id] && g.wonOwned[id].count) ? g.wonOwned[id].count : 1,
        equipped: self.isEquippedOnMain(s, id)
      });
    });

    return out;
  },

  openGearManagerModal: function(filterSlot) {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Снаряжение")) return;
    this.ensureFields(s);
    this._gearModalFilter = filterSlot || "ALL";
    var f = this._gearModalFilter;
    var all = this.collectAllOwnedGear(s);
    var list = all.filter(function(x) { return f === "ALL" || x.slot === f; });
    var cd = this.getAuctionCooldownLeft(s);
    var self = this;

    var tabs = '<div class="gshop-rank-row">' +
      [["ALL","Все"],["weapon","⚔️"],["armor","🛡️"],["ring","💍"],["amulet","📿"],["rune","🔮"]].map(function(p) {
        return '<button class="chip ' + (f === p[0] ? "active" : "") + '" onclick="SL.core.goldShop.openGearManagerModal(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var cards = list.map(function(entry) {
      var sellBtns = "";
      if (entry.currency === "won") {
        var wRef = self.getWonSellRefund(entry.nativeItem);
        sellBtns = '<button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.goldShop.sellWonItemForWon(\'' + entry.id + '\',\'' + entry.slot + '\')">💰 Продать (+₩' + wRef.toLocaleString("ru-RU") + ')</button>';
      } else if (entry.currency === "gold") {
        var gRef = self.getGoldSellRefund(entry.goldItem);
        sellBtns =
          '<button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:11px;" onclick="SL.core.goldShop.sellGoldItemForGold(\'' + entry.id + '\')">🪙 Продать (+' + gRef.toLocaleString("ru-RU") + ' 🪙)</button>' +
          '<button class="btn btn-violet" style="min-height:38px;padding:6px;font-size:11px;" ' + (cd > 0 ? "disabled" : "") + ' onclick="SL.core.goldShop.openListAuctionModal(\'' + entry.id + '\')">🔨 Аукцион ₩ ' + (cd > 0 ? ("(" + cd + "д)") : "") + '</button>';
      } else if (entry.currency === "mythic_craft") {
        sellBtns = '<span class="pill pill-violet" style="text-align:center;">🌌 Мифик Кузницы</span>';
      } else {
        sellBtns = '<span class="pill pill-gold" style="text-align:center;">🏆 Бесценный трофей</span>';
      }

      return '<div class="gshop-item-card ' + (entry.equipped ? "gs-equipped" : "") + '">' +
        '<div class="row-between">' +
          '<div><span class="rank-badge rank-' + entry.rank + '">' + entry.rank + '</span> <b>' + entry.name + '</b></div>' +
          '<span class="pill ' + (entry.equipped ? "pill-gold" : "") + '">' + (entry.equipped ? "✔ НАДЕТО" : (self.SLOT_LABEL[entry.slot] || entry.slot)) + '</span>' +
        '</div>' +
        (entry.modsTxt ? '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ ' + entry.modsTxt + '</div>' : '') +
        '<div class="txt-dim" style="font-size:11px;">' + (entry.currency === "won" ? "Куплено за Воны ₩ (продажа только за ₩)" : (entry.currency === "gold" ? "Эксклюзив за Золото 🪙 (продажа за 🪙 или Аукцион за ₩ раз в 7 дн.)" : (entry.currency === "mythic_craft" ? "Синтезированный Мифик Бездны (сохраняется в NG+)" : "Реликвия Босса"))) + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn ' + (entry.equipped ? "btn-ghost" : "btn-primary") + '" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.goldShop.equipOnMain(\'' + entry.id + '\',\'' + entry.slot + '\')">' + (entry.equipped ? "Снять с героя" : "⚡ Надеть на героя") + '</button>' +
          (entry.currency === "won" ? sellBtns : '<div class="stack" style="gap:4px;">' + sellBtns + '</div>') +
        '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎒 СНАРЯЖЕНИЕ И ПРОДАЖА (' + all.length + ') ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card txt-dim" style="font-size:11.5px;">Все вещи надеваются прямо на <b>основные слоты персонажа</b>! Вещи за ₩ продаются за ₩; вещи за 🪙 — за 🪙 или на <b>Аукционе за ₩ (1 раз в 7 дней)</b>.</div>' +
        tabs +
        (cards ? ('<div class="stack" style="gap:7px;">' + cards + '</div>') : '<div class="card txt-dim" style="text-align:center;">В этом слоте пока нет купленных вещей.</div>') +
      '</div>'
    );
  },

  // ==========================================
  // 5. UI ЗОЛОТОГО МАГАЗИНА И АУКЦИОНА (БЕЗ ФЕЙКОВОЙ «СУМКИ / АРСЕНАЛА»!)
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
    var ownedGoldCnt = Object.keys(g.bag).reduce(function(acc, k) { return acc + (g.bag[k] || 0); }, 0);
    var lotsReady = g.lots.filter(function(l) { return l.status !== "active"; }).length;
    var cd = this.getAuctionCooldownLeft(s);

    var header =
      '<div class="gshop-hero-bar">' +
        '<div class="row-between"><b style="font-size:14.5px;color:#fef08a;">🪙 ЗОЛОТОЙ МАГАЗИН СИСТЕМЫ</b><span class="pill pill-gold">🪙 ' + s.gold.toLocaleString("ru-RU") + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Покупаешь за 🪙 → сразу надевается в <b>основные слоты персонажа</b>! Продать золотые вещи можно за 🪙 (60%) или на <b>Аукционе за ₩ (1 раз в 7 дней)</b>!</div>' +
        '<div class="font-switch-row">' +
          '<button class="chip ' + (this._mode === "catalog" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.goldShop.setMode(\'catalog\')">🪙 Каталог (120)</button>' +
          '<button class="chip ' + (this._mode === "owned" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.goldShop.setMode(\'owned\')">⚔️ Мои вещи (' + ownedGoldCnt + ')</button>' +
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
        var isEq = self.isEquippedOnMain(s, it.id);
        var canBuy = s.gold >= it.goldCost;
        var modsTxt = self.formatMods(it.data);
        var slotTag = it.equipSlot ? ('<span class="pill">' + self.SLOT_LABEL[it.equipSlot] + '</span>') : '<span class="pill">🧪 Эликсир</span>';

        return '<div class="gshop-item-card gs-r-' + it.rank + ' ' + (isEq ? "gs-equipped" : "") + '">' +
          '<div class="row-between">' +
            '<div><span class="rank-badge rank-' + it.rank + '">' + it.rank + '</span> <b>' + it.ico + ' ' + it.name + '</b></div>' +
            (isEq ? '<span class="pill pill-gold">✔ НА ПЕРСОНАЖЕ</span>' : (owned > 0 ? '<span class="pill pill-gold">Есть: ' + owned + '</span>' : slotTag)) +
          '</div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + it.desc + '</div>' +
          (modsTxt ? '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ ' + modsTxt + '</div>' : '') +
          '<div class="row-between" style="font-size:11px;color:#fde68a;">' +
            '<span>Цена: <b>' + it.goldCost.toLocaleString("ru-RU") + ' 🪙</b></span>' +
            '<span>Возврат продажи: <b>' + self.getGoldSellRefund(it).toLocaleString("ru-RU") + ' 🪙</b></span>' +
          '</div>' +
          '<button class="btn ' + (canBuy ? "btn-gold" : "btn-ghost") + '" style="min-height:42px;padding:8px;" ' + (canBuy ? "" : "disabled") + ' onclick="SL.core.goldShop.buyGoldItem(\'' + it.id + '\')">🪙 Купить' + (it.equipSlot ? ' и надеть' : '') + ' (' + it.goldCost.toLocaleString("ru-RU") + ' 🪙)</button>' +
        '</div>';
      }).join("");

      var pager = '<div class="gshop-pager">' +
        '<button class="btn btn-ghost" style="width:auto;min-height:40px;padding:6px 12px;" ' + (this._page <= 1 ? "disabled" : "") + ' onclick="SL.core.goldShop.setPage(' + (this._page - 1) + ')">← Пред.</button>' +
        '<span class="txt-dim" style="font-size:12px;">Стр. <b>' + this._page + '/' + totalPages + '</b> (' + list.length + ' шт.)</span>' +
        '<button class="btn btn-ghost" style="width:auto;min-height:40px;padding:6px 12px;" ' + (this._page >= totalPages ? "disabled" : "") + ' onclick="SL.core.goldShop.setPage(' + (this._page + 1) + ')">След. →</button>' +
      '</div>';

      body = catBar + rankBar + searchBar + (cards ? ('<div class="stack">' + cards + '</div>' + pager) : '<div class="card txt-dim" style="text-align:center;">Ничего не найдено по фильтру.</div>');
    } else if (this._mode === "owned") {
      // Все купленные за Золото вещи (надеваются на ОСНОВНЫЕ слоты героя + продажа за 🪙 или Аукцион за ₩ раз в 7 дн.!)
      var ownedIds = Object.keys(g.bag).filter(function(id) { return (g.bag[id] || 0) > 0; });
      var ownedCards = ownedIds.map(function(id) {
        var it = self.getItemById(id);
        if (!it) return "";
        var cnt = g.bag[id];
        var isEq = self.isEquippedOnMain(s, id);
        var modsTxt = self.formatMods(it.data);
        var gRef = self.getGoldSellRefund(it);
        var aucEst = self.getBaseAuctionWon(it);

        return '<div class="gshop-item-card gs-r-' + it.rank + ' ' + (isEq ? "gs-equipped" : "") + '">' +
          '<div class="row-between">' +
            '<div><span class="rank-badge rank-' + it.rank + '">' + it.rank + '</span> <b>' + it.ico + ' ' + it.name + '</b></div>' +
            '<span class="pill ' + (isEq ? "pill-gold" : "") + '">' + (isEq ? "✔ НА ПЕРСОНАЖЕ" : ("×" + cnt)) + '</span>' +
          '</div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + (it.equipSlot ? ("Слот: <b>" + self.SLOT_LABEL[it.equipSlot] + "</b> • ") : "") + it.desc + '</div>' +
          (modsTxt ? '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ ' + modsTxt + '</div>' : '') +
          '<div class="grid-2">' +
            (it.cat === "elixir"
              ? '<button class="btn btn-success-ui" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.goldShop.useGoldElixir(\'' + it.id + '\')">🧪 Применить</button>'
              : '<button class="btn ' + (isEq ? "btn-ghost" : "btn-primary") + '" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.goldShop.equipOnMain(\'' + it.id + '\',\'' + it.equipSlot + '\')">' + (isEq ? "Снять с героя" : "⚡ Надеть на героя") + '</button>') +
            '<button class="btn btn-gold" style="min-height:40px;padding:7px;font-size:11.5px;" onclick="SL.core.goldShop.sellGoldItemForGold(\'' + it.id + '\')">🪙 Продать (+' + gRef.toLocaleString("ru-RU") + ' 🪙)</button>' +
          '</div>' +
          '<button class="btn btn-violet" style="min-height:38px;padding:6px;font-size:11.5px;" ' + (cd > 0 ? "disabled" : "") + ' onclick="SL.core.goldShop.openListAuctionModal(\'' + it.id + '\')">🔨 Выставить на Аукцион за ₩ (~' + (aucEst >= 1000000 ? (aucEst / 1000000).toFixed(1) + "М" : Math.round(aucEst / 1000) + "к") + ')' + (cd > 0 ? (" • доступно через " + cd + " дн.") : " • 1 раз в 7 дн.") + '</button>' +
        '</div>';
      }).join("");

      body =
        '<button class="btn btn-primary" onclick="SL.core.goldShop.openGearManagerModal(\'ALL\')">🎒 Открыть всё снаряжение (Воновые + Золотые + Продажа ▸)</button>' +
        (ownedCards ? ('<div class="stack">' + ownedCards + '</div>') : '<div class="card txt-dim" style="text-align:center;">У тебя пока нет купленных золотых вещей. Покупай в Каталоге (120) — они сразу надеваются на основного персонажа!</div>');
    } else {
      // 7-ДНЕВНЫЙ АУКЦИОН ЗА ВОНЫ (1 РАЗ В 7 ДНЕЙ)
      var statsBar = '<div class="card row-between" style="font-size:12px;">' +
        '<span>Выставление: <b class="' + (cd === 0 ? "txt-success" : "txt-gold") + '">' + (cd === 0 ? "ДОСТУПНО!" : ("через " + cd + " дн.")) + '</b></span>' +
        '<span>Продано: <b class="txt-gold">' + (g.totalAuctionSold || 0) + '</b></span>' +
      '</div>';

      var lotCards = g.lots.map(function(lot) {
        var dLeft = Math.max(0, lot.endDay - s.day);
        var cls = lot.status === "sold" ? "auc-sold" : (lot.status === "expired" ? "auc-expired" : "");
        var statusPill = lot.status === "sold"
          ? '<span class="pill pill-gold">✔ ПРОДАНО!</span>'
          : (lot.status === "expired" ? '<span class="pill pill-danger">НЕ КУПЛЕНО</span>' : '<span class="pill">⏳ Осталось ' + dLeft + ' дн.</span>');

        var bidInfo = lot.bidsCount > 0
          ? '<div style="font-size:12.5px;color:#6ee7b7;font-weight:900;">💰 Текущая ставка: ₩' + lot.currentBid.toLocaleString("ru-RU") + ' (' + lot.bidsCount + ' ст.)</div><div class="txt-dim" style="font-size:11.5px;">Лидер: <b>' + lot.topBidder + '</b></div>'
          : '<div class="txt-dim" style="font-size:12px;">Старт: <b>₩' + lot.startPrice.toLocaleString("ru-RU") + '</b> • Ставок пока нет</div>';

        var btnHtml = lot.status === "sold"
          ? '<button class="btn btn-success-ui" onclick="SL.core.goldShop.claimAuctionLot(\'' + lot.uid + '\')">💰 Забрать выручку (+₩' + lot.currentBid.toLocaleString("ru-RU") + ')</button>'
          : (lot.status === "expired"
            ? '<button class="btn btn-primary" onclick="SL.core.goldShop.claimAuctionLot(\'' + lot.uid + '\')">📦 Вернуть предмет</button>'
            : (lot.bidsCount === 0
              ? '<button class="btn btn-ghost" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.goldShop.cancelAuctionLot(\'' + lot.uid + '\')">↩ Снять лот (пока нет ставок)</button>'
              : '<div class="txt-gold" style="font-size:11px;font-weight:800;">🔒 Идут живые торги — выплата в День ' + lot.endDay + '!</div>'));

        return '<div class="auc-lot-card ' + cls + '">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + lot.itemRank + '">' + lot.itemRank + '</span> <b>' + lot.itemIco + ' ' + lot.itemName + '</b></div>' + statusPill + '</div>' +
          bidInfo + btnHtml +
        '</div>';
      }).join("");

      body = statsBar +
        '<div class="card txt-dim" style="font-size:11.5px;">Золотые артефакты можно продать за <b>Воны ₩</b> только здесь — выставление доступно <b>1 раз в 7 дней</b>, торги идут 7 дней!</div>' +
        (lotCards ? ('<div class="stack">' + lotCards + '</div>') : '<div class="card txt-dim" style="text-align:center;">Активных лотов нет. Перейди во вкладку <b>⚔️ Мои вещи</b>, чтобы выставить золотой предмет на Аукцион!</div>');
    }

    return backBar + header + body;
  }
};

// ==========================================
// 6. ИНТЕГРАЦИЯ В ОСНОВНЫЕ СЛОТЫ ПЕРСОНАЖА, ПРОФИЛЬ И РЫНОК (v0.9.8)
// ==========================================
(function() {
  // 1. РЕГИСТРИРУЕМ ВСЕ 100 ЭКИПИРУЕМЫХ ПРЕДМЕТОВ В ОСНОВНОЙ ДВИЖОК (Оружие / Броня / Артефакты)!
  if (SL.core.state.getAllWeapons) {
    var origAllW98 = SL.core.state.getAllWeapons;
    SL.core.state.getAllWeapons = function() {
      return origAllW98.call(this).concat(SL.data.goldShopNative.weapons || []);
    };
  }
  if (SL.core.state.getAllArmors) {
    var origAllA98 = SL.core.state.getAllArmors;
    SL.core.state.getAllArmors = function() {
      return origAllA98.call(this).concat(SL.data.goldShopNative.armors || []);
    };
  }
  if (SL.core.state.getAllArtifacts) {
    var origAllArt98 = SL.core.state.getAllArtifacts;
    SL.core.state.getAllArtifacts = function() {
      return origAllArt98.call(this).concat(SL.data.goldShopNative.artifacts || []);
    };
  }

  // 2. Миграция (включая автоперенос со старой v0.9.2 на реальные слоты персонажа!)
  var origMig98 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig98.call(this, raw);
    SL.core.goldShop.ensureFields(s);
    s.version = "0.9.8";
    return s;
  };

  // 3. Дополнительные %-модификаторы от НАДЕТОГО золотого Оружия или Брони (без дублирования артефактов!)
  var origPass98 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass98.call(this);
    var s = this.run;
    if (!s) return p;
    if (s.weaponId && s.weaponId.indexOf("gs_w") === 0) {
      var w = (SL.data.goldShopNative.weapons || []).find(function(x) { return x.id === s.weaponId; });
      var wRf = (SL.core.balance130 && SL.core.balance130.getReforgeLevel) ? SL.core.balance130.getReforgeLevel(s, s.weaponId) : 0;
      var wMult = 1 + wRf * 0.15;
      if (w && w.extraMods) {
        Object.keys(w.extraMods).forEach(function(k) {
          if (!w.extraMods[k]) return;
          p[k] = (p[k] || 0) + (k === "lifesteal" ? w.extraMods[k] : Math.round(w.extraMods[k] * wMult));
        });
      }
    }
    if (s.armorId && s.armorId.indexOf("gs_a") === 0) {
      var a = (SL.data.goldShopNative.armors || []).find(function(x) { return x.id === s.armorId; });
      var aRf = (SL.core.balance130 && SL.core.balance130.getReforgeLevel) ? SL.core.balance130.getReforgeLevel(s, s.armorId) : 0;
      var aMult = 1 + aRf * 0.15;
      if (a && a.extraMods) {
        Object.keys(a.extraMods).forEach(function(k) {
          if (!a.extraMods[k]) return;
          p[k] = (p[k] || 0) + (k === "lifesteal" ? a.extraMods[k] : Math.round(a.extraMods[k] * aMult));
        });
      }
    }
    return p;
  };

  // 4. Ежедневный тик 7-дневного Аукциона
  var origNewDay98 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay98.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.goldShop.tickDailyAuction(s);
    }
  };

  // 5. Подключение в хаб «🛍 Рынок Сеула» + кнопка продажи снаряжения в Оружии/Броне/Артефактах!
  if (SL.core.uiHubs && SL.core.uiHubs.openShop) {
    var origOpenShop98 = SL.core.uiHubs.openShop;
    SL.core.uiHubs.openShop = function(id) {
      if (id === "gold_shop" || id === "gold_auction") {
        SL.core.goldShop._mode = (id === "gold_auction") ? "auction" : "catalog";
        this.shopView = "gold_shop";
        SL.ui.render();
        window.scrollTo(0, 0);
        return;
      }
      return origOpenShop98.call(this, id);
    };
  }

  var origTabShop98 = SL.ui.tabShop;
  SL.ui.tabShop = function() {
    var s = SL.core.state.run;
    if (!s) return origTabShop98.call(this);
    SL.core.goldShop.ensureFields(s);
    var hubs = SL.core.uiHubs;

    if (hubs && hubs.shopView === "gold_shop") {
      return SL.core.goldShop.renderGoldShopView(s);
    }

    var html = origTabShop98.call(this);
    if (hubs && !hubs.shopView) {
      var g = s.goldShopState;
      var readyLots = g.lots.filter(function(l) { return l.status !== "active"; }).length;
      var activeLots = g.lots.filter(function(l) { return l.status === "active"; }).length;

      var goldRow = hubs.renderHubRow({
        ico: "🪙", title: "Золотой Магазин Системы (120)",
        sub: "Эксклюзивы за 🪙 — надеваются прямо на персонажа! Продажа за 🪙",
        badge: s.gold.toLocaleString("ru-RU") + " 🪙", badgeCls: "pill-gold", cls: "hub-gold",
        onclick: "SL.core.uiHubs.openShop('gold_shop')"
      });

      var aucRow = hubs.renderHubRow({
        ico: "🔨", title: "Твой Аукцион (1 раз в 7 дней)",
        sub: "Продажа золотых эксклюзивов за миллионы Вон ₩!",
        badge: readyLots > 0 ? ("💰 " + readyLots + " ГОТОВО!") : (activeLots + " лот."),
        badgeCls: readyLots > 0 ? "pill-danger" : "pill-gold",
        cls: readyLots > 0 ? "hub-green" : "hub-violet",
        onclick: "SL.core.uiHubs.openShop('gold_auction')"
      });

      var sellRow = hubs.renderHubRow({
        ico: "🎒", title: "Моё Снаряжение и Продажа",
        sub: "Надеть вещи на героя • Продать воновые за ₩, золотые за 🪙",
        badge: SL.core.goldShop.collectAllOwnedGear(s).length + " шт.", cls: "hub-green",
        onclick: "SL.core.goldShop.openGearManagerModal('ALL')"
      });

      var listPos = html.indexOf('<div class="hub-list">');
      if (listPos !== -1) {
        html = html.slice(0, listPos + 22) + goldRow + aucRow + sellRow + html.slice(listPos + 22);
      }
    } else if (hubs && (hubs.shopView === "gear" || hubs.shopView === "artifacts")) {
      // В разделах Оружие/Броня и Артефакты добавляем быструю кнопку «💰 Продать / Сменить снаряжение»!
      var quickSellBtn = '<button class="btn btn-gold" style="min-height:42px;padding:8px;font-size:12.5px;" onclick="SL.core.goldShop.openGearManagerModal(\'' + (hubs.shopView === "gear" ? "weapon" : "ring") + '\')">🎒 Моё Снаряжение: Надеть или Продать (₩ / 🪙) ▸</button>';
      var hStartG = html.indexOf('hub-back-bar');
      var backEnd = -1;
      if (hStartG !== -1) {
        var tEndG = html.indexOf('</div>', hStartG);
        var oEndG = tEndG !== -1 ? html.indexOf('</div>', tEndG + 6) : -1;
        backEnd = (oEndG !== -1 && html.slice(hStartG, tEndG).indexOf('hub-back-title') !== -1) ? oEndG : tEndG;
      }
      if (backEnd !== -1) html = html.slice(0, backEnd + 6) + quickSellBtn + html.slice(backEnd + 6);
    }
    return html;
  };

  // 6. Переход из Центра Уведомлений 🔔
  if (SL.core.notify && SL.core.notify.triggerAction) {
    var origNotifAct98 = SL.core.notify.triggerAction;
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
      return origNotifAct98.call(this, notifId, action);
    };
  }

  // 7. В Профиле (viewProfile) — УБИРАЕМ фейковый «Системный Арсенал», ставим кнопку «🎒 Снаряжение и Продажа»!
  var origProf98 = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var s = SL.core.state.run;
    if (s) SL.core.goldShop.ensureFields(s);
    var html = origProf98.call(this);
    if (!s) return html;
    var cnt = SL.core.goldShop.collectAllOwnedGear(s).length;
    var btn =
      '<button class="btn btn-gold" style="min-height:44px;padding:9px 12px;font-size:13px;" onclick="SL.core.goldShop.openGearManagerModal(\'ALL\')">🎒 Снаряжение персонажа: Надеть / Продать (' + cnt + ' шт.) ▸</button>';
    var eqGrid = html.indexOf('<div class="equip-grid">');
    if (eqGrid !== -1) {
      html = html.slice(0, eqGrid) + btn + html.slice(eqGrid);
    }
    return html;
  };
})();
