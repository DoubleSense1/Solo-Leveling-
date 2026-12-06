window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 5 • ЭТАП 5.4 (v1.7.3): БОЕВАЯ ХОРЕОГРАФИЯ 60FPS
// Синхронизация пошаговой Боёвки 3.0 с живой Canvas-сценой:
// - Твой ход: рывок со шлейфом и дугой удара / каст и полёт снарядов,
//   мультихит-серии (2–5 вспышек), AOE-волны, столбы хила и вампиризма
// - Ход Отряда: выбегание авангарда, залп магов/стрелков с тыла, луч целителя
// - Ход Врагов и Свиты: бафф Шамана, щит Стража, луч Лекаря, выстрел Налётчика,
//   выпад/ульта Босса и эффектное Парирование с искрами и контрударом!
// - Плавающие цифры урона, критов, хила и статусов прямо над модельками на Canvas!
// ==========================================
SL.core.combatChoreo173 = {
  _timers: [],
  _lastMeta: null, // { action, skillId, targetId, isMagic, isAoe, hits, color }

  fx: {
    shake: 0,
    dimAlpha: 0,
    redFlash: 0,
    hero: { anim: "idle", t: 0, dur: 0.4, xOff: 0, yOff: 0, fromX: 0, toX: 0, hitFlash: 0, afterimages: [] },
    allies: {},  // { [id]: { anim, t, dur, xOff, fromX, toX, hitFlash } }
    enemies: {}, // { boss: {...}, [minionId]: {...} }
    slashes: [],
    projectiles: [],
    beams: [],
    waves: [],
    particles: [],
    pops: []
  },

  coords: {
    hero: { x: 110, y: 170 },
    boss: { x: 262, y: 170 },
    allies: {},
    minions: {},
    horde: []
  },

  addTimer: function(t) {
    this._timers.push(t);
    return t;
  },

  resetFX: function() {
    if (this._timers.length) {
      this._timers.forEach(function(id) { clearTimeout(id); });
      this._timers = [];
    }
    var fx = this.fx;
    fx.shake = 0; fx.dimAlpha = 0; fx.redFlash = 0;
    fx.hero = { anim: "idle", t: 0, dur: 0.4, xOff: 0, yOff: 0, fromX: 0, toX: 0, hitFlash: 0, afterimages: [] };
    fx.allies = {};
    fx.enemies = {};
    fx.slashes = [];
    fx.projectiles = [];
    fx.beams = [];
    fx.waves = [];
    fx.particles = [];
    fx.pops = [];
  },

  getAllyAnim: function(id) {
    if (!this.fx.allies[id]) {
      this.fx.allies[id] = { anim: "idle", t: 0, dur: 0.35, xOff: 0, fromX: 0, toX: 0, hitFlash: 0 };
    }
    return this.fx.allies[id];
  },

  getEnemyAnim: function(id) {
    var k = id || "boss";
    if (!this.fx.enemies[k]) {
      this.fx.enemies[k] = { anim: "idle", t: 0, dur: 0.35, xOff: 0, fromX: 0, toX: 0, hitFlash: 0 };
    }
    return this.fx.enemies[k];
  },

  getTargetXY: function(targetId) {
    if (targetId && targetId !== "boss" && this.coords.minions[targetId]) {
      return this.coords.minions[targetId];
    }
    return this.coords.boss || { x: 262, y: 170 };
  },

  // === СПАВНЕРЫ 60FPS СПЕЦЭФФЕКТОВ ===
  spawnSparks: function(x, y, col, cnt, spread, grav) {
    for (var i = 0; i < cnt; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = (spread || 75) * (0.3 + Math.random() * 0.9);
      this.fx.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 24,
        sz: 2 + Math.random() * 2.8,
        col: col || "#fde047",
        life: 0.72 + Math.random() * 0.35,
        grav: grav !== undefined ? grav : 130
      });
    }
  },

  spawnSlash: function(x, y, dir, col, big, ang) {
    this.fx.slashes.push({
      x: x, y: y, dir: dir || 1,
      col: col || "#38bdf8",
      r: big ? 38 : 26,
      ang: ang || 0,
      life: 1.0
    });
  },

  spawnProjectile: function(sx, sy, tx, ty, col, kind, big, onHit) {
    this.fx.projectiles.push({
      sx: sx, sy: sy, tx: tx, ty: ty,
      prog: 0, spd: big ? 3.5 : 4.2,
      col: col || "#38bdf8",
      kind: kind || "orb",
      big: !!big,
      onHit: onHit || null
    });
  },

  spawnBeam: function(x, y, col, w) {
    this.fx.beams.push({ x: x, y: y, col: col || "#4ade80", w: w || 22, life: 1.0 });
  },

  spawnWave: function(x, y, maxR, col) {
    this.fx.waves.push({ x: x, y: y, r: 6, maxR: maxR || 56, col: col || "#fde047", life: 1.0 });
  },

  spawnPop: function(x, y, text, col, big, sub) {
    var clampedX = Math.max(46, Math.min(314, x));
    var clampedY = Math.max(26, Math.min(182, y));
    this.fx.pops.push({
      x: clampedX + (Math.random() - 0.5) * 14,
      y: clampedY,
      text: text,
      sub: sub || "",
      col: col || "#ffffff",
      big: !!big,
      life: 1.15
    });
  },

  // === СПЕКТР ЦВЕТА ПО ШКОЛЕ НАВЫКА ===
  getSkillColor: function(sk) {
    if (!sk) return "#38bdf8";
    var t = ((sk.school || "") + " " + (sk.name || "") + " " + (sk.desc || "")).toLowerCase();
    if (/огон|плам|пепел|лавов|солн|дракон/.test(t)) return "#f97316";
    if (/лёд|лед|мороз|холод|крио|снег/.test(t)) return "#38bdf8";
    if (/молн|гром|шок|шторм|энерг/.test(t)) return "#fde047";
    if (/тен|тьм|бездн|мрак|некро|проклят|кров/.test(t)) return "#c084fc";
    if (/свет|исцел|жизн|свят|леч/.test(t)) return "#4ade80";
    if (/яд|токсин|кислот|чум/.test(t)) return "#84cc16";
    return sk.rank === "SS" ? "#fde047" : "#60a5fa";
  },

  // === 1. ХОРЕОГРАФИЯ ХОДА ГЕРОЯ ===
  playHeroBeat: function(s, c, cap) {
    var self = this, fx = this.fx;
    var hPos = this.coords.hero;
    var tId = cap.targetId || "boss";
    var tPos = this.getTargetXY(tId);
    var eAnim = this.getEnemyAnim(tId);
    var meta = cap.choreoMeta || {};
    var spdM = (SL.core.combat3 && SL.core.combat3.getSpeed && SL.core.combat3.getSpeed() === 2) ? 0.55 : 1.0;
    var ms = function(v) { return Math.max(20, Math.round(v * spdM)); };

    // А) Лечение / Зелье (без урона по врагу)
    if (cap.playerDmg <= 0 && cap.playerHeal > 0) {
      fx.hero.anim = "cast"; fx.hero.t = 0; fx.hero.dur = 0.45 * spdM;
      this.spawnBeam(hPos.x, hPos.y, "#4ade80", 26);
      this.spawnSparks(hPos.x, hPos.y - 26, "#6ee7b7", 14, 60, -40);
      this.spawnPop(hPos.x, hPos.y - 68, "✚ +" + cap.playerHeal.toLocaleString("ru-RU"), "#4ade80", true);
      return;
    }

    // Б) Парирование / Защитная стойка / Уклонение
    if (cap.playerDmg <= 0 && (cap.guardBeforeEnemy || cap.shieldBeforeEnemy > 0 || cap.dodgeBeforeEnemy)) {
      fx.hero.anim = "parry"; fx.hero.t = 0; fx.hero.dur = 0.55 * spdM;
      var sCol = cap.dodgeBeforeEnemy ? "#bae6fd" : "#38bdf8";
      this.spawnWave(hPos.x, hPos.y - 26, 44, sCol);
      this.spawnSparks(hPos.x, hPos.y - 26, sCol, 10, 55, 20);
      var lbl = cap.dodgeBeforeEnemy ? "💨 УКЛОН ГОТОВ" : "🛡 ПАРИРОВАНИЕ";
      this.spawnPop(hPos.x, hPos.y - 68, lbl, sCol, true);
      return;
    }

    if (cap.playerDmg <= 0) return;

    // В) Атака или Навык с уроном!
    var hVis = (SL.core.combatModels171 && SL.core.combatModels171.detectHeroVisual)
      ? SL.core.combatModels171.detectHeroVisual(s, c)
      : { roleKey: "fighter", weaponStyle: "sword", auraCol: "#38bdf8" };
    var isRanged = !!(meta.isMagic || hVis.weaponStyle === "staff" || hVis.weaponStyle === "bow" || hVis.roleKey === "mage" || hVis.roleKey === "ranger");
    var col = meta.color || hVis.auraCol || "#38bdf8";
    var hits = Math.max(1, Math.min(5, meta.hits || (cap.isCritPlayer ? 2 : 1)));
    var isBig = !!(cap.isCritPlayer || meta.isSS || meta.action === "surge" || meta.isAoe);

    if (isBig) fx.dimAlpha = Math.max(fx.dimAlpha, 0.36);

    function impactOnce(hitIdx, isLast) {
      eAnim.anim = "hit"; eAnim.t = 0; eAnim.dur = 0.24 * spdM;
      eAnim.hitFlash = 1.0;
      self.spawnSlash(tPos.x, tPos.y - 28, 1, cap.isCritPlayer ? "#fde047" : col, isBig, (hitIdx - (hits - 1) / 2) * 0.48);
      self.spawnSparks(tPos.x, tPos.y - 28, cap.isCritPlayer ? "#fde047" : col, isBig ? 14 : 8, isBig ? 95 : 65);
      fx.shake = Math.max(fx.shake, isBig ? 8 : 4);

      if (isLast) {
        if (meta.isAoe || meta.action === "surge") {
          self.spawnWave(tPos.x, tPos.y - 26, 86, col);
          // Сплеш-искры по всем остальным врагам/орде
          Object.keys(self.coords.minions).forEach(function(mid) {
            if (mid === tId) return;
            var mp = self.coords.minions[mid];
            self.spawnSparks(mp.x, mp.y - 24, col, 6, 55);
            self.getEnemyAnim(mid).hitFlash = 0.85;
          });
        }
        var dTxt = (cap.isCritPlayer ? "💥 КРИТ -" : "⚔️ -") + cap.playerDmg.toLocaleString("ru-RU");
        self.spawnPop(tPos.x, tPos.y - 66, dTxt, cap.isCritPlayer ? "#fde047" : "#f8fafc", cap.isCritPlayer || isBig, meta.skillName ? meta.skillName.slice(0, 20) : "");
      }
    }

    if (isRanged) {
      fx.hero.anim = "cast"; fx.hero.t = 0; fx.hero.dur = 0.42 * spdM;
      this.spawnWave(hPos.x, hPos.y - 6, 32, col);
      var projCnt = Math.min(4, hits);
      for (var p = 0; p < projCnt; p++) {
        (function(idxP) {
          self.addTimer(setTimeout(function() {
            self.spawnProjectile(
              hPos.x + 18, hPos.y - 34 + (idxP - (projCnt - 1) / 2) * 8,
              tPos.x, tPos.y - 28,
              col, hVis.weaponStyle === "bow" ? "arrow" : "orb", isBig,
              function() { impactOnce(idxP, idxP === projCnt - 1); }
            );
          }, ms(idxP * 90)));
        })(p);
      }
    } else {
      // Ближний бой: динамичный рывок к цели -> удар(ы) -> возврат в строй!
      var dashDist = Math.max(40, (tPos.x - hPos.x) - 44);
      fx.hero.anim = "dash"; fx.hero.t = 0; fx.hero.dur = 0.16 * spdM;
      fx.hero.fromX = 0; fx.hero.toX = dashDist;

      this.addTimer(setTimeout(function() {
        for (var h = 0; h < hits; h++) {
          (function(hIdx) {
            self.addTimer(setTimeout(function() {
              fx.hero.anim = "strike"; fx.hero.t = 0; fx.hero.dur = 0.18 * spdM;
              fx.hero.xOff = dashDist;
              impactOnce(hIdx, hIdx === hits - 1);
            }, ms(hIdx * 105)));
          })(h);
        }
        self.addTimer(setTimeout(function() {
          fx.hero.anim = "return"; fx.hero.t = 0; fx.hero.dur = 0.18 * spdM;
          fx.hero.fromX = dashDist; fx.hero.toX = 0;
        }, ms(hits * 105 + 110)));
      }, ms(150)));
    }
  },

  // === 1Б. ВАМПИРИЗМ (КРАСНЫЕ СФЕРЫ ОТ ВРАГА К ГЕРОЮ) ===
  playLifestealBeat: function(cap) {
    var hPos = this.coords.hero;
    var tPos = this.getTargetXY(cap.targetId || "boss");
    var self = this;
    for (var i = 0; i < 3; i++) {
      (function(idx) {
        self.addTimer(setTimeout(function() {
          self.spawnProjectile(tPos.x, tPos.y - 26, hPos.x, hPos.y - 28, "#f43f5e", "orb", false, idx === 2 ? function() {
            self.spawnSparks(hPos.x, hPos.y - 28, "#4ade80", 8, 50, -30);
            self.spawnPop(hPos.x, hPos.y - 76, "🩸 +" + cap.playerLifesteal.toLocaleString("ru-RU"), "#4ade80", false);
          } : null);
        }, idx * 65));
      })(i);
    }
  },

  // === 2. ХОРЕОГРАФИЯ ЗАЛПА ОТРЯДА ===
  playAlliesBeat: function(s, c, cap) {
    var self = this;
    var tId = cap.targetId || "boss";
    var tPos = this.getTargetXY(tId);
    var hPos = this.coords.hero;
    var eAnim = this.getEnemyAnim(tId);
    var spdM = (SL.core.combat3 && SL.core.combat3.getSpeed && SL.core.combat3.getSpeed() === 2) ? 0.55 : 1.0;
    var ms = function(v) { return Math.max(20, Math.round(v * spdM)); };

    var allies = (c.mode === "gate" && SL.core.combat.getActiveAllies)
      ? SL.core.combat.getActiveAllies().filter(function(m) { return !(m.dyingTurns > 0); }) : [];

    allies.slice(0, 6).forEach(function(m, idx) {
      var aPos = self.coords.allies[m.id];
      if (!aPos) return;
      var aAnim = self.getAllyAnim(m.id);
      var rk = m.roleKey || "fighter";

      if (rk === "healer" && cap.alliesHeal > 0) {
        aAnim.anim = "cast"; aAnim.t = 0; aAnim.dur = 0.4 * spdM;
        self.spawnBeam(hPos.x, hPos.y, "#4ade80", 22);
        self.spawnPop(hPos.x, hPos.y - 74, "✚ +" + cap.alliesHeal.toLocaleString("ru-RU"), "#4ade80", false);
        return;
      }

      if (cap.alliesDmg <= 0) return;

      self.addTimer(setTimeout(function() {
        if (rk === "mage" || rk === "ranger" || rk === "scout" || rk === "healer") {
          aAnim.anim = "cast"; aAnim.t = 0; aAnim.dur = 0.35 * spdM;
          var pCol = rk === "mage" ? "#c084fc" : (rk === "ranger" ? "#34d399" : "#38bdf8");
          self.spawnProjectile(aPos.x + 12, aPos.y - 24, tPos.x, tPos.y - 26, pCol, rk === "ranger" ? "arrow" : "orb", false, function() {
            eAnim.hitFlash = 0.85;
            self.spawnSparks(tPos.x, tPos.y - 26, pCol, 6, 60);
          });
        } else {
          var dist = Math.max(24, (tPos.x - aPos.x) - 54);
          aAnim.anim = "dash"; aAnim.t = 0; aAnim.dur = 0.16 * spdM;
          aAnim.fromX = 0; aAnim.toX = dist;
          self.addTimer(setTimeout(function() {
            aAnim.anim = "strike"; aAnim.t = 0; aAnim.dur = 0.18 * spdM;
            aAnim.xOff = dist;
            eAnim.hitFlash = 0.85;
            self.spawnSlash(tPos.x, tPos.y - 26, 1, "#38bdf8", false, (idx - 1) * 0.4);
            self.spawnSparks(tPos.x, tPos.y - 26, "#38bdf8", 6, 65);
            self.addTimer(setTimeout(function() {
              aAnim.anim = "return"; aAnim.t = 0; aAnim.dur = 0.18 * spdM;
              aAnim.fromX = dist; aAnim.toX = 0;
            }, ms(150)));
          }, ms(150)));
        }
      }, ms(idx * 55)));
    });

    if (cap.alliesDmg > 0) {
      this.addTimer(setTimeout(function() {
        self.fx.shake = Math.max(self.fx.shake, 4.5);
        self.spawnPop(tPos.x, tPos.y - 78, "👥 -" + cap.alliesDmg.toLocaleString("ru-RU"), "#7dd3fc", true);
      }, ms(190)));
    }
  },

  // === 3. ХОРЕОГРАФИЯ ОТВЕТНОГО ХОДА ВРАГА И СВИТЫ ===
  playEnemyBeat: function(s, c, cap) {
    var self = this, fx = this.fx;
    var hPos = this.coords.hero;
    var bPos = this.coords.boss;
    var bAnim = this.getEnemyAnim("boss");
    var spdM = (SL.core.combat3 && SL.core.combat3.getSpeed && SL.core.combat3.getSpeed() === 2) ? 0.55 : 1.0;
    var ms = function(v) { return Math.max(20, Math.round(v * spdM)); };

    // 3а. Эффекты живой Свиты Босса (Шаман / Лекарь / Страж / Налётчик)!
    var sb = c && c.sb ? c.sb : null;
    if (sb && Array.isArray(sb.minions)) {
      sb.minions.forEach(function(mn) {
        if (!mn.alive || mn.stunned) return;
        var mp = self.coords.minions[mn.id];
        if (!mp) return;
        if (mn.role === "healer") {
          self.spawnBeam(bPos.x, bPos.y, "#34d399", 20);
          self.spawnPop(bPos.x, bPos.y - 68, "✚ Хил Босса", "#4ade80", false);
        } else if (mn.role === "buffer") {
          self.spawnWave(bPos.x, bPos.y - 24, 52, "#c084fc");
          self.spawnPop(mp.x, mp.y - 54, "🧙 Гимн!", "#e879f9", false);
        } else if (mn.role === "tank") {
          self.spawnWave(bPos.x, bPos.y - 24, 48, "#38bdf8");
        } else {
          self.spawnProjectile(mp.x - 10, mp.y - 22, hPos.x, hPos.y - 28, "#fb7185", "arrow", false);
        }
      });
    }

    // 3б. Если главный враг оглушён
    if (cap.enemyWasStunned) {
      this.spawnSparks(bPos.x, bPos.y - 34, "#7dd3fc", 10, 50, 10);
      this.spawnPop(bPos.x, bPos.y - 70, "❄️ ОГЛУШЁН!", "#7dd3fc", true);
      return;
    }

    // 3в. Удар главного врага / Босса / Монарха / Соперника PvP
    var e = c ? c.enemy : null;
    var isUlt = !!cap.enemyWasCharging;
    var isRangedEnemy = !!(e && (c.isMonarch || /маг|лич|шаман|стрел|лучн|дракон|архитектор|апостол|йогмунт|силлад|каргалган/.test(String(e.name || "").toLowerCase())));
    var eCol = isUlt ? "#f43f5e" : "#fb7185";

    function onHeroHit() {
      if (cap.enemyDmg > 0) {
        fx.hero.anim = "hit"; fx.hero.t = 0; fx.hero.dur = 0.28 * spdM;
        fx.hero.hitFlash = 1.0;
        fx.redFlash = isUlt ? 0.55 : 0.30;
        fx.shake = Math.max(fx.shake, isUlt ? 10 : 5.5);
        self.spawnSlash(hPos.x, hPos.y - 28, -1, eCol, isUlt, 0.2);
        self.spawnSparks(hPos.x, hPos.y - 28, eCol, isUlt ? 18 : 10, isUlt ? 105 : 70);
        if (isUlt) self.spawnWave(hPos.x, hPos.y - 26, 68, "#f43f5e");
        self.spawnPop(hPos.x, hPos.y - 68, (isUlt ? "🔥 -" : "-") + cap.enemyDmg.toLocaleString("ru-RU"), "#fb7185", isUlt || cap.enemyDmg >= s.maxHp * 0.2);
      } else {
        // Парирование / Уклонение / Щит поглотил всё!
        fx.hero.anim = "parry"; fx.hero.t = 0; fx.hero.dur = 0.38 * spdM;
        self.spawnWave(hPos.x + 10, hPos.y - 28, 42, "#fde047");
        self.spawnSparks(hPos.x + 12, hPos.y - 28, "#fde047", 14, 85);
        var pLbl = (cap.guardBeforeEnemy || cap.shieldBeforeEnemy > 0) ? "🛡 ПАРИРОВАНО!" : "💨 УКЛОН!";
        self.spawnPop(hPos.x, hPos.y - 68, pLbl, "#fde047", true);
      }
    }

    if (isRangedEnemy) {
      bAnim.anim = "cast"; bAnim.t = 0; bAnim.dur = 0.36 * spdM;
      this.spawnProjectile(bPos.x - 16, bPos.y - 30, hPos.x, hPos.y - 28, eCol, "orb", isUlt, onHeroHit);
    } else {
      var distL = -Math.max(40, (bPos.x - hPos.x) - 48);
      bAnim.anim = "dash"; bAnim.t = 0; bAnim.dur = 0.17 * spdM;
      bAnim.fromX = 0; bAnim.toX = distL;
      this.addTimer(setTimeout(function() {
        bAnim.anim = "strike"; bAnim.t = 0; bAnim.dur = 0.2 * spdM;
        bAnim.xOff = distL;
        onHeroHit();
        self.addTimer(setTimeout(function() {
          bAnim.anim = "return"; bAnim.t = 0; bAnim.dur = 0.18 * spdM;
          bAnim.fromX = distL; bAnim.toX = 0;
        }, ms(170)));
      }, ms(160)));
    }
  },

  // === ОБНОВЛЕНИЕ 60FPS ФИЗИКИ ВСЕХ ЭФФЕКТОВ И СУСТАВОВ ===
  stepFX: function(dt) {
    var fx = this.fx;
    if (fx.shake > 0) fx.shake = Math.max(0, fx.shake - dt * 28);
    if (fx.dimAlpha > 0) fx.dimAlpha = Math.max(0, fx.dimAlpha - dt * 1.1);
    if (fx.redFlash > 0) fx.redFlash = Math.max(0, fx.redFlash - dt * 2.2);

    function stepUnitState(u, recordAfterimage, basePos) {
      if (!u) return;
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt * 4.5);
      if (u.anim !== "idle") {
        u.t += dt;
        var pr = Math.min(1, u.t / Math.max(0.04, u.dur || 0.3));
        if (u.anim === "dash" || u.anim === "return") {
          var ease = 1 - Math.pow(1 - pr, 3);
          u.xOff = u.fromX + (u.toX - u.fromX) * ease;
          if (recordAfterimage && u.anim === "dash" && basePos && Math.random() < 0.65) {
            u.afterimages.push({ x: basePos.x + u.xOff, y: basePos.y, alpha: 0.48 });
          }
        }
        if (pr >= 1) {
          if (u.anim === "return") u.xOff = 0;
          if (u.anim !== "dash") u.anim = "idle";
        }
      } else {
        u.xOff *= Math.pow(0.05, dt);
      }
      if (u.afterimages) {
        for (var i = u.afterimages.length - 1; i >= 0; i--) {
          u.afterimages[i].alpha -= dt * 2.6;
          if (u.afterimages[i].alpha <= 0) u.afterimages.splice(i, 1);
        }
      }
    }

    stepUnitState(fx.hero, true, this.coords.hero);
    Object.keys(fx.allies).forEach(function(k) { stepUnitState(fx.allies[k], false); });
    Object.keys(fx.enemies).forEach(function(k) { stepUnitState(fx.enemies[k], false); });

    for (var p = fx.projectiles.length - 1; p >= 0; p--) {
      var pj = fx.projectiles[p];
      pj.prog += dt * pj.spd;
      var cx = pj.sx + (pj.tx - pj.sx) * Math.min(1, pj.prog);
      var cy = pj.sy + (pj.ty - pj.sy) * Math.min(1, pj.prog);
      if (Math.random() < 0.72) {
        fx.particles.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, sz: pj.big ? 3.2 : 2, col: pj.col, life: 0.38, grav: 0 });
      }
      if (pj.prog >= 1) {
        var cb = pj.onHit;
        fx.projectiles.splice(p, 1);
        if (typeof cb === "function") cb();
      }
    }

    for (var s = fx.slashes.length - 1; s >= 0; s--) { fx.slashes[s].life -= dt * 4.4; if (fx.slashes[s].life <= 0) fx.slashes.splice(s, 1); }
    for (var b = fx.beams.length - 1; b >= 0; b--) { fx.beams[b].life -= dt * 1.9; if (fx.beams[b].life <= 0) fx.beams.splice(b, 1); }
    for (var w = fx.waves.length - 1; w >= 0; w--) { var wv = fx.waves[w]; wv.r += (wv.maxR - wv.r) * Math.min(1, dt * 10); wv.life -= dt * 2.5; if (wv.life <= 0) fx.waves.splice(w, 1); }
    for (var pt = fx.particles.length - 1; pt >= 0; pt--) {
      var o = fx.particles[pt];
      o.x += o.vx * dt; o.y += o.vy * dt; o.vy += (o.grav || 0) * dt; o.life -= dt * 1.75;
      if (o.life <= 0) fx.particles.splice(pt, 1);
    }
    for (var po = fx.pops.length - 1; po >= 0; po--) {
      fx.pops[po].y -= 24 * dt; fx.pops[po].life -= dt * 1.05;
      if (fx.pops[po].life <= 0) fx.pops.splice(po, 1);
    }
  },

  // === ОТРИСОВКА СЛОЯ БОЕВЫХ ЭФФЕКТОВ ПОВЕРХ МОДЕЛЕК ===
  drawFXOverlay: function(ctx, W, H) {
    var fx = this.fx;

    // 1. Вертикальные лучи лечения / баффов
    fx.beams.forEach(function(bm) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, bm.life * 0.62);
      var g = ctx.createLinearGradient(bm.x - bm.w / 2, 0, bm.x + bm.w / 2, 0);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, bm.col); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(bm.x - bm.w / 2, 0, bm.w, bm.y + 8);
      ctx.restore();
    });

    // 2. Снаряды (заклинания, стрелы, огненные шары)
    fx.projectiles.forEach(function(pj) {
      var px = pj.sx + (pj.tx - pj.sx) * Math.min(1, pj.prog);
      var py = pj.sy + (pj.ty - pj.sy) * Math.min(1, pj.prog);
      ctx.save();
      ctx.shadowColor = pj.col; ctx.shadowBlur = 12;
      if (pj.kind === "arrow") {
        var ang = Math.atan2(pj.ty - pj.sy, pj.tx - pj.sx);
        ctx.translate(px, py); ctx.rotate(ang);
        ctx.strokeStyle = pj.col; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(6, -3); ctx.lineTo(6, 3); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = pj.col;
        ctx.beginPath(); ctx.arc(px, py, pj.big ? 8.5 : 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(px, py, pj.big ? 3.8 : 2.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // 3. Светящиеся дуги ударов (Arc Slashes)
    fx.slashes.forEach(function(sl) {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.scale(sl.dir, 1);
      ctx.rotate(sl.ang);
      ctx.globalAlpha = Math.max(0, sl.life);
      ctx.shadowColor = sl.col; ctx.shadowBlur = 14;
      ctx.strokeStyle = sl.col; ctx.lineWidth = 5.5 * sl.life; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-8, 0, sl.r, -1.1, 1.05); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2 * sl.life;
      ctx.beginPath(); ctx.arc(-8, 0, sl.r, -0.82, 0.82); ctx.stroke();
      ctx.restore();
    });

    // 4. Ударные кольца и частицы
    fx.waves.forEach(function(wv) {
      ctx.globalAlpha = Math.max(0, wv.life * 0.78);
      ctx.strokeStyle = wv.col; ctx.lineWidth = 3.2 * wv.life;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2); ctx.stroke();
    });
    fx.particles.forEach(function(pt) {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.col;
      ctx.fillRect(pt.x, pt.y, pt.sz, pt.sz);
    });
    ctx.globalAlpha = 1;

    // 5. Красная виньетка попадания по Герою
    if (fx.redFlash > 0) {
      ctx.fillStyle = "rgba(225,29,72," + (fx.redFlash * 0.45).toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    // 6. Цифры урона, критов, хила и статусов прямо над модельками!
    fx.pops.forEach(function(po) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, Math.max(0, po.life * 1.4));
      ctx.textAlign = "center";
      ctx.font = po.big ? "900 14.5px sans-serif" : "900 11.5px sans-serif";
      ctx.fillStyle = "#000"; ctx.fillText(po.text, po.x + 1.2, po.y + 1.2);
      ctx.fillStyle = po.col; ctx.fillText(po.text, po.x, po.y);
      if (po.sub) {
        ctx.font = "800 8.5px sans-serif";
        ctx.fillStyle = "#000"; ctx.fillText(po.sub, po.x + 1, po.y + 12);
        ctx.fillStyle = "#e2e8f0"; ctx.fillText(po.sub, po.x, po.y + 11);
      }
      ctx.restore();
    });
  }
};

