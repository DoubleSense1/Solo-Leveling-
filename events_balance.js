window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ БАЛАНСА И КОНТЕНТА (v0.6.10):
// 1. ХАРДКОР-РЕБАЛАНС ВРАГОВ В ДАНЖАХ (никаких «2 удара и всё»!
//    усилены HP/ATK/DEF/Стойка, скейлинг от размера отряда, Фаза Ярости Боссов)
// 2. 30 РАЗНООБРАЗНЫХ СОБЫТИЙ В ДАНЖАХ
// 3. 30 РАЗНООБРАЗНЫХ СОБЫТИЙ В РАЙОНАХ СЕУЛА
// 4. ЛИПКАЯ ФИКСИРОВАННАЯ ШАПКА (.top-hud) — СЛЕДУЕТ ЗА СКРОЛЛОМ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.10";
}

// ==========================================
// 1. ЛИПКАЯ ШАПКА (.top-hud) ПРИ СКРОЛЛЕ + АВТО-ОТСТУП
// ==========================================
(function() {
  if (!document.getElementById("sl-sticky-hud-style")) {
    var st = document.createElement("style");
    st.id = "sl-sticky-hud-style";
    st.textContent =
      ".top-hud {" +
      "  position: fixed !important;" +
      "  top: 0 !important;" +
      "  left: 50% !important;" +
      "  transform: translateX(-50%) !important;" +
      "  width: 100% !important;" +
      "  max-width: 480px !important;" +
      "  z-index: 95 !important;" +
      "  background: rgba(6, 12, 26, 0.96) !important;" +
      "  backdrop-filter: blur(10px) !important;" +
      "  -webkit-backdrop-filter: blur(10px) !important;" +
      "  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.78) !important;" +
      "  border-bottom: 1px solid rgba(56, 189, 248, 0.35) !important;" +
      "}" +
      ".top-hud + .main-content {" +
      "  padding-top: 128px !important;" +
      "}" +
      ".modal-overlay { z-index: 1000 !important; }" +
      "#toast-container { z-index: 1100 !important; top: 12px !important; }";
    document.head.appendChild(st);
  }
})();

// ==========================================
// 2. ХАРДКОР-РЕБАЛАНС ВРАГОВ В ДАНЖАХ (РАНГ E..SS + АНТИ-ВАНШОТ + ФАЗА ЯРОСТИ)
// ==========================================
(function() {
  if (SL.core.dungeons && SL.core.dungeons.RANK_SCALES) {
    SL.core.dungeons.RANK_SCALES = {
      E:  { mobHp: 105,   mobAtk: 17,   mobDef: 6,   mobGold: 22,    mobExp: 30,    mobSt: 1,   mbHp: 380,    mbAtk: 31,   mbDef: 13,  bHp: 560,    bAtk: 36,   bDef: 16,   bGold: 95,    bExp: 105,   bSt: 6 },
      D:  { mobHp: 310,   mobAtk: 42,   mobDef: 18,  mobGold: 64,    mobExp: 82,    mobSt: 2,   mbHp: 1150,   mbAtk: 72,   mbDef: 32,  bHp: 1850,   bAtk: 84,   bDef: 40,   bGold: 270,   bExp: 265,   bSt: 14 },
      C:  { mobHp: 860,   mobAtk: 96,   mobDef: 42,  mobGold: 175,   mobExp: 205,   mobSt: 5,   mbHp: 3100,   mbAtk: 158,  mbDef: 72,  bHp: 5100,   bAtk: 188,  bDef: 88,   bGold: 760,   bExp: 660,   bSt: 30 },
      B:  { mobHp: 2250,  mobAtk: 205,  mobDef: 92,  mobGold: 460,   mobExp: 490,   mobSt: 10,  mbHp: 7800,   mbAtk: 320,  mbDef: 150, bHp: 13200,  bAtk: 380,  bDef: 185,  bGold: 2050,  bExp: 1580,  bSt: 66 },
      A:  { mobHp: 5800,  mobAtk: 405,  mobDef: 185, mobGold: 1260,  mobExp: 1160,  mobSt: 22,  mbHp: 19500,  mbAtk: 620,  mbDef: 295, bHp: 33500,  bAtk: 735,  bDef: 355,  bGold: 5600,  bExp: 3900,  bSt: 150 },
      S:  { mobHp: 15400, mobAtk: 800,  mobDef: 370, mobGold: 3850,  mobExp: 2900,  mobSt: 50,  mbHp: 49000,  mbAtk: 1200, mbDef: 580, bHp: 86000,  bAtk: 1420, bDef: 690,  bGold: 17500, bExp: 9800,  bSt: 360 },
      SS: { mobHp: 40000, mobAtk: 1560, mobDef: 720, mobGold: 12600, mobExp: 7600,  mobSt: 125, mbHp: 125000, mbAtk: 2280, mbDef: 1100,bHp: 225000, bAtk: 2720, bDef: 1320, bGold: 58000, bExp: 28000, bSt: 960 }
    };
  }

  if (SL.data.honestHordeConfig) {
    SL.data.honestHordeConfig = {
      E:  { minCount: 3,  maxCount: 6,  unitHpBase: 72,    atkPerRank: 1.12 },
      D:  { minCount: 5,  maxCount: 10, unitHpBase: 215,   atkPerRank: 1.22 },
      C:  { minCount: 7,  maxCount: 15, unitHpBase: 540,   atkPerRank: 1.32 },
      B:  { minCount: 10, maxCount: 22, unitHpBase: 1250,  atkPerRank: 1.42 },
      A:  { minCount: 14, maxCount: 30, unitHpBase: 2800,  atkPerRank: 1.52 },
      S:  { minCount: 18, maxCount: 42, unitHpBase: 6400,  atkPerRank: 1.62 },
      SS: { minCount: 24, maxCount: 56, unitHpBase: 14800, atkPerRank: 1.75 }
    };
  }
})();

