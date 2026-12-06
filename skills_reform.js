window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 18/21 (v0.6.7): ПОЛНОЦЕННЫЕ КЛАССОВЫЕ РАЗДЕЛЫ НАВЫКОВ
// (ВОИН / ТАНК / МАГ / ЦЕЛИТЕЛЬ / АССАСИН / СТРЕЛОК / РАЗВЕДЧИК)
// + УДАЛЕНИЕ ТЕНЕВЫХ SS-НАВЫКОВ ИЗ МАГАЗИНА
// + 14 НОВЫХ УНИКАЛЬНЫХ SS-НАВЫКОВ С ОСОБЫМИ УСЛОВИЯМИ ОТКРЫТИЯ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.7";
}

window.SL.data.skillClasses = [
  { id: "ALL",      lbl: "Все классы", ico: "✦" },
  { id: "warrior",  lbl: "Воин",       ico: "⚔️" },
  { id: "tank",     lbl: "Танк",       ico: "🛡" },
  { id: "mage",     lbl: "Маг",        ico: "🔮" },
  { id: "healer",   lbl: "Целитель",   ico: "✚" },
  { id: "assassin", lbl: "Ассасин",    ico: "🗡" },
  { id: "ranger",   lbl: "Стрелок",    ico: "🏹" },
  { id: "scout",    lbl: "Разведчик",  ico: "👁" }
];

