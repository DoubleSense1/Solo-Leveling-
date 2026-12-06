window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 7/15 (v0.5.6): РАСТЯНУТАЯ ХРОНОЛОГИЯ (720+ ДНЕЙ)
// + БОЛЬШОЙ ОСНОВНОЙ СЮЖЕТ «ВТОРОЙ ИГРОК» (12 ГЛАВ • 5 АКТОВ)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.6";
}

// 1. РАСТЯГИВАЕМ ВЕСЬ ИГРОВОЙ КАЛЕНДАРЬ НА 2 ИГРОВЫХ ГОДА (720+ ДНЕЙ)
(function() {
  // 5 Эпох мира (в 3+ раза длиннее для спокойного развития)
  SL.data.worldEras = [
    { id: "era_1", name: "Эпоха I: Пробуждение в тени",  minDay: 1,   maxDay: 75,   desc: "Первые месяцы в Сеуле. Становление охотника (E → D), выживание, первые напарники и пробуждение Системы." },
    { id: "era_2", name: "Эпоха II: Красные Врата",      minDay: 76,  maxDay: 195,  desc: "Аномальные разломы и прорывы участились. Рост до C/B-ранга, интриги гильдий и рождение Монарха Теней." },
    { id: "era_3", name: "Эпоха III: Пламя Чеджу",       minDay: 196, maxDay: 360,  desc: "Остров Чеджу становится главной угрозой Азии. Выход в элиту (A-ранг), своя гильдия и приход Японии." },
    { id: "era_4", name: "Эпоха IV: Тени Монархов",      minDay: 361, maxDay: 520,  desc: "Гигантские S-врата в Токио, гибель Национальных охотников и столкновение титанов мирового рейтинга." },
    { id: "era_5", name: "Эпоха V: Война Конца",         minDay: 521, maxDay: 9999, desc: "Тотальная война с Монархами, Архитектор Системы и рождение Новой Эры Охотников (S → SS)." }
  ];

  // Новые комфортные даты для всех 44 канонических вех (Дни 1 → 720)
  var dayScaleMap = {
    c_01: 1,   c_02: 8,   c_03: 18,  c_04: 26,  c_05: 34,  c_06: 44,  c_07: 54,  c_08: 62,  c_09: 72,
    c_10: 84,  c_11: 96,  c_12: 112, c_13: 125, c_14: 140, c_15: 154, c_16: 168, c_17: 182, c_18: 194,
    c_19: 210, c_20: 226, c_21: 245, c_22: 262, c_23: 278, c_24: 294, c_25: 312, c_26: 330, c_27: 345, c_28: 358,
    c_29: 374, c_30: 394, c_31: 414, c_32: 434, c_33: 454, c_34: 476, c_35: 496, c_36: 516,
    c_37: 538, c_38: 564, c_39: 595, c_40: 625, c_41: 660, c_42: 682, c_43: 702, c_44: 720
  };
  if (Array.isArray(SL.data.canonTimeline)) {
    SL.data.canonTimeline.forEach(function(ev) {
      if (dayScaleMap[ev.id]) ev.day = dayScaleMap[ev.id];
    });
  }

  // Растягиваем автоматические Мировые Кризисы и увеличиваем срок сдерживания
  var crisisScale = {
    cr_ice_elves:    { minDay: 70,  daysLimit: 12 },
    cr_high_orcs:    { minDay: 155, daysLimit: 12 },
    cr_jeju_island:  { minDay: 245, daysLimit: 14 },
    cr_tokyo_giants: { minDay: 370, daysLimit: 15 },
    cr_monarch_war:  { minDay: 565, daysLimit: 18 }
  };
  if (Array.isArray(SL.data.worldCrises)) {
    SL.data.worldCrises.forEach(function(cr) {
      if (crisisScale[cr.id]) {
        cr.minDay = crisisScale[cr.id].minDay;
        cr.daysLimit = crisisScale[cr.id].daysLimit;
      }
    });
  }

  // Финальные титулы 12-й главы сюжета
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_guardian_seoul = {
    id: "t_guardian_seoul", name: "Щит Человечества",
    mods: { hpPct: 22, def: 32, goldPct: 18 },
    desc: "Финал сюжета: выбран путь Защитника Мира (+22% HP, +32 защиты, +18% Золота)."
  };
  SL.data.titles.t_shadow_emperor = {
    id: "t_shadow_emperor", name: "Император Закулисья",
    mods: { atkPct: 24, crit: 15, goldPct: 30 },
    desc: "Финал сюжета: Сеул и подполье склонились перед твоей властью (+24% урона, +15% крита, +30% Золота)."
  };
  SL.data.titles.t_free_monarch = {
    id: "t_free_monarch", name: "Свободный Монарх",
    mods: { atkPct: 20, magicPct: 20, dodge: 10, mpPct: 20 },
    desc: "Финал сюжета: ты отверг все цепи и стал равным богам (+20% атак/магии, +10% уворота, +20% MP)."
  };
})();