// ==========================================
// 3. 30 РАЗНООБРАЗНЫХ СОБЫТИЙ ВНУТРИ ДАНЖЕЙ
// ==========================================
SL.core.dungeonEvents = {
  _active: null,

  getRankGold: function(rank, mult) {
    var base = { E: 35, D: 85, C: 210, B: 520, A: 1350, S: 3600, SS: 9500 }[rank] || 40;
    return Math.max(15, Math.round(base * (mult || 1)));
  },
  getRankStones: function(rank, mult) {
    var base = { E: 2, D: 4, C: 8, B: 16, A: 34, S: 72, SS: 160 }[rank] || 2;
    return Math.max(1, Math.round(base * (mult || 1)));
  },
  getRankWon: function(rank, mult) {
    var base = { E: 25000, D: 60000, C: 145000, B: 360000, A: 850000, S: 2100000, SS: 5200000 }[rank] || 25000;
    return Math.round((base * (mult || 1)) / 1000) * 1000;
  },

  spawnAmbushMob: function(name, rank, mult) {
    var sc = (SL.core.dungeons && SL.core.dungeons.RANK_SCALES[rank]) ? SL.core.dungeons.RANK_SCALES[rank] : { mobHp: 120, mobAtk: 18, mobDef: 6, mobGold: 25, mobExp: 35, mobSt: 2 };
    var m = mult || 1.25;
    SL.core.combat.start({
      id: "amb_" + Date.now(),
      name: name,
      rank: rank,
      isMiniboss: true,
      hp: Math.round(sc.mbHp * m),
      atk: Math.round(sc.mbAtk * (0.95 + (m - 1) * 0.6)),
      def: Math.round(sc.mbDef * m),
      crit: 18,
      gold: Math.round(sc.mobGold * 3.0 * m),
      exp: Math.round(sc.mobExp * 2.8 * m),
      stones: Math.max(2, Math.round(sc.mobSt * 2.8 * m)),
      telegraph: name + " готовит сокрушительный удар из засады!",
      specialMult: 2.05,
      bleedChance: 28,
      injuryChance: 32
    }, false);
  },

  healSquadPct: function(s, g, pct) {
    var pHeal = Math.max(10, Math.floor(s.maxHp * pct));
    s.hp = Math.min(s.maxHp, s.hp + pHeal);
    (g.raidSquad || []).forEach(function(m) {
      if (m.alive !== false && !m.fled) m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * pct));
    });
    return pHeal;
  },

  shiftSquadRel: function(g, delta) {
    if (!g || !Array.isArray(g.raidSquad) || !SL.core.relations) return;
    g.raidSquad.forEach(function(m) {
      if (!m.isRandom && m.alive !== false) SL.core.relations.addRel(m.id, delta);
    });
  },

  LIST: [
    {
      id: "de_01", title: "Алтарь Забытой Маны",
      text: "В центре зала пульсирует древний алтарь из синего обсидиана. Воздух звенит от концентрированной энергии.",
      choices: [
        { label: "🩸 Принести жертву крови (-15% HP → Золото и +40% MP)", run: function(s, g) { var dmg = Math.max(8, Math.floor(s.maxHp * 0.15)); s.hp = Math.max(1, s.hp - dmg); s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.40)); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.35); g.lootGold += gd; return { type: "sys", msg: "Алтарь принял кровь (-" + dmg + " HP): +40% MP и +" + gd + " 🪙 Золота!" }; } },
        { label: "⛏ Расколоть алтарь на магические камни", run: function(s, g) { var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.3); g.lootStones += st; s.fatigue = Math.min(100, s.fatigue + 6); return { type: "good", msg: "Из обломков извлечено +" + st + " магических камней (+6% уст.)." }; } },
        { label: "Пройти мимо, не рискуя", run: function() { return { type: "neutral", msg: "Отряд осторожно обошёл алтарь стороной." }; } }
      ]
    },
    {
      id: "de_02", title: "Раненый Отряд Ассоциации",
      text: "У стены зала сидят трое израненных охотников чужой группы — их целитель потерял сознание.",
      choices: [
        { label: "✚ Помочь перевязать и поделиться припасами (+10 Кармы, +10 Реп.)", run: function(s, g) { SL.core.state.addKarma(10); SL.core.state.addReputation(10); s.fatigue = Math.min(100, s.fatigue + 8); SL.core.dungeonEvents.shiftSquadRel(g, 3); var st = SL.core.dungeonEvents.getRankStones(g.rank, 0.7); g.lootStones += st; return { type: "good", msg: "Выжившие отдали в благодарность +" + st + " камн.! (+10 Кармы, +10 Реп., +3 Отн. отряду)." }; } },
        { label: "☠ Обобрать их рюкзаки, пока они слабы (-12 Кармы → много камней)", run: function(s, g) { SL.core.state.addKarma(-12); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.8); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.1); g.lootStones += st; g.lootGold += gd; return { type: "bad", msg: "Трофеи мародёра: +" + st + " камн., +" + gd + " 🪙 (-12 Кармы)." }; } },
        { label: "Оставить их и идти дальше", run: function() { return { type: "neutral", msg: "Ты не стал вмешиваться в чужой рейд." }; } }
      ]
    },
    {
      id: "de_03", title: "Подозрительный Золотой Сундук",
      text: "Посреди пустой комнаты стоит нетронутый ларец с рунной печатью. Слишком идеально для подземелья...",
      choices: [
        { label: "👁 Проверить Восприятием и аккуратно вскрыть", run: function(s, g) { if (s.stats.per + Math.random() * 14 >= 18) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.6); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.2); g.lootGold += gd; g.lootStones += st; return { type: "good", msg: "Печать снята чисто! Внутри +" + gd + " 🪙 и +" + st + " камн.!" }; } return { ambush: { name: "Древний Мимик Сокровищницы", mult: 1.15 }, msg: "Сундук оказался МИМИКОМ и бросился на отряд!" }; } },
        { label: "💥 Разрубить сундук сходу (бой с Мимиком за двойной лут)", run: function(s, g) { return { ambush: { name: "Разъярённый Мимик-Пожиратель", mult: 1.25 }, msg: "Удар разбудил гигантского Мимика!" }; } },
        { label: "Не трогать приманку", run: function() { return { type: "neutral", msg: "Осторожность спасла от возможной засады." }; } }
      ]
    },
    {
      id: "de_04", title: "Подземный Источник Живой Воды",
      text: "Из трещины в камне бьёт чистейший светящийся ручей, пахнущий свежей маной.",
      choices: [
        { label: "💧 Напиться всем отрядом (+30% HP, +35% MP, -10% уст.)", run: function(s, g) { if (Math.random() < 0.80) { var h = SL.core.dungeonEvents.healSquadPct(s, g, 0.30); s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.35)); s.fatigue = Math.max(0, s.fatigue - 10); return { type: "good", msg: "Вода целебная! Восстановлено +" + h + " HP, +35% MP, -10% усталости всему отряду!" }; } var dmg = Math.max(10, Math.floor(s.maxHp * 0.14)); s.hp = Math.max(1, s.hp - dmg); return { type: "bad", msg: "Источник оказался отравлен спорами! (-" + dmg + " HP)." }; } },
        { label: "🧪 Набрать воды во флягу (+1 Зелье крови)", run: function(s) { s.inventory.p_hp_small = (s.inventory.p_hp_small || 0) + 1; return { type: "good", msg: "Ты набрал концентрат во флягу (+1 Зелье крови в инвентарь)!" }; } }
      ]
    },
    {
      id: "de_05", title: "Проклятый Обелиск Крови",
      text: "Чёрный столб с алыми рунами шепчет обещание силы в обмен на частицу жизненной энергии.",
      choices: [
        { label: "☠ Коснуться обелиска (-18% HP, -5 Кармы → много Золота)", run: function(s, g) { var dmg = Math.max(10, Math.floor(s.maxHp * 0.18)); s.hp = Math.max(1, s.hp - dmg); SL.core.state.addKarma(-5); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 2.0); g.lootGold += gd; return { type: "warn", msg: "Обелиск выпил кровь (-" + dmg + " HP), но Система извлекла +" + gd + " 🪙 Золота!" }; } },
        { label: "✨ Очистить обелиск (+6 Кармы, +камни)", run: function(s, g) { SL.core.state.addKarma(6); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.1); g.lootStones += st; return { type: "good", msg: "Проклятие рассеяно! Получено +" + st + " очищенных камней (+6 Кармы)." }; } }
      ]
    },
    {
      id: "de_06", title: "Конкурирующая Рейд-Группа",
      text: "В соседнем коридоре вы сталкиваетесь с наёмниками чужой гильдии, которые уже нашли богатую жилу!",
      choices: [
        { label: "🤝 Предложить честно поделить жилу пополам (+4 Кармы, +камни)", run: function(s, g) { SL.core.state.addKarma(4); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.0); g.lootStones += st; return { type: "good", msg: "Разумный компромисс: ваша доля составила +" + st + " камн. (+4 Кармы)." }; } },
        { label: "⚔ Вытеснить их силой (-8 Кармы, шанс боя или вся жила)", run: function(s, g) { SL.core.state.addKarma(-8); if (Math.random() < 0.55) { var st = SL.core.dungeonEvents.getRankStones(g.rank, 2.1); g.lootStones += st; return { type: "warn", msg: "Увидев ваш настрой, чужаки отступили! Вы забрали всю жилу: +" + st + " камн.!" }; } return { ambush: { name: "Командир Конкурентов-Наёмников", mult: 1.2 }, msg: "Наёмники не отступили и схватились за клинки!" }; } }
      ]
    },
    {
      id: "de_07", title: "Обвал в Главном Тоннеле",
      text: "Потолок впереди рухнул, перекрыв проход. Сквозь щели блестит нетронутая кристаллическая пещера.",
      choices: [
        { label: "💪 Разобрать завал Силой (+10% уст. → богатая добыча)", run: function(s, g) { s.fatigue = Math.min(100, s.fatigue + 10); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.5); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 0.9); g.lootStones += st; g.lootGold += gd; return { type: "good", msg: "Проход расчищен! Найдено +" + st + " камн. и +" + gd + " 🪙 (+10% уст.)." }; } },
        { label: "🔮 Пробить проход импульсом маны (-25% MP)", run: function(s, g) { s.mp = Math.max(0, s.mp - Math.floor(s.maxMp * 0.25)); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.3); g.lootStones += st; return { type: "sys", msg: "Волна маны разнесла камни без усталости: +" + st + " камн.!" }; } },
        { label: "Обойти боковой расщелиной (без затрат)", run: function() { return { type: "neutral", msg: "Отряд благополучно обошёл завал по узкой тропе." }; } }
      ]
    },
    {
      id: "de_08", title: "Спящее Логово Монстров",
      text: "В огромной каверне дремлет стая хищников вокруг кучи блестящих трофеев.",
      choices: [
        { label: "🗡 Прокрасться Ловкостью и вынести трофеи", run: function(s, g) { if (s.stats.agi + Math.random() * 14 >= 17) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.5); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.4); g.lootGold += gd; g.lootStones += st; return { type: "good", msg: "Бесшумный рейд удался: +" + gd + " 🪙 и +" + st + " камн.!" }; } return { ambush: { name: "Проснувшийся Вожак Логова", mult: 1.2 }, msg: "Камень покатился под ногой — вожак логова проснулся!" }; } },
        { label: "⚔ Ударить первым по спящему вожаку (бой за лут)", run: function() { return { ambush: { name: "Вожак Логова [Застали врасплох]", mult: 0.92 }, msg: "Вы накрыли логово внезапной атакой!" }; } },
        { label: "Тихо уйти из каверны", run: function() { return { type: "neutral", msg: "Отряд без шума покинул опасное логово." }; } }
      ]
    },
    {
      id: "de_09", title: "Древняя Скрижаль Мастера",
      text: "На каменном пьедестале высечена схема боевой циркуляции маны забытой эпохи.",
      choices: [
        { label: "🔮 Расшифровать Интеллектом (шанс +1 Стата или Золото)", run: function(s, g) { if (Math.random() < Math.min(0.45, 0.18 + s.stats.int * 0.01)) { s.statPoints += 1; SL.ui.spawnFloatText("+1 СТАТ!", "#fbbf24"); return { type: "sys", msg: "ОЗАРЕНИЕ! Система усвоила древнюю технику: +1 свободное очко характеристик!" }; } var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.2); g.lootGold += gd; return { type: "good", msg: "Полный смысл ускользнул, но Система конвертировала данные в +" + gd + " 🪙." }; } },
        { label: "📸 Зарисовать для Ассоциации (+8 Реп., +Воны)", run: function(s, g) { SL.core.state.addReputation(8); var w = SL.core.dungeonEvents.getRankWon(g.rank, 0.7); s.won += w; return { type: "good", msg: "Исследователи щедро оплатят заметки: +" + w.toLocaleString("ru-RU") + " ₩, +8 Реп." }; } }
      ]
    },
    {
      id: "de_10", title: "Подпольный Контрабандист в Зале",
      text: "В тени колонны притаился перекупщик в плаще с защитным артефактом: «Нужны припасы или обмен прямо здесь?»",
      choices: [
        { label: "🧪 Купить Большое зелье крови (-25 000 ₩)", reqWon: 25000, run: function(s) { s.won -= 25000; s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 1; return { type: "good", msg: "Куплено Большое зелье крови прямо в подземелье!" }; } },
        { label: "🪙 Обменять 3 камня на Золото Системы", run: function(s, g) { if (g.lootStones < 3 && s.stones < 3) return { type: "warn", msg: "У тебя нет 3 камней для обмена." }; if (g.lootStones >= 3) g.lootStones -= 3; else s.stones -= 3; var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.4); g.lootGold += gd; return { type: "sys", msg: "Контрабандист отдал редкий осколок ядра: +" + gd + " 🪙!" }; } },
        { label: "Прогнать перекупщика (+4 Кармы)", run: function() { SL.core.state.addKarma(4); return { type: "neutral", msg: "Торговец растворился в тени (+4 Кармы)." }; } }
      ]
    },
    {
      id: "de_11", title: "Разведчик в Капкане Маны",
      text: "Охотник-разведчик угодил в рунную петлю. Его рация разбита, а вокруг уже слышны шаги монстров.",
      choices: [
        { label: "🤝 Освободить его (+8 Кармы, +10 Реп., карта сокровищ)", run: function(s, g) { SL.core.state.addKarma(8); SL.core.state.addReputation(10); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.1); g.lootGold += gd; SL.core.dungeonEvents.shiftSquadRel(g, 3); return { type: "good", msg: "Спасённый разведчик указал на тайник: +" + gd + " 🪙 (+8 Кармы, +10 Реп., +3 Отн. отряду)!" }; } },
        { label: "💰 Потребовать половину его камней за помощь (-6 Кармы)", run: function(s, g) { SL.core.state.addKarma(-6); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.6); g.lootStones += st; return { type: "warn", msg: "Разведчик нехотя отдал +" + st + " камн. за своё спасение (-6 Кармы)." }; } }
      ]
    },
    {
      id: "de_12", title: "Зона Аномальной Гравитации",
      text: "Воздух в коридоре становится свинцовым — шаг даётся с колоссальным трудом, но тело закаляется под давлением.",
      choices: [
        { label: "💪 Пройти напрямик через давление (+12% уст., шанс +1 VIT/STR)", run: function(s, g) { s.fatigue = Math.min(100, s.fatigue + 12); if (Math.random() < 0.38) { s.stats.vit += 1; SL.core.state.recalcDerived(false); SL.ui.spawnFloatText("ЖИВУЧЕСТЬ +1!", "#38bdf8"); return { type: "sys", msg: "Гравитация закалила твоё тело: Живучесть +1!" }; } var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.0); g.lootGold += gd; return { type: "good", msg: "Отряд преодолел зону давления и нашёл +" + gd + " 🪙." }; } },
        { label: "🔮 Подавить поле маной (-20% MP, без усталости)", run: function(s) { s.mp = Math.max(0, s.mp - Math.floor(s.maxMp * 0.20)); return { type: "neutral", msg: "Ты стабилизировал гравитацию вокруг отряда и прошёл без потерь." }; } }
      ]
    },
    {
      id: "de_13", title: "Зал Зеркальных Теней",
      text: "Стены из чёрного стекла отражают твой отряд — но одно из отражений шагает прямо наружу с оружием в руках!",
      choices: [
        { label: "⚔ Принять бой с Зеркальным Двойником (крупное Золото!)", run: function() { return { ambush: { name: "Зеркальный Фантом Игрока", mult: 1.28 }, msg: "Твоё отражение вырвалось из стекла с ослепительным клинком!" }; } },
        { label: "💥 Разбить главное зеркало до активации (Восприятие)", run: function(s, g) { if (s.stats.per + Math.random() * 12 >= 16) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.3); g.lootGold += gd; return { type: "good", msg: "Ты разбил ключевую призму! Иллюзия рассыпалась в +" + gd + " 🪙." }; } var dmg = Math.max(10, Math.floor(s.maxHp * 0.14)); s.hp = Math.max(1, s.hp - dmg); return { type: "bad", msg: "Осколки ранили тебя (-" + dmg + " HP), но фантом исчез!" }; } }
      ]
    },
    {
      id: "de_14", title: "Кладбище Прошлого Рейда",
      text: "Ржавые мечи, порванные плащи гильдии и потускневшие жетоны охотников, не вышедших отсюда год назад.",
      choices: [
        { label: "🕯 Собрать жетоны для семей (+10 Кармы, +12 Реп., +4 Отн. отряду)", run: function(s, g) { SL.core.state.addKarma(10); SL.core.state.addReputation(12); SL.core.dungeonEvents.shiftSquadRel(g, 4); return { type: "good", msg: "Благородный поступок тронул твой отряд (+10 Кармы, +12 Реп., +4 Отн. всем!)." }; } },
        { label: "💰 Обыскать останки ради ценностей (-10 Кармы → камни и 🪙)", run: function(s, g) { SL.core.state.addKarma(-10); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.5); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.2); g.lootStones += st; g.lootGold += gd; return { type: "warn", msg: "Найдено +" + st + " камн. и +" + gd + " 🪙 среди останков (-10 Кармы)." }; } }
      ]
    },
    {
      id: "de_15", title: "Разлом с Ядовитым Газом",
      text: "Зеленоватый туман заполнил низину зала. В центре дымки сверкают нетронутые друзы кристаллов.",
      choices: [
        { label: "🏃 Задержать дыхание и схватить кристаллы (риск -HP)", run: function(s, g) { var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.65); g.lootStones += st; if (Math.random() < 0.50) { var dmg = Math.max(8, Math.floor(s.maxHp * 0.13)); s.hp = Math.max(1, s.hp - dmg); return { type: "warn", msg: "Ты обжёг лёгкие (-" + dmg + " HP), но вытащил +" + st + " камн.!" }; } return { type: "good", msg: "Чистый рывок! +" + st + " камн. без единой царапины!" }; } },
        { label: "Пройти по верхнему карнизу (безопасно)", run: function() { return { type: "neutral", msg: "Отряд обошёл ядовитую низину поверху." }; } }
      ]
    },
    {
      id: "de_16", title: "Золотой Гоблин-Кладоискатель",
      text: "Через зал с визгом проносится редкий золотистый гоблин с огромным мешком кристаллов на спине!",
      choices: [
        { label: "⚡ Броситься в погоню (Ловкость)", run: function(s, g) { if (s.stats.agi + Math.random() * 14 >= 16) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 2.2); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.3); g.lootGold += gd; g.lootStones += st; SL.ui.spawnFloatText("+" + gd + " 🪙!", "#fbbf24"); return { type: "sys", msg: "ПОЙМАН! Из мешка гоблина высыпалось +" + gd + " 🪙 и +" + st + " камн.!" }; } s.fatigue = Math.min(100, s.fatigue + 8); return { type: "warn", msg: "Шустрая тварь юркнула в расщелину (+8% уст.)." }; } },
        { label: "🏹 Подстрелить мешок издали (гарантированная часть лута)", run: function(s, g) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 0.9); g.lootGold += gd; return { type: "good", msg: "Мешок порван — ты подобрал выпавшие +" + gd + " 🪙!" }; } }
      ]
    },
    {
      id: "de_17", title: "Развилка и Спор Отряда",
      text: "Коридор делится надвое: слева тянет густой маной и рычанием, справа — прохладным воздухом и тишиной.",
      choices: [
        { label: "⬅ Налево — в опасный зал за богатым трофеем (+4 Отн. Храбрым)", run: function(s, g) { SL.core.dungeonEvents.shiftSquadRel(g, 2); if (Math.random() < 0.55) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.7); g.lootGold += gd; return { type: "good", msg: "Смелость окупилась: в зале нашлось +" + gd + " 🪙!" }; } return { ambush: { name: "Страж Опасного Коридора", mult: 1.18 }, msg: "В левом зале отряд нарвался на элитного стража!" }; } },
        { label: "➡ Направо — безопасный проход и передышка (+15% HP)", run: function(s, g) { var h = SL.core.dungeonEvents.healSquadPct(s, g, 0.15); return { type: "good", msg: "Спокойный маршрут позволил перевести дух (+" + h + " HP)." }; } }
      ]
    },
    {
      id: "de_18", title: "Застывший Голем-Страж",
      text: "Огромный каменный автоматон стоит неподвижно, но в его груди тлеет первоклассное ядро маны.",
      choices: [
        { label: "💎 Вырвать ядро из груди (шанс пробуждения!)", run: function(s, g) { if (Math.random() < 0.50) { var st = SL.core.dungeonEvents.getRankStones(g.rank, 2.0); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.3); g.lootStones += st; g.lootGold += gd; return { type: "sys", msg: "Ядро извлечено до запуска! +" + st + " камн., +" + gd + " 🪙!" }; } return { ambush: { name: "Пробуждённый Голем-Автоматон", mult: 1.30 }, msg: "Глаза голема вспыхнули багровым — он ожил!" }; } },
        { label: "Обойти статую по стенке", run: function() { return { type: "neutral", msg: "Автоматон не среагировал — вы прошли мимо." }; } }
      ]
    },
    {
      id: "de_19", title: "Ковёр Ядовитых Спор",
      text: "Пол зала покрыт пульсирующими грибами, готовыми лопнуть при первом шаге.",
      choices: [
        { label: "🔥 Выжечь тропу маной (-18% MP → безопасный проход +камни)", run: function(s, g) { s.mp = Math.max(0, s.mp - Math.floor(s.maxMp * 0.18)); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.0); g.lootStones += st; return { type: "good", msg: "Пламя очистило зал, обнажив +" + st + " маг. камн.!" }; } },
        { label: "🏃 Пробежать рывком (-10% HP, без траты MP)", run: function(s) { var dmg = Math.max(6, Math.floor(s.maxHp * 0.10)); s.hp = Math.max(1, s.hp - dmg); return { type: "warn", msg: "Споры слегка обожгли кожу (-" + dmg + " HP)." }; } }
      ]
    },
    {
      id: "de_20", title: "Схрон Банды «Ящеров»",
      text: "За ложной стеной спрятан водонепроницаемый ящик с меткой преступного синдиката — внутри кристаллы и воны.",
      choices: [
        { label: "💰 Забрать всю контрабанду себе (-4 Кармы → ₩ + 🪙 + камни)", run: function(s, g) { SL.core.state.addKarma(-4); var w = SL.core.dungeonEvents.getRankWon(g.rank, 0.9); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.3); s.won += w; g.lootStones += st; return { type: "warn", msg: "Схрон взломан: +" + w.toLocaleString("ru-RU") + " ₩ и +" + st + " камн.!" }; } },
        { label: "🏛 Пометить маячком для Отдела Надзора (+12 Реп., +6 Кармы)", run: function(s) { SL.core.state.addReputation(12); SL.core.state.addKarma(6); return { type: "good", msg: "Надзор оценил сигнал (+12 Реп., +6 Кармы)." }; } }
      ]
    },
    {
      id: "de_21", title: "Колодец Шёпота Системы",
      text: "Светящийся разлом в полу резонирует только с твоей Системой Второго Игрока.",
      choices: [
        { label: "⚡ Влить 30% MP в резонанс → крупное Золото Системы!", run: function(s, g) { s.mp = Math.max(0, s.mp - Math.floor(s.maxMp * 0.30)); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.9); g.lootGold += gd; SL.ui.spawnFloatText("+" + gd + " 🪙!", "#c084fc"); return { type: "sys", msg: "Резонанс Системы принес +" + gd + " 🪙 Золота!" }; } },
        { label: "✨ Впитать остаточную ману (+50% MP, +15% HP)", run: function(s, g) { s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.50)); var h = SL.core.dungeonEvents.healSquadPct(s, g, 0.15); return { type: "good", msg: "Поток маны наполнил тебя: +50% MP, +" + h + " HP!" }; } }
      ]
    },
    {
      id: "de_22", title: "Обрушенный Мост над Пропастью",
      text: "Древний каменный мост треснул посредине. Под ним — чёрная бездна маны.",
      choices: [
        { label: "⚡ Перепрыгнуть разлом с разбега (Ловкость → быстрый путь +🪙)", run: function(s, g) { if (s.stats.agi + Math.random() * 14 >= 15) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.15); g.lootGold += gd; return { type: "good", msg: "Идеальный прыжок! На той стороне нашлось +" + gd + " 🪙." }; } var dmg = Math.max(8, Math.floor(s.maxHp * 0.15)); s.hp = Math.max(1, s.hp - dmg); return { type: "bad", msg: "Край обломился — ты едва выбрался, ободравшись (-" + dmg + " HP)." }; } },
        { label: "🪢 Навести страховку всей командой (+4 Отн. отряду, +5% уст.)", run: function(s, g) { s.fatigue = Math.min(100, s.fatigue + 5); SL.core.dungeonEvents.shiftSquadRel(g, 4); return { type: "good", msg: "Слаженная переправа сблизила команду (+4 Отн. всем напарникам!)." }; } }
      ]
    },
    {
      id: "de_23", title: "Раненый Зверь-Следопыт",
      text: "Странный светящийся волчонок-мутант застрял лапой под обломком. Он не агрессивен и жалобно скулит.",
      choices: [
        { label: "💙 Освободить зверя (+8 Кармы → может вывести к жиле!)", run: function(s, g) { SL.core.state.addKarma(8); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.4); g.lootStones += st; return { type: "good", msg: "Благодарный зверь отвёл отряд к скрытой жиле: +" + st + " камн. (+8 Кармы)!" }; } },
        { label: "🗡 Прикончить его ради камня (-6 Кармы, +100% камень)", run: function(s, g) { SL.core.state.addKarma(-6); var st = SL.core.dungeonEvents.getRankStones(g.rank, 0.9); g.lootStones += st; return { type: "warn", msg: "Получено +" + st + " камн. (-6 Кармы)." }; } }
      ]
    },
    {
      id: "de_24", title: "Кровавый Тотем Ярости",
      text: "Пульсирующий тотем накачивает воздух боевым азартом, от которого закипает кровь.",
      choices: [
        { label: "💥 Разрушить тотем (бой с охраной, но щедрая награда)", run: function() { return { ambush: { name: "Хранитель Кровавого Тотема", mult: 1.25 }, msg: "Из тотема вырвался его яростный страж!" }; } },
        { label: "🔥 Впитать заряд ярости (-10% HP → +Золото и -12% уст.)", run: function(s, g) { var dmg = Math.max(6, Math.floor(s.maxHp * 0.10)); s.hp = Math.max(1, s.hp - dmg); s.fatigue = Math.max(0, s.fatigue - 12); var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.25); g.lootGold += gd; return { type: "sys", msg: "Адреналин снял усталость (-12%), получено +" + gd + " 🪙 (-" + dmg + " HP)." }; } }
      ]
    },
    {
      id: "de_25", title: "Забытая Кузница Подземелья",
      text: "У тёплого магического горна лежат слитки мана-стали и точильные камни.",
      choices: [
        { label: "⚒ Собрать редкую руду (+много камней)", run: function(s, g) { var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.55); g.lootStones += st; return { type: "good", msg: "Добыто +" + st + " отборных кристаллов руды!" }; } },
        { label: "⚔ Подточить снаряжение отряда (+20% HP, +4 Отн. отряду)", run: function(s, g) { SL.core.dungeonEvents.healSquadPct(s, g, 0.20); SL.core.dungeonEvents.shiftSquadRel(g, 4); s.fatigue = Math.max(0, s.fatigue - 8); return { type: "good", msg: "Отряд восстановил силы у горна (+20% HP, -8% уст., +4 Отн.)!" }; } }
      ]
    },
    {
      id: "de_26", title: "Эхо Двойного Подземелья",
      text: "В глубине зала виднеется вторая каменная арка с древней надписью: «Пройди испытание — или отступи».",
      choices: [
        { label: "🏛 Войти в скрытый зал испытания (сильный страж → огромная награда!)", run: function() { return { ambush: { name: "Страж Двойного Алтаря", mult: 1.42 }, msg: "Арка захлопнулась — перед тобой восстал элитный Страж!" }; } },
        { label: "Ограничиться внешними трофеями (+Золото)", run: function(s, g) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 0.85); g.lootGold += gd; return { type: "neutral", msg: "Ты собрал рассыпанные у входа руны: +" + gd + " 🪙." }; } }
      ]
    },
    {
      id: "de_27", title: "Запертая Сокровищница с Рунным Замком",
      text: "Массивная дверь с тремя вращающимися руническими дисками преграждает путь к хранилищу.",
      choices: [
        { label: "👁 Подобрать код Восприятием / Интеллектом", run: function(s, g) { if (Math.max(s.stats.per, s.stats.int) + Math.random() * 14 >= 17) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 2.0); var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.6); g.lootGold += gd; g.lootStones += st; return { type: "sys", msg: "ЗАМОК ОТКРЫТ! В сокровищнице +" + gd + " 🪙 и +" + st + " камн.!" }; } return { type: "warn", msg: "Диски заклинило — сокровищница осталась закрытой." }; } },
        { label: "💥 Выбить дверь Силой (риск ловушки)", run: function(s, g) { var gd = SL.core.dungeonEvents.getRankGold(g.rank, 1.4); g.lootGold += gd; var dmg = Math.max(8, Math.floor(s.maxHp * 0.14)); s.hp = Math.max(1, s.hp - dmg); return { type: "warn", msg: "Ловушка ударила током (-" + dmg + " HP), но ты вынес +" + gd + " 🪙!" }; } }
      ]
    },
    {
      id: "de_28", title: "Обезумевший Охотник-Одиночка",
      text: "Среди обломков мечется потерявший рассудок охотник, бросаясь на любую тень.",
      choices: [
        { label: "🤝 Успокоить и вывести к выходу (+8 Кармы, +12 Реп.)", run: function(s) { SL.core.state.addKarma(8); SL.core.state.addReputation(12); s.fatigue = Math.min(100, s.fatigue + 6); return { type: "good", msg: "Ты вернул охотнику рассудок и указал путь наружу (+8 Кармы, +12 Реп.)." }; } },
        { label: "⚔ Обезвредить в бою (трофеи и Золото)", run: function() { return { ambush: { name: "Обезумевший Охотник-Берсерк", mult: 1.15 }, msg: "Охотник с рёвом бросился в атаку!" }; } }
      ]
    },
    {
      id: "de_29", title: "Кристальный Ливень с Потолка",
      text: "Подземный толчок сотряс свод — с потолка посыпались острые, но драгоценные осколки маны!",
      choices: [
        { label: "🛡 Прикрыть отряд щитом и собрать осколки", run: function(s, g) { var st = SL.core.dungeonEvents.getRankStones(g.rank, 1.7); g.lootStones += st; var dmg = Math.max(5, Math.floor(s.maxHp * 0.08)); s.hp = Math.max(1, s.hp - dmg); SL.core.dungeonEvents.shiftSquadRel(g, 3); return { type: "good", msg: "Ты прикрыл товарищей (-" + dmg + " HP, +3 Отн.), собрано +" + st + " камн.!" }; } },
        { label: "⚡ Проскочить зал на скорости (без урона)", run: function() { return { type: "neutral", msg: "Отряд без потерь выскочил из-под обвала." }; } }
      ]
    },
    {
      id: "de_30", title: "Тихая Ниша Привала",
      text: "Сухой грот за узкой щелью, куда не забредают монстры. Идеальное место, чтобы перевести дух перед боссом.",
      choices: [
        { label: "🏕 Устроить полноценный привал (+35% HP, +40% MP, -15% уст., +4 Отн.)", run: function(s, g) { var h = SL.core.dungeonEvents.healSquadPct(s, g, 0.35); s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.40)); s.fatigue = Math.max(0, s.fatigue - 15); SL.core.dungeonEvents.shiftSquadRel(g, 4); return { type: "good", msg: "Отличный привал! +" + h + " HP, +40% MP, -15% усталости и +4 Отн. всему отряду!" }; } },
        { label: "🔍 Обыскать нишу на припасы (+1 Зелье + Золото)", run: function(s, g) { s.inventory.p_hp_small = (s.inventory.p_hp_small || 0) + 1; var gd = SL.core.dungeonEvents.getRankGold(g.rank, 0.9); g.lootGold += gd; return { type: "good", msg: "Найдено забытое Зелье крови и +" + gd + " 🪙!" }; } }
      ]
    }
  ],

  trigger: function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!s || !g) return false;
    if (!Array.isArray(g.seenRaidEvIds)) g.seenRaidEvIds = [];
    var pool = this.LIST.filter(function(ev) { return g.seenRaidEvIds.indexOf(ev.id) === -1; });
    if (!pool.length) pool = this.LIST;
    var ev = pool[Math.floor(Math.random() * pool.length)];
    g.seenRaidEvIds.push(ev.id);
    this._active = ev;

    var btns = ev.choices.map(function(ch, idx) {
      var noWon = ch.reqWon && s.won < ch.reqWon;
      return '<button class="btn ' + (idx === 0 ? "btn-primary" : "") + '" style="text-align:left;justify-content:flex-start;padding:8px 10px;font-size:11.5px;" ' + (noWon ? "disabled" : "") + ' onclick="SL.core.dungeonEvents.resolve(' + idx + ')">' + ch.label + '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎲 СОБЫТИЕ В ДАНЖЕ • ЗАЛ ' + g.room + ' ]</span></div>' +
        '<div style="font-size:15px;font-weight:900;">' + ev.title + '</div>' +
        '<div class="card" style="font-size:12.5px;line-height:1.48;">' + ev.text + '</div>' +
        '<div class="stack" style="gap:6px;">' + btns + '</div>' +
      '</div>'
    );
    return true;
  },

  resolve: function(idx) {
    var s = SL.core.state.run, g = s ? s.currentGate : null, ev = this._active;
    if (!s || !g || !ev || !ev.choices[idx]) { SL.ui.closeModal(); return; }
    var ch = ev.choices[idx];
    if (ch.reqWon && s.won < ch.reqWon) { SL.ui.toast("Не хватает Вон!", "danger"); return; }

    var res = ch.run(s, g) || { type: "neutral", msg: "Вы двинулись дальше." };
    this._active = null;
    SL.ui.closeModal();

    if (res.ambush) {
      SL.core.state.addLog("bad", "[ДАНЖ] " + res.msg);
      this.spawnAmbushMob(res.ambush.name, g.rank, res.ambush.mult);
      return;
    }

    g.roomText = "<b>[" + ev.title + "]</b> " + res.msg;
    g.room += 1;
    SL.core.state.addLog(res.type || "neutral", "[ДАНЖ] " + res.msg);
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// 4. 30 РАЗНООБРАЗНЫХ СОБЫТИЙ В РАЙОНАХ СЕУЛА
// ==========================================
window.SL.data.cityEvents30 = [
  {
    id: "ce_01", zones: ["zone_slums", "zone_alley"], title: "Потасовка у входа в метро",
    text: "Двое пьяных громил-охотников зажали курьера у турникетов и требуют отдать сумку.",
    choices: [
      { label: "🛡 Вступиться и разнять (+8 Кармы, +10 Реп.)", karma: 8, rep: 10, run: function(s) { s.fatigue = Math.min(100, s.fatigue + 6); s.won += 20000; return { type: "good", msg: "Ты раскидал хулиганов — благодарный курьер отдал чаевые (+20 000 ₩, +8 Кармы, +10 Реп.)." }; } },
      { label: "☠ Отжать деньги у самих хулиганов (-8 Кармы, +55 000 ₩)", karma: -8, rep: -3, run: function(s) { s.won += 55000; return { type: "warn", msg: "Громилы вывернули карманы и убежали (+55 000 ₩, -8 Кармы)." }; } },
      { label: "Пройти мимо", run: function() { return { type: "neutral", msg: "Ты не стал терять время на уличные разборки." }; } }
    ]
  },
  {
    id: "ce_02", zones: ["zone_slums"], title: "Вечерняя уценка в лавке трущоб",
    text: "Пожилой хозяин закусочной закрывается и отдаёт свежие порции мяса и риса почти даром.",
    choices: [
      { label: "🍖 Купить всё за 7 000 ₩ (Сытость 100%, +25% HP)", reqWon: 7000, run: function(s) { s.won -= 7000; s.hunger = 100; s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.25)); return { type: "good", msg: "Горячий ужин полностью восстановил силы (Сытость 100%, +25% HP)!" }; } },
      { label: "💙 Помочь старику убрать прилавок (+7 Кармы, бесплатный ужин)", karma: 7, rep: 4, run: function(s) { s.hunger = Math.min(100, s.hunger + 45); return { type: "good", msg: "Хозяин накормил тебя бесплатно (+45% Сыт., +7 Кармы, +4 Реп.)." }; } }
    ]
  },
  {
    id: "ce_03", zones: ["zone_dojo"], title: "Спарринг на ставку в Додзё Мапо",
    text: "Самоуверенный боец C-ранга бросает вызов любому в зале на 35 000 ₩.",
    choices: [
      { label: "🥊 Принять вызов (Сила/Ловкость → +65 000 ₩, +6 Реп.)", run: function(s) { s.fatigue = Math.min(100, s.fatigue + 12); if (s.stats.str + s.stats.agi + Math.random() * 14 >= 22) { s.won += 65000; SL.core.state.addReputation(6); return { type: "good", msg: "Чистая победа в зале Додзё! Выиграно +65 000 ₩ и +6 Реп.!" }; } return { type: "warn", msg: "Соперник оказался резче — ничья с синяками (+12% уст.), но хороший опыт." }; } },
      { label: "👁 Наблюдать за боем со стороны (шанс +1 Ловкости)", run: function(s) { if (Math.random() < 0.35) { s.stats.agi += 1; SL.core.state.recalcDerived(false); return { type: "sys", msg: "Ты подметил тонкую работу ног: Ловкость +1!" }; } return { type: "neutral", msg: "Полезный разбор чужой техники без траты сил." }; } }
    ]
  },
  {
    id: "ce_04", zones: ["zone_assoc", "zone_gangnam"], title: "Телевизионный репортёр у штаба",
    text: "Съёмочная группа канала SBC просит короткое интервью о росте активности Врат в Сеуле.",
    choices: [
      { label: "🎙 Дать уверенное интервью (+14 Реп., +4 Кармы)", karma: 4, rep: 14, run: function() { return { type: "good", msg: "Твоё имя мелькнуло в вечерних новостях Кореи (+14 Реп., +4 Кармы)!" }; } },
      { label: "💰 Попросить рекламный гонорар (+50 000 ₩, +5 Реп.)", rep: 5, run: function(s) { s.won += 50000; return { type: "good", msg: "Продюсер оплатил твоё появление в эфире (+50 000 ₩, +5 Реп.)." }; } }
    ]
  },
  {
    id: "ce_05", zones: ["zone_slums", "zone_dojo", "zone_assoc"], title: "Сбежавший Гоблин из Микро-Разлома",
    text: "Из канализационного люка выскочил бешеный гоблин и бросился на прохожих!",
    choices: [
      { label: "⚔ Мгновенно перехватить и уничтожить (+10 Реп., +8 Кармы, +60 🪙)", karma: 8, rep: 10, run: function(s) { s.gold += 60; s.stones += 1; return { type: "sys", msg: "Тварь срублена одним движением! Прохожие аплодируют (+60 🪙, +1 камень, +10 Реп.)." }; } },
      { label: "Вызвать патруль Ассоциации (+4 Реп.)", rep: 4, run: function() { return { type: "neutral", msg: "Патруль быстро скрутил монстра." }; } }
    ]
  },
  {
    id: "ce_06", zones: ["zone_gangnam"], title: "Забытый Кейс Брокера в Каннаме",
    text: "На скамейке у бизнес-центра лежит дорогой кожаный кейс с пачкой наличных и визиткой.",
    choices: [
      { label: "🤝 Вернуть кейс владельцу (+10 Кармы, +12 Реп., +35 000 ₩)", karma: 10, rep: 12, run: function(s) { s.won += 35000; return { type: "good", msg: "Брокер рассыпался в благодарностях и выдал щедрую премию (+35 000 ₩, +12 Реп., +10 Кармы)." }; } },
      { label: "☠ Забрать наличные себе (-12 Кармы, +140 000 ₩)", karma: -12, rep: -6, run: function(s) { s.won += 140000; return { type: "warn", msg: "В кейсе оказалось +140 000 ₩ наличными (-12 Кармы)." }; } }
    ]
  },
  {
    id: "ce_07", zones: ["zone_alley"], title: "Распродажа Сколов Кристаллов в Хондэ",
    text: "Уличный старатель спешно сбывает 5 необработанных магических камней за бесценок.",
    choices: [
      { label: "💎 Выкупить партию (-25 000 ₩ → +5 камней)", reqWon: 25000, run: function(s) { s.won -= 25000; s.stones += 5; return { type: "good", msg: "Выгодная сделка! В сумке +5 магических камней." }; } },
      { label: "👁 Выявить фальшивки и сбить цену (-12 000 ₩ → +3 камня)", reqWon: 12000, run: function(s) { s.won -= 12000; s.stones += 3; return { type: "good", msg: "Ты отобрал 3 чистых камня за копейки!" }; } }
    ]
  },
  {
    id: "ce_08", zones: ["zone_dojo"], title: "Старый Мастер Кумдо в Парке",
    text: "Седой инструктор отрабатывает идеальные взмахи деревянным мечом на рассвете.",
    choices: [
      { label: "⚔ Попросить поправить твою стойку (шанс +1 STR/AGI)", run: function(s) { s.fatigue = Math.min(100, s.fatigue + 10); if (Math.random() < 0.42) { s.stats.str += 1; SL.core.state.recalcDerived(false); SL.ui.spawnFloatText("СИЛА +1!", "#38bdf8"); return { type: "sys", msg: "Урок мастера дал прорыв: Сила +1!" }; } return { type: "good", msg: "Тяжёлая разминка пошла на пользу (+10% уст.)." }; } },
      { label: "🍵 Угостить мастера чаем (-5 000 ₩, +6 Кармы, -12% уст.)", reqWon: 5000, karma: 6, run: function(s) { s.won -= 5000; s.fatigue = Math.max(0, s.fatigue - 12); return { type: "good", msg: "Спокойная беседа сняла напряжение (-12% уст., +6 Кармы)." }; } }
    ]
  },
  {
    id: "ce_09", zones: ["zone_assoc"], title: "Внезапная Проверка Налоговой Ассоциации",
    text: "Клерк Ассоциации сверяет твою лицензию и отчётность по сданным камням.",
    choices: [
      { label: "📄 Спокойно пройти аудит (+8 Реп., +3 Кармы)", karma: 3, rep: 8, run: function() { return { type: "good", msg: "Документы в идеальном порядке — клерк внёс похвалу в личное дело (+8 Реп.)." }; } },
      { label: "💰 Ускорить проверку конвертом (-18 000 ₩, +12 Реп., -4 Кармы)", reqWon: 18000, karma: -4, rep: 12, run: function(s) { s.won -= 18000; return { type: "warn", msg: "Аудит закрыт за минуту с высшей оценкой (+12 Реп., -4 Кармы)." }; } }
    ]
  },
  {
    id: "ce_10", zones: ["zone_alley", "zone_slums"], title: "Уличный Алхимик с Тоником Маны",
    text: "Эксцентричный зельевар предлагает «экспериментальный эликсир восстановления» всего за 12 000 ₩.",
    choices: [
      { label: "🧪 Выпить тоник (-12 000 ₩ → шанс полного хила или +MP)", reqWon: 12000, run: function(s) { s.won -= 12000; if (Math.random() < 0.72) { s.hp = s.maxHp; s.mp = s.maxMp; s.fatigue = Math.max(0, s.fatigue - 20); return { type: "good", msg: "Напиток оказался гениальным! Полные HP и MP, -20% усталости!" }; } s.hunger = Math.max(0, s.hunger - 20); return { type: "bad", msg: "Гадкий привкус скрутил желудок (-20% Сыт.)." }; } },
      { label: "Отказаться от сомнительной склянки", run: function() { return { type: "neutral", msg: "Ты решил не ставить опыты на себе." }; } }
    ]
  },
  {
    id: "ce_11", zones: ["zone_gangnam", "zone_assoc"], title: "Беседа с Аналитиком Топ-Гильдии",
    text: "В кофейне к тебе подсаживается аналитик, собирающий статистику по новым перспективным охотникам.",
    choices: [
      { label: "📊 Поделиться наблюдениями о Вратах (+10 Реп., +40 000 ₩)", rep: 10, run: function(s) { s.won += 40000; return { type: "good", msg: "Аналитик оплатил консультацию (+40 000 ₩, +10 Реп.)." }; } },
      { label: "🪙 Проверить его данные Системой (+85 🪙)", run: function(s) { s.gold += 85; return { type: "sys", msg: "Анализ открыл новую закономерность Системы: +85 🪙!" }; } }
    ]
  },
  {
    id: "ce_12", zones: ["zone_slums", "zone_assoc"], title: "Новичок E-ранга просит совета",
    text: "Дрожащий парень после первого пробуждения стоит у доски объявлений без гроша на снаряжение.",
    choices: [
      { label: "💙 Дать 15 000 ₩ и пару советов (+12 Кармы, +8 Реп.)", reqWon: 15000, karma: 12, rep: 8, run: function(s) { s.won -= 15000; return { type: "good", msg: "Парень поклялся не забыть твою доброту (+12 Кармы, +8 Реп.)." }; } },
      { label: "⚔ Показать базовый блок бесплатно (+6 Кармы, +4 Реп.)", karma: 6, rep: 4, run: function() { return { type: "good", msg: "Короткий урок может спасти новичку жизнь (+6 Кармы, +4 Реп.)." }; } }
    ]
  },
  {
    id: "ce_13", zones: ["zone_gangnam", "zone_dojo"], title: "Акция в Лучшей Раменной Сеула",
    text: "Шеф-повар отмечает годовщину заведения и угощает охотников двойной порцией свиного рамена с яйцом.",
    choices: [
      { label: "🍜 Поесть от души (-8 000 ₩ → Сытость 100%, -15% уст.)", reqWon: 8000, run: function(s) { s.won -= 8000; s.hunger = 100; s.fatigue = Math.max(0, s.fatigue - 15); return { type: "good", msg: "Божественный рамен! Сытость 100%, усталость -15%." }; } },
      { label: "Пожелать процветания и уйти (+2 Кармы)", karma: 2, run: function() { return { type: "neutral", msg: "Ты поблагодарил шефа и пошёл по делам." }; } }
    ]
  },
  {
    id: "ce_14", zones: ["zone_alley", "zone_slums"], title: "Коллекторы в Переулке",
    text: "Трое ростовщиков выбивают долг из семьи раненого охотника, попавшего в больницу.",
    choices: [
      { label: "🛡 Прогнать коллекторов (+12 Кармы, +10 Реп.)", karma: 12, rep: 10, run: function(s) { s.fatigue = Math.min(100, s.fatigue + 8); return { type: "good", msg: "Увидев твою ауру, вышибалы предпочли ретироваться (+12 Кармы, +10 Реп.)." }; } },
      { label: "☠ Предложить коллекторам крышу за долю (-10 Кармы, +95 000 ₩)", karma: -10, rep: -5, run: function(s) { s.won += 95000; return { type: "warn", msg: "Ростовщики заплатили тебе +95 000 ₩ за «содействие» (-10 Кармы)." }; } }
    ]
  },
  {
    id: "ce_15", zones: ["zone_gangnam"], title: "Неконтролируемый Дрифт в Каннаме",
    text: "Спорткар мажора несёт на мокром асфальте прямо на остановку с людьми!",
    choices: [
      { label: "💪 Остановить бампер Силой (+14 Кармы, +16 Реп., +70 🪙)", karma: 14, rep: 16, run: function(s) { s.gold += 70; s.fatigue = Math.min(100, s.fatigue + 8); return { type: "sys", msg: "Ты удержал машину голыми руками — видео взорвало соцсети Сеула (+16 Реп., +14 Кармы, +70 🪙)!" }; } },
      { label: "Вытащить людей в сторону (+8 Кармы, +8 Реп.)", karma: 8, rep: 8, run: function() { return { type: "good", msg: "Все целы — прохожие в восторге от твоей реакции (+8 Кармы, +8 Реп.)." }; } }
    ]
  },
  {
    id: "ce_16", zones: ["zone_assoc"], title: "Сбой Сканера Маны на Вокзале",
    text: "Переносной прибор Ассоциации зашкалил, когда ты прошёл мимо, и техник просит помочь откалибровать датчик.",
    choices: [
      { label: "⚡ Дать замерить импульс (+90 🪙, +35 000 ₩)", rep: 5, run: function(s) { s.gold += 90; s.won += 35000; return { type: "sys", msg: "Калибровка удалась: премия +35 000 ₩ и резонанс Системы +90 🪙!" }; } },
      { label: "Скрыть ауру и быстро уйти", run: function() { return { type: "neutral", msg: "Меньше внимания к Второму Игроку — спокойнее сон." }; } }
    ]
  },
  {
    id: "ce_17", zones: ["zone_alley", "zone_dojo"], title: "Ставка на Бой Арены",
    text: "Уличный букмекер принимает экспресс-ставки на показательный бой двух B-рангов.",
    choices: [
      { label: "🎲 Поставить 30 000 ₩ на андердога (×2.5 при успехе!)", reqWon: 30000, run: function(s) { s.won -= 30000; if (Math.random() < 0.48) { s.won += 75000; return { type: "good", msg: "АНДЕРДОГ ПОБЕДИЛ! Твой выигрыш +75 000 ₩ (чистыми +45к ₩)!" }; } return { type: "bad", msg: "Фаворит оказался сильнее — ставка 30 000 ₩ сгорела." }; } },
      { label: "Не играть с букмекерами", run: function() { return { type: "neutral", msg: "Деньги целее будут." }; } }
    ]
  },
  {
    id: "ce_18", zones: ["zone_dojo", "zone_slums"], title: "Мастер-Кузнец во Дворе",
    text: "Оружейник обрабатывает клинок из кости монстра и предлагает подточить твоё снаряжение.",
    choices: [
      { label: "⚒ Помочь раздуть горн и поработать молотом (шанс +1 STR)", run: function(s) { s.fatigue = Math.min(100, s.fatigue + 10); if (Math.random() < 0.40) { s.stats.str += 1; SL.core.state.recalcDerived(false); SL.ui.spawnFloatText("СИЛА +1!", "#38bdf8"); return { type: "sys", msg: "Тяжёлый молот укрепил твои руки: Сила +1!" }; } s.won += 25000; return { type: "good", msg: "Кузнец заплатил +25 000 ₩ за помощь в мастерской." }; } },
      { label: "💎 Продать ему пару советов по монстрам (+40 000 ₩)", run: function(s) { s.won += 40000; return { type: "good", msg: "Мастер щедро отблагодарил за данные о чешуе монстров (+40 000 ₩)." }; } }
    ]
  },
  {
    id: "ce_19", zones: ["zone_slums", "zone_alley"], title: "Пожар на Складе Кристаллов",
    text: "Из-за короткого замыкания вспыхнул ангар хранения мана-руды — внутри кричат двое грузчиков!",
    choices: [
      { label: "🔥 Броситься в дым и вытащить людей (+15 Кармы, +15 Реп.)", karma: 15, rep: 15, run: function(s) { var dmg = Math.max(5, Math.floor(s.maxHp * 0.08)); s.hp = Math.max(1, s.hp - dmg); s.won += 45000; return { type: "good", msg: "Оба рабочих спасены! Хозяин склада вручил награду +45 000 ₩ (-" + dmg + " HP, +15 Кармы, +15 Реп.)." }; } },
      { label: "💎 Вынести ящик с камнями под прикрытием дыма (-10 Кармы, +4 камня)", karma: -10, run: function(s) { s.stones += 4; return { type: "warn", msg: "В суматохе ты унёс +4 магических камня (-10 Кармы)." }; } }
    ]
  },
  {
    id: "ce_20", zones: ["zone_gangnam", "zone_assoc"], title: "Встреча с Хронистом Рейтингов",
    text: "Составитель еженедельных сводок Кореи просит оценить твои последние боевые показатели.",
    choices: [
      { label: "⚡ Продемонстрировать всплеск маны (+12 Реп., +50 🪙)", rep: 12, run: function(s) { s.gold += 50; return { type: "sys", msg: "Хронист в восторге записал твоё имя в список восходящих звёзд (+12 Реп., +50 🪙)!" }; } },
      { label: "Скромно уклониться от внимания", run: function() { return { type: "neutral", msg: "Ты предпочёл остаться в тени рейтингов." }; } }
    ]
  },
  {
    id: "ce_21", zones: ["zone_alley"], title: "Теневой Курьер с Пакетом",
    text: "Незнакомец в капюшоне суёт тебе запечатанный свёрток: «Передай на угол Мапо — 65 000 ₩ сразу!»",
    choices: [
      { label: "☠ Выполнить доставку без вопросов (-7 Кармы, +65 000 ₩)", karma: -7, run: function(s) { s.won += 65000; return { type: "warn", msg: "Пакет доставлен тихо и быстро: +65 000 ₩ (-7 Кармы)." }; } },
      { label: "🏛 Сдать свёрток в Отдел Надзора (+10 Реп., +8 Кармы)", karma: 8, rep: 10, run: function() { return { type: "good", msg: "Внутри была контрабандная руна — Надзор отметил твою бдительность (+10 Реп., +8 Кармы)." }; } }
    ]
  },
  {
    id: "ce_22", zones: ["zone_slums"], title: "Детский Приют Окраины",
    text: "Воспитательница собирает средства на зимнее отопление для детей охотников, погибших в ранних прорывах.",
    choices: [
      { label: "💙 Пожертвовать 30 000 ₩ (+15 Кармы, +12 Реп.)", reqWon: 30000, karma: 15, rep: 12, run: function(s) { s.won -= 30000; return { type: "good", msg: "Дети нарисовали тебя в образе супергероя (+15 Кармы, +12 Реп.)!" }; } },
      { label: "⚔ Провести весёлую тренировку для ребят (+8 Кармы, -10% уст.)", karma: 8, rep: 5, run: function(s) { s.fatigue = Math.max(0, s.fatigue - 10); return { type: "good", msg: "Искренний смех снял всю накопившуюся усталость (-10% уст., +8 Кармы, +5 Реп.)." }; } }
    ]
  },
  {
    id: "ce_23", zones: ["zone_alley", "zone_dojo"], title: "Конфликт в Ночном Баре",
    text: "Двое горячих охотников вот-вот разнесут бар в споре, чья гильдия сильнее.",
    choices: [
      { label: "🛡 Остудить их пыл авторитетом (+8 Реп., +30 000 ₩ от бармена)", karma: 4, rep: 8, run: function(s) { s.won += 30000; return { type: "good", msg: "Бармен спас мебель и выдал тебе +30 000 ₩ благодарности (+8 Реп.)." }; } },
      { label: "🍻 Угостить обоих соджу и посмеяться (-10 000 ₩, -18% уст.)", reqWon: 10000, run: function(s) { s.won -= 10000; s.fatigue = Math.max(0, s.fatigue - 18); return { type: "good", msg: "Спор превратился в душевную вечеринку (-18% усталости)!" }; } }
    ]
  },
  {
    id: "ce_24", zones: ["zone_assoc", "zone_gangnam"], title: "Учёный-Исследователь из Тэджона",
    text: "Доктор наук просит 15 минут на замер твоей скорости регенерации маны для новой диссертации.",
    choices: [
      { label: "🔮 Поучаствовать в эксперименте (шанс +1 INT или +80 🪙)", run: function(s) { if (Math.random() < 0.36) { s.stats.int += 1; SL.core.state.recalcDerived(false); SL.ui.spawnFloatText("ИНТЕЛЛЕКТ +1!", "#c084fc"); return { type: "sys", msg: "Тонкая настройка потоков маны дала прорыв: Интеллект +1!" }; } s.gold += 80; s.mp = s.maxMp; return { type: "good", msg: "Эксперимент восстановил всю MP и принёс +80 🪙!" }; } },
      { label: "Отказаться от замеров", run: function() { return { type: "neutral", msg: "Ты не стал раскрывать особенности Второго Игрока." }; } }
    ]
  },
  {
    id: "ce_25", zones: ["zone_gangnam", "zone_slums"], title: "Загадочная Шкатулка Антиквара",
    text: "Старьёвщик показывает запечатанную шкатулку из старых C-врат: «35 000 ₩ — и бери, не глядя!»",
    choices: [
      { label: "🎁 Купить шкатулку (-35 000 ₩ → случайный сюрприз!)", reqWon: 35000, run: function(s) { s.won -= 35000; var r = Math.random(); if (r < 0.45) { s.gold += 180; return { type: "sys", msg: "ДЖЕКПОТ! Внутри оказался чистый осколок Системы: +180 🪙!" }; } if (r < 0.80) { s.stones += 5; return { type: "good", msg: "Внутри лежали 5 отборных магических камней!" }; } s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 1; return { type: "good", msg: "Внутри нашлось редкое Большое зелье крови!" }; } },
      { label: "👁 Оценить Восприятием и пройти мимо (+30 🪙)", run: function(s) { s.gold += 30; return { type: "neutral", msg: "Внимательный осмотр рун на крышке дал +30 🪙." }; } }
    ]
  },
  {
    id: "ce_26", zones: ["zone_dojo", "zone_gangnam"], title: "Пробежка по Набережной Хангана",
    text: "Прохладный ветер с реки, идеальная дорожка и ни души вокруг.",
    choices: [
      { label: "🏃 Интенсивный кросс (шанс +1 Живучести)", run: function(s) { s.fatigue = Math.min(100, s.fatigue + 10); if (Math.random() < 0.42) { s.stats.vit += 1; SL.core.state.recalcDerived(false); SL.ui.spawnFloatText("ЖИВУЧЕСТЬ +1!", "#10b981"); return { type: "sys", msg: "Мощная пробежка укрепила сердце: Живучесть +1!" }; } return { type: "good", msg: "Бодрящий кросс — тело в тонусе!" }; } },
      { label: "🌅 Просто посидеть у воды (-22% усталости, +20% MP)", run: function(s) { s.fatigue = Math.max(0, s.fatigue - 22); s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.20)); return { type: "good", msg: "Тишина у реки отлично перезагрузила голову (-22% уст., +20% MP)." }; } }
    ]
  },
  {
    id: "ce_27", zones: ["zone_assoc", "zone_slums"], title: "Мобильный Пункт Медосмотра Ассоциации",
    text: "Врачи-целители проводят бесплатную диспансеризацию для зарегистрированных охотников.",
    choices: [
      { label: "✚ Пройти бесплатное лечение (+40% HP, снятие Кровотечения, -12% уст.)", run: function(s) { s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.40)); s.fatigue = Math.max(0, s.fatigue - 12); s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; }); return { type: "good", msg: "Врачи подлатали тебя абсолютно бесплатно (+40% HP, -12% уст.)!" }; } },
      { label: "🩸 Сдать образец мана-крови за компенсацию (+45 000 ₩, -10% HP)", run: function(s) { s.won += 45000; s.hp = Math.max(1, s.hp - Math.floor(s.maxHp * 0.10)); return { type: "good", msg: "Получена компенсация +45 000 ₩ (-10% HP)." }; } }
    ]
  },
  {
    id: "ce_28", zones: ["zone_alley", "zone_gangnam"], title: "Уличный Шёпот о Богатых Вратах",
    text: "Знакомый разведчик подмигивает тебе в кофейне: «Слыхал про неучтённый разлом? За скромный ужин покажу на карте!»",
    choices: [
      { label: "🗺 Угостить его и забрать координаты (-18 000 ₩ → ★ НАВОДКА!)", reqWon: 18000, run: function(s) { s.won -= 18000; if (SL.core.dialogue && SL.core.dialogue.spawnRichGate) SL.core.dialogue.spawnRichGate("Слух из Сеула"); return { type: "sys", msg: "Во вкладке 🌀 Врата открылась «★ НАВОДКА» (без лицензии, +45% лута)!" }; } },
      { label: "Просто поблагодарить (+40 🪙)", run: function(s) { s.gold += 40; return { type: "neutral", msg: "Беседа принесла пару полезных фактов (+40 🪙)." }; } }
    ]
  },
  {
    id: "ce_29", zones: ["zone_gangnam", "zone_dojo"], title: "Бесплатный Урок Внимательности",
    text: "Опытный следопыт A-ранга ждёт свой транспорт и готов поспорить, найдёшь ли ты 3 скрытые метки маны на площади.",
    choices: [
      { label: "👁 Принять пари (шанс +1 Восприятия или +70 🪙)", run: function(s) { if (Math.random() < 0.40) { s.stats.per += 1; SL.core.state.recalcDerived(false); SL.ui.spawnFloatText("ВОСПРИЯТИЕ +1!", "#38bdf8"); return { type: "sys", msg: "Ты нашёл все 3 метки быстрее него: Восприятие +1!" }; } s.gold += 70; return { type: "good", msg: "Ты заметил две из трёх меток — следопыт похвалил тебя (+70 🪙)." }; } },
      { label: "Улыбнуться и пойти дальше", run: function() { return { type: "neutral", msg: "Не сегодня — впереди дела поважнее." }; } }
    ]
  },
  {
    id: "ce_30", zones: ["zone_slums", "zone_dojo", "zone_assoc", "zone_gangnam", "zone_alley"], title: "Ночной Резонанс Системы на Крыше",
    text: "Над ночным Сеулом вспыхивает северное сияние маны — твоё окно Системы начинает мягко вибрировать.",
    choices: [
      { label: "✨ Провести медитацию маны (+110 🪙, полная MP, -15% уст.)", run: function(s) { s.gold += 110; s.mp = s.maxMp; s.fatigue = Math.max(0, s.fatigue - 15); return { type: "sys", msg: "Поток маны влился в ядро: +110 🪙, 100% MP и -15% усталости!" }; } },
      { label: "⚡ Вложить импульс в закалку (шанс +1 очко статов!)", run: function(s) { if (Math.random() < 0.32) { s.statPoints += 1; SL.ui.spawnFloatText("+1 ОЧКО СТАТА!", "#fbbf24"); return { type: "sys", msg: "РЕЗОНАНС ПРОБИЛ ПРЕДЕЛ! +1 свободное очко характеристик!" }; } s.gold += 65; return { type: "good", msg: "Прорыв не случился, но Система начислила +65 🪙." }; } }
    ]
  }
];

