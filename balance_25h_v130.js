window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.1 (ЧАСТЬ 1): ПОЛНЫЙ БАЛАНС НА 20–30 ЧАСОВ
// ==========================================
(function() {
  if (SL.core && SL.core.state) {
    SL.core.state.VERSION = "1.3.1";
  }

  // 1. Перебалансировка порогов рангов на 20-30 часов
  if (SL.data && SL.data.rankReqs) {
    SL.data.rankReqs.D  = { level: 5,  power: 190,  rep: 40,   fee: 75000 };
    SL.data.rankReqs.C  = { level: 11, power: 440,  rep: 130,  fee: 320000 };
    SL.data.rankReqs.B  = { level: 18, power: 860,  rep: 300,  fee: 1200000 };
    SL.data.rankReqs.A  = { level: 26, power: 1550, rep: 620,  fee: 4200000 };
    SL.data.rankReqs.S  = { level: 34, power: 2700, rep: 1150, fee: 14000000 };
    SL.data.rankReqs.SS = { level: 43, power: 4800, rep: 2100, fee: 42000000 };
  }

  // 2. Погода и Аномалии Маны Сеула (цикл 4 дня)
  SL.data.manaWeather130 = [
    { id: "calm",          ico: "🌤", name: "Штиль Маны",         desc: "Стандартные цены, налоги и стабильные Врата.", priceMod: 1.00, taxDelta: 0,     dmgMod: 1.00 },
    { id: "mana_storm",    ico: "⛈", name: "Мана-Шторм",         desc: "Магия/навыки +18% урона, биржа ресурсов +25%.", priceMod: 1.25, taxDelta: 0,     dmgMod: 1.18 },
    { id: "blood_eclipse", ico: "🌑", name: "Кровавое Затмение",  desc: "Крит. урон +15%, налоги -3%, Контракты ×1.35.", priceMod: 1.14, taxDelta: -0.03, dmgMod: 1.10 },
    { id: "assoc_audit",   ico: "⚖️", name: "Ревизия Ассоциации", desc: "Налоги +5%, но контракты платят ×1.4.", priceMod: 0.92, taxDelta: 0.05,  dmgMod: 1.00 },
    { id: "golden_boom",   ico: "📈", name: "Бум Сеула",          desc: "Биржа +18%, скидка 15% на Перековку.", priceMod: 1.18, taxDelta: -0.02, dmgMod: 1.00 }
  ];

  // 3. Алхимия подготовки к боссам и захвата контрактов
  SL.data.alchemy130 = [
    { id: "elix_purity",  ico: "🧪", name: "Эликсир Чистоты",  won: 45000, gold: 40, desc: "Снимает Скверну анти-хила (Кереша) и восстанавливает 35% HP." },
    { id: "elix_flame",   ico: "🔥", name: "Тоник Пламени",    won: 55000, gold: 50, desc: "Ломает Кокон/Щит Монарха (Силлад/Баран) и снижает все КД на 2." },
    { id: "elix_acid",    ico: "☣️", name: "Кислотное Масло",  won: 65000, gold: 65, desc: "На 3 хода: пробитие брони и игнор отражения Тарнака." },
    { id: "elix_surge",   ico: "⚡", name: "Концентрат Маны",  won: 75000, gold: 80, desc: "+45% MP, +50% Импульса и сброс всех КД навыков." },
    { id: "mana_shackle", ico: "⛓️", name: "Мана-Оковы",       won: 30000, gold: 25, desc: "Захват цели Контракта на голову при ≤25% HP за ×2 награды!" }
  ];

  SL.core.balance130 = {
    ensureFields: function(s) {
      if (!s) return;
      if (!s.bal130 || typeof s.bal130 !== "object") {
        s.bal130 = {
          weatherId: "calm",
          weatherDaysLeft: 4,
          reforgeLevels: {},
          alchemy: { elix_purity: 2, elix_flame: 1, elix_acid: 1, elix_surge: 1, mana_shackle: 2 },
          riftEssence: 0,
          reforgeCrystals: 15
        };
      }
      if (!s.bal130.reforgeLevels) s.bal130.reforgeLevels = {};
      if (!s.bal130.alchemy) s.bal130.alchemy = { elix_purity: 2, elix_flame: 1, elix_acid: 1, elix_surge: 1, mana_shackle: 2 };
      if (typeof s.bal130.riftEssence !== "number" || isNaN(s.bal130.riftEssence)) s.bal130.riftEssence = 0;
      if (typeof s.bal130.reforgeCrystals !== "number" || isNaN(s.bal130.reforgeCrystals)) s.bal130.reforgeCrystals = 15;
    },

    getWeather: function(s) {
      this.ensureFields(s);
      var id = s.bal130.weatherId || "calm";
      return SL.data.manaWeather130.find(function(w) { return w.id === id; }) || SL.data.manaWeather130[0];
    },

    tickWeather: function(s) {
      this.ensureFields(s);
      s.bal130.weatherDaysLeft = (s.bal130.weatherDaysLeft || 1) - 1;
      if (s.bal130.weatherDaysLeft <= 0) {
        var arr = SL.data.manaWeather130;
        var next = arr[Math.floor(Math.random() * arr.length)];
        s.bal130.weatherId = next.id;
        s.bal130.weatherDaysLeft = 3 + Math.floor(Math.random() * 3);
        SL.core.state.addLog("sys", next.ico + " Погода Сеула: " + next.name + " (" + next.desc + ")");
      }
    },

    getReforgeLevel: function(s, itemId) {
      if (!s || !itemId) return 0;
      this.ensureFields(s);
      return s.bal130.reforgeLevels[itemId] || 0;
    },

    applyReforgeToItem: function(item, slot, s, forcedLv) {
      if (!item || !item.id || item.id === "w_none" || item.id === "a_none") return item;
      var lv = (typeof forcedLv === "number") ? forcedLv : this.getReforgeLevel(s || SL.core.state.run, item.id);
      if (lv <= 0) return item;
      var mult = 1 + lv * 0.15;
      var copy = Object.assign({}, item);
      copy._reforgeLv = lv;
      copy.name = String(item.name || "").replace(/\s*\[\+\d+\]$/, "") + " [+" + lv + "]";
      if (slot === "weapon") {
        copy.atk = Math.round((item.atk || 0) * mult) + lv * 12;
        copy.crit = (item.crit || 0) + lv;
        ["bonusStr", "bonusAgi", "bonusVit", "bonusInt", "bonusPer"].forEach(function(k) {
          if (item[k]) copy[k] = Math.round(item[k] * mult) + lv;
        });
      } else if (slot === "armor") {
        copy.def = Math.round((item.def || 0) * mult) + lv * 10;
        copy.hp = Math.round((item.hp || 0) * mult) + lv * 45;
        if (item.mp) copy.mp = Math.round(item.mp * mult) + lv * 15;
        copy.dodge = (item.dodge || 0) + Math.floor(lv * 0.5);
      } else if (item.mods && typeof item.mods === "object") {
        var nm = {};
        Object.keys(item.mods).forEach(function(k) {
          var v = item.mods[k];
          if (typeof v !== "number") { nm[k] = v; return; }
          if (k === "lifesteal") nm[k] = Number(Math.min(0.22, v + lv * 0.005).toFixed(3));
          else nm[k] = Math.round(v * mult) + (v > 0 ? Math.max(1, Math.floor(lv * 0.5)) : 0);
        });
        copy.mods = nm;
      }
      return copy;
    },

    getReforgeCost: function(s, itemId) {
      var lv = this.getReforgeLevel(s, itemId);
      var w = this.getWeather(s);
      var disc = w.id === "golden_boom" ? 0.85 : 1.0;
      return {
        crystals: Math.round((8 + lv * 7) * disc),
        gold: Math.round((120 + lv * 160 + lv * lv * 55) * disc),
        won: Math.round((60000 + lv * 95000 + lv * lv * 45000) * disc),
        lv: lv
      };
    },

    doReforge: function(slot) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Перековка")) return;
      this.ensureFields(s);
      var itemId = slot === "weapon" ? s.weaponId : (slot === "armor" ? s.armorId : (slot === "ring" ? s.ringId : (slot === "amulet" ? s.amuletId : s.runeId)));
      if (!itemId || itemId === "w_none" || itemId === "a_none") {
        SL.ui.toast("В этом слоте нет экипировки для Перековки!", "danger");
        return;
      }
      var c = this.getReforgeCost(s, itemId);
      if (c.lv >= 15) { SL.ui.toast("Достигнут предел Перековки (+15)!", "gold"); return; }
      if (s.bal130.reforgeCrystals < c.crystals || s.gold < c.gold || s.won < c.won) {
        SL.ui.toast("Нужно: " + c.crystals + " 💎, " + c.gold + " 🪙 и ₩" + c.won.toLocaleString("ru-RU"), "danger");
        return;
      }
      s.bal130.reforgeCrystals -= c.crystals;
      s.gold -= c.gold;
      s.won -= c.won;
      s.bal130.reforgeLevels[itemId] = c.lv + 1;
      SL.core.state.recalcDerived(false);
      SL.core.state.saveRun();
      SL.ui.toast("⚒ Перековка +" + (c.lv + 1) + " успешна!", "gold");
      this.openForgeAlchemyModal();
    },

    craftAlchemy: function(alchId) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Алхимия")) return;
      this.ensureFields(s);
      var rec = SL.data.alchemy130.find(function(x) { return x.id === alchId; });
      if (!rec) return;
      if (s.won < rec.won || s.gold < rec.gold) {
        SL.ui.toast("Нужно ₩" + rec.won.toLocaleString("ru-RU") + " и " + rec.gold + " 🪙!", "danger");
        return;
      }
      s.won -= rec.won;
      s.gold -= rec.gold;
      s.bal130.alchemy[alchId] = (s.bal130.alchemy[alchId] || 0) + 1;
      SL.core.state.saveRun();
      SL.ui.toast(rec.ico + " Сварено: " + rec.name + "!", "gold");
      this.openForgeAlchemyModal();
    },

    useAlchemyInCombat: function(alchId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (!s || !c || !c.enemy) return;
      if (SL.core.combat3 && SL.core.combat3._playing) return;
      this.ensureFields(s);
      if ((s.bal130.alchemy[alchId] || 0) <= 0) { SL.ui.toast("Эликсир закончился!", "danger"); return; }
      var e = c.enemy;
      if (alchId === "mana_shackle") {
        if (!c.isBounty130) { SL.ui.toast("Мана-Оковы работают только в Контрактах на Головы!", "danger"); return; }
        if ((e.hp / Math.max(1, e.maxHp)) > 0.25) { SL.ui.toast("Доведите цель до ≤25% HP для захвата живьём!", "danger"); return; }
        s.bal130.alchemy[alchId] -= 1;
        c.bountyCapturedAlive = true;
        e.hp = 0;
        SL.core.combat.addCLog("sys", "⛓️ МАНА-ОКОВЫ! Цель схвачена ЖИВЬЁМ (награда ×2)!");
        SL.core.combat.onVictory();
        return;
      }

      s.bal130.alchemy[alchId] -= 1;
      if (alchId === "elix_purity") {
        c.blightTurns130 = 0;
        if (c.tact && c.tact.statuses) c.tact.statuses.poisonTurns = 0;
        var heal = Math.floor(s.maxHp * 0.35);
        s.hp = Math.min(s.maxHp, s.hp + heal);
        SL.core.combat.addCLog("good", "🧪 [Эликсир Чистоты] Скверна снята! +" + heal + " HP.");
      } else if (alchId === "elix_flame") {
        if (c.sb) c.sb.bossCocoonHits = 0;
        if (c.cooldowns) {
          Object.keys(c.cooldowns).forEach(function(k) { c.cooldowns[k] = Math.max(0, c.cooldowns[k] - 2); });
        }
        SL.core.combat.addCLog("good", "🔥 [Тоник Пламени] Кокон/Щит босса растоплен, КД навыков -2!");
      } else if (alchId === "elix_acid") {
        c.acidOilTurns130 = 3;
        SL.core.combat.addCLog("good", "☣️ [Кислотное Масло] Пробитие брони и игнор отражения на 3 хода!");
      } else if (alchId === "elix_surge") {
        var mpAdd = Math.floor(s.maxMp * 0.45);
        s.mp = Math.min(s.maxMp, s.mp + mpAdd);
        c.momentum = Math.min(100, (c.momentum || 0) + 50);
        c.cooldowns = {};
        SL.core.combat.addCLog("good", "⚡ [Концентрат Маны] +" + mpAdd + " MP, +50% Импульса, все КД сброшены!");
      }
      SL.core.state.saveRun();
      SL.ui.render();
    },

    openForgeAlchemyModal: function() {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Перековка и Алхимия")) return;
      this.ensureFields(s);
      var w = SL.core.state.getWeapon(), a = SL.core.state.getArmor();
      var artR = SL.core.state.getArtifact ? SL.core.state.getArtifact("ring") : null;
      var artA = SL.core.state.getArtifact ? SL.core.state.getArtifact("amulet") : null;
      var artN = SL.core.state.getArtifact ? SL.core.state.getArtifact("rune") : null;
      var slots = [
        { key: "weapon", label: "⚔️ Оружие", name: w ? w.name : "Нет", id: s.weaponId },
        { key: "armor",  label: "🛡 Броня",  name: a ? a.name : "Нет", id: s.armorId },
        { key: "ring",   label: "💍 Кольцо", name: artR ? artR.name : "Пусто", id: s.ringId },
        { key: "amulet", label: "📿 Амулет", name: artA ? artA.name : "Пусто", id: s.amuletId },
        { key: "rune",   label: "🔮 Руна",   name: artN ? artN.name : "Пусто", id: s.runeId }
      ];
      var forgeHtml = slots.map(function(sl) {
        var c = SL.core.balance130.getReforgeCost(s, sl.id);
        var valid = sl.id && sl.id !== "w_none" && sl.id !== "a_none";
        var statDiffHtml = "";
        if (valid) {
          var rawObj = sl.key === "weapon"
            ? (SL.core.state.getAllWeapons().find(function(x) { return x.id === sl.id; }))
            : (sl.key === "armor"
              ? (SL.core.state.getAllArmors().find(function(x) { return x.id === sl.id; }))
              : (SL.core.state.getAllArtifacts().find(function(x) { return x.id === sl.id; })));
          if (rawObj) {
            var curIt = SL.core.balance130.applyReforgeToItem(rawObj, sl.key, s, c.lv);
            var nxtIt = c.lv < 15 ? SL.core.balance130.applyReforgeToItem(rawObj, sl.key, s, c.lv + 1) : curIt;
            if (sl.key === "weapon") {
              statDiffHtml = '<div style="font-size:11px;color:#6ee7b7;font-weight:700;">АТК: ' + curIt.atk + (c.lv < 15 ? (' → ' + nxtIt.atk + ' (+' + (nxtIt.atk - curIt.atk) + ')') : ' (MAX)') + ' • Крит: ' + (curIt.crit || 0) + '%' + (c.lv < 15 ? (' → ' + (nxtIt.crit || 0) + '%') : '') + '</div>';
            } else if (sl.key === "armor") {
              statDiffHtml = '<div style="font-size:11px;color:#6ee7b7;font-weight:700;">Защ.: ' + curIt.def + (c.lv < 15 ? (' → ' + nxtIt.def) : '') + ' • ОЗ: ' + curIt.hp + (c.lv < 15 ? (' → ' + nxtIt.hp) : ' (MAX)') + '</div>';
            } else {
              statDiffHtml = '<div style="font-size:11px;color:#6ee7b7;font-weight:700;">Бонусы: ×' + (1 + c.lv * 0.15).toFixed(2) + (c.lv < 15 ? (' → ×' + (1 + (c.lv + 1) * 0.15).toFixed(2)) : ' (MAX)') + '</div>';
            }
          }
        }
        return '<div class="card row-between" style="font-size:12px;gap:8px;">' +
          '<div><b>' + sl.label + ':</b> ' + sl.name + (c.lv > 0 ? ' <span class="pill pill-gold">+' + c.lv + '/15</span>' : '') +
          statDiffHtml +
          (valid && c.lv < 15 ? '<div class="txt-dim">Цена: ' + c.crystals + '💎 • ' + c.gold + '🪙 • ₩' + c.won.toLocaleString("ru-RU") + '</div>' : '') + '</div>' +
          (valid ? '<button class="btn btn-violet" style="width:auto;padding:6px 10px;font-size:11.5px;" ' + (c.lv >= 15 ? 'disabled' : '') + ' onclick="SL.core.balance130.doReforge(\'' + sl.key + '\')">' + (c.lv >= 15 ? 'MAX' : '⚒ +1') + '</button>' : '<span class="txt-dim">—</span>') +
        '</div>';
      }).join("");

      var alchHtml = SL.data.alchemy130.filter(function(rec) { return rec.id !== 'mana_shackle'; }).map(function(rec) {
        var qty = s.bal130.alchemy[rec.id] || 0;
        return '<div class="card row-between" style="font-size:12px;gap:8px;">' +
          '<div><b>' + rec.ico + ' ' + rec.name + '</b> <span class="pill">×' + qty + '</span>' +
          '<div class="txt-dim">' + rec.desc + '</div>' +
          '<div class="txt-gold" style="font-size:11px;">₩' + rec.won.toLocaleString("ru-RU") + ' + ' + rec.gold + ' 🪙</div></div>' +
          '<button class="btn btn-gold" style="width:auto;padding:6px 10px;font-size:11.5px;" onclick="SL.core.balance130.craftAlchemy(\'' + rec.id + '\')">Сварить</button>' +
        '</div>';
      }).join("");

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ ⚒ ПЕРЕКОВКА И АЛХИМИЯ БОССОВ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card row-between" style="font-size:12px;"><span>💎 Кристаллы: <b class="txt-accent">' + s.bal130.reforgeCrystals + '</b> • ✦ ' + s.bal130.riftEssence + '</span><span>⚡ Мощь: <b class="txt-gold">' + SL.core.state.getPowerRating().toLocaleString("ru-RU") + '</b></span></div>' +
          '<div style="font-size:13px;font-weight:800;color:#c084fc;">⚒ Боевая Перековка (+15% к базовым статам предмета за ур., до +15!)</div>' +
          forgeHtml +
          '<div style="font-size:13px;font-weight:800;color:#fbbf24;margin-top:4px;">🧪 Алхимия (применяется прямо в Бою!)</div>' +
          alchHtml +
        '</div>'
      );
    }
  };

  // === ХУКИ БАЛАНСА ===
  SL.core.state.getExpForLevel = function(lvl) {
    return Math.floor(175 * Math.pow(lvl, 1.72) + lvl * 95);
  };

  // Реальное усиление статов предмета напрямую через getWeapon / getArmor / getArtifact!
  var origGetW140 = SL.core.state.getWeapon;
  SL.core.state.getWeapon = function() {
    var w = origGetW140.call(this);
    return (this.run && w) ? SL.core.balance130.applyReforgeToItem(w, "weapon", this.run) : w;
  };
  var origGetA140 = SL.core.state.getArmor;
  SL.core.state.getArmor = function() {
    var a = origGetA140.call(this);
    return (this.run && a) ? SL.core.balance130.applyReforgeToItem(a, "armor", this.run) : a;
  };
  var origGetArt140 = SL.core.state.getArtifact;
  SL.core.state.getArtifact = function(slot) {
    var art = origGetArt140.call(this, slot);
    return (this.run && art) ? SL.core.balance130.applyReforgeToItem(art, slot, this.run) : art;
  };

  var origPass130 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var pass = origPass130.call(this);
    var s = this.run;
    if (!s || !pass) return pass;
    SL.core.balance130.ensureFields(s);
    if (s.endgame130 && s.endgame130.ngPlusLevel > 0) {
      var ng = s.endgame130.ngPlusLevel;
      pass.atkPct = (pass.atkPct || 0) + ng * 14;
      pass.hpPct = (pass.hpPct || 0) + ng * 14;
      pass.magicPct = (pass.magicPct || 0) + ng * 14;
    }
    return pass;
  };

  // Отслеживаем активный skillId для Пробуждения Навыков + Кислотное масло + Реакции 3.5
  var origActTrack130 = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c) c._activeSkillId130 = (action === "skill" ? skillId : null);
    var ret = origActTrack130.call(this, action, skillId);
    if (c) {
      c._activeSkillId130 = null;
      if (c.blightTurns130 > 0) c.blightTurns130 -= 1;
      if (c.acidOilTurns130 > 0) c.acidOilTurns130 -= 1;
    }
    return ret;
  };

  // ИСПРАВЛЕНО (БАГ 3): Кап вампиризма и Скверна прямо в snapshotAfterPlayer (ДО хода врага!)
  if (SL.core.combat3 && SL.core.combat3.snapshotAfterPlayer) {
    var origSnap130 = SL.core.combat3.snapshotAfterPlayer;
    SL.core.combat3.snapshotAfterPlayer = function(s, c) {
      var cap = this._cap;
      if (cap && cap.eHpAfterPlayer === null && s && c && (c.isBoss || c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130)) {
        var gained = s.hp - cap.pHpStart;
        if (gained > 0 && cap.eHpStart > Math.max(0, c.enemy ? c.enemy.hp : 0)) {
          if (c.blightTurns130 > 0) {
            s.hp = cap.pHpStart;
            SL.core.combat.addCLog("bad", "☠️ [СКВЕРНА] Вампиризм и отхил заблокированы! (Пей Эликсир Чистоты)");
          } else {
            var drainRes = c.drainResist130 || (c.isMonarch ? 0.55 : 0.25);
            var maxHeal = Math.max(25, Math.floor(s.maxHp * 0.14));
            var allowed = Math.min(maxHeal, Math.round(gained * (1 - drainRes)));
            if (gained > allowed) {
              s.hp = Math.min(s.maxHp, cap.pHpStart + allowed);
            }
          }
        }
      }
      return origSnap130.call(this, s, c);
    };
  }

  var origCalc130 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.acidOilTurns130 > 0 && opts) {
      opts = Object.assign({}, opts, { pierce: true });
    }
    var out = origCalc130.call(this, opts);
    if (!s || !c || !out || out.dmg <= 0) return out;
    var w = SL.core.balance130.getWeather(s);
    if (w.dmgMod && w.dmgMod !== 1.0 && ((opts && opts.ignoreArmor) || c._activeSkillId130)) {
      out.dmg = Math.round(out.dmg * w.dmgMod);
    }
    if (w.id === "blood_eclipse" && out.isCrit) {
      out.dmg = Math.round(out.dmg * 1.15);
    }
    // Элементальные реакции Боёвки 3.5
    if (c.tact && c.tact.statuses && c.enemy && c.enemy.hp > 0) {
      var st = c.tact.statuses;
      var e = c.enemy;
      if (st.bleedStacks >= 2 && (opts && opts.ignoreArmor)) {
        st.bleedStacks = 0;
        var abyssBonus = Math.min(Math.round(e.maxHp * 0.08), Math.round(out.dmg * 0.75));
        out.dmg += abyssBonus;
        SL.core.combat.addCLog("sys", "🌑⚡ [РЕАКЦИЯ: УЖАС БЕЗДНЫ] +" + abyssBonus + " чистого урона!");
      } else if (st.frozenTurns > 0 && st.shockTurns > 0) {
        st.frozenTurns = 0; st.shockTurns = 0;
        out.dmg = Math.round(out.dmg * 1.45);
        e.def = Math.max(0, Math.round(e.def * 0.75));
        SL.core.combat.addCLog("sys", "❄️⚡ [РЕАКЦИЯ: ХРУПКИЙ РАЗЛОМ] Урон ×1.45 и -25% брони!");
      } else if (st.burnTurns > 0 && st.poisonTurns > 0) {
        st.burnTurns = 0; st.poisonTurns = 0;
        out.dmg = Math.round(out.dmg * 1.50);
        SL.core.combat.addCLog("sys", "🔥☠️ [РЕАКЦИЯ: ДЕТОНАЦИЯ СКВЕРНЫ] Взрыв ДоТов: урон ×1.50!");
      }
    }
    return out;
  };

  var origVic130 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && c.enemy && !c._crysAwarded130) {
      c._crysAwarded130 = true;
      SL.core.balance130.ensureFields(s);
      s.bal130.reforgeCrystals += (c.isBoss ? 5 : 1);
    }
    return origVic130.call(this);
  };

  // Панель Алхимии боссов прямо в экране боя
  var origViewCombat130 = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat130.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return html;
    SL.core.balance130.ensureFields(s);
    var alch = s.bal130.alchemy;
    var btns = SL.data.alchemy130.filter(function(r) {
      return (alch[r.id] || 0) > 0 && (r.id !== "mana_shackle" || c.isBounty130);
    }).map(function(r) {
      return '<button class="chip" style="border-color:rgba(251,191,36,0.5);" onclick="SL.core.balance130.useAlchemyInCombat(\'' + r.id + '\')">' + r.ico + ' ' + r.name.split(" ")[0] + ' ×' + alch[r.id] + '</button>';
    }).join("");
    if (btns) {
      var bar = '<div class="card" style="padding:7px 9px;margin-top:6px;"><div style="font-size:11px;color:#fcd34d;font-weight:800;margin-bottom:4px;">🧪 АЛХИМИЯ БОССОВ' +
        (c.blightTurns130 > 0 ? ' • <span class="txt-danger">☠ СКВЕРНА (' + c.blightTurns130 + 'х)</span>' : '') +
        (c.acidOilTurns130 > 0 ? ' • <span class="txt-success">☣ МАСЛО (' + c.acidOilTurns130 + 'х)</span>' : '') +
        '</div><div class="chip-row" style="gap:5px;">' + btns + '</div></div>';
      html = html + bar;
    }
    return html;
  };

  var origMig130 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig130.call(this, raw);
    SL.core.balance130.ensureFields(s);
    s.expNext = SL.core.state.getExpForLevel(s.level || 1);
    return s;
  };

  var origNewDay130 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var ret = origNewDay130.call(this);
    if (SL.core.state.run) SL.core.balance130.tickWeather(SL.core.state.run);
    return ret;
  };
})();