// ==========================================
// ПОДКЛЮЧЕНИЕ ХОРЕОГРАФИИ 60FPS К БОЁВКЕ 3.0 И JRPG-СЦЕНЕ (v1.7.3)
// ==========================================
(function() {
  var J = SL.core.combatJRPG;
  var M = SL.core.combatModels171;
  var B = SL.core.combatMonsters172;
  var C = SL.core.combatChoreo173;
  if (!J || !M || !B || !C) return;

  // 1. Захват метаданных действия (тип удара, навык, мультихиты, цель Свиты)
  if (SL.core.combat && SL.core.combat.playerAction) {
    var origAct173 = SL.core.combat.playerAction;
    SL.core.combat.playerAction = function(action, skillId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var sk = (action === "skill" && skillId && SL.core.state.findSkill) ? SL.core.state.findSkill(skillId) : null;
      var ef = (sk && sk.effect) ? sk.effect : {};
      var minTgt = (c && SL.core.combatSquadBoss) ? SL.core.combatSquadBoss.getActiveMinionTarget(c) : null;
      C._lastMeta = {
        action: action,
        skillId: skillId || null,
        skillName: sk ? sk.name : (action === "surge" ? "Вихрь Маны" : ""),
        targetId: minTgt ? minTgt.id : "boss",
        isMagic: !!(ef.ignoreArmor || ef.stat === "int" || action === "surge"),
        isAoe: !!(ef.aoe || ef.hordeMult || action === "surge" || (SL.core.retinue153 && SL.core.retinue153.isAoeAction(action, skillId))),
        isSS: !!(sk && (sk.rank === "SS" || ef.ssSpecial || ef.evoSpecial)),
        hits: (ef.hits && ef.hits > 1) ? ef.hits : (action === "surge" ? 3 : 1),
        color: sk ? C.getSkillColor(sk) : (action === "surge" ? "#c084fc" : null)
      };
      if (SL.core.combat3 && SL.core.combat3._cap) {
        SL.core.combat3._cap.choreoMeta = C._lastMeta;
      }
      return origAct173.call(this, action, skillId);
    };
  }

  // 2. Улучшаем beginCapture & finishAndPlay в combat_v3.js:
  //    - Корректный старт HP выбранного миньона Свиты
  //    - Живой запуск фаз хореографии на Canvas синхронно с тикером и полосками HP!
  if (SL.core.combat3) {
    var origBeg173 = SL.core.combat3.beginCapture;
    SL.core.combat3.beginCapture = function(s, c, actionLabel) {
      var cap = origBeg173.call(this, s, c, actionLabel);
      if (cap && c && SL.core.combatSquadBoss) {
        var mt = SL.core.combatSquadBoss.getActiveMinionTarget(c);
        if (mt) {
          cap.targetId = mt.id;
          cap.eName = mt.name;
          cap.eMaxHp = Math.max(1, mt.maxHp);
          cap.eHpStart = Math.max(0, mt.hp);
        } else {
          cap.targetId = "boss";
        }
      }
      if (cap && C._lastMeta) cap.choreoMeta = C._lastMeta;
      return cap;
    };

    // Подавляем дублирующие DOM-попапы когда открыта наша 60fps Canvas-сцена (все цифры рисуются прямо на Canvas!)
    var origPop173 = SL.core.combat3.spawnPopup;
    SL.core.combat3.spawnPopup = function(text, subText, cls, zone) {
      if (document.getElementById("jrpg-stage-cv")) return;
      return origPop173.call(this, text, subText, cls, zone);
    };

    var origFin173 = SL.core.combat3.finishAndPlay;
    SL.core.combat3.finishAndPlay = function(s, c, origRenderFn) {
      var capSnap = this._cap ? Object.assign({}, this._cap) : null;
      if (capSnap && !capSnap.choreoMeta) capSnap.choreoMeta = C._lastMeta;
      var ret = origFin173.call(this, s, c, origRenderFn);

      if (capSnap && document.getElementById("jrpg-stage-cv")) {
        var self3 = this;
        var hasP = (capSnap.playerDmg > 0 || capSnap.playerHeal > 0 || capSnap.guardBeforeEnemy || capSnap.shieldBeforeEnemy > 0 || capSnap.dodgeBeforeEnemy);
        var delayAcc = 0;

        if (hasP) {
          delayAcc += 40;
          C.addTimer(setTimeout(function() { C.playHeroBeat(s, c, capSnap); }, delayAcc));
        }
        if (capSnap.playerLifesteal > 0) {
          delayAcc += self3.stepMs(360);
          C.addTimer(setTimeout(function() { C.playLifestealBeat(capSnap); }, delayAcc));
        }
        if (capSnap.alliesDmg > 0 || capSnap.alliesHeal > 0) {
          delayAcc += self3.stepMs(capSnap.alliesDmg > 0 ? 520 : 420);
          C.addTimer(setTimeout(function() { C.playAlliesBeat(s, c, capSnap); }, delayAcc));
        }
        if (capSnap.enemyActed) {
          delayAcc += self3.stepMs(620);
          C.addTimer(setTimeout(function() { C.playEnemyBeat(s, c, capSnap); }, delayAcc));
        }
      }
      C._lastMeta = null;
      return ret;
    };
  }

  // 3. Обновляем 60fps цикл сцены (крутит stepFX каждый кадр!) и drawStage (применяет живые анимации, xOff, hitFlash и FX-оверлей!)
  J.startStageLoop = function() {
    var self = this;
    if (!this._ambient.length) {
      for (var i = 0; i < 24; i++) {
        this._ambient.push({ x: Math.random() * 360, y: Math.random() * 210, vy: -8 - Math.random() * 14, sz: 1.2 + Math.random() * 2, a: 0.25 + Math.random() * 0.55 });
      }
    }
    if (this._raf) cancelAnimationFrame(this._raf);
    var lastT = performance.now();
    function loop(now) {
      var cv = document.getElementById("jrpg-stage-cv");
      if (!cv || SL.core.state.screen !== "combat") {
        self._raf = null;
        return;
      }
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      self._t += dt;
      self._ambient.forEach(function(a) {
        a.y += a.vy * dt;
        if (a.y < -4) { a.y = 212; a.x = Math.random() * 360; }
      });
      C.stepFX(dt);
      self.drawStage(cv);
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  };

  J.drawStage = function(cv) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var fy = Math.round(H * 0.58);
    var bd = B.resolveBackdrop(s, c, e);
    var fx = C.fx;
    this._hitBoxes = [];
    C.coords.allies = {};
    C.coords.minions = {};

    ctx.save();
    if (fx.shake > 0) {
      ctx.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
    }

    // 1. Фон биома + атмосферные частицы
    B.drawBackdrop(ctx, W, H, fy, bd, this._t);
    this._ambient.forEach(function(a) {
      ctx.globalAlpha = a.a; ctx.fillStyle = bd.part;
      if (bd.id === "b_ice_wastes" || bd.id === "b_sunken_ruins") {
        ctx.beginPath(); ctx.arc(a.x, a.y, a.sz, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(a.x, a.y, a.sz, a.sz);
      }
    });
    ctx.globalAlpha = 1;

    if (fx.dimAlpha > 0) {
      ctx.fillStyle = "rgba(2,6,23," + fx.dimAlpha.toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    var drawQueue = [];
    var self = this;

    // 2. ЛЕВАЯ СТОРОНА: ОТРЯД + ГЕРОЙ (С ЖИВЫМИ xOff, anim, hitFlash, afterimages!)
    var allies = (c.mode === "gate" && SL.core.combat.getSquad)
      ? SL.core.combat.getSquad().filter(function(m) { return m.alive !== false && !m.fled; }) : [];
    var frontAllies = allies.filter(function(m) { return m.line === "vanguard" || m.roleKey === "tank" || m.roleKey === "fighter"; });
    var rearAllies = allies.filter(function(m) { return frontAllies.indexOf(m) === -1; });

    rearAllies.slice(0, 4).forEach(function(m, idx) {
      var rx = 28 + (idx % 2) * 24, ry = fy + 22 + idx * 17;
      var prof = M.getAllyProfile(m);
      var aa = C.getAllyAnim(m.id);
      C.coords.allies[m.id] = { x: rx, y: ry };
      drawQueue.push({
        y: ry,
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: rx + aa.xOff, y: ry, scale: 0.60 * prof.scale, facing: 1,
            roleKey: prof.roleKey, rank: prof.rank, pal: prof.pal, auraCol: prof.auraCol,
            label: m.name.split(" ")[0], hpPct: Math.round((m.hp / Math.max(1, m.maxHp)) * 100),
            t: self._t, dying: m.dyingTurns > 0, anim: aa.anim,
            animProg: aa.dur > 0 ? (aa.t / aa.dur) : 0, hitFlash: aa.hitFlash
          });
        }
      });
      self._hitBoxes.push({ kind: "ally", id: m.id, x: rx, y: ry - 18, r: 22, dying: m.dyingTurns > 0 });
    });

    frontAllies.slice(0, 4).forEach(function(m, idx) {
      var fxX = 76 + (idx % 2) * 20, fyP = fy + 26 + idx * 18;
      var prof = M.getAllyProfile(m);
      var aa = C.getAllyAnim(m.id);
      C.coords.allies[m.id] = { x: fxX, y: fyP };
      drawQueue.push({
        y: fyP,
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: fxX + aa.xOff, y: fyP, scale: 0.67 * prof.scale, facing: 1,
            roleKey: prof.roleKey, rank: prof.rank, pal: prof.pal, auraCol: prof.auraCol,
            label: m.name.split(" ")[0], hpPct: Math.round((m.hp / Math.max(1, m.maxHp)) * 100),
            t: self._t, dying: m.dyingTurns > 0, anim: aa.anim,
            animProg: aa.dur > 0 ? (aa.t / aa.dur) : 0, hitFlash: aa.hitFlash
          });
        }
      });
      self._hitBoxes.push({ kind: "ally", id: m.id, x: fxX, y: fyP - 20, r: 24, dying: m.dyingTurns > 0 });
    });

    var hVis = M.detectHeroVisual(s, c);
    var heroX = allies.length > 0 ? (c.playerLine === "rear" ? 62 : 122) : 102;
    var heroY = fy + 56;
    C.coords.hero = { x: heroX, y: heroY };
    var ha = fx.hero;
    var heroAnim = ha.anim !== "idle" ? ha.anim : (c.guarding ? "parry" : "idle");
    var heroShield = (c.shieldPct > 0 || c.guarding || (c.arcaneBarrier > 0));
    var standObj = (SL.core.standsForms && SL.core.standsForms.getEquippedStand) ? SL.core.standsForms.getEquippedStand(s) : null;
    var cloneCnt = (c.sf && c.sf.clones && c.sf.clones.count > 0 && c.sf.clones.hp > 0) ? Math.min(3, c.sf.clones.count) : 0;

    drawQueue.push({
      y: heroY + (ha.anim === "dash" || ha.anim === "strike" ? 12 : 0),
      draw: function() {
        // Послеобразы рывка Героя!
        (ha.afterimages || []).forEach(function(ai) {
          M.drawSkeletalUnit(ctx, {
            x: ai.x, y: ai.y, scale: 0.88, facing: 1,
            roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
            auraCol: hVis.auraCol, t: self._t, alpha: ai.alpha * 0.45, anim: "dash"
          });
        });
        for (var cl = 0; cl < cloneCnt; cl++) {
          M.drawSkeletalUnit(ctx, {
            x: heroX + ha.xOff * 0.7 - 18 - cl * 11, y: heroY - 6 + cl * 5, scale: 0.72, facing: 1,
            roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
            auraCol: "#c084fc", t: self._t + cl, alpha: 0.42, anim: heroAnim
          });
        }
        if (standObj) M.drawStandAuraBehindHero(ctx, heroX + ha.xOff, heroY, standObj, self._t);
        M.drawSkeletalUnit(ctx, {
          x: heroX + ha.xOff, y: heroY + ha.yOff, scale: 0.88, facing: 1,
          roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
          auraCol: hVis.auraCol, label: s.name.split(" ")[0], hpPct: Math.round((s.hp / Math.max(1, s.maxHp)) * 100),
          t: self._t, shield: heroShield, isShadow: hVis.isShadow,
          anim: heroAnim, animProg: ha.dur > 0 ? (ha.t / ha.dur) : 0, hitFlash: ha.hitFlash
        });
      }
    });

    // 3. ПРАВАЯ СТОРОНА: ВРАГИ (ЛЮДИ / МОНСТРЫ / ОРДЫ / СВИТА) С ЖИВЫМИ АНИМАЦИЯМИ!
    var sb = c.sb || null;
    var aliveMinions = (sb && Array.isArray(sb.minions)) ? sb.minions.filter(function(m) { return m.alive; }) : [];
    var tgtId = sb ? (sb.targetId || "boss") : "boss";
    var ba = C.getEnemyAnim("boss");

    if (M.isHumanEnemy(s, c, e) && !e.isHorde) {
      var eProf = M.inferHumanEnemyProfile(s, c, e);
      var ex = 258, ey = fy + 56;
      C.coords.boss = { x: ex, y: ey };
      drawQueue.push({
        y: ey + (ba.anim === "dash" || ba.anim === "strike" ? 12 : 0),
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: ex + ba.xOff, y: ey, scale: 0.90 * eProf.scale, facing: -1,
            roleKey: eProf.roleKey, rank: eProf.rank, pal: eProf.pal, auraCol: eProf.auraCol,
            label: eProf.name.split(" ")[0], hpPct: Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100),
            t: self._t, isEnemy: true, selected: tgtId === "boss", charging: !!e.charging,
            shield: !!(sb && sb.bossShield > 0), isShadow: eProf.isShadowMonarch,
            anim: ba.anim, animProg: ba.dur > 0 ? (ba.t / ba.dur) : 0, hitFlash: ba.hitFlash
          });
        }
      });
      self._hitBoxes.push({ kind: "enemy", id: "boss", x: ex, y: ey - 28, r: 34 });
    } else if (e.isHorde && (e.count || 1) > 1) {
      var hRig = B.detectMonsterRig(s, c, e);
      var visCnt = Math.min(6, Math.max(2, Math.ceil((e.count / Math.max(1, e.maxCount)) * 6)));
      var coords = [[244, fy + 24], [286, fy + 26], [322, fy + 34], [238, fy + 54], [278, fy + 60], [318, fy + 66]];
      C.coords.boss = { x: 266, y: fy + 48 };
      for (var h = 0; h < visCnt; h++) {
        (function(hIdx) {
          var cp = coords[hIdx];
          drawQueue.push({
            y: cp[1],
            draw: function() {
              B.drawMonsterModel(ctx, {
                x: cp[0] + (hIdx < 2 ? ba.xOff * 0.5 : 0), y: cp[1], scale: 0.64, rigObj: hRig,
                label: hIdx === 0 ? ("×" + e.count) : "",
                hpPct: null, t: self._t + hIdx * 0.7, charging: e.charging && hIdx === 0,
                anim: ba.anim, animProg: ba.dur > 0 ? (ba.t / ba.dur) : 0, hitFlash: ba.hitFlash
              });
            }
          });
        })(h);
      }
    } else {
      var mRig = B.detectMonsterRig(s, c, e);
      var backMin = aliveMinions.filter(function(m) { return m.role !== "tank"; });
      var frontMin = aliveMinions.filter(function(m) { return m.role === "tank"; });

      backMin.forEach(function(mn, idx) {
        var mx = 324 - idx * 12, my = fy + 28 + idx * 32;
        var ma = C.getEnemyAnim(mn.id);
        C.coords.minions[mn.id] = { x: mx, y: my };
        drawQueue.push({
          y: my,
          draw: function() {
            ctx.save();
            ctx.translate(ma.xOff, 0);
            B.drawRetinueMinion(ctx, mn, mx, my, 0.62, self._t + idx, tgtId === mn.id);
            ctx.restore();
          }
        });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: mx, y: my - 22, r: 24 });
      });

      var bossX = aliveMinions.length ? 268 : 262, bossY = fy + 56;
      C.coords.boss = { x: bossX, y: bossY };
      var bossSc = (c.isMonarch || c.isWorldBoss144 || c.mode === "architect_boss") ? 1.08 : (c.isBoss ? 0.98 : 0.84);
      drawQueue.push({
        y: bossY + (ba.anim === "dash" || ba.anim === "strike" ? 12 : 0),
        draw: function() {
          B.drawMonsterModel(ctx, {
            x: bossX + ba.xOff, y: bossY, scale: bossSc, rigObj: mRig,
            label: e.name.split(" ")[0],
            hpPct: Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100),
            t: self._t, selected: tgtId === "boss", charging: !!e.charging,
            shield: !!(sb && sb.bossShield > 0), isBoss: !!(c.isBoss || c.isMonarch),
            anim: ba.anim, animProg: ba.dur > 0 ? (ba.t / ba.dur) : 0, hitFlash: ba.hitFlash
          });
        }
      });
      self._hitBoxes.push({ kind: "enemy", id: "boss", x: bossX, y: bossY - 28, r: 36 });

      frontMin.forEach(function(mn, idx) {
        var tx = 216, ty = fy + 58 + idx * 18;
        var ma = C.getEnemyAnim(mn.id);
        C.coords.minions[mn.id] = { x: tx, y: ty };
        drawQueue.push({
          y: ty,
          draw: function() {
            ctx.save();
            ctx.translate(ma.xOff, 0);
            B.drawRetinueMinion(ctx, mn, tx, ty, 0.68, self._t + 1.5, tgtId === mn.id);
            ctx.restore();
          }
        });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: tx, y: ty - 22, r: 24 });
      });
    }

    drawQueue.sort(function(a, b) { return a.y - b.y; });
    drawQueue.forEach(function(item) { item.draw(); });

    // 4. Оверлей спецэффектов (дуги ударов, снаряды, лучи лечения, ударные волны и цифры урона!)
    C.drawFXOverlay(ctx, W, H);
    ctx.restore();
  };

  // Сброс FX при выходе из экрана боя
  var origRen173 = SL.ui.render;
  SL.ui.render = function() {
    var ret = origRen173.call(this);
    if (SL.core.state.screen !== "combat") C.resetFX();
    return ret;
  };

  // Версия v1.7.3 (Этап 5.4)
  if (SL.core && SL.core.state) {
    var origMig173 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig173.call(this, raw);
      if (s) s.version = "1.7.3";
      return s;
    };
    SL.core.state.VERSION = "1.7.3";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle173 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle173.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.3 (Этап 5.4) • Боевая Хореография 60fps: Рывки, Шлейфы, Снаряды и Залпы Отряда"
      );
    };
  }
})();