// ==========================================
// 5. ИНТЕГРАЦИЯ РЕБАЛАНСА, 60 СОБЫТИЙ И ЛИПКОЙ ШАПКИ (v0.6.10)
// ==========================================
(function() {
  // 1. Добавляем 30 новых событий города в SL.data.cityEvents (без дублей)
  if (!Array.isArray(SL.data.cityEvents)) SL.data.cityEvents = [];
  SL.data.cityEvents30.forEach(function(ev) {
    if (!SL.data.cityEvents.some(function(x) { return x.id === ev.id; })) {
      SL.data.cityEvents.push(ev);
    }
  });

  // 2. Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    if (!Array.isArray(s.recentCityEvIds)) s.recentCityEvIds = [];
    s.version = "0.6.10";
    return s;
  };

  // 3. Автоматическая подстройка padding-top для фиксированной .top-hud после каждого render()
  var origRender = SL.ui.render;
  SL.ui.render = function() {
    origRender.call(this);
    var hudEl = document.querySelector(".top-hud");
    var mainEl = document.querySelector(".top-hud + .main-content");
    if (hudEl && mainEl) {
      var h = hudEl.offsetHeight;
      if (h > 40) mainEl.style.setProperty("padding-top", (h + 10) + "px", "important");
    }
  };

  // 4. Подключаем 30 событий данжа вместо старых 5-ти + повышаем их частоту в комнатах!
  if (SL.core.raid) {
    SL.core.raid.triggerRaidEvent = function() {
      return SL.core.dungeonEvents.trigger();
    };
  }

  // 5. Умный выбор событий района (приоритет событий текущего района + отсутствие повторов последних 12!)
  SL.core.world.triggerCityEvent = function() {
    var s = SL.core.state.run;
    if (!s) return;
    if (s.lastCityEventDay === s.day) {
      SL.ui.toast("Событие района доступно 1 раз в день! Приходи завтра.", "danger");
      return;
    }
    if (!Array.isArray(s.recentCityEvIds)) s.recentCityEvIds = [];

    var allPool = (SL.data.cityEvents || []).filter(function(ev) {
      if (ev.once && s.seenEvents.indexOf(ev.id) !== -1) return false;
      if (ev.maxDay && s.day > ev.maxDay) return false;
      return true;
    });
    if (!allPool.length) { SL.ui.toast("Сегодня в городе спокойно."); return; }

    var fresh = allPool.filter(function(ev) { return s.recentCityEvIds.indexOf(ev.id) === -1; });
    if (!fresh.length) { s.recentCityEvIds = []; fresh = allPool; }

    // 65% шанс выбрать тематическое событие именно текущего района!
    var zoneMatches = fresh.filter(function(ev) { return Array.isArray(ev.zones) && ev.zones.indexOf(s.zoneId) !== -1; });
    var pickPool = (zoneMatches.length > 0 && Math.random() < 0.65) ? zoneMatches : fresh;
    var ev = pickPool[Math.floor(Math.random() * pickPool.length)];

    if (ev.once) s.seenEvents.push(ev.id);
    s.recentCityEvIds.push(ev.id);
    if (s.recentCityEvIds.length > 14) s.recentCityEvIds.shift();
    s.lastCityEventDay = s.day;

    SL.core.time.advancePhase(1, 8);
    if (SL.core.state.screen === "defeat") return;
    SL.ui.showEventModal(ev);
  };

  // 6. ХАРДКОР-СКЕЙЛИНГ ВРАГОВ ДАНЖА (ОТ РАЗМЕРА ОТРЯДА + АДАПТИВНЫЙ ПОЛ МОЩИ ДЛЯ СВОЕГО РАНГА!)
  var origBuildHorde = SL.core.raid.buildHordeEnemy;
  SL.core.raid.buildHordeEnemy = function(template, rank, isBoss) {
    var enemy = origBuildHorde.call(this, template, rank, isBoss);
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!s || !g || g.isCrisis) return enemy;

    var cfg = SL.core.raid.getGateConfig(rank);
    var squad = SL.core.world.getActiveSquadMembers();
    var minAllies = Math.max(0, (cfg.minTeam || 1) - 1);
    var extraAllies = Math.max(0, squad.length - minAllies);

    // 1. Анти-зерг скейлинг от лишних напарников (+28% HP и +12% ATK за каждого доп. бойца!)
    var squadHpMult = 1 + extraAllies * 0.28;
    var squadAtkMult = 1 + extraAllies * 0.12;

    // 2. Адаптивный пол для Врат твоего ранга (или выше), чтобы перекачанный герой не ваншотил за 2 удара!
    var myRankIdx = SL.core.state.getRankIndex(s.rank || "E");
    var gateRankIdx = SL.core.state.getRankIndex(rank || "E");
    var adaptiveHpFloor = 0;
    var adaptiveAtkFloor = 0;
    if (gateRankIdx >= myRankIdx) {
      var wAtk = SL.core.state.getWeapon().atk || 0;
      var estPlayerHit = Math.max(25, ((Math.max(s.stats.str, s.stats.int, s.stats.agi) * 1.9 + wAtk) * 1.8));
      var estAlliesHit = 0;
      squad.forEach(function(m) { estAlliesHit += Math.max(10, (m.atk || 15) * 1.15); });
      var estTurnBurst = estPlayerHit + estAlliesHit;

      // Обычная орда должна выдерживать минимум ~4 хода, Предбосс ~5.5 ходов, Босс ~7.5 ходов!
      var targetTurns = isBoss ? 7.5 : (enemy.isMiniboss ? 5.5 : 3.8);
      var diffObj = (g.diffId && SL.core.dungeonDiff) ? SL.core.dungeonDiff.getById(g.diffId) : { hpMult: 1, atkMult: 1 };
      adaptiveHpFloor = Math.round(estTurnBurst * targetTurns * (diffObj.hpMult || 1));
      adaptiveAtkFloor = Math.round((s.maxHp * (isBoss ? 0.24 : 0.16)) * (diffObj.atkMult || 1));
    }

    if (enemy.isHorde) {
      var newUnitHp = Math.max(enemy.unitHp, Math.round(enemy.unitHp * squadHpMult));
      if (adaptiveHpFloor > newUnitHp * enemy.count) {
        newUnitHp = Math.ceil(adaptiveHpFloor / Math.max(1, enemy.count));
      }
      enemy.unitHp = newUnitHp;
      enemy.maxHp = enemy.unitHp * enemy.count;
      enemy.hp = enemy.maxHp;
      enemy.baseAtk = Math.max(Math.round(enemy.baseAtk * squadAtkMult), adaptiveAtkFloor);
      enemy.atk = enemy.baseAtk;
    } else {
      var newHp = Math.max(Math.round(enemy.maxHp * squadHpMult), adaptiveHpFloor);
      enemy.maxHp = newHp;
      enemy.hp = newHp;
      enemy.unitHp = newHp;
      enemy.atk = Math.max(Math.round(enemy.atk * squadAtkMult), adaptiveAtkFloor);
      enemy.baseAtk = enemy.atk;
    }

    enemy.hardcorePoiseBonus = isBoss ? 1.75 : (enemy.isMiniboss ? 1.55 : 1.35);
    return enemy;
  };

  // Применяем повышенную Стойку врагов при старте боя в данже
  var origCStart = SL.core.combat.start;
  SL.core.combat.start = function(template, isBoss) {
    origCStart.call(this, template, isBoss);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "gate" && c.enemy && c.enemy.hardcorePoiseBonus) {
      c.enemy.maxPoise = Math.round((c.enemy.maxPoise || 120) * c.enemy.hardcorePoiseBonus);
      c.enemy.poise = c.enemy.maxPoise;
      SL.core.state.saveRun();
    }
  };

  // 7. АНТИ-ВАНШОТ БОССОВ (кап 32% maxHp за один удар выше 20% HP) + ФАЗА ЯРОСТИ БОССА ПРИ ≤ 50% HP!
  var origCalc = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (c && c.mode === "gate" && e && (c.isBoss || e.isMiniboss)) {
      if (e.enrageArmorTurns > 0) {
        out.dmg = Math.max(2, Math.floor(out.dmg * 0.70));
      }
      if ((e.hp / Math.max(1, e.maxHp)) > 0.20) {
        var cap = Math.max(30, Math.floor(e.maxHp * 0.32));
        if (out.dmg > cap) out.dmg = cap;
      }
    }
    return out;
  };

  var origEnemyTurn = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (c && c.mode === "gate" && e && e.hp > 0 && (c.isBoss || e.isMiniboss)) {
      if (e.enrageArmorTurns > 0) e.enrageArmorTurns -= 1;
      // Фаза 2 Ярости Босса при падении HP ниже 50%!
      if (!e.enragedPhase && (e.hp / Math.max(1, e.maxHp)) <= 0.50) {
        e.enragedPhase = true;
        e.atk = Math.round(e.atk * 1.25);
        e.poise = Math.max(e.poise || 0, Math.round((e.maxPoise || 160) * 0.75));
        e.brokenTurns = 0;
        e.enrageArmorTurns = 2;
        e.charging = true;
        SL.ui.triggerShake();
        SL.ui.spawnFloatText("🔥 ЯРОСТЬ БОССА!", "#f43f5e");
        this.addCLog("bad", "🔥 ФАЗА ЯРОСТИ (" + e.name + "): Босс взревел! Атака +25%, Стойка восстановлена, броня -30% урона на 2 хода и готовит ульту!");
      }
    }
    return origEnemyTurn.call(this, extraCounter);
  };

  // Повышаем шанс встретить одно из 30 событий в залах данжа (до ~28%)!
  var origExplore = SL.core.world.exploreGateRoom;
  SL.core.world.exploreGateRoom = function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (g && !g.isCrisis && g.room < g.roomsTotal) {
      var cfg = SL.core.raid.getGateConfig(g.rank);
      var mRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms : cfg.minibossRooms;
      if (mRooms.indexOf(g.room) === -1 && Math.random() < 0.14) {
        if (SL.core.dungeonEvents.trigger()) return;
      }
    }
    return origExplore.call(this);
  };

  // 8. Подзаголовок Главного Меню v0.6.10
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    var html = origViewTitle.call(this);
    if (html.indexOf("v0.6.9") !== -1) {
      return html.replace(
        "v0.6.9 (Этап 20/21) • Живой Сеул: Аукцион Каннама, Информаторы и Газета",
        "v0.6.10 • Хардкор-Враги Данжей, 60 Событий (30+30) и Липкая Шапка HUD"
      );
    }
    return html.replace(
      "v0.6.7 (Этап 18/21) • 7 Классовых Разделов Навыков и 14 Новых SS-Навыков",
      "v0.6.10 • Хардкор-Враги Данжей, 60 Событий (30+30) и Липкая Шапка HUD"
    );
  };
})();