// ==========================================
// 2. ДАННЫЕ 12-ГЛАВНОГО ОСНОВНОГО СЮЖЕТА (АКТЫ I–V)
// ==========================================
window.SL.data.storyChapters = [
  // --- АКТ I: ТЕНЬ ПРОБУЖДЕНИЯ ---
  {
    num: 1, act: "АКТ I • Тень Пробуждения", title: "Второе Окно",
    minDay: 4, minLevel: 1,
    teaser: "В ночи перед твоими глазами вспыхивает синий текст Системы. Кто-то в Ассоциации уже заметил аномалию твоего пробуждения.",
    text: "Поздний вечер в Сеуле. Синяя панель Магазина Системы пульсирует прямо в твоём поле зрения. Неожиданно на телефон приходит зашифрованное сообщение с двух номеров: официальный вызов от инспектора Ассоциации и приглашение от теневого брокера из переулка Хондэ. Как ты сделаешь первый шаг в новом мире?",
    choices: [
      {
        label: "🏛 Явиться на проверку в Ассоциацию (Путь Закона: +12 Реп., +6 Кармы, +120 🪙)",
        path: "assoc",
        run: function(s) {
          SL.core.state.addReputation(12); SL.core.state.addKarma(6); s.gold += 120;
          return { type: "good", msg: "Инспектор Ассоциации отметил твою выдержку и выдал стартовую субсидию (+12 Реп., +6 Кармы, +120 🪙)." };
        }
      },
      {
        label: "☠ Встретиться с брокером Хондэ (Путь Подполья: +90 000 ₩, +150 🪙, -8 Кармы)",
        path: "shadow",
        run: function(s) {
          s.won += 90000; s.gold += 150; SL.core.state.addKarma(-8);
          return { type: "warn", msg: "Брокер сразу понял, что ты необычный пробуждённый, и оплатил знакомство авансом (+90 000 ₩, +150 🪙, -8 Кармы)." };
        }
      },
      {
        label: "⚡ Удалить оба сообщения и положиться только на Систему (Путь Одиночки: +1 Стат, +100 🪙)",
        path: "solo",
        run: function(s) {
          s.statPoints += 1; s.gold += 100;
          return { type: "sys", msg: "Система одобрила твою независимость: +1 свободное очко характеристик и +100 🪙!" };
        }
      }
    ]
  },
  {
    num: 2, act: "АКТ I • Тень Пробуждения", title: "Эхо Картенона",
    minDay: 18, minLevel: 3,
    teaser: "Трагедия в Двойном Подземелье потрясла Сеул. Ты встречаешь единственного выжившего E-ранга, который смотрит в пустой воздух точно так же, как ты.",
    text: "Крыша госпиталя Сеула. Молодой охотник E-ранга Сон Джин-Ву замирает, увидев, как ты пролистываешь невидимый воздух перед собой. Его голос звучит тихо и напряжённо: «Не может быть... Ты тоже получил это окно после пробуждения? Значит, я не один?»",
    choices: [
      {
        label: "🤝 Признаться и договориться держать связь (+20 Отн. с Джин-Ву, +8 Кармы, +180 🪙)",
        path: "assoc",
        run: function(s) {
          SL.core.relations.addRel("kr_jinwoo", 20); SL.core.state.addKarma(8); s.gold += 180;
          return { type: "good", msg: "Вы с Сон Джин-Ву заключили негласный пакт молчания о Системе (+20 Отн., +8 Кармы, +180 🪙)." };
        }
      },
      {
        label: "👁 Просканировать его Систему Восприятием и уйти (+340 🪙, +5 Отн.)",
        path: "solo",
        run: function(s) {
          SL.core.relations.addRel("kr_jinwoo", 5); s.gold += 340;
          return { type: "sys", msg: "Твоя Система считала резонанс Первого Игрока: начислено +340 🪙 Золота!" };
        }
      },
      {
        label: "☠ Предупредить: «В этом городе выживет лишь один Игрок» (+260 🪙, -12 Кармы, -20 Отн.)",
        path: "shadow",
        run: function(s) {
          SL.core.relations.addRel("kr_jinwoo", -20); SL.core.state.addKarma(-12); s.gold += 260;
          return { type: "bad", msg: "Между вами проскочила ледяная искра вражды (+260 🪙, -12 Кармы, -20 Отн. с Джин-Ву)." };
        }
      }
    ]
  },
  {
    num: 3, act: "АКТ I • Тень Пробуждения", title: "Сети Хондэ",
    minDay: 38, minLevel: 5,
    teaser: "Отдел Надзора (У Джин Чхоль) и банда контрабандистов сошлись из-за партии нестабильных рун. Тебе предлагают выбрать сторону.",
    text: "Ночной склад в районе Хондэ. Главный инспектор У Джин Чхоль с бойцами Надзора готовит облаву на склад «Ящеров», где спрятана партия нелегальных кристаллов и редкая руна. Через час начнётся штурм, но контрабандисты готовы заплатить тебе за отвлечение патруля.",
    choices: [
      {
        label: "🛡 Помочь У Джин Чхолю накрыть склад (+22 Реп., +12 Кармы, +160 000 ₩, +220 🪙)",
        path: "assoc",
        run: function(s) {
          SL.core.state.addReputation(22); SL.core.state.addKarma(12); s.won += 160000; s.gold += 220;
          SL.core.relations.addRel("kr_a_1", 18);
          return { type: "good", msg: "У Джин Чхоль поблагодарил за помощь в зачистке Хондэ (+22 Реп., +18 Отн. с У Джин Чхолем, +160к ₩, +220 🪙)!" };
        }
      },
      {
        label: "☠ Увести ящик с кристаллами под шумок (+320 000 ₩, +12 камн., -15 Кармы)",
        path: "shadow",
        run: function(s) {
          s.won += 320000; s.stones += 12; SL.core.state.addKarma(-15);
          return { type: "warn", msg: "Пока Надзор и «Ящеры» перестреливались, ты вынес главную кассу (+320к ₩, +12 камн., -15 Кармы)!" };
        }
      },
      {
        label: "⚖ Забрать руну Системы себе и не сдавать никого (+450 🪙, +6 Реп.)",
        path: "solo",
        run: function(s) {
          s.gold += 450; SL.core.state.addReputation(6);
          return { type: "sys", msg: "Ты впитал нестабильную руну напрямую через окно Системы (+450 🪙, +6 Реп.)!" };
        }
      }
    ]
  },

  // --- АКТ II: КРОВАВЫЕ РАЗЛОМЫ ---
  {
    num: 4, act: "АКТ II • Кровавые Разломы", title: "Тайный Разлом метро",
    minDay: 68, minLevel: 7,
    teaser: "Под станцией Хапчжон обнаружен скрытый синий разлом без регистрации Ассоциации.",
    text: "Заброшенный тоннель метро в три часа ночи. В воздухе дрожит аномальный синий разлом, полный концентрированной маны. " +
      "Если Сон Джин-Ву жив — он уже ждёт у входа с кинжалами, предлагая зачистить тоннель вместе. Если мёртв — разлом пульсирует, притягивая Второго Игрока.",
    choices: [
      {
        label: "⚔ Зачистить разлом плечом к плечу (или в честь Ассоциации) (+520 🪙, +25 Реп., +22 Отн. Джин-Ву)",
        path: "assoc",
        run: function(s) {
          s.gold += 520; SL.core.state.addReputation(25); SL.core.state.addKarma(8);
          if (!s.jinwooDead) SL.core.relations.addRel("kr_jinwoo", 22);
          s.fatigue = Math.min(100, s.fatigue + 16);
          return { type: "good", msg: "Аномалия метро успешно подавлена! (+520 🪙, +25 Реп., +8 Кармы" + (s.jinwooDead ? ")." : ", +22 Отн. с Сон Джин-Ву).") };
        }
      },
      {
        label: "🗡 Забрать главное ядро аномалии в одиночку (+950 🪙, +18 камн., -16 Кармы)",
        path: "shadow",
        run: function(s) {
          s.gold += 950; s.stones += 18; SL.core.state.addKarma(-16);
          if (!s.jinwooDead) SL.core.relations.addRel("kr_jinwoo", -22);
          return { type: "warn", msg: "Ты вырвал сердцевину разлома раньше остальных (+950 🪙, +18 камн., -16 Кармы)!" };
        }
      },
      {
        label: "🗺 Зафиксировать координаты для своего отряда (+Богатые Врата, +350 🪙)",
        path: "solo",
        run: function(s) {
          s.gold += 350;
          if (SL.core.dialogue) SL.core.dialogue.spawnRichGate("Сюжет: Разлом метро");
          return { type: "sys", msg: "Во вкладке 🌀 Врата открылась «★ НАВОДКА» без лицензии (+45% добычи) и +350 🪙!" };
        }
      }
    ]
  },
  {
    num: 5, act: "АКТ II • Кровавые Разломы", title: "Приговор Надзора",
    minDay: 105, minLevel: 9,
    teaser: "Всплывает заговор коррумпированных чиновников Ассоциации и охотников-убийц. Папка с доказательствами в твоих руках.",
    text: "После серии загадочных смертей в D-вратах к тебе попадает флешка с записями переговоров: влиятельные брокеры продают богатым клиентам «расправы внутри подземелий». За эту флешку тебе готовы заплатить миллион вон, но Председатель Го Гун Хи ищет правду.",
    choices: [
      {
        label: "🏛 Передать флешку лично Председателю Го Гун Хи (+40 Реп., +15 Кармы, +600 🪙)",
        path: "assoc",
        run: function(s) {
          SL.core.state.addReputation(40); SL.core.state.addKarma(15); s.gold += 600;
          SL.core.relations.addRel("kr_s_1", 25);
          return { type: "good", msg: "Го Гун Хи начал чистку в Ассоциации и объявил тебе личную благодарность (+40 Реп., +25 Отн. с Председателем, +600 🪙)!" };
        }
      },
      {
        label: "💰 Шантажировать заговорщиков и забрать выкуп (+1 150 000 ₩, +400 🪙, -20 Кармы)",
        path: "shadow",
        run: function(s) {
          s.won += 1150000; s.gold += 400; SL.core.state.addKarma(-20);
          return { type: "warn", msg: "Чиновники в панике перевели 1 150 000 ₩ на анонимный счёт (+400 🪙, -20 Кармы)." };
        }
      },
      {
        label: "🔥 Опубликовать компромат в прессе Сеула (+25 Реп., +2 Стата, +350 🪙)",
        path: "solo",
        run: function(s) {
          SL.core.state.addReputation(25); s.statPoints += 2; s.gold += 350;
          s.news.unshift({ day: s.day, tag: "СКАНДАЛ", kind: "personal", headline: "ВЗРЫВ В СМИ: Неизвестный охотник разоблачил коррупцию в Отделе Надзора!" });
          return { type: "sys", msg: "Скандал потряс Сеул! Система наградила за смелый ход: +2 очка статов, +25 Реп., +350 🪙!" };
        }
      }
    ]
  },
  {
    num: 6, act: "АКТ II • Кровавые Разломы", title: "Трон Смены Класса",
    minDay: 145, minLevel: 11,
    teaser: "Система открывает личное испытание Второго Игрока — в зале красных рыцарей тебя ждёт Страж Трона!",
    text: "Вспышка уведомления: [ВНИМАНИЕ! ДОСТУПНО ИСПЫТАНИЕ ПЕРЕРОЖДЕНИЯ ВТОРОГО ИГРОКА]. Пространство вокруг тебя складывается в багровый тронный зал. С пьедестала сходит Алый Страж Системы в доспехах из чёрного железа, поднимая двуручный меч!",
    choices: [
      {
        label: "⚔ Принять бой со Стражем Трона Системы (Сюжетный Босс → +1 600 🪙, +3 Стата, +35 Реп.!)",
        path: "solo",
        battle: {
          mode: "story_ch6_boss",
          enemy: {
            id: "story_crimson_warden", name: "Алый Страж Трона Системы [СЮЖЕТ]", rank: "B",
            hp: 2100, maxHp: 2100, atk: 175, def: 65, crit: 24,
            gold: 1600, won: 650000, exp: 950, stones: 30,
            isHorde: false, count: 1, maxCount: 1, poise: 160, maxPoise: 160, brokenTurns: 0,
            telegraph: "Страж Трона опускает алый меч, рассекая пол волной маны!",
            specialMult: 2.2, injuryChance: 55, bleedChance: 40,
            charging: false, stunned: false, bleedTurns: 0
          }
        }
      },
      {
        label: "↩ Отложить испытание и подготовиться получше",
        cancel: true
      }
    ]
  },

  // --- АКТ III: ПЛАМЯ ЧЕДЖУ ---
  {
    num: 7, act: "АКТ III • Пламя Чеджу", title: "Сломанный Прибор",
    minDay: 190, minLevel: 13,
    teaser: "Корея бурлит новостями о новых S-рангах. Главы гильдий «Охотники» и «Белый Тигр» зовут тебя на закрытый ужин.",
    text: "Закрытый зал небоскрёба в Каннаме. Чхве Джон Ин («Охотники») и Пэк Юн Хо («Белый Тигр») сидят напротив тебя. «Твой рост пугает даже наших аналитиков, — говорит Чхве Джон Ин. — Впереди буря на Острове Чеджу. Кого ты поддержишь в грядущем переделе сил?»",
    choices: [
      {
        label: "🔥 Поддержать «Охотников» (+25 Отн. с «Охотниками», +1 400 🪙, +750 000 ₩)",
        path: "assoc",
        run: function(s) {
          if (SL.core.guilds) SL.core.guilds.changeRelation("kg_hunters", 25);
          s.gold += 1400; s.won += 750000; SL.core.state.addReputation(30);
          return { type: "good", msg: "Чхве Джон Ин поднял бокал за стратегический альянс (+25 Отн. с «Охотниками», +750к ₩, +1 400 🪙, +30 Реп.)!" };
        }
      },
      {
        label: "🐯 Поддержать «Белого Тигра» (+25 Отн. с «Белым Тигром», +1 600 🪙, +600 000 ₩)",
        path: "shadow",
        run: function(s) {
          if (SL.core.guilds) SL.core.guilds.changeRelation("kg_whitetiger", 25);
          s.gold += 1600; s.won += 600000; SL.core.state.addReputation(25);
          return { type: "good", msg: "Пэк Юн Хо крепко пожал тебе руку: «В бою мы не подведём!» (+25 Отн. с «Белым Тигром», +600к ₩, +1 600 🪙)." };
        }
      },
      {
        label: "👑 Заявить, что скоро все гильдии будут считаться с тобой (+2 100 🪙, +2 Стата)",
        path: "solo",
        run: function(s) {
          s.gold += 2100; s.statPoints += 2; SL.core.state.addReputation(35);
          return { type: "sys", msg: "Оба S-ранга молча переглянулись, признав твою амбицию (+2 100 🪙, +2 очка статов, +35 Реп.)!" };
        }
      }
    ]
  },
  {
    num: 8, act: "АКТ III • Пламя Чеджу", title: "Тень над Чеджу",
    minDay: 245, minLevel: 15,
    teaser: "Японский S-ранг Гото Рюдзи ведёт двойную игру перед 4-м рейдом на Остров Чеджу. Ты перехватываешь их секретный план.",
    text: "Накануне высадки на Чеджу ты случайно слышишь закрытый разговор переводчика Гото Рюдзи: японская гильдия «Обнажённый Меч» планирует отступить в ключевой момент, чтобы обескровить корейских S-рангов и подчинить Корею! Как поступишь?",
    choices: [
      {
        label: "🇰🇷 Разоблачить заговор перед Го Гун Хи и спасти корейский авангард (+80 Реп., +20 Кармы, +2 600 🪙)",
        path: "assoc",
        run: function(s) {
          SL.core.state.addReputation(80); SL.core.state.addKarma(20); s.gold += 2600;
          if (SL.core.guilds) { SL.core.guilds.changeRelation("kg_hunters", 18); SL.core.guilds.changeRelation("wg_drawsword", -35); }
          s.news.unshift({ day: s.day, tag: "ГЕРОЙ", kind: "personal", headline: "КОРЕЯ СПАСЕНА: " + s.name + " сорвал тайный сговор перед рейдом на Чеджу!" });
          return { type: "good", msg: "Корейские гильдии избежали ловушки и прославили твоё имя (+80 Реп., +20 Кармы, +2 600 🪙)!" };
        }
      },
      {
        label: "🇯🇵 Продать молчание «Обнажённому Мечу» за баснословную сумму (+4 500 000 ₩, +2 000 🪙, -28 Кармы)",
        path: "shadow",
        run: function(s) {
          s.won += 4500000; s.gold += 2000; SL.core.state.addKarma(-28);
          if (SL.core.guilds) SL.core.guilds.changeRelation("wg_drawsword", 35);
          return { type: "bad", msg: "Гото Рюдзи заплатил 4 500 000 ₩ за твоё молчание и открыл союз с Японией (+2 000 🪙, -28 Кармы)." };
        }
      },
      {
        label: "⚡ Передать предупреждение лично Сон Джин-Ву и Ча Хэ Ин (+3 200 🪙, +35 Реп., +20 Отн.)",
        path: "solo",
        run: function(s) {
          s.gold += 3200; SL.core.state.addReputation(35);
          SL.core.relations.addRel("kr_s_2", 20);
          if (!s.jinwooDead) SL.core.relations.addRel("kr_jinwoo", 20);
          return { type: "sys", msg: "Элита Кореи получила сигнал вовремя, без политического шума (+3 200 🪙, +35 Реп., +20 Отн.)!" };
        }
      }
    ]
  },

  // --- АКТ IV: СТОЛКНОВЕНИЕ ТИТАНОВ ---
  {
    num: 9, act: "АКТ IV • Столкновение Титанов", title: "Два Игрока",
    minDay: 315, minLevel: 17,
    teaser: "Кульминация отношений с Сон Джин-Ву: союз, честная дуэль сквозь его Армию Теней или смертельная охота!",
    text: "Из ночных теней Сеула выступает Сон Джин-Ву — вокруг него клубится ледяная фиолетовая аура Монарха Теней. «Скоро на Землю придут Монархи. Нас двое Игроков в этом мире. Пришло время решить, кем мы станем друг для друга.»",
    choices: [
      {
        label: "🤝 Заключить Союз Двух Игроков (нужно Отн. ≥ 15 и Джин-Ву жив → Титул «Союзник Монарха»)",
        path: "assoc",
        reqFn: function(s) { return !s.jinwooDead && SL.core.relations.getRel("kr_jinwoo") >= 15; },
        run: function(s) {
          s.jinwooArc.stage = 3; s.jinwooArc.allyUnlocked = true; s.jinwooArc.finalChoice = "alliance";
          SL.core.relations.addRel("kr_jinwoo", 35);
          SL.core.state.addReputation(120); s.gold += 3500;
          SL.core.endgame.awardTitle("t_monarch_ally");
          return { type: "sys", msg: "Заключён великий Союз Двух Игроков! (+3 500 🪙, +120 Реп., Титул «Союзник Монарха»)." };
        }
      },
      {
        label: "⚔ Честная дуэль через Армию Теней (Бой → Титул «Равный Монарху» + 4 500 🪙)",
        path: "solo",
        reqFn: function(s) { return !s.jinwooDead; },
        customAction: function() {
          SL.core.endgame.resolveStory(3, "duel");
        }
      },
      {
        label: "☠ Охота на Монарха Теней / Принять путь Узурпатора (Бой насмерть или Титул Узурпатора)",
        path: "shadow",
        customAction: function(s) {
          if (s.jinwooDead) {
            SL.core.endgame.awardTitle("t_shadow_usurper");
            s.jinwooArc.stage = 3; s.jinwooArc.finalChoice = "usurper";
            s.gold += 4000;
            SL.core.story.completeChapter(9, "shadow", { type: "sys", msg: "Сон Джин-Ву уже мёртв — ты закрепил власть единственного Игрока (+4 000 🪙, Титул «Узурпатор Теней»)!" });
          } else {
            SL.core.combat.startHunterBattle("kr_jinwoo", true);
          }
        }
      }
    ]
  },
  {
    num: 10, act: "АКТ IV • Столкновение Титанов", title: "Визит Бюро США",
    minDay: 400, minLevel: 19,
    teaser: "ФБР Охотников США и «Улучшительница» Норма Сельнер прибыли в Сеул с предложением, от которого трудно отказаться.",
    text: "Люкс отеля в Сеуле. Замдиректора Бюро США и ясновидящая Норма Сельнер смотрят на тебя с благоговением и страхом: «Мы готовы усилить твой предел маны на 20–30% и выплатить 12 миллионов вон, если ты перейдёшь под американский флаг перед войной с Монархами.»",
    choices: [
      {
        label: "⚡ Пройти резонанс Нормы, но сохранить независимость Кореи (+4 Стата, +5 500 🪙, +90 Реп.)",
        path: "assoc",
        run: function(s) {
          s.statPoints += 4; s.gold += 5500; SL.core.state.addReputation(90);
          return { type: "sys", msg: "Норма Сельнер заглянула в твою бездну Системы и в ужасе отшатнулась — у тебя нет предела! (+4 очка статов, +5 500 🪙, +90 Реп.)." };
        }
      },
      {
        label: "💰 Выторговать секретный контракт на поставки (+12 000 000 ₩, +3 500 🪙, +25 Отн. с США)",
        path: "shadow",
        run: function(s) {
          s.won += 12000000; s.gold += 3500;
          if (SL.core.guilds) SL.core.guilds.changeRelation("wg_scav", 25);
          return { type: "good", msg: "Американское Бюро перевело колоссальный грант за партнёрство (+12 000 000 ₩, +3 500 🪙)!" };
        }
      },
      {
        label: "🔥 Отказать всем державам: «Я сам себе нация» (+6 500 🪙, +3 Стата, +70 Реп.)",
        path: "solo",
        run: function(s) {
          s.gold += 6500; s.statPoints += 3; SL.core.state.addReputation(70);
          return { type: "sys", msg: "Мировые СМИ назвали тебя новым «Охотником уровня Национальной Власти» (+6 500 🪙, +3 стата, +70 Реп.)!" };
        }
      }
    ]
  },

  // --- АКТ V: ВОЙНА КОНЦА ---
  {
    num: 11, act: "АКТ V • Война Конца", title: "Храм Архитектора",
    minDay: 480, minLevel: 21,
    teaser: "Чёрный Ключ открывает Двойное Подземелье Картенона. Архитектор Системы вызывает Второго Игрока на последний суд!",
    text: "Двери Храма Картенона распахиваются с громом. Шестикрылая статуя Архитектора Системы сходит с алтаря, поднимая рунические скрижали: «Ты не был задуман как сосуд Монарха, Второй Игрок... Но ты сломал все расчёты. Докажи право владеть Системой!»",
    choices: [
      {
        label: "🏛 Вступить в решающий бой с Архитектором Системы [SS] (→ Титул «Владыка Системы» + 65 000 🪙)",
        path: "solo",
        customAction: function() {
          SL.core.endgame.startArchitectBattle();
        }
      },
      {
        label: "↩ Вернуться в Сеул для финальной подготовки",
        cancel: true
      }
    ]
  },
  {
    num: 12, act: "АКТ V • Война Конца", title: "Рассвет Новой Эры",
    minDay: 580, minLevel: 23,
    teaser: "Финал кампании «Второй Игрок»! Война Монархов решена — каким станет мир под твоей рукой?",
    text: "Небо над Сеулом впервые за два года очищается от багровых трещин. Ты стоишь на вершине башни, глядя на возрождающийся мегаполис. Все гильдии, Ассоциация и тени разломов ждут твоего слова. Кем ты войдёшь в историю этого мира?",
    choices: [
      {
        label: "🛡 Щит Человечества — возглавить защиту мира от будущих разломов (+25 000 🪙, +30М ₩, Титул)",
        path: "assoc",
        run: function(s) {
          s.gold += 25000; s.won += 30000000; SL.core.state.addReputation(500); SL.core.state.addKarma(25);
          SL.core.endgame.awardTitle("t_guardian_seoul");
          s.news.unshift({ day: s.day, tag: "ЭПИЛОГ", kind: "personal", headline: "ВЕЛИКИЙ ФИНАЛ: " + s.name + " провозглашён Щитом Человечества Новой Эры!" });
          return { type: "sys", msg: "🏆 КАМПАНИЯ ЗАВЕРШЕНА! Ты стал легендарным Щитом Человечества (+25 000 🪙, +30М ₩, Титул «Щит Человечества»)! Игра продолжается в свободном режиме." };
        }
      },
      {
        label: "👑 Император Закулисья — подчинить рынок, подполье и мировые гильдии (+35 000 🪙, +50М ₩, Титул)",
        path: "shadow",
        run: function(s) {
          s.gold += 35000; s.won += 50000000; SL.core.state.addReputation(300); SL.core.state.addKarma(-25);
          SL.core.endgame.awardTitle("t_shadow_emperor");
          s.news.unshift({ day: s.day, tag: "ЭПИЛОГ", kind: "personal", headline: "ВЕЛИКИЙ ФИНАЛ: Мировые гильдии и Чёрный Рынок склонились перед Императором " + s.name + "!" });
          return { type: "sys", msg: "🏆 КАМПАНИЯ ЗАВЕРШЕНА! Ты стал Императором Закулисья (+35 000 🪙, +50М ₩, Титул «Император Закулисья»)! Игра продолжается в свободном режиме." };
        }
      },
      {
        label: "🌌 Свободный Монарх — шагнуть за грань Системы к новым мирам (+30 000 🪙, +5 Статов, Титул)",
        path: "solo",
        run: function(s) {
          s.gold += 30000; s.statPoints += 5; SL.core.state.addReputation(400);
          SL.core.endgame.awardTitle("t_free_monarch");
          s.news.unshift({ day: s.day, tag: "ЭПИЛОГ", kind: "personal", headline: "ВЕЛИКИЙ ФИНАЛ: Второй Игрок " + s.name + " обрёл статус Свободного Монарха!" });
          return { type: "sys", msg: "🏆 КАМПАНИЯ ЗАВЕРШЕНА! Ты стал Свободным Монархом (+30 000 🪙, +5 статов, Титул «Свободный Монарх»)! Игра продолжается в свободном режиме." };
        }
      }
    ]
  }
];

