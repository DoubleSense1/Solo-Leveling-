window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 16/21 (v0.6.5): СКРЫТАЯ СЛОЖНОСТЬ ВРАТ (5 ГРАДАЦИЙ)
// И ЧЕСТНЫЕ ОРДЫ (КОЛИЧЕСТВО МОНСТРОВ × HP ОДНОГО СУЩЕСТВА)
// Игрок не знает сложность до входа — от Лёгких до Супер-Тяжёлых!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.5";
}

(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_nightmare_conqueror = {
    id: "t_nightmare_conqueror",
    name: "Покоритель Кошмара",
    mods: { atkPct: 14, hpPct: 12, def: 18, goldPct: 15 },
    desc: "Закрыты Супер-Тяжёлые Врата с аномальной плотностью маны (+14% урона, +12% HP, +18 защиты, +15% Золота)."
  };
})();

window.SL.data.gateDifficulties = [
  {
    id: "easy", weight: 22,
    label: "🟢 Лёгкие", badgeCls: "",
    desc: "Мана здесь разрежена — монстров меньше, а их тела слабее обычного.",
    hpMult: 0.75, atkMult: 0.80, defMult: 0.80, countMult: 0.65,
    poiseMult: 0.85, roomDelta: -1, extraMiniboss: 0,
    rewardMult: 0.82, extraRep: 0
  },
  {
    id: "normal", weight: 34,
    label: "🔵 Обычные", badgeCls: "",
    desc: "Стандартная плотность маны, соответствующая замерам Ассоциации.",
    hpMult: 1.00, atkMult: 1.00, defMult: 1.00, countMult: 1.00,
    poiseMult: 1.00, roomDelta: 0, extraMiniboss: 0,
    rewardMult: 1.00, extraRep: 0
  },
  {
    id: "hard", weight: 24,
    label: "🟠 Тяжёлые", badgeCls: "pill-gold",
    desc: "Плотная мана! Твари крупнее, орды многочисленнее, а в глубине притаился дополнительный предбосс.",
    hpMult: 1.28, atkMult: 1.22, defMult: 1.15, countMult: 1.30,
    poiseMult: 1.18, roomDelta: 2, extraMiniboss: 1,
    rewardMult: 1.48, extraRep: 8
  },
  {
    id: "deadly", weight: 13,
    label: "🔴 Смертельные", badgeCls: "pill-danger",
    desc: "ОПАСНАЯ АНОМАЛИЯ! Плотность маны на грани следующего ранга — без сильного отряда и AOE выжить крайне тяжело!",
    hpMult: 1.62, atkMult: 1.45, defMult: 1.30, countMult: 1.60,
    poiseMult: 1.35, roomDelta: 4, extraMiniboss: 1,
    rewardMult: 2.15, extraRep: 18
  },
  {
    id: "super_hard", weight: 7,
    label: "🟣 Супер-Тяжёлые", badgeCls: "pill-violet",
    desc: "КАТАСТРОФИЧЕСКИЙ РАЗЛОМ! Истинная мощь Врат вдвое выше замеров датчиков. Колоссальная награда и смертельный риск!",
    hpMult: 2.05, atkMult: 1.72, defMult: 1.48, countMult: 2.00,
    poiseMult: 1.55, roomDelta: 6, extraMiniboss: 2,
    rewardMult: 3.25, extraRep: 35
  }
];

// Честные диапазоны численности орд и HP 1 монстра по рангам (Total HP = count × unitHp!)
window.SL.data.honestHordeConfig = {
  E:  { minCount: 2,  maxCount: 5,  unitHpBase: 24,   atkPerRank: 1.00 },
  D:  { minCount: 4,  maxCount: 9,  unitHpBase: 62,   atkPerRank: 1.08 },
  C:  { minCount: 6,  maxCount: 14, unitHpBase: 145,  atkPerRank: 1.15 },
  B:  { minCount: 9,  maxCount: 20, unitHpBase: 320,  atkPerRank: 1.22 },
  A:  { minCount: 12, maxCount: 28, unitHpBase: 720,  atkPerRank: 1.30 },
  S:  { minCount: 18, maxCount: 40, unitHpBase: 1650, atkPerRank: 1.38 },
  SS: { minCount: 24, maxCount: 56, unitHpBase: 3800, atkPerRank: 1.48 }
};