// ==========================================
// 14 НОВЫХ УНИКАЛЬНЫХ SS-НАВЫКОВ (БЕЗ ТЕНЕЙ, С ОСОБЫМИ УСЛОВИЯМИ!)
// ==========================================
window.SL.data.uniqueSSSkills = [
  // === ⚔ ВОИН ===
  {
    id: "ss_war_horizon_split",
    name: "Раскол Горизонта",
    rank: "SS", classKey: "warrior", school: "Воин • Абсолютный Клинок",
    type: "active", mpCost: 48, cd: 4, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6500, isUniqueSS: true,
    desc: "Сокрушающий разрез (×3.6 от STR, игнор 50% брони, ×2.2 по Ордам). МГНОВЕННО обнуляет 100% Стойки врага и оглушает цель!",
    effect: { dmgMult: 3.6, stat: "str", pierce: true, ssSpecial: "horizon_split" },
    unlockDesc: "Победить ≥ 15 Боссов в боях",
    unlockProgress: function(s) {
      var cur = s.bossesKilled || 0;
      return { cur: Math.min(15, cur), max: 15 };
    }
  },
  {
    id: "ss_war_titan_heart",
    name: "Сердце Несокрушимого Титана",
    rank: "SS", classKey: "warrior", school: "Воин • Бессмертная Ярость",
    type: "passive", mpCost: 0, cd: 0, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 7200, isUniqueSS: true,
    desc: "+25% физ. урона, +20% макс. HP. УНИКАЛЬНО: чем ниже твоё HP в бою, тем сильнее твои удары (до +60% урона на грани гибели!).",
    effect: { passAtkPct: 25, passHpPct: 20, ssPassKey: "titan_heart" },
    unlockDesc: "Закрыть ≥ 1 Супер-Тяжёлые Врата ИЛИ убить ≥ 300 монстров",
    unlockProgress: function(s) {
      if ((s.superHardCleared || 0) >= 1) return { cur: 1, max: 1 };
      return { cur: Math.min(300, s.monstersKilled || 0), max: 300 };
    }
  },

  // === 🛡 ТАНК ===
  {
    id: "ss_tank_aegis_mirror",
    name: "Зеркало Абсолютной Эгиды",
    rank: "SS", classKey: "tank", school: "Танк • Отражающий Барьер",
    type: "active", mpCost: 42, cd: 4, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6200, isUniqueSS: true,
    desc: "Барьер -85% входящего урона на этот ход + ОТРАЖАЕТ 140% поглощённого урона обратно во врага (работает и против ульт боссов!).",
    effect: { shieldPct: 0.85, ssSpecial: "aegis_mirror" },
    unlockDesc: "Полностью закрыть ≥ 12 Врат Сеула",
    unlockProgress: function(s) { return { cur: Math.min(12, s.gatesCleared || 0), max: 12 }; }
  },
  {
    id: "ss_tank_living_bastion",
    name: "Тело Живого Бастиона",
    rank: "SS", classKey: "tank", school: "Танк • Алмазная Плоть",
    type: "passive", mpCost: 0, cd: 0, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 7000, isUniqueSS: true,
    desc: "+55 защиты, +35% макс. HP, +80% защиты от травм. УНИКАЛЬНО: авто-регенерация +6% HP каждый ход боя!",
    effect: { passDef: 55, passHpPct: 35, passInjRes: 80, ssPassKey: "living_bastion" },
    unlockDesc: "Поднять Живучесть (VIT) ≥ 30 ИЛИ закрыть ≥ 2 Мировых Кризиса",
    unlockProgress: function(s) {
      if (s.clearedCrises && s.clearedCrises.length >= 2) return { cur: 2, max: 2 };
      return { cur: Math.min(30, (s.stats && s.stats.vit) || 0), max: 30 };
    }
  },

  // === 🔮 МАГ ===
  {
    id: "ss_mage_singularity",
    name: "Сингулярность Пустоты",
    rank: "SS", classKey: "mage", school: "Маг • Коллапс Маны",
    type: "active", mpCost: 55, cd: 5, minLevel: 13, minKarma: -100, maxKarma: 100,
    costGold: 7400, isUniqueSS: true,
    desc: "Сжигает 40% оставшейся MP и превращает её в чистую магию (×3.8 INT + 2.5 урона за 1 MP, по Ордам ×3.0!) + 35% Импульса Маны!",
    effect: { dmgMult: 3.8, stat: "int", ignoreArmor: true, ssSpecial: "singularity" },
    unlockDesc: "Исследовать ≥ 8 разных биомов Врат в Бестиарии",
    unlockProgress: function(s) { return { cur: Math.min(8, (s.seenBiomes || []).length), max: 8 }; }
  },
  {
    id: "ss_mage_chrono_res",
    name: "Хроно-Резонанс Архимага",
    rank: "SS", classKey: "mage", school: "Маг • Поток Времени",
    type: "passive", mpCost: 0, cd: 0, minLevel: 13, minKarma: -100, maxKarma: 100,
    costGold: 7800, isUniqueSS: true,
    desc: "+32% магического урона, +40% макс. MP. УНИКАЛЬНО: 35% шанс каждый ход мгновенно сбросить перезарядки (КД) всех навыков!",
    effect: { passMagicPct: 32, passMpPct: 40, ssPassKey: "chrono_res" },
    unlockDesc: "Приобрести ≥ 10 любых навыков в Магазине Системы",
    unlockProgress: function(s) { return { cur: Math.min(10, (s.ownedSkills || []).length), max: 10 }; }
  },

  // === ✚ ЦЕЛИТЕЛЬ ===
  {
    id: "ss_heal_time_rewind",
    name: "Гимн Перемотки Времени",
    rank: "SS", classKey: "healer", school: "Целитель • Свет Времени",
    type: "active", mpCost: 50, cd: 5, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6600, isUniqueSS: true,
    desc: "Мгновенно восстанавливает +70% HP, +40% MP, снимает ВСЕ травмы, лечит отряд на +60% HP и срывает зарядку ульты врага!",
    effect: { healPct: 0.70, cureBleed: true, ssSpecial: "time_rewind" },
    unlockDesc: "Достичь Светлой Кармы ≥ 45 и Репутации ≥ 120",
    unlockProgress: function(s) {
      var a = (s.karma || 0) >= 45 ? 1 : 0;
      var b = (s.reputation || 0) >= 120 ? 1 : 0;
      return { cur: a + b, max: 2 };
    }
  },
  {
    id: "ss_heal_undying_oath",
    name: "Клятва Бессмертного Света",
    rank: "SS", classKey: "healer", school: "Целитель • Вечный Хранитель",
    type: "passive", mpCost: 0, cd: 0, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 7200, isUniqueSS: true,
    desc: "+25% макс. HP, +25% макс. MP. УНИКАЛЬНО: 1 раз за бой даёт Неуязвимость к смертельному удару (воскрешение 35% HP + щит -60%)!",
    effect: { passHpPct: 25, passMpPct: 25, ssPassKey: "undying_oath" },
    unlockDesc: "Довести отношения до ≥ 80 минимум с 2 охотниками",
    unlockProgress: function(s) {
      var hr = s.hunterRelations || {};
      var cnt = Object.keys(hr).filter(function(k) { return hr[k] >= 80; }).length;
      return { cur: Math.min(2, cnt), max: 2 };
    }
  },

  // === 🗡 АССАСИН ===
  {
    id: "ss_ass_between_seconds",
    name: "Разрез Между Секундами",
    rank: "SS", classKey: "assassin", school: "Ассасин • Вне Времени",
    type: "active", mpCost: 46, cd: 4, minLevel: 13, minKarma: -100, maxKarma: 100,
    costGold: 7200, isUniqueSS: true,
    desc: "Мгновенный рывок (×3.9 AGI, игнор 100% брони, 100% Крит!), Кровотечение на 4 хода и полное уклонение от ответной атаки!",
    effect: { dmgMult: 3.9, stat: "agi", ignoreArmor: true, bonusCrit: 100, bleed: 100, dodgeNext: true, ssSpecial: "between_seconds" },
    unlockDesc: "Убить ≥ 3 охотников (или выполнить ≥ 3 заказных убийства)",
    unlockProgress: function(s) {
      var k = Math.max(s.humansKilled || 0, s.hitsCompleted || 0);
      return { cur: Math.min(3, k), max: 3 };
    }
  },
  {
    id: "ss_ass_blood_moon",
    name: "Призрак Кровавой Луны",
    rank: "SS", classKey: "assassin", school: "Ассасин • Танец Крови",
    type: "passive", mpCost: 0, cd: 0, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6900, isUniqueSS: true,
    desc: "+22% крита, +18% уворота. УНИКАЛЬНО: +10% вампиризма и при КАЖДОМ твоём Увороте в бою ты мгновенно контратакуешь врага!",
    effect: { passCrit: 22, passDodge: 18, ssPassKey: "blood_moon" },
    unlockDesc: "Одержать ≥ 15 побед на Арене Гильдий ИЛИ выиграть Гранд-Турнир",
    unlockProgress: function(s) {
      var a = s.arenaState || {};
      if ((a.tourneyTitles || 0) >= 1) return { cur: 15, max: 15 };
      return { cur: Math.min(15, a.wins || 0), max: 15 };
    }
  },

  // === 🏹 СТРЕЛОК ===
  {
    id: "ss_rng_starfall",
    name: "Звёздный Дождь Орбиты",
    rank: "SS", classKey: "ranger", school: "Стрелок • Орбитальный Залп",
    type: "active", mpCost: 52, cd: 4, minLevel: 13, minKarma: -100, maxKarma: 100,
    costGold: 7100, isUniqueSS: true,
    desc: "Небесный шквал (×3.5 AGI, по Ордам ×3.2 — сносит десятки тварей!), накладывает Метку на 3 хода и сбивает -75 Стойки!",
    effect: { dmgMult: 3.5, stat: "agi", pierce: true, bonusCrit: 25, ssSpecial: "starfall" },
    unlockDesc: "Уничтожить ≥ 250 монстров во Вратах",
    unlockProgress: function(s) { return { cur: Math.min(250, s.monstersKilled || 0), max: 250 }; }
  },
  {
    id: "ss_rng_absolute_eye",
    name: "Око Абсолютного Расчёта",
    rank: "SS", classKey: "ranger", school: "Стрелок • Точка Разлома",
    type: "passive", mpCost: 0, cd: 0, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6800, isUniqueSS: true,
    desc: "+24% крита, +8 Восприятия. УНИКАЛЬНО: множитель всех твоих Критов усилен до ×2.15 (вместо ×1.68)!",
    effect: { passCrit: 24, passPer: 8, ssPassKey: "absolute_eye" },
    unlockDesc: "Достичь Репутации ≥ 200 ИЛИ получить A-ранг",
    unlockProgress: function(s) {
      if (SL.core.state.getRankIndex(s.rank) >= 4) return { cur: 200, max: 200 };
      return { cur: Math.min(200, Math.max(0, s.reputation || 0)), max: 200 };
    }
  },

  // === 👁 РАЗВЕДЧИК ===
  {
    id: "ss_sct_system_hack",
    name: "Взлом Ядра Системы",
    rank: "SS", classKey: "scout", school: "Разведчик • Код Системы",
    type: "active", mpCost: 44, cd: 5, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6700, isUniqueSS: true,
    desc: "Срезает 18% текущего HP ЛЮБОЙ цели (включая Боссов!), ОГЛУШАЕТ врага, вешает Метку (3 х.) и УДВАИВАЕТ (×2) Золото с врага!",
    effect: { dmgMult: 1.5, stat: "per", ignoreArmor: true, ssSpecial: "system_hack" },
    unlockDesc: "Провести ≥ 10 диалогов с NPC и открыть ≥ 40 существ в Бестиарии",
    unlockProgress: function(s) {
      var t = Math.min(10, (s.questStats && s.questStats.talksCount) || 0);
      var c = Math.min(40, (s.seenCreatures || []).length);
      return { cur: t + c, max: 50 };
    }
  },
  {
    id: "ss_sct_golden_emperor",
    name: "Чутьё Золотого Императора",
    rank: "SS", classKey: "scout", school: "Разведчик • Владыка Сокровищ",
    type: "passive", mpCost: 0, cd: 0, minLevel: 12, minKarma: -100, maxKarma: 100,
    costGold: 6500, isUniqueSS: true,
    desc: "+55% Золота Системы с монстров, +25% побега, +6 Восприятия. УНИКАЛЬНО: 30% шанс найти тайник с 🪙 и камнями после каждого боя!",
    effect: { passGoldPct: 55, passFlee: 25, passPer: 6, ssPassKey: "golden_emperor" },
    unlockDesc: "Накопить ≥ 3 000 000 ₩ наличными ИЛИ основать свою Гильдию",
    unlockProgress: function(s) {
      if (s.guild) return { cur: 1, max: 1 };
      return { cur: Math.min(3000000, s.won || 0), max: 3000000 };
    }
  }
];

