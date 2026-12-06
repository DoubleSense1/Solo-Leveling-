window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 2 (v1.4.1): ГЛОБАЛЬНЫЙ БАЛАНС МИРА, ОХОТНИКИ, МОНСТРЫ И СОН ДЖИН-ВУ ×10
// ==========================================
(function() {
  // 1. СБАЛАНСИРОВАННЫЕ ПОРОГИ МОЩИ ДЛЯ ПЕРЕОЦЕНКИ РАНГОВ (ПОД НОВУЮ КРИВУЮ СИЛЫ)
  if (SL.data && SL.data.rankReqs) {
    SL.data.rankReqs.D  = { level: 1, power: 210,   rep: 40,   fee: 75000 };
    SL.data.rankReqs.C  = { level: 1, power: 520,   rep: 130,  fee: 320000 };
    SL.data.rankReqs.B  = { level: 1, power: 1150,  rep: 300,  fee: 1200000 };
    SL.data.rankReqs.A  = { level: 1, power: 2400,  rep: 620,  fee: 4200000 };
    SL.data.rankReqs.S  = { level: 1, power: 5000,  rep: 1150, fee: 14000000 };
    SL.data.rankReqs.SS = { level: 1, power: 10500, rep: 2100, fee: 42000000 };
  }

  // Плавные пороги навыков по Мощи (под честные статы без ×6 имбы!)
  if (SL.core && SL.core.state) {
    SL.core.state.getSkillMinPower = function(sk) {
      if (!sk) return 0;
      if (sk.requiresJinWooDead || sk.isSoloMythic || sk.isLootboxMythic) return 0;
      if (typeof sk.minPower === "number") return sk.minPower;
      var byRank = { E: 0, D: 190, C: 480, B: 1050, A: 2200, S: 4600, SS: 9200 };
      return (byRank[sk.rank] !== undefined) ? byRank[sk.rank] : 0;
    };
  }

  // 2. МАСШТАБИРОВАНИЕ ВСЕХ ОХОТНИКОВ МИРА И КОРЕИ (ПОД РЕАЛЬНУЮ МОЩЬ 19К+, БЕЗ ВАНШОТОВ!)
  var HUNTER_SCALE_141 = {
    E:    { pow: 1.0,  hp: 1.35, atk: 1.15, def: 1.2, poise: 110 },
    D:    { pow: 1.15, hp: 2.1,  atk: 1.4,  def: 1.5, poise: 165 },
    C:    { pow: 1.3,  hp: 3.6,  atk: 1.8,  def: 2.0, poise: 240 },
    B:    { pow: 1.45, hp: 5.8,  atk: 2.4,  def: 2.7, poise: 340 },
    A:    { pow: 1.65, hp: 8.5,  atk: 3.2,  def: 3.6, poise: 480 },
    S:    { pow: 1.85, hp: 11.5, atk: 4.2,  def: 4.8, poise: 720 },
    "S+": { pow: 2.0,  hp: 13.5, atk: 5.0,  def: 5.8, poise: 1050 },
    SS:   { pow: 2.1,  hp: 14.5, atk: 5.4,  def: 6.2, poise: 1200 }
  };

  function scaleHunterObj(h) {
    if (!h || h.isJinWoo || h._scaled141) return h;
    var rk = h.rank || "E";
    var m = HUNTER_SCALE_141[rk] || HUNTER_SCALE_141.E;
    h.power = Math.max(12, Math.round((h.power || 50) * m.pow));
    h.hp = Math.max(50, Math.round((h.hp || 50) * m.hp));
    h.atk = Math.max(8, Math.round((h.atk || 10) * m.atk));
    h.def = Math.max(3, Math.round((h.def || 3) * m.def));
    h._scaled141 = true;
    return h;
  }

  if (Array.isArray(SL.data.hunters)) {
    SL.data.hunters.forEach(scaleHunterObj);
  }
  if (Array.isArray(SL.data.worldGuilds)) {
    SL.data.worldGuilds.forEach(function(g) {
      if (g && !g._scaled141) { g.power = Math.round((g.power || 1000) * 1.9); g._scaled141 = true; }
    });
  }
  if (Array.isArray(SL.data.koreanGuilds)) {
    SL.data.koreanGuilds.forEach(function(g) {
      if (g && !g._scaled141) { g.power = Math.round((g.power || 1000) * 1.75); g._scaled141 = true; }
    });
  }

  // Гарантируем масштабирование динамически рождаемых охотников-замен в my_guild.js!
  if (SL.core.myGuild && SL.core.myGuild.spawnTopReplacementFor) {
    var origSpawnRep141 = SL.core.myGuild.spawnTopReplacementFor;
    SL.core.myGuild.spawnTopReplacementFor = function(deadHunter) {
      var res = origSpawnRep141.call(this, deadHunter);
      if (res && !res._scaled141) scaleHunterObj(res);
      return res;
    };
  }

  // Повышаем Стойку (Poise) и коронный удар охотников в дуэлях и засадах
  if (SL.core.combat && SL.core.combat.startHunterBattle) {
    var origStartH141 = SL.core.combat.startHunterBattle;
    SL.core.combat.startHunterBattle = function(hunterId, lethal) {
      var ret = origStartH141.call(this, hunterId, lethal);
      var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
      if (e) {
        var rk = e.rank || "E";
        var sc = HUNTER_SCALE_141[rk] || HUNTER_SCALE_141.E;
        var pVal = e.isJinWoo ? Math.max(450, Math.round(Math.sqrt(Math.max(100, e.maxHp)) * 2.2)) : sc.poise;
        e.poise = pVal;
        e.maxPoise = pVal;
        e.specialMult = (rk === "SS" || rk === "S+") ? 2.25 : (rk === "S" ? 2.10 : 1.95);
        SL.core.state.saveRun();
        SL.ui.render();
      }
      return ret;
    };
  }

  // Чтобы наём 7 S+ напарников не раздувал личный Power Rating в бесконечность — учитываем 25% мощи отряда в рейтинге
  if (SL.core.state && SL.core.state.getPowerRating) {
    SL.core.state.getPersonalPowerRating = function() {
      var s = this.run; if (!s) return 0;
      var w = this.getWeapon(), a = this.getArmor(), pass = this.getPassiveTotals();
      var artCnt = (s.ringId ? 1 : 0) + (s.amuletId ? 1 : 0) + (s.runeId ? 1 : 0);
      return Math.floor(
        (s.stats.str + pass.str + s.stats.agi + pass.agi + s.stats.vit + pass.vit + s.stats.int + pass.int + s.stats.per + pass.per) * 2.4 +
        w.atk * 2.6 + (a.def + pass.def) * 2.6 + s.equippedSkills.length * 18 + artCnt * 22 + s.level * 12
      );
    };
    SL.core.state.getPowerRating = function() {
      var base = this.getPersonalPowerRating();
      var pb = (SL.core.world && SL.core.world.getPartyBonuses) ? SL.core.world.getPartyBonuses() : { partyPower: 0 };
      return Math.floor(base + (pb.partyPower || 0) * 0.25);
    };
  }

  // 3. БАЗОВЫЕ МОНСТРЫ (data.js) + ТРОФЕИ МОНАРХОВ (monarchs_pvp_plus.js) ПОД НОВУЮ КРИВУЮ
  if (SL.data && SL.data.monsters) {
    var monMul = {
      E: { hp: 1.2, atk: 1.1, def: 1.15 },
      D: { hp: 1.8, atk: 1.3, def: 1.4 },
      C: { hp: 3.2, atk: 1.7, def: 1.85 },
      B: { hp: 5.2, atk: 2.3, def: 2.6 },
      A: { hp: 8.0, atk: 3.1, def: 3.5 },
      S: { hp: 11.0, atk: 4.0, def: 4.6 }
    };
    Object.keys(SL.data.monsters).forEach(function(rk) {
      var grp = SL.data.monsters[rk];
      var m = monMul[rk];
      if (!grp || !m || grp._scaled141) return;
      (grp.mobs || []).forEach(function(mob) {
        mob.hp = Math.round(mob.hp * m.hp);
        mob.atk = Math.round(mob.atk * m.atk);
        mob.def = Math.round(mob.def * m.def);
      });
      if (grp.boss) {
        grp.boss.hp = Math.round(grp.boss.hp * m.hp * 1.15);
        grp.boss.atk = Math.round(grp.boss.atk * m.atk);
        grp.boss.def = Math.round(grp.boss.def * m.def);
      }
      grp._scaled141 = true;
    });
  }

  // Трофеи Монархов сохраняют честные эндгейм-статы без ×6 инфляции (усиливаются Перековкой до +15!)

  // 4. СОН ДЖИН-ВУ — НАСТОЯЩИЙ ИГРОК СИСТЕМЫ (РОСТ ×10 + СООТВЕТСТВИЕ ПОДВИГАМ + ЕЖЕДНЕВНЫЙ ПРОГРЕСС!)
  if (Array.isArray(SL.data.canonTimeline)) {
    SL.data.canonTimeline.forEach(function(ev) {
      if (!ev || ev._jwScaled141) return;
      if (ev.id === "c_01" || ev.id === "c_02") {
        // До Двойного Подземелья Картенона — всё ещё канонический E-ранг
        ev.jinwooPower = ev.id === "c_01" ? 12 : 24;
      } else if (ev.id === "c_03") {
        ev.jinwooPower = 480;   // Активировал Систему!
      } else if (ev.id === "c_04") {
        ev.jinwooPower = 890;   // Ежедневные квесты в госпитале
      } else if (ev.id === "c_05") {
        ev.jinwooPower = 1550;  // Касака на станции Хапчжон (честная сила под D-босса!)
      } else if (ev.id === "c_06") {
        ev.jinwooPower = 2600;  // Паук C-ранга и отряд Хван Дон Сока (честно сильнее C-босса!)
      } else if (ev.id === "c_07") {
        ev.jinwooPower = 3800;  // Скупает C-врата с Джин Хо
      } else if (ev.id === "c_08") {
        ev.jinwooPower = 5100;  // Серия C-подземелий
      } else if (ev.id === "c_09") {
        ev.jinwooPower = 6900;  // Убил B-ранга Кан Тхэ Шика
      } else {
        // Все последующие вехи (Игрис -> Монарх Теней -> S-ранг -> Чеджу -> Томас Андре -> Антарес): ровно ×10!
        ev.jinwooPower = Math.round((ev.jinwooPower || 100) * 10);
      }
      ev._jwScaled141 = true;
    });
  }

  function getHiddenRankLabel(pow) {
    if (pow >= 350000) return "Монарх Теней";
    if (pow >= 90000)  return "Национальный S+";
    if (pow >= 32000)  return "SS";
    if (pow >= 13500)  return "S";
    if (pow >= 5200)   return "A";
    if (pow >= 1900)   return "B";
    if (pow >= 650)    return "C";
    if (pow >= 220)    return "D";
    return "E";
  }

  var _jwPowGuard = false;
  if (SL.core.world) {
    SL.core.world.getCurrentJinWoo = function() {
      var s = SL.core.state.run;
      if (s && s.jinwooDead) return { jinwooStatus: "☠ УБИТ ВТОРЫМ ИГРОКОМ (Канон сломан!)", jinwooPower: 0 };
      var tl = SL.data.canonTimeline || [];
      if (!tl.length) return { jinwooStatus: "Пробуждается в тени", jinwooPower: 12 };
      var d = s ? (s.day || 1) : 1;

      // Находим текущую и следующую веху для плавной ежедневной прокачки (растёт КАЖДЫЙ день!)
      var cur = tl[0], next = null;
      for (var i = 0; i < tl.length; i++) {
        if (d >= tl[i].day) {
          cur = tl[i];
          next = tl[i + 1] || null;
        } else {
          break;
        }
      }

      var basePow = cur.jinwooPower || 12;
      if (next && next.day > cur.day) {
        var frac = Math.max(0, Math.min(1, (d - cur.day) / (next.day - cur.day)));
        basePow = Math.round(basePow + ((next.jinwooPower || basePow) - basePow) * frac);
      } else if (d > cur.day) {
        // После 720-го дня продолжает качаться на Внешних Разломах!
        basePow = Math.round(basePow + (d - cur.day) * 2800);
      }

      // Если Джин-Ву уже пробудил Систему (День ≥ 18 в новом календаре), он растёт как настоящий Игрок-соперник!
      if (s && d >= 18 && !_jwPowGuard && SL.core.state.getPersonalPowerRating) {
        _jwPowGuard = true;
        try {
          var myP = SL.core.state.getPersonalPowerRating();
          var rivalFloor = Math.round(myP * (d >= 112 ? 1.35 : 1.12)) + d * 45;
          if (rivalFloor > basePow) basePow = rivalFloor;
        } finally {
          _jwPowGuard = false;
        }
      }

      return {
        jinwooStatus: cur.jinwooStatus || "Проходит квесты Системы",
        jinwooPower: basePow,
        hiddenRank: getHiddenRankLabel(basePow)
      };
    };

    // Обновляем боевые характеристики Джин-Ву под его истинную ×10 мощь!
    var origSnapJw141 = SL.core.world.getHunterSnapshot;
    SL.core.world.getHunterSnapshot = function(h) {
      var snap = origSnapJw141.call(this, h);
      var s = SL.core.state.run;
      if (h && h.isJinWoo && s && !s.jinwooDead) {
        var jw = this.getCurrentJinWoo();
        var pow = Math.max(12, jw.jinwooPower || 12);
        snap.power = pow;
        snap.officialRank = s.day >= 182 ? "S" : "E";
        snap.hp = Math.max(80, Math.round(Math.pow(pow, 0.94) * 5.2));
        snap.atk = Math.max(14, Math.round(Math.pow(pow, 0.80) * 1.45));
        snap.def = Math.max(4, Math.round(Math.pow(pow, 0.78) * 0.68));
        snap.crit = Math.min(48, 12 + Math.floor(Math.log10(Math.max(10, pow)) * 8));
        snap.gold = Math.min(250000, Math.max(80, Math.round(pow * 1.4)));
        snap.won = Math.min(80000000, Math.max(50000, Math.round(pow * 450)));
        snap.exp = Math.min(50000, Math.max(50, Math.round(pow * 0.4)));
        snap.bio = jw.jinwooStatus + " [Игрок • Скрытая мощь: " + jw.hiddenRank + "]. " + (h.bio || "");
      }
      return snap;
    };
  }

  // 5. ВЕРСИЯ v1.4.1 (Этап 2/5)
  if (SL.core && SL.core.state) {
    var origMig141 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig141.call(this, raw);
      if (s) s.version = "1.4.1";
      return s;
    };
    SL.core.state.VERSION = "1.4.1";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle141 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle141.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.4.1 (Этап 2/5) • Золотой Магазин ×6, Баланс Охотников/Монстров и Сон Джин-Ву ×10"
      );
    };
  }
})();