SL.core.dungeonDiff = {
  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.superHardCleared !== "number") s.superHardCleared = 0;
  },

  getById: function(id) {
    return (SL.data.gateDifficulties || []).find(function(d) { return d.id === id; }) || SL.data.gateDifficulties[1];
  },

  rollRandomDifficulty: function(rank) {
    // На самом первом ранге E чуть снижаем шанс Супер-Тяжёлых, чтобы новичка не ваншотило на 1-м дне
    var list = SL.data.gateDifficulties;
    var weights = list.map(function(d) {
      if (rank === "E" && d.id === "super_hard") return 3;
      if (rank === "E" && d.id === "deadly") return 8;
      if (rank === "E" && d.id === "easy") return 30;
      return d.weight;
    });
    var sum = 0;
    weights.forEach(function(w) { sum += w; });
    var r = Math.random() * sum, acc = 0;
    for (var i = 0; i < list.length; i++) {
      acc += weights[i];
      if (r <= acc) return list[i];
    }
    return list[1];
  },

  applyDifficultyToGate: function(g) {
    if (!g || g.isCrisis) return;
    var diff = g.diffId ? this.getById(g.diffId) : this.rollRandomDifficulty(g.rank);
    g.diffId = diff.id;
    g.diffLabel = diff.label;
    g.diffBadgeCls = diff.badgeCls;
    g.diffDesc = diff.desc;

    // Корректируем глубину залов под сложность (минимум 4 зала)
    var baseRooms = g.roomsTotal || SL.core.raid.getGateConfig(g.rank).rooms;
    g.roomsTotal = Math.max(4, baseRooms + (diff.roomDelta || 0));

    // Добавляем скрытых предбоссов для Тяжёлых / Смертельных / Супер-Тяжёлых Врат
    var mRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms.slice() : [];
    if (diff.extraMiniboss >= 1 && g.roomsTotal >= 6) {
      var mid1 = Math.floor(g.roomsTotal * 0.5);
      if (mid1 > 1 && mid1 < g.roomsTotal && mRooms.indexOf(mid1) === -1) mRooms.push(mid1);
    }
    if (diff.extraMiniboss >= 2 && g.roomsTotal >= 9) {
      var mid2 = Math.floor(g.roomsTotal * 0.78);
      if (mid2 > 1 && mid2 < g.roomsTotal && mRooms.indexOf(mid2) === -1) mRooms.push(mid2);
    }
    mRooms.sort(function(a, b) { return a - b; });
    g.minibossRooms = mRooms;
  }
};