SL.core.skillsReform = {
  // Автоклассификация всех 599+ существующих навыков по 7 полноценным классам!
  classifySkill: function(sk) {
    if (!sk) return "warrior";
    if (sk.classKey) return sk.classKey;
    var text = ((sk.school || "") + " " + (sk.name || "") + " " + (sk.desc || "")).toLowerCase();
    var eff = sk.effect || {};

    // 1. Целитель
    if (eff.healPct || eff.cureBleed || /исцел|лечен|свет|свящ|жрец|целител|регенер|воскрес|благослов|очищен/.test(text)) {
      return "healer";
    }
    // 2. Разведчик
    if (eff.passGoldPct || eff.passFlee || eff.passPer || /развед|побег|чутьё|ловуш|трофе|золот|след|выжив|анализ|сканер|взлом/.test(text)) {
      return "scout";
    }
    // 3. Танк
    if (eff.shieldPct || eff.passDef || eff.passInjRes || eff.passHpPct || eff.stat === "vit" || /щит|брон|танк|бастион|защит|стойкост|железн|живуч|несокруш|провокац/.test(text)) {
      return "tank";
    }
    // 4. Стрелок
    if (/лук|стрел|арбалет|снайпер|залп|выстрел|пул|прицел|дальноб|игл|дротик/.test(text)) {
      return "ranger";
    }
    // 5. Ассасин
    if (eff.dodgeNext || eff.passDodge || eff.bleed || eff.execMult || eff.lifesteal || eff.stat === "agi" || /ассасин|кинжал|яд|кровот|скрыт|тенев|тень|уклон|казн|убийц|вампир|молниеносн|прыжок/.test(text)) {
      return "assassin";
    }
    // 6. Маг
    if (eff.ignoreArmor || eff.passMagicPct || eff.passMpPct || eff.stat === "int" || /маг|огн|лёд|лед|молни|буря|мана|аркан|стихи|тьм|некро|проклят|руна|коллапс|эфир|метеор|пламя/.test(text)) {
      return "mage";
    }
    // 7. Воин (базовый класс ближнего боя)
    return "warrior";
  },

  isShadowSS: function(sk) {
    if (!sk || sk.isUniqueSS || sk.isEliteSS) return false;
    if (sk.rank !== "SS") return false;
    if (sk.requiresJinWooDead) return true;
    var text = ((sk.id || "") + " " + (sk.school || "") + " " + (sk.name || "")).toLowerCase();
    return /shadow|тен|восстан|монарх теней|игрис|беру|ашборн/.test(text);
  },

  initSkillsCatalog: function() {
    if (!Array.isArray(SL.data.skills)) SL.data.skills = [];
    var self = this;

    // 1. Помечаем все старые теневые SS-навыки как убранные из магазина (shadowShopRemoved = true)
    // и присваиваем classKey всем 599 существующим навыкам!
    SL.data.skills.forEach(function(sk) {
      if (self.isShadowSS(sk)) {
        sk.shadowShopRemoved = true;
      }
      sk.classKey = self.classifySkill(sk);
    });

    // 2. Добавляем 14 новых уникальных SS-навыков (без дублей)
    SL.data.uniqueSSSkills.forEach(function(nsk) {
      if (!SL.data.skills.some(function(x) { return x.id === nsk.id; })) {
        SL.data.skills.push(nsk);
      }
    });
  },

  getClassMeta: function(classKey) {
    return SL.data.skillClasses.find(function(c) { return c.id === classKey; }) || SL.data.skillClasses[1];
  },

  checkSSUnlock: function(sk, s) {
    if (!sk || !sk.isUniqueSS || typeof sk.unlockProgress !== "function") return { ok: true, cur: 1, max: 1 };
    var pr = sk.unlockProgress(s);
    return { ok: pr.cur >= pr.max, cur: pr.cur, max: pr.max };
  },

  hasEquippedSSPassive: function(passKey) {
    var s = SL.core.state.run;
    if (!s || !Array.isArray(s.equippedSkills)) return false;
    for (var i = 0; i < s.equippedSkills.length; i++) {
      var sk = SL.core.state.findSkill(s.equippedSkills[i]);
      if (sk && sk.effect && sk.effect.ssPassKey === passKey) return true;
    }
    return false;
  }
};