SL.core.story = {
  ensureFields: function(s) {
    if (!s) return;
    if (!s.storyState || typeof s.storyState !== "object") {
      s.storyState = {
        completed: [], // [1, 2, ...]
        alignment: { assoc: 0, shadow: 0, solo: 0 },
        choices: {}
      };
    }
    if (!Array.isArray(s.storyState.completed)) s.storyState.completed = [];
    if (!s.storyState.alignment) s.storyState.alignment = { assoc: 0, shadow: 0, solo: 0 };
    // Синхронизация со старым прогрессом jinwooArc (если сейв с v0.4–v0.5.5)
    if (s.jinwooArc) {
      if (s.jinwooArc.stage >= 1 && s.storyState.completed.indexOf(2) === -1) s.storyState.completed.push(2);
      if (s.jinwooArc.stage >= 2 && s.storyState.completed.indexOf(4) === -1) s.storyState.completed.push(4);
      if (s.jinwooArc.stage >= 3 && s.storyState.completed.indexOf(9) === -1) s.storyState.completed.push(9);
      if (s.jinwooArc.architectCleared && s.storyState.completed.indexOf(11) === -1) s.storyState.completed.push(11);
    }
  },

  getNextChapter: function() {
    var s = SL.core.state.run;
    if (!s) return null;
    this.ensureFields(s);
    for (var i = 0; i < SL.data.storyChapters.length; i++) {
      var ch = SL.data.storyChapters[i];
      if (s.storyState.completed.indexOf(ch.num) === -1) return ch;
    }
    return null;
  },

  isChapterUnlocked: function(ch) {
    var s = SL.core.state.run;
    if (!s || !ch) return false;
    this.ensureFields(s);
    if (s.storyState.completed.indexOf(ch.num) !== -1) return false;
    // Предыдущая глава должна быть пройдена
    if (ch.num > 1 && s.storyState.completed.indexOf(ch.num - 1) === -1) return false;
    var pMap = [0, 0, 160, 320, 520, 760, 1050, 1400, 1850, 2400, 3100, 3900, 4800];
    var reqP = pMap[ch.num] || 0;
    var myP = SL.core.state.getPowerRating();
    return (s.day >= ch.minDay && myP >= reqP) || (reqP > 0 && myP >= Math.round(reqP * 1.45));
  },

  getDominantPath: function() {
    var s = SL.core.state.run;
    if (!s) return "Не определён";
    this.ensureFields(s);
    var a = s.storyState.alignment;
    if (a.assoc === 0 && a.shadow === 0 && a.solo === 0) return "Не определён";
    if (a.assoc >= a.shadow && a.assoc >= a.solo) return "🏛 Линия Ассоциации";
    if (a.shadow >= a.assoc && a.shadow >= a.solo) return "☠ Линия Подполья";
    return "⚡ Путь Независимого Игрока";
  },

  completeChapter: function(num, path, res) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.storyState.completed.indexOf(num) === -1) s.storyState.completed.push(num);
    if (path && s.storyState.alignment[path] !== undefined) s.storyState.alignment[path] += 1;

    // Синхронизация со старыми проверками jinwooArc (для Мотивации и Квестов)
    if (s.jinwooArc) {
      if (num >= 2 && s.jinwooArc.stage < 1) s.jinwooArc.stage = 1;
      if (num >= 4 && s.jinwooArc.stage < 2) s.jinwooArc.stage = 2;
      if (num >= 9 && s.jinwooArc.stage < 3) s.jinwooArc.stage = 3;
      if (num >= 11) { s.jinwooArc.stage = 4; s.jinwooArc.architectCleared = true; }
    }

    var msg = (res && res.msg) ? res.msg : ("Глава " + num + " завершена!");
    SL.core.state.addLog((res && res.type) || "sys", "[СЮЖЕТ • ГЛАВА " + num + "] " + msg);
    SL.core.state.saveRun();
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 📖 ИТОГ ГЛАВЫ ' + num + ' / 12 ]</span></div>' +
        '<div class="card" style="font-size:12.5px;">' + msg + '</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Продолжить путь</button>' +
      '</div>'
    );
    SL.ui.render();
  },

  openChapter: function(num) {
    var s = SL.core.state.run;
    var ch = SL.data.storyChapters.find(function(x) { return x.num === num; });
    if (!s || !ch) return;
    if (!this.isChapterUnlocked(ch)) {
      var pMapT = [0, 0, 160, 320, 520, 760, 1050, 1400, 1850, 2400, 3100, 3900, 4800]; var reqPT = pMapT[ch.num] || 0;
      SL.ui.toast("Глава " + num + " откроется с Дня " + ch.minDay + " (Мощь " + reqPT + ") или досрочно при Мощи " + Math.round(reqPT * 1.45) + "!", "warn");
      return;
    }

    var btns = ch.choices.map(function(c, idx) {
      var locked = (typeof c.reqFn === "function" && !c.reqFn(s));
      return '<button class="btn ' + (idx === 0 ? "btn-primary" : (c.cancel ? "btn-ghost" : "")) + '" style="text-align:left;justify-content:flex-start;padding:9px 11px;font-size:12px;" ' + (locked ? "disabled" : "") + ' onclick="SL.core.story.pickChoice(' + num + ',' + idx + ')">' + c.label + '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ ' + ch.act + ' • ГЛАВА ' + ch.num + '/12 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div style="font-size:16px;font-weight:900;">' + ch.title + '</div>' +
        '<div class="card" style="font-size:12.5px;color:#e2e8f0;line-height:1.5;">' + ch.text + '</div>' +
        '<div class="sys-divider"></div>' +
        '<div class="stack" style="gap:6px;">' + btns + '</div>' +
      '</div>'
    );
  },

  pickChoice: function(num, idx) {
    var s = SL.core.state.run;
    var ch = SL.data.storyChapters.find(function(x) { return x.num === num; });
    if (!s || !ch || !ch.choices[idx]) return;
    var c = ch.choices[idx];
    if (c.cancel) { SL.ui.closeModal(); return; }
    if (typeof c.reqFn === "function" && !c.reqFn(s)) { SL.ui.toast("Условие этого выбора не выполнено!", "danger"); return; }

    SL.ui.closeModal();
    if (c.battle) {
      var enemy = Object.assign({}, c.battle.enemy);
      s.combat = {
        mode: c.battle.mode, storyChapterNum: num, storyPath: c.path,
        enemy: enemy, isBoss: true, turn: 1,
        guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
        momentum: 0, playerLine: "vanguard", order: "balanced", markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "📖 СЮЖЕТНЫЙ БОЙ (Глава " + num + "): " + enemy.name + "!" }]
      };
      SL.core.state.screen = "combat";
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }
    if (typeof c.customAction === "function") {
      c.customAction(s);
      return;
    }
    if (typeof c.run === "function") {
      var res = c.run(s);
      this.completeChapter(num, c.path, res);
    }
  },

  openCampaignModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var doneCnt = s.storyState.completed.length;
    var self = this;

    var rows = SL.data.storyChapters.map(function(ch) {
      var done = s.storyState.completed.indexOf(ch.num) !== -1;
      var open = self.isChapterUnlocked(ch);
      return '<div class="card stack" style="' + (done ? "opacity:0.55;border-color:var(--success);" : (open ? "border-color:var(--gold);background:rgba(251,191,36,0.09);" : "opacity:0.75;")) + '">' +
        '<div class="row-between"><b>' + (done ? "✔ " : (open ? "✦ " : "🔒 ")) + 'Глава ' + ch.num + ': ' + ch.title + '</b><span class="pill ' + (open ? "pill-gold" : "") + '">' + (done ? "Пройдена" : (open ? "ДОСТУПНА" : "Д" + ch.minDay + " / Мощь " + ([0,0,160,320,520,760,1050,1400,1850,2400,3100,3900,4800][ch.num] || 0))) + '</span></div>' +
        '<div class="txt-dim" style="font-size:10.5px;">' + ch.act + ' — ' + ch.teaser + '</div>' +
        (open ? '<button class="btn btn-violet pulse-alert" style="padding:6px;font-size:11.5px;" onclick="SL.core.story.openChapter(' + ch.num + ')">📖 Начать Главу ' + ch.num + '</button>' : '') +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 📖 ОСНОВНОЙ СЮЖЕТ: ВТОРОЙ ИГРОК (' + doneCnt + '/12) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:11.5px;"><span>Твоя линия: <b class="txt-accent">' + this.getDominantPath() + '</b></span><span class="txt-dim">День ' + s.day + ' • Ур.' + s.level + '</span></div>' +
        '<div class="txt-dim" style="font-size:10.5px;">Каждая глава открывается по дню и Мощи (либо досрочно, если твоя Мощь в 1.45× выше порога).</div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ РАСТЯНУТЫХ СРОКОВ И СЮЖЕТА В ДВИЖОК (v0.5.6)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.story.ensureFields(s);
    s.version = "0.5.6";
    return s;
  };

  // 2. Увеличиваем время до прорыва Врат (8–12 дней вместо 5–7)
  var origSpawnGate = SL.core.world.spawnGate;
  SL.core.world.spawnGate = function(forcedRank) {
    var s = SL.core.state.run;
    var before = s ? s.activeGates.length : 0;
    origSpawnGate.call(this, forcedRank);
    if (s && s.activeGates.length > before) {
      var newest = s.activeGates[s.activeGates.length - 1];
      newest.daysLeft = 8 + Math.floor(Math.random() * 5);
    }
  };

  // 3. Увеличиваем таймеры срочных квестов (5–6 дней и интервал 5 дней)
  if (SL.core.quests && SL.core.quests.spawnUrgentQuest) {
    var origSpawnUq = SL.core.quests.spawnUrgentQuest;
    SL.core.quests.spawnUrgentQuest = function(s) {
      origSpawnUq.call(this, s);
      if (s && s.urgentQuest) {
        s.urgentQuest.daysLeft = Math.max(5, (s.urgentQuest.daysLeft || 3) + 3);
        s.urgentQuest.desc = s.urgentQuest.desc.replace(/за \d+ дн\./, "за " + s.urgentQuest.daysLeft + " дн.").replace(/за \d+ дня/, "за " + s.urgentQuest.daysLeft + " дн.");
      }
    };
    var origTickUq = SL.core.quests.tickUrgentQuest;
    SL.core.quests.tickUrgentQuest = function() {
      var s = SL.core.state.run;
      if (s && !s.urgentQuest && s.day >= 2 && (s.day - s.lastUrgentDay < 5)) {
        // Не спавним срочный квест чаще раза в 5 дней!
        if (s.day - s.contractsRefreshDay >= 4) SL.core.quests.refreshGuildContracts(s, false);
        return;
      }
      return origTickUq.call(this);
    };
  }

  // 4. Синхронизация officialRank Сон Джин-Ву и фаз Армии Теней с новым календарём (S-ранг на 182 день, Армия Теней 110 / 245)!
  var origSnap = SL.core.world.getHunterSnapshot;
  SL.core.world.getHunterSnapshot = function(h) {
    var snap = origSnap.call(this, h);
    var s = SL.core.state.run;
    if (h && h.isJinWoo && s && !s.jinwooDead) {
      snap.officialRank = s.day >= 182 ? "S" : "E";
    }
    return snap;
  };

  if (SL.core.jinwooArmy && SL.core.jinwooArmy.buildWaves) {
    var origBuildWaves = SL.core.jinwooArmy.buildWaves;
    SL.core.jinwooArmy.buildWaves = function(jwEnemy, day, lethal) {
      // Переводим новый календарь (0..720) в старые пороги (36 / 77) для buildWaves
      var mappedDay = day < 112 ? 20 : (day < 245 ? 50 : 90);
      return origBuildWaves.call(this, jwEnemy, mappedDay, lethal);
    };
  }

  // 5. Обработка побед в сюжетных боях (Глава 6, Глава 9, Глава 11)
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "story_ch6_boss") {
      s.gold += 1600; s.won += 650000; s.statPoints += 3;
      SL.core.state.addReputation(35);
      SL.core.state.addExp(950);
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 14);
      SL.core.story.completeChapter(6, "solo", {
        type: "sys",
        msg: "Алый Страж Трона Системы пал! Ты прошёл Перерождение Второго Игрока: +1 600 🪙, +650 000 ₩, +3 очка статов, +35 Реп.!"
      });
      return;
    }

    var wasJWStory = !!(c && (c.mode === "jinwoo_story_duel" || (c.mode === "hunter_kill" && c.hunterId === "kr_jinwoo")));
    var wasArch = !!(c && c.mode === "architect_boss");
    origVic.call(this);

    if (s) {
      SL.core.story.ensureFields(s);
      if (wasJWStory && s.storyState.completed.indexOf(9) === -1) {
        s.storyState.completed.push(9);
        SL.core.state.saveRun();
      }
      if (wasArch && s.storyState.completed.indexOf(11) === -1) {
        s.storyState.completed.push(11);
        SL.core.state.saveRun();
      }
    }
  };

  // 6. Обновляем подпись о сроках кризисов и заменяем старый 4-главный сюжет в 🔥 Эндгейм на 12-главную кампанию!
  var origRenderEg = SL.core.endgame.renderEndgameTab;
  SL.core.endgame.renderEndgameTab = function() {
    var html = origRenderEg.call(this);
    html = html.replace(
      "Дни 14 / 28 / 45 / 65 / 90",
      "Дни 70 / 155 / 245 / 370 / 565"
    );
    var s = SL.core.state.run;
    SL.core.story.ensureFields(s);
    var nextCh = SL.core.story.getNextChapter();
    var nextOpen = nextCh ? SL.core.story.isChapterUnlocked(nextCh) : false;
    var doneCnt = s.storyState.completed.length;

    var newStoryCard = '<div class="sys-panel pad stack card-violet">' +
      '<div class="sys-title"><span class="txt-violet">[ 📖 ОСНОВНОЙ СЮЖЕТ: ВТОРОЙ ИГРОК ]</span><span class="pill pill-violet">' + doneCnt + ' / 12 глав</span></div>' +
      '<div class="txt-dim" style="font-size:11.5px;">Твоя линия: <b class="txt-accent">' + SL.core.story.getDominantPath() + '</b> • Джин-Ву: <b>' + (s.jinwooDead ? "☠ Повержен" : "Жив (Отн. " + SL.core.relations.getRel("kr_jinwoo") + ")") + '</b></div>' +
      (nextCh
        ? '<div class="card" style="font-size:11.5px;"><b>Следующая: Глава ' + nextCh.num + ' — «' + nextCh.title + '»</b><div class="txt-dim" style="font-size:10.5px;margin-top:2px;">' + nextCh.teaser + '</div></div>' +
          '<div class="grid-2">' +
            '<button class="btn ' + (nextOpen ? "btn-violet pulse-alert" : "btn-ghost") + '" style="padding:7px;font-size:11.5px;" ' + (nextOpen ? "" : "disabled") + ' onclick="SL.core.story.openChapter(' + nextCh.num + ')">' + (nextOpen ? "📖 Начать Главу " + nextCh.num : "🔒 Д" + nextCh.minDay + " / Мощь " + ([0,0,160,320,520,760,1050,1400,1850,2400,3100,3900,4800][nextCh.num] || 0)) + '</button>' +
            '<button class="btn btn-primary" style="padding:7px;font-size:11.5px;" onclick="SL.core.story.openCampaignModal()">📜 Все 12 глав</button>' +
          '</div>'
        : '<div class="txt-gold" style="font-size:12px;">🏆 Все 12 глав кампании пройдены!</div><button class="btn btn-ghost" onclick="SL.core.story.openCampaignModal()">📜 Летопись глав</button>') +
    '</div>';

    var sIdx = html.indexOf('<div class="sys-panel pad stack card-violet">');
    var eIdx = html.indexOf('<div class="sys-panel pad stack"><div class="sys-title"><span>[ ВОЙНЫ ГИЛЬДИЙ');
    if (eIdx === -1) eIdx = html.indexOf('<div class="sys-panel pad stack"><div class="sys-title"><span>[ ВОЙНЫ ГИЛЬДИЙ:');
    if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
      html = html.slice(0, sIdx) + newStoryCard + html.slice(eIdx);
    }
    return html;
  };

  // 7. Добавляем кнопку Сюжета в 🏙 Сеул (загорается при открытии новой главы!)
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.story.ensureFields(s);
    var nextCh = SL.core.story.getNextChapter();
    if (nextCh && SL.core.story.isChapterUnlocked(nextCh)) {
      var stBtn = '<button class="btn btn-violet pulse-alert" onclick="SL.core.story.openChapter(' + nextCh.num + ')">📖 ДОСТУПНА ГЛАВА ' + nextCh.num + '/12: «' + nextCh.title + '» ▸</button>';
      html = html.replace('<div class="sys-panel pad stack">', stBtn + '<div class="sys-panel pad stack">');
    }
    return html;
  };

  // 8. Обновляем подзаголовок Главного Меню v0.5.6
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.5 (Этап 6/15) • Система Квестов, Срочные Испытания и Трекер Целей",
      "v0.5.6 (Этап 7/15) • Сюжет 12 Глав (5 Актов) и Календарь на 720+ дней"
    );
  };
})();