// ==========================================
// ИНТЕГРАЦИЯ СКРЫТОЙ СЛОЖНОСТИ И ЧЕСТНЫХ ОРД (КОЛ-ВО × HP) (v0.6.5)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.dungeonDiff.ensureFields(s);
    s.version = "0.6.5";
    return s;
  };

  // 2. Переопределяем buildHordeEnemy на ЧЕСТНОЕ умножение: totalHp = count × unitHp!
  // Плюс применяем множители скрытой сложности текущих Врат и биома!
  SL.core.raid.buildHordeEnemy = function(template, rank, isBoss) {
    var s = SL.core.state.run;
    var g = s ? s.currentGate : null;
    var diff = (g && g.diffId && !g.isCrisis) ? SL.core.dungeonDiff.getById(g.diffId) : SL.data.gateDifficulties[1];
    var biome = (g && g.biomeId && SL.core.dungeons) ? SL.core.dungeons.getBiomeById(g.biomeId) : null;
    var bEf = biome ? (biome.effect || {}) : {};

    var enemy = Object.assign({}, template);
    var hpM = diff.hpMult || 1.0;
    var atkM = diff.atkMult || 1.0;
    var defM = diff.defMult || 1.0;
    var rewM = diff.rewardMult || 1.0;

    if (isBoss || enemy.isMiniboss) {
      enemy.isHorde = false;
      enemy.count = 1;
      enemy.maxCount = 1;
      enemy.hp = Math.max(30, Math.round(enemy.hp * hpM));
      enemy.unitHp = enemy.hp;
      enemy.maxHp = enemy.hp;
      enemy.atk = Math.max(5, Math.round(enemy.atk * atkM));
      enemy.baseAtk = enemy.atk;
      enemy.def = Math.max(1, Math.round(enemy.def * defM));
      enemy.gold = Math.max(5, Math.round(enemy.gold * rewM));
      enemy.exp = Math.max(10, Math.round(enemy.exp * rewM));
      enemy.stones = Math.max(1, Math.round(enemy.stones * (1 + (rewM - 1) * 0.75)));
      enemy.diffPoiseMult = diff.poiseMult || 1.0;
      return enemy;
    }

    // ЧЕСТНАЯ ОРДА: количество монстров × HP одного существа!
    var hc = SL.data.honestHordeConfig[rank] || SL.data.honestHordeConfig.E;
    var countScale = (diff.countMult || 1.0) * (bEf.hordeCountMult || 1.0);
    var minC = Math.max(2, Math.round(hc.minCount * countScale));
    var maxC = Math.max(minC + 1, Math.round(hc.maxCount * countScale));
    var count = minC + Math.floor(Math.random() * (maxC - minC + 1));

    // HP одного монстра зависит от ранга, его типа (вариативность из 1000 существ) и сложности Врат!
    var rankRef = (SL.core.dungeons && SL.core.dungeons.RANK_SCALES[rank]) ? SL.core.dungeons.RANK_SCALES[rank].mobHp : 40;
    var creatureFactor = Math.max(0.75, Math.min(1.40, (enemy.hp || rankRef) / Math.max(1, rankRef)));
    var unitHp = Math.max(12, Math.round(hc.unitHpBase * creatureFactor * hpM));
    var totalHp = count * unitHp; // ЧЕСТНОЕ УМНОЖЕНИЕ!

    // Награда растёт пропорционально размеру орды и сложности Врат!
    var hordeFactor = Math.max(1.0, count / Math.max(1, hc.minCount));
    var totalRewardMult = rewM * (0.80 + 0.35 * Math.sqrt(hordeFactor));

    enemy.isHorde = true;
    enemy.baseName = enemy.name;
    enemy.name = "Орда: " + enemy.name + " ×" + count;
    enemy.count = count;
    enemy.maxCount = count;
    enemy.unitHp = unitHp;
    enemy.hp = totalHp;
    enemy.maxHp = totalHp;
    enemy.baseAtk = Math.max(4, Math.round(enemy.atk * hc.atkPerRank * atkM * (0.92 + Math.min(0.45, count * 0.012))));
    enemy.atk = enemy.baseAtk;
    enemy.def = Math.max(1, Math.round(enemy.def * defM));
    enemy.exp = Math.max(12, Math.round(enemy.exp * totalRewardMult));
    enemy.gold = Math.max(8, Math.round(enemy.gold * totalRewardMult));
    enemy.stones = Math.max(1, Math.round(enemy.stones * (0.85 + 0.45 * Math.sqrt(hordeFactor)) * (1 + (rewM - 1) * 0.65)));
    enemy.diffPoiseMult = diff.poiseMult || 1.0;
    return enemy;
  };

  // 3. При входе во Врата (launchGate) бросаем СКРЫТУЮ сложность (игрок узнаёт только войдя!)
  var origLaunch = SL.core.raid.launchGate;
  SL.core.raid.launchGate = function() {
    origLaunch.call(this);
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!g || g.isCrisis) return;
    SL.core.dungeonDiff.applyDifficultyToGate(g);

    var diffBanner = '<br><b class="' + (g.diffId === "super_hard" ? "txt-violet" : (g.diffId === "deadly" ? "txt-danger" : (g.diffId === "hard" ? "txt-gold" : "txt-accent"))) + '">⚡ Плотность маны (сложность): ' + g.diffLabel + '</b> — ' + g.diffDesc;
    g.roomText = (g.roomText || "") + diffBanner;

    if (g.diffId === "super_hard" || g.diffId === "deadly") {
      SL.ui.toast("⚠ АНОМАЛИЯ! Сложность Врат: " + g.diffLabel + "!", "danger");
      SL.ui.triggerShake();
    }
    SL.core.state.saveRun();
    SL.ui.render();
  };

  // 4. Учитываем diffPoiseMult при старте боя + доп. награду и Титул при закрытии Супер-Тяжёлых Врат!
  var origCStart = SL.core.combat.start;
  SL.core.combat.start = function(template, isBoss) {
    origCStart.call(this, template, isBoss);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.enemy && c.enemy.diffPoiseMult && c.enemy.diffPoiseMult !== 1.0) {
      c.enemy.maxPoise = Math.max(60, Math.round(c.enemy.maxPoise * c.enemy.diffPoiseMult));
      c.enemy.poise = c.enemy.maxPoise;
    }
    if (c && c.enemy && c.enemy.isHorde) {
      c.log.unshift({
        type: "warn",
        text: "👹 ЧЕСТНАЯ ОРДА: " + c.enemy.count + " × " + c.enemy.unitHp.toLocaleString("ru-RU") + " HP = " + c.enemy.maxHp.toLocaleString("ru-RU") + " HP (используй AOE, Магов и Вихрь Маны)!"
      });
    }
    SL.core.state.saveRun();
  };

  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, g = s ? s.currentGate : null;
    var wasBoss = !!(c && c.mode === "gate" && c.isBoss && g && g.diffId);
    var diffId = wasBoss ? g.diffId : null;
    var diffObj = diffId ? SL.core.dungeonDiff.getById(diffId) : null;
    var gRank = wasBoss ? g.rank : null;

    origVic.call(this);

    if (wasBoss && s && diffObj) {
      SL.core.dungeonDiff.ensureFields(s);
      if (diffObj.extraRep > 0) {
        SL.core.state.addReputation(diffObj.extraRep);
        SL.core.state.addLog("sys", "⚡ Премия за сложность Врат («" + diffObj.label + "»): дополнительно +" + diffObj.extraRep + " Репутации!");
      }
      if (diffId === "super_hard") {
        s.superHardCleared += 1;
        if (SL.core.endgame) SL.core.endgame.awardTitle("t_nightmare_conqueror");
        s.news.unshift({ day: s.day, tag: "ПОДВИГ", kind: "personal", headline: "НЕВЕРОЯТНО: Отряд " + s.name + " зачистил Супер-Тяжёлые Врата [" + gRank + "-ранг]!" });
      }
      SL.core.state.saveRun();
    }
  };

  // 5. ПОКАЗЫВАЕМ СЛОЖНОСТЬ ВНУТРИ ВРАТ (viewGate) И ФОРМУЛУ ОРДЫ (КОЛ-ВО × HP) В БОЮ (viewCombat)!
  var origViewGate = SL.ui.viewGate;
  SL.ui.viewGate = function() {
    var html = origViewGate.call(this);
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (g && g.diffId) {
      var diff = SL.core.dungeonDiff.getById(g.diffId);
      var dBadge = '<div class="row-between" style="font-size:11px;margin-top:3px;"><span>Сложность разлома: <span class="pill ' + diff.badgeCls + '">' + diff.label + '</span></span><span class="txt-gold">Множ. наград: ×' + diff.rewardMult.toFixed(2) + '</span></div>';
      html = html.replace('<div class="sys-divider"></div>', dBadge + '<div class="sys-divider"></div>');
    }
    return html;
  };

  var origViewCombat = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (c && c.mode === "gate" && e && e.isHorde) {
      var formulaRow = '<div class="card card-danger stack" style="padding:6px 9px;font-size:11.5px;gap:2px;">' +
        '<div class="row-between"><span>👹 <b>ОРДА:</b> ' + e.count + ' / ' + e.maxCount + ' живых</span><b class="txt-gold txt-mono">' + e.unitHp.toLocaleString("ru-RU") + ' HP/шт</b></div>' +
        '<div class="txt-dim" style="font-size:10px;">Формула HP: <b>' + e.maxCount + ' × ' + e.unitHp.toLocaleString("ru-RU") + ' = ' + e.maxHp.toLocaleString("ru-RU") + ' HP</b> • Текущая атака орды: ' + e.atk + '</div>' +
      '</div>';
      html = html.replace(/<div class="card card-danger row-between" style="padding:6px 9px;font-size:12px;">[\s\S]*?<\/div>/, formulaRow);
    }
    return html;
  };

  // 6. Подзаголовок Главного Меню v0.6.5
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.4 (Этап 15/21) • 20 Биомов, 1 000 Существ, Неизвестные Врата и Фикс Личной Мощи",
      "v0.6.5 (Этап 16/21) • 5 Скрытых сложностей Врат и Честные Орды (Кол-во × HP)"
    );
  };
})();
