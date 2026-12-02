window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 8/15 (v0.5.7): ЗАКАЗНЫЕ УБИЙСТВА NPC, ВЫСЛЕЖИВАНИЕ,
// ИСЧЕЗНОВЕНИЕ УБИТЫХ NPC И РАССЛЕДОВАНИЕ НАДЗОРА / ГИЛЬДИЙ
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.7";
}

// Титул за 5 выполненных заказных убийств
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_seoul_reaper = {
    id: "t_seoul_reaper",
    name: "Жнец Переулков Сеула",
    mods: { atkPct: 14, crit: 12, dodge: 8 },
    desc: "Выполнено ≥ 5 заказных ликвидаций в подполье (+14% урона, +12% крита, +8% уворота)."
  };
})();

SL.core.assassins = {
  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.hitContracts)) s.hitContracts = []; // 3 доступных заказа
    if (typeof s.activeHit === "undefined") s.activeHit = null; // { id, targetId, targetName, rank, rewardWon, rewardGold, client, reason, scouted, daysLeft }
    if (typeof s.hitRefreshDay !== "number") s.hitRefreshDay = 0;
    if (typeof s.assassinHeat !== "number") s.assassinHeat = 0; // 0..100 Уровень розыска Надзора
    if (typeof s.hitsCompleted !== "number") s.hitsCompleted = 0;
    if (s.hitContracts.length === 0) {
      this.refreshContracts(s, true);
    }
  },

  CLIENTS: [
    { name: "Синдикат Хондэ", reason: "перешёл дорогу при дележе контрабандных кристаллов" },
    { name: "Анонимный брокер Каннама", reason: "знает лишнее о фиктивных лицензиях на Врата" },
    { name: "Конкурирующий рейд-лидер", reason: "сорвал выкуп выгодного разлома и присвоил добычу" },
    { name: "Чёрный аукцион Сеула", reason: "пытался сдать поставщика Отделу Надзора" },
    { name: "Должник из Промзоны", reason: "отнял артефакт у слабого отряда и оставил его умирать" }
  ],

  refreshContracts: function(s, silent) {
    if (!s) s = SL.core.state.run;
    if (!s) return;
    if (!Array.isArray(s.hitContracts)) s.hitContracts = [];

    var myIdx = SL.core.state.getRankIndex(s.rank || "E");
    var allAlive = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) {
      if (h.isDead) return false;
      if (h.id === "kr_jinwoo") return false; // Джин-Ву — отдельная сюжетная цель
      if (s.party && s.party.indexOf(h.id) !== -1) return false;
      if (s.activeHit && s.activeHit.targetId === h.id) return false;
      return true;
    });

    // Подбираем цели близкого ранга (от myIdx-1 до myIdx+1)
    var near = allAlive.filter(function(h) {
      var rk = h.officialRank || h.rank;
      var hIdx = rk === "S+" ? 6 : SL.core.state.getRankIndex(rk);
      return hIdx >= Math.max(0, myIdx - 1) && hIdx <= Math.min(5, myIdx + 1);
    });
    if (near.length < 3) near = allAlive;

    var shuffled = near.slice().sort(function() { return Math.random() - 0.5; });
    var picked = shuffled.slice(0, 3);
    var clients = this.CLIENTS;

    s.hitContracts = picked.map(function(h, i) {
      var cl = clients[(s.day + i + Math.floor(Math.random() * clients.length)) % clients.length];
      var rk = h.officialRank || h.rank;
      var hIdx = rk === "S+" ? 6 : SL.core.state.getRankIndex(rk);
      var wonBase = [115000, 260000, 620000, 1450000, 3400000, 8500000, 18000000][hIdx] || 115000;
      var goldBase = [140, 310, 720, 1650, 3800, 9200, 22000][hIdx] || 140;
      return {
        id: "hit_" + s.day + "_" + h.id,
        targetId: h.id,
        targetName: h.name,
        flag: h.flag || "🇰🇷",
        rank: rk,
        role: h.role,
        guild: h.guild,
        power: h.power,
        client: cl.name,
        reason: cl.reason,
        rewardWon: wonBase,
        rewardGold: goldBase,
        daysLimit: 7
      };
    });
    s.hitRefreshDay = s.day;
    if (!silent) SL.core.state.addLog("warn", "☠ Обновлена доска заказных убийств в подполье Хондэ.");
  },

  acceptContract: function(contractId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.activeHit) { SL.ui.toast("Сначала заверши или отмени текущий контракт!", "warn"); return; }
    var c = s.hitContracts.find(function(x) { return x.id === contractId; });
    if (!c) return;
    s.activeHit = Object.assign({}, c, { scouted: false, daysLeft: c.daysLimit });
    s.hitContracts = s.hitContracts.filter(function(x) { return x.id !== contractId; });
    SL.core.state.addLog("warn", "☠ ПРИНЯТ ЗАКАЗ: Ликвидировать " + c.targetName + " [" + c.rank + "] (Гонорар: " + c.rewardWon.toLocaleString("ru-RU") + " ₩, " + c.rewardGold + " 🪙).");
    SL.ui.toast("Заказ принят! Рекомендуется провести слежку.", "gold");
    SL.core.state.saveRun();
    this.openHitboardModal();
    SL.ui.render();
  },

  cancelActiveHit: function() {
    var s = SL.core.state.run;
    if (!s || !s.activeHit) return;
    var name = s.activeHit.targetName;
    s.activeHit = null;
    s.reputation -= 5;
    SL.core.state.addLog("warn", "Ты отказался от заказа на " + name + " (-5 Реп.).");
    SL.ui.toast("Контракт отменён.");
    SL.core.state.saveRun();
    this.openHitboardModal();
    SL.ui.render();
  },

  scoutActiveHit: function() {
    var s = SL.core.state.run;
    if (!s || !s.activeHit) return;
    if (s.activeHit.scouted) { SL.ui.toast("Цель уже выслежена!", "warn"); return; }
    var cost = 20000;
    if (s.won < cost) { SL.ui.toast("На слежку и информаторов нужно 20 000 ₩!", "danger"); return; }
    if (s.fatigue >= 88) { SL.ui.toast("Слишком устал для слежки!", "danger"); return; }

    s.won -= cost;
    s.fatigue = Math.min(100, s.fatigue + 12);
    s.activeHit.scouted = true;
    SL.core.state.addLog("sys", "👁 СЛЕЖКА ЗАВЕРШЕНА: Ты изучил маршрут " + s.activeHit.targetName + "! В засаде получишь первый удар (-20% HP цели) и вдвое меньше улик для Надзора.");
    SL.ui.toast("Цель выслежена! Засада готова!", "gold");
    SL.core.time.advancePhase(1, 8);
    SL.core.state.saveRun();
    if (SL.core.state.screen !== "defeat") {
      this.openHitboardModal();
      SL.ui.render();
    }
  },

  executeActiveHit: function() {
    var s = SL.core.state.run;
    if (!s || !s.activeHit) return;
    var h = SL.core.world.getHunterById(s.activeHit.targetId);
    if (!h || h.isDead) {
      SL.ui.toast("Цель уже мертва! Контракт снят.", "warn");
      s.activeHit = null;
      SL.core.state.saveRun();
      this.openHitboardModal();
      return;
    }
    var scouted = !!s.activeHit.scouted;
    SL.ui.closeModal();
    SL.core.combat.startHunterBattle(h.id, true);
    if (s.combat && s.combat.enemy) {
      s.combat.isHitContract = true;
      s.combat.hitScouted = scouted;
      if (scouted) {
        var ambDmg = Math.max(10, Math.floor(s.combat.enemy.maxHp * 0.22));
        s.combat.enemy.hp = Math.max(1, s.combat.enemy.hp - ambDmg);
        s.combat.enemy.poise = Math.max(10, Math.floor(s.combat.enemy.maxPoise * 0.55));
        s.combat.log.unshift({
          type: "sys",
          text: "🗡 ИДЕАЛЬНАЯ ЗАСАДА! Благодаря слежке ты ударил первым (-" + ambDmg + " HP, Стойка цели надломлена)!"
        });
      }
      SL.core.state.saveRun();
      SL.ui.render();
    }
  },

  bribeClearHeat: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.assassinHeat <= 0) { SL.ui.toast("Ты чист перед Отделом Надзора!", "gold"); return; }
    var cost = Math.max(45000, s.assassinHeat * 2500);
    if (s.won < cost) { SL.ui.toast("Нужно " + cost.toLocaleString("ru-RU") + " ₩, чтобы замять дело!", "danger"); return; }
    s.won -= cost;
    s.assassinHeat = Math.max(0, s.assassinHeat - 45);
    SL.core.state.addKarma(-4);
    SL.core.state.addLog("warn", "ЧИСТИЛЬЩИК ХОНДЭ: Улики уничтожены (-" + cost.toLocaleString("ru-RU") + " ₩) → Розыск Надзора снижен до " + s.assassinHeat + "%.");
    SL.ui.toast("Розыск снижен до " + s.assassinHeat + "%!", "gold");
    SL.core.state.saveRun();
    this.openHitboardModal();
    SL.ui.render();
  },

  tickDaily: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);

    // Обновляем доску заказов каждые 4 дня
    if (s.day - s.hitRefreshDay >= 4) {
      this.refreshContracts(s, true);
    }

    // Срок активного заказа
    if (s.activeHit) {
      s.activeHit.daysLeft -= 1;
      if (s.activeHit.daysLeft <= 0) {
        SL.core.state.addLog("bad", "☠ ЗАКАЗ ПРОСРОЧЕН: Ты не успел устранить " + s.activeHit.targetName + " — заказчик в ярости (-8 Реп.).");
        s.reputation -= 8;
        s.activeHit = null;
      }
    }

    // Медленное остывание розыска (-3%/день), но при высоком розыске (>= 45%) — риск облавы Надзора!
    if (s.assassinHeat > 0) {
      s.assassinHeat = Math.max(0, s.assassinHeat - 3);
      if (s.assassinHeat >= 45 && !s.currentGate && Math.random() < (s.assassinHeat / 260)) {
        SL.core.state.addLog("bad", "🚨 РАССЛЕДОВАНИЕ НАДЗОРА: Инспекторы вышли на твой след (Розыск " + s.assassinHeat + "%)!");
        SL.ui.showRaidModal();
      }
    }
  },

  openHitboardModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var heat = s.assassinHeat || 0;
    var clearCost = Math.max(45000, heat * 2500);

    var activeHtml = "";
    if (s.activeHit) {
      var ah = s.activeHit;
      activeHtml = '<div class="card card-danger stack">' +
        '<div class="row-between"><b>🎯 АКТИВНЫЙ ЗАКАЗ: ' + ah.flag + ' ' + ah.targetName + '</b><span class="rank-badge rank-' + ah.rank + '">' + ah.rank + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">Заказчик: ' + ah.client + ' • Причина: ' + ah.reason + '</div>' +
        '<div class="row-between" style="font-size:11.5px;"><span class="txt-gold">Гонорар: ₩' + ah.rewardWon.toLocaleString("ru-RU") + ' + 🪙' + ah.rewardGold + '</span><span class="pill pill-danger">Срок: ' + ah.daysLeft + ' дн.</span></div>' +
        '<div class="txt-accent" style="font-size:11px;">' + (ah.scouted ? "✔ Цель выслежена: -22% HP цели на старте и вдвое меньше улик!" : "⚠ Без слежки цель будет готова к бою, а розыск вырастет сильнее.") + '</div>' +
        '<div class="grid-2">' +
          (!ah.scouted ? '<button class="btn btn-primary" style="padding:7px;font-size:11px;" onclick="SL.core.assassins.scoutActiveHit()">👁 Выследить (-20к ₩)</button>' : '<button class="btn btn-ghost" style="padding:7px;font-size:11px;" disabled>✔ Выслежена</button>') +
          '<button class="btn btn-danger" style="padding:7px;font-size:11px;" onclick="SL.core.assassins.executeActiveHit()">☠ Устроить засаду</button>' +
        '</div>' +
        '<button class="btn btn-ghost" style="padding:5px;font-size:10.5px;" onclick="SL.core.assassins.cancelActiveHit()">Отказаться от заказа (-5 Реп.)</button>' +
      '</div>';
    }

    var listHtml = s.hitContracts.map(function(c) {
      return '<div class="card stack">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + c.rank + '">' + c.rank + '</span> <b>' + c.flag + ' ' + c.targetName + '</b></div><span class="pill">' + c.role + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">Гильдия: ' + c.guild + ' • Сила: ' + c.power.toLocaleString("ru-RU") + '<br>Заказчик: <b>' + c.client + '</b> (' + c.reason + ')</div>' +
        '<div class="row-between" style="font-size:11.5px;"><span class="txt-gold">₩ ' + c.rewardWon.toLocaleString("ru-RU") + ' + 🪙 ' + c.rewardGold + '</span><span class="txt-danger">Карма -20</span></div>' +
        '<button class="btn btn-danger" style="padding:6px;font-size:11.5px;" ' + (s.activeHit ? "disabled" : "") + ' onclick="SL.core.assassins.acceptContract(\'' + c.id + '\')">☠ Взять контракт</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ☠ ДОСКА ЗАКАЗНЫХ УБИЙСТВ ХОНДЭ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:11.5px;border-color:' + (heat >= 45 ? "var(--danger)" : "rgba(244,63,94,0.35)") + ';">' +
          '<span>🚨 <b>Розыск Надзора:</b> <b class="' + (heat >= 45 ? "txt-danger" : "txt-warn") + '">' + heat + '%</b> • Заказов: <b>' + (s.hitsCompleted || 0) + '</b></span>' +
          (heat > 0 ? '<button class="btn btn-gold" style="width:auto;padding:4px 8px;font-size:10.5px;" onclick="SL.core.assassins.bribeClearHeat()">Замять (-' + Math.round(clearCost / 1000) + 'к ₩)</button>' : '<span class="txt-success">Чист</span>') +
        '</div>' +
        '<div class="txt-dim" style="font-size:11px;">Убитые охотники <b>навсегда исчезают</b> из мира, Биржи NPC и рейтингов, а их гильдии начинают расследование!</div>' +
        activeHtml +
        '<div class="stack">' + (listHtml || '<div class="card txt-dim">Все текущие заказы разобраны. Новые появятся через пару дней.</div>') + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЗАКАЗНЫХ УБИЙСТВ И ИСЧЕЗНОВЕНИЯ МЁРТВЫХ NPC (v0.5.7)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.assassins.ensureFields(s);
    s.version = "0.5.7";
    return s;
  };

  // 2. Ежедневный тик заказов и розыска
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.assassins.tickDaily();
    }
  };

  // 3. Обработка победы при ликвидации цели (выплата гонорара, рост розыска, титул)
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var wasKill = !!(c && c.mode === "hunter_kill");
    var killedId = wasKill ? c.hunterId : null;
    var wasScouted = !!(c && c.hitScouted);
    var matchedHit = (wasKill && s.activeHit && s.activeHit.targetId === killedId) ? Object.assign({}, s.activeHit) : null;

    origVic.call(this);

    if (wasKill && s) {
      SL.core.assassins.ensureFields(s);
      // Повышаем розыск Надзора (вдвое меньше, если была слежка!)
      var heatAdd = wasScouted ? 12 : 24;
      s.assassinHeat = Math.min(100, (s.assassinHeat || 0) + heatAdd);

      if (matchedHit) {
        s.activeHit = null;
        s.won += matchedHit.rewardWon;
        s.gold += matchedHit.rewardGold;
        s.hitsCompleted = (s.hitsCompleted || 0) + 1;
        SL.core.state.addLog("sys", "☠ ЗАКАЗ ВЫПОЛНЕН (" + matchedHit.client + "): " + matchedHit.targetName + " бесследно исчез! Гонорар: +" + matchedHit.rewardWon.toLocaleString("ru-RU") + " ₩, +" + matchedHit.rewardGold + " 🪙 (Розыск +" + heatAdd + "% → " + s.assassinHeat + "%).");
        SL.ui.toast("ЗАКАЗ ВЫПОЛНЕН! +" + Math.floor(matchedHit.rewardWon / 1000) + "к ₩", "gold");
        if (s.hitsCompleted >= 5 && SL.core.endgame) {
          SL.core.endgame.awardTitle("t_seoul_reaper");
        }
      } else {
        SL.core.state.addLog("warn", "🚨 Улики убийства привлекли Отдел Надзора: Розыск +" + heatAdd + "% → " + s.assassinHeat + "%.");
      }
      SL.core.state.saveRun();
    }
  };

  // 4. ПОСЛЕ УБИЙСТВА NPC НАВСЕГДА ПРОПАДАЕТ ИЗ БИРЖИ NPC И РЕЙТИНГОВ КОРЕИ / МИРА!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld.call(this);
    var wt = this.worldTab;
    if (wt === "npcs" || wt === "kr_hunters" || wt === "world_hunters") {
      // Убираем карточки с бейджем ☠ ПОГИБ из списков живых охотников!
      html = html.replace(/<div class="card card-locked" style="cursor:pointer;" onclick="SL\.ui\.showHunterDossier\('[^']+'\)">[\s\S]*?<\/div><\/div>/g, "");
    }
    return html;
  };

  // 5. Кнопка «☠ Доска заказных убийств» во вкладке 💼 Дела и на Чёрном Рынке!
  var origTabJobs = SL.ui.tabJobs;
  SL.ui.tabJobs = function() {
    var html = origTabJobs.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.assassins.ensureFields(s);
    var hitCard = '<div class="sys-panel pad stack card-danger">' +
      '<div class="sys-title"><span class="txt-danger">[ ☠ ЗАКАЗНЫЕ УБИЙСТВА (ПОДПОЛЬЕ) ]</span><span class="pill pill-danger">Розыск: ' + (s.assassinHeat || 0) + '%</span></div>' +
      '<div class="txt-dim" style="font-size:11.5px;">' + (s.activeHit ? 'Активная цель: <b class="txt-danger">' + s.activeHit.targetName + ' [' + s.activeHit.rank + ']</b> (срок ' + s.activeHit.daysLeft + ' дн.)' : 'Контракты на ликвидацию живых охотников. Огромные гонорары, слежка и исчезновение целей.') + '</div>' +
      '<button class="btn btn-danger" onclick="SL.core.assassins.openHitboardModal()">☠ Открыть Доску Заказов (' + s.hitContracts.length + ')</button>' +
    '</div>';
    return html.replace('<div class="sys-title" style="padding:6px 4px 2px 4px;"><span class="txt-danger">Тёмные дела подполья', hitCard + '<div class="sys-title" style="padding:6px 4px 2px 4px;"><span class="txt-danger">Тёмные дела подполья');
  };

  // 6. Подзаголовок Главного Меню v0.5.7
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.6 (Этап 7/15) • Сюжет 12 Глав (5 Актов) и Календарь на 720+ дней",
      "v0.5.7 (Этап 8/15) • Заказные убийства NPC, Слежка и Исчезновение целей"
    );
  };
})();