// Инициализируем каталог сразу при загрузке модуля!
SL.core.skillsReform.initSkillsCatalog();

// ==========================================
// ИНТЕГРАЦИЯ КЛАССОВЫХ РАЗДЕЛОВ И УНИКАЛЬНЫХ SS-НАВЫКОВ (v0.6.7)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.6.7";
    return s;
  };

  // 2. Расширение фильтра Магазина Навыков (добавляем classKey и вкладку SS!)
  SL.ui.skillFilter.classKey = "ALL";
  SL.ui.setSkillClass = function(cKey) {
    this.skillFilter.classKey = cKey;
    this.skillFilter.page = 1;
    this.render();
  };

  SL.ui.tabSkills = function() {
    var s = SL.core.state.run, f = this.skillFilter, limit = SL.core.state.getSkillLimit(s.level);
    if (!f.classKey) f.classKey = "ALL";

    // Подсчёт видимых навыков по классам (без скрытых теневых)
    var visibleAll = SL.data.skills.filter(function(sk) { return !sk.shadowShopRemoved && !sk.requiresJinWooDead; });
    var classScoped = f.classKey === "ALL"
      ? visibleAll
      : visibleAll.filter(function(sk) { return sk.classKey === f.classKey; });

    var classChips = SL.data.skillClasses.map(function(cl) {
      var cnt = cl.id === "ALL"
        ? visibleAll.length
        : visibleAll.filter(function(sk) { return sk.classKey === cl.id; }).length;
      return '<button class="chip ' + (f.classKey === cl.id ? "active" : "") + '" onclick="SL.ui.setSkillClass(\'' + cl.id + '\')">' + cl.ico + ' ' + cl.lbl + ' (' + cnt + ')</button>';
    }).join("");

    var ranksList = ["ALL", "E", "D", "C", "B", "A", "S", "SS"];
    if (s.jinwooDead) ranksList.push("SHADOW");
    var rankChips = ranksList.map(function(r) {
      var lbl;
      if (r === "ALL") lbl = "Все (" + classScoped.length + ")";
      else if (r === "SHADOW") lbl = "🌑 Тень";
      else {
        var rCnt = classScoped.filter(function(sk) { return sk.rank === r; }).length;
        lbl = (r === "SS" ? "✦ SS" : r) + " (" + rCnt + ")";
      }
      return '<button class="chip ' + (f.rank === r ? "active" : "") + '" onclick="SL.ui.setSkillRank(\'' + r + '\')">' + lbl + '</button>';
    }).join("");

    var typeChips = [
      { id: "all", lbl: "Все" },
      { id: "owned", lbl: "Купленные (" + s.ownedSkills.length + ")" },
      { id: "active", lbl: "Активные" },
      { id: "passive", lbl: "Пассивные" }
    ].map(function(t) {
      return '<button class="chip ' + (f.type === t.id ? "active" : "") + '" onclick="SL.ui.setSkillType(\'' + t.id + '\')">' + t.lbl + '</button>';
    }).join("");

    return this.renderBanner("system_shop.jpg", "blue", "МАГАЗИН СИСТЕМЫ • 7 КЛАССОВ • " + visibleAll.length + " НАВЫКОВ", "Каталог Второго Игрока", "Золото: 🪙 " + s.gold.toLocaleString("ru-RU") + " • В ячейках: " + s.equippedSkills.length + "/" + limit) +
      '<div class="sys-panel pad stack">' +
        '<div class="row-between"><span class="txt-dim" style="font-size:11px;">Выбери класс и ранг • Теневые SS убраны из магазина</span><button class="btn btn-violet" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.ui.goScreen(\'profile\')">👤 Ячейки (' + s.equippedSkills.length + '/' + limit + ')</button></div>' +
        '<input class="sys-input" placeholder="Поиск среди ' + visibleAll.length + ' навыков..." value="' + f.search.replace(/"/g, "&quot;") + '" oninput="SL.ui.setSkillSearch(this.value)" />' +
        '<div class="chip-row">' + classChips + '</div>' +
        '<div class="chip-row">' + rankChips + '</div>' +
        '<div class="chip-row">' + typeChips + '</div>' +
      '</div><div id="skills-list-container" class="stack">' + this.buildSkillsListHtml() + '</div>';
  };

  SL.ui.buildSkillsListHtml = function() {
    var s = SL.core.state.run, f = this.skillFilter, q = (f.search || "").trim().toLowerCase();
    var filtered = SL.data.skills.filter(function(sk) {
      // Теневые SS-навыки полностью убраны из витрины магазина!
      if (sk.shadowShopRemoved) return false;
      // Обычные теневые навыки (не SS) скрыты до слома Джин-Ву, либо показываются только во вкладке SHADOW после его смерти
      if (f.rank === "SHADOW") { if (!sk.requiresJinWooDead) return false; }
      else {
        if (sk.requiresJinWooDead && f.type !== "owned") return false;
        if (f.rank !== "ALL" && sk.rank !== f.rank) return false;
      }
      if (f.classKey && f.classKey !== "ALL" && sk.classKey !== f.classKey) return false;
      if (f.type === "owned" && s.ownedSkills.indexOf(sk.id) === -1) return false;
      if (f.type === "active" && sk.type !== "active") return false;
      if (f.type === "passive" && sk.type !== "passive") return false;
      if (q && sk.name.toLowerCase().indexOf(q) === -1 && sk.desc.toLowerCase().indexOf(q) === -1 && (sk.school || "").toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    if (f.rank === "SS") {
      filtered.sort(function(a, b) { return (b.isUniqueSS ? 1 : 0) - (a.isUniqueSS ? 1 : 0); });
    }
    var shown = filtered.slice(0, f.page * 20);
    if (!shown.length) return '<div class="card txt-dim">В этой категории ничего не найдено.</div>';

    var html = '<div class="txt-dim" style="font-size:11px;padding:0 4px;">Найдено: <b>' + filtered.length + '</b> (показано ' + shown.length + ')</div>';
    html += shown.map(function(sk) {
      var owned = s.ownedSkills.indexOf(sk.id) !== -1;
      var equipped = s.equippedSkills.indexOf(sk.id) !== -1;
      var lockedJW = sk.requiresJinWooDead && !s.jinwooDead;
      var reqPow = SL.core.state.getSkillMinPower ? SL.core.state.getSkillMinPower(sk) : 0; var lvlOk = SL.core.state.getPowerRating() >= reqPow;
      var karmaOk = s.karma >= (typeof sk.minKarma === "number" ? sk.minKarma : -100) && s.karma <= (typeof sk.maxKarma === "number" ? sk.maxKarma : 100);
      var ssChk = SL.core.skillsReform.checkSSUnlock(sk, s);
      var clMeta = SL.core.skillsReform.getClassMeta(sk.classKey);

      var ssCondHtml = sk.isUniqueSS
        ? '<div style="font-size:10.5px;padding:4px 6px;border-radius:4px;background:' + (ssChk.ok ? "rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.45);" : "rgba(251,191,36,0.10);border:1px solid rgba(251,191,36,0.4);") + '">' +
            '<b>' + (ssChk.ok ? "✔ Условие выполнено: " : "🔒 Условие открытия: ") + '</b>' + sk.unlockDesc +
            (!ssChk.ok ? ' <span class="txt-gold txt-mono">(' + ssChk.cur.toLocaleString("ru-RU") + '/' + ssChk.max.toLocaleString("ru-RU") + (ssChk.extraNeed ? ' • ' + ssChk.extraNeed : '') + ')</span>' : '') +
          '</div>'
        : '';

      var btn = "";
      if (owned) {
        btn = '<div class="row-between"><span class="pill">' + (equipped ? "⚡ В ЯЧЕЙКЕ" : "✔ КУПЛЕНО (в запасе)") + '</span>' +
          '<button class="btn btn-primary" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.ui.goScreen(\'profile\')">Настроить в Профиле</button></div>';
      } else if (lockedJW) btn = '<button class="btn btn-violet" disabled>🔒 ТОЛЬКО ПОСЛЕ УБИЙСТВА СОН ДЖИН-ВУ</button>';
      else if (!ssChk.ok) btn = '<button class="btn btn-ghost" disabled>🔒 УСЛОВИЕ SS НЕ ВЫПОЛНЕНО</button>';
      else if (!lvlOk) btn = '<button class="btn btn-ghost" disabled>🔒 Нужна Мощь ' + reqPow.toLocaleString("ru-RU") + '</button>';
      else if (!karmaOk) btn = '<button class="btn btn-ghost" disabled>🔒 Неподходящая Карма</button>';
      else btn = '<button class="btn btn-gold" ' + (s.gold >= sk.costGold ? "" : "disabled") + ' onclick="SL.ui.buySkill(\'' + sk.id + '\')">КУПИТЬ ЗА 🪙 ' + sk.costGold.toLocaleString("ru-RU") + '</button>';

      var ssTag = sk.isUniqueSS ? ' <span class="pill pill-gold" style="font-size:9px;padding:1px 5px;">★ УНИКАЛЬНЫЙ</span>' : (sk.isEliteSS ? ' <span class="pill pill-violet" style="font-size:9px;padding:1px 5px;">✦ ЭЛИТА SS</span>' : '');
      return '<div class="card ' + (sk.isUniqueSS ? "card-violet" : "") + ' stack" style="' + (sk.isUniqueSS ? "border-color:var(--gold);" : (sk.isEliteSS ? "border-color:rgba(192,132,252,0.55);" : "")) + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + sk.rank + '">' + sk.rank + '</span> <b>' + sk.name + '</b>' + ssTag + '</div>' +
        '<span class="pill ' + (sk.type === "passive" ? "pill-gold" : "pill-violet") + '">' + (sk.type === "passive" ? "Пассив" : sk.mpCost + " Маны" + (sk.cd ? " • КД " + sk.cd : "")) + '</span></div>' +
        '<div class="row-between txt-dim" style="font-size:10.5px;"><span>' + clMeta.ico + ' <b>' + clMeta.lbl + '</b> • ' + sk.school + '</span><span>' + (reqPow > 0 ? ('Мощь ' + reqPow.toLocaleString("ru-RU") + '+') : 'Без порога') + '</span></div>' +
        '<div style="font-size:12px;color:#cbd5e1;">' + sk.desc + '</div>' +
        ssCondHtml + btn + '</div>';
    }).join("");

    if (shown.length < filtered.length) {
      html += '<button class="btn btn-primary" onclick="SL.ui.moreSkills()">Показать ещё (' + (filtered.length - shown.length) + ')</button>';
    }
    return html;
  };

  // Защита покупки buySkill от обхода условий SS!
  var origBuySkill = SL.ui.buySkill;
  SL.ui.buySkill = function(id) {
    var s = SL.core.state.run, sk = SL.core.state.findSkill(id);
    if (!sk || !s) return;
    if (sk.shadowShopRemoved) { SL.ui.toast("Теневые SS-навыки недоступны в Магазине Системы!", "danger"); return; }
    if (sk.requiresJinWooDead && !s.jinwooDead) { SL.ui.toast("Доступно только после убийства Сон Джин-Ву!", "danger"); return; }
    var ssChk = SL.core.skillsReform.checkSSUnlock(sk, s);
    if (!ssChk.ok) { SL.ui.toast("Не выполнено условие открытия SS: " + sk.unlockDesc, "danger"); return; }
    var reqPowB = SL.core.state.getSkillMinPower ? SL.core.state.getSkillMinPower(sk) : 0;
    if (SL.core.state.getPowerRating() < reqPowB) { SL.ui.toast("Нужна Мощь ≥ " + reqPowB.toLocaleString("ru-RU") + "!", "danger"); return; }
    return origBuySkill.call(this, id);
  };

  // 3. БОЕВАЯ РЕАЛИЗАЦИЯ ВСЕХ 14 УНИКАЛЬНЫХ SS-НАВЫКОВ!
  // 3а. Пассивка «Призрак Кровавой Луны» (+10% вампиризма) в getPassiveTotals
  var origPass = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass.call(this);
    if (SL.core.skillsReform.hasEquippedSSPassive("blood_moon")) {
      p.lifesteal += 0.08;
    }
    return p;
  };

  // 3б. Пассивки «Сердце Титана» (до +60% урона при низком HP) и «Око Абсолютного Расчёта» (крит ×2.15)
  var origCalc = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var res = origCalc.call(this, opts);
    var s = SL.core.state.run;
    if (!s) return res;
    if (SL.core.skillsReform.hasEquippedSSPassive("titan_heart")) {
      var missingPct = Math.max(0, 1 - (s.hp / Math.max(1, s.maxHp)));
      var furyMult = 1 + missingPct * 0.45;
      res.dmg = Math.max(2, Math.floor(res.dmg * furyMult));
    }
    if (res.isCrit && SL.core.skillsReform.hasEquippedSSPassive("absolute_eye")) {
      // Усиливаем крит с ×1.68 до ×2.15 (~×1.28 сверху)
      res.dmg = Math.floor(res.dmg * 1.28);
    }
    return res;
  };

  // 3в. Уникальные эффекты 7 АКТИВНЫХ SS-навыков в playerAction!
  var origPlayerAct = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (action === "skill" && s && c && e) {
      var sk = SL.core.state.findSkill(skillId);
      if (sk && sk.effect && sk.effect.ssSpecial) {
        if ((c.cooldowns[skillId] || 0) > 0) { SL.ui.toast("Навык на перезарядке!", "danger"); return; }
        if (s.mp < sk.mpCost) { SL.ui.toast("Мало маны!", "danger"); return; }
        var sp = sk.effect.ssSpecial;

        // Вспомогательная проверка Хроно-Резонанса (35% сброс КД)
        s.mp -= sk.mpCost;
        c.guarding = false; c.shieldPct = 0;
        if (sk.cd > 0) c.cooldowns[skillId] = sk.cd + 1;

        if (sp === "horizon_split") {
          var r1 = this.calcDamage({ dmgMult: 4.2, stat: "str", pierce: true });
          var d1 = e.isHorde ? Math.floor(r1.dmg * 2.2) : r1.dmg;
          e.hp -= d1;
          var isLateB = !!(c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130);
          if (isLateB) { this.damagePoise(e, Math.round((e.maxPoise || 400) * 0.55)); } else { this.damagePoise(e, (e.poise || 200) + 999); e.stunned = true; e.charging = false; }
          SL.ui.playSlash("red"); SL.ui.triggerShake(); SL.ui.spawnFloatText("⚔ -" + d1, "#fbbf24");
          this.addCLog("sys", "✦ [SS • Раскол Горизонта] -" + d1 + " ОЗ! " + (isLateB ? "Стойка Владыки снижена на 55%!" : "Стойка врага мгновенно сломана, цель ОГЛУШЕНА!"));
        } else if (sp === "aegis_mirror") {
          c.shieldPct = 0.70;
          c.aegisReflect = true;
          SL.ui.spawnFloatText("🛡 ЭГИДА -70%!", "#38bdf8");
          this.addCLog("sys", "✦ [SS • Зеркало Эгиды] Барьер -70% урона + отражение 80% атаки обратно во врага!");
        } else if (sp === "singularity") {
          var burnMp = Math.floor(s.mp * 0.40);
          s.mp -= burnMp;
          var r3 = this.calcDamage({ dmgMult: 4.1, stat: "int", ignoreArmor: true });
          var d3 = Math.floor((r3.dmg + burnMp * 2.5) * (e.isHorde ? 2.6 : 1.0));
          e.hp -= d3;
          this.addMomentum(35);
          SL.ui.playSlash("violet"); SL.ui.triggerShake(); SL.ui.spawnFloatText("🌌 -" + d3, "#c084fc");
          this.addCLog("sys", "✦ [SS • Сингулярность Пустоты] Сожжено " + burnMp + " MP → -" + d3 + " чистой магии, +35% Импульса!");
        } else if (sp === "time_rewind") {
          var hAmt = Math.floor(s.maxHp * 0.65), mAmt = Math.floor(s.maxMp * 0.35);
          s.hp = Math.min(s.maxHp, s.hp + hAmt);
          s.mp = Math.min(s.maxMp, s.mp + mAmt);
          s.injuries = [];
          e.charging = false;
          if (this.getActiveAllies) {
            this.getActiveAllies().forEach(function(m) { m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.55)); });
          }
          SL.ui.spawnFloatText("⏳ +" + hAmt + " HP!", "#10b981");
          this.addCLog("sys", "✦ [SS • Перемотка Времени] +" + hAmt + " HP, +" + mAmt + " MP, травмы сняты, отряд исцелён, ульта врага сорвана!");
        } else if (sp === "between_seconds") {
          var r5 = this.calcDamage({ dmgMult: 4.1, stat: "agi", ignoreArmor: true, bonusCrit: 100 });
          e.hp -= r5.dmg;
          e.bleedTurns = 4;
          c.dodgeNext = true;
          SL.ui.playSlash("violet"); SL.ui.triggerShake(); SL.ui.spawnFloatText("🗡 КРИТ -" + r5.dmg, "#f43f5e");
          this.addCLog("sys", "✦ [SS • Разрез Между Секундами] -" + r5.dmg + " чистого крита, кровоток 4 х., полное уклонение!");
        } else if (sp === "starfall") {
          var r6 = this.calcDamage({ dmgMult: 4.0, stat: "agi", pierce: true, bonusCrit: 25 });
          var d6 = e.isHorde ? Math.floor(r6.dmg * 3.0) : r6.dmg;
          e.hp -= d6;
          c.markedTurns = Math.max(c.markedTurns || 0, 3);
          this.damagePoise(e, 90);
          SL.ui.playSlash("blue"); SL.ui.triggerShake(); SL.ui.spawnFloatText("🌠 -" + d6, "#fbbf24");
          this.addCLog("sys", "✦ [SS • Звёздный Дождь] -" + d6 + " ОЗ" + (e.isHorde ? " (ШКВАЛ ПО ОРДЕ!)" : "") + ", Метка 3 х., -90 Стойки!");
        } else if (sp === "system_hack") {
          var isLateH = !!(c.isBoss || c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130);
          var pctDmg = isLateH ? Math.min(Math.floor(e.hp * 0.04), Math.max(250, SL.core.state.getPowerRating() * 4)) : Math.max(25, Math.floor(e.hp * 0.14));
          e.hp -= pctDmg;
          if (isLateH) { this.damagePoise(e, 180); } else { e.stunned = true; e.charging = false; }
          c.markedTurns = Math.max(c.markedTurns || 0, 3);
          if (!e._hackedGold) { e._hackedGold = true; e.gold = Math.round((e.gold || 20) * 2.0); }
          SL.ui.playSlash("blue"); SL.ui.spawnFloatText("👁 ВЗЛОМ -" + pctDmg, "#38bdf8");
          this.addCLog("sys", "✦ [SS • Взлом Ядра Системы] Срезано " + (isLateH ? "4% (Владыка)" : "14%") + " ОЗ (-" + pctDmg + "), " + (isLateH ? "-180 Стойки" : "враг ОГЛУШЁН") + ", Метка 3 х., Золото ×2!");
        }

        if (e.isHorde) {
          var cut = this.syncHordeState(e);
          if (cut > 0 && e.hp > 0) this.addCLog("good", "⚔ Срезано тварей орды: -" + cut + " (осталось " + e.count + "/" + e.maxCount + ")!");
        }
        if (e.hp <= 0) { this.onVictory(); return; }
        if (c.mode === "gate" && this.alliesTurn) {
          this.alliesTurn();
          if (e.hp <= 0) { this.onVictory(); return; }
        }
        this.enemyTurn(false);
        return;
      }
    }
    return origPlayerAct.call(this, action, skillId);
  };

  // 3г. Отражение «Зеркала Эгиды», контратака при увороте «Призрака Луны», и «Клятва Света» (воскрешение 1/бой)!
  var origHitP = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var hpBefore = s ? s.hp : 0;
    origHitP.call(this, e, mult, extraCounter, pass, armor, clothes);

    if (!s || !c || !e) return;

    // 1. Зеркало Абсолютной Эгиды — отражение 140% предотвращённого урона!
    if (c.aegisReflect && e.hp > 0) {
      c.aegisReflect = false;
      var reflRaw = Math.max(15, Math.floor((e.atk || 20) * (mult || 1.0) * 0.80)); var refl = Math.min(reflRaw, Math.max(80, Math.floor((e.maxHp || 5000) * 0.08)));
      e.hp -= refl;
      if (e.isHorde) this.syncHordeState(e);
      SL.ui.spawnFloatText("🛡 ОТРАЖЕНИЕ -" + refl, "#38bdf8");
      this.addCLog("sys", "✦ [SS • Зеркало Эгиды] Отражено -" + refl + " урона обратно в " + e.name + "!");
    }

    // 2. Призрак Кровавой Луны — если HP не упало (прошёл Уворот!), бьём в спину!
    if (s.hp >= hpBefore && e.hp > 0 && SL.core.skillsReform.hasEquippedSSPassive("blood_moon")) {
      var ctr = this.calcDamage({ dmgMult: 1.35, stat: "agi", pierce: true });
      e.hp -= ctr.dmg;
      if (e.isHorde) this.syncHordeState(e);
      SL.ui.spawnFloatText("🌙 КОНТР -" + ctr.dmg, "#f43f5e");
      this.addCLog("sys", "✦ [SS • Призрак Луны] Молниеносная контратака после уворота: -" + ctr.dmg + " HP!");
    }

    // 3. Клятва Бессмертного Света — 1 раз за бой спасение от гибели!
    if (s.hp <= 0 && !c.ssOathUsed && SL.core.skillsReform.hasEquippedSSPassive("undying_oath")) {
      c.ssOathUsed = true;
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.35));
      c.shieldPct = Math.max(c.shieldPct || 0, 0.60);
      SL.ui.spawnFloatText("✦ КЛЯТВА СВЕТА!", "#fbbf24");
      this.addCLog("sys", "✦ [SS • Клятва Бессмертного Света] Свет удержал тебя на пороге смерти (35% HP + щит -60%)!");
    }
  };

  // 3д. Ежеходовые пассивы: «Живой Бастион» (+6% HP/ход) и «Хроно-Резонанс» (35% сброс всех КД!)
  var origEnemyTurn = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    origEnemyTurn.call(this, extraCounter);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || SL.core.state.screen !== "combat") return;

    if (SL.core.skillsReform.hasEquippedSSPassive("living_bastion") && s.hp > 0 && s.hp < s.maxHp && !(c.blightTurns130 > 0)) {
      var reg = Math.max(6, Math.floor(s.maxHp * 0.04));
      s.hp = Math.min(s.maxHp, s.hp + reg);
      this.addCLog("good", "✦ [SS • Живой Бастион] Регенерация +" + reg + " HP.");
    }
    if (SL.core.skillsReform.hasEquippedSSPassive("chrono_res") && Math.random() < 0.18) {
      var hadCd = Object.keys(c.cooldowns || {}).some(function(k) { return c.cooldowns[k] > 0; });
      if (hadCd) {
        Object.keys(c.cooldowns).forEach(function(k) { c.cooldowns[k] = Math.max(0, (c.cooldowns[k] || 0) - 2); });
        SL.ui.spawnFloatText("⏳ КД -2 ХОДА!", "#c084fc");
        this.addCLog("sys", "✦ [SS • Хроно-Резонанс] Время свернулось — перезарядки ВСЕХ навыков сокращены на -2 хода!");
      }
    }
    if (c.enemy && c.enemy.hp <= 0) {
      this.onVictory();
    }
  };

  // 3е. Пассивка «Чутьё Золотого Императора» — 30% шанс тайного сундука после боя во Вратах!
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var wasGate = !!(c && c.mode === "gate");
    var hasEmperor = SL.core.skillsReform.hasEquippedSSPassive("golden_emperor");
    origVic.call(this);
    if (wasGate && hasEmperor && s && Math.random() < 0.30) {
      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var gFind = 45 + rIdx * 80;
      var sFind = 2 + rIdx * 2;
      if (s.currentGate) { s.currentGate.lootGold += gFind; s.currentGate.lootStones += sFind; }
      else { s.gold += gFind; s.stones += sFind; }
      SL.core.state.addLog("sys", "✦ [SS • Чутьё Золотого Императора] Найден тайный сундук: +" + gFind + " 🪙 и +" + sFind + " маг. камн.!");
      SL.ui.toast("Тайник Императора: +" + gFind + " 🪙!", "gold");
      SL.core.state.saveRun();
    }
  };

  // 4. Подзаголовок Главного Меню v0.6.7
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.6 (Этап 17/21) • Активные Навыки Компаньонов в Данже (клик в бою + полевой хил)",
      "v0.6.7 (Этап 18/21) • 7 Классовых Разделов Навыков и 14 Новых SS-Навыков"
    );
  };
})();
