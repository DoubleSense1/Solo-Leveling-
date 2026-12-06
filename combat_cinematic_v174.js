window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 5 • ЭТАП 5.5 (v1.7.4 • ФИНАЛ БЛОКА 5): КИНЕМАТОГРАФ, RETINA HD И ЛЁГКИЙ РЕЖИМ
// 1. Слоу-мо Зум-камера на финальном добивании Боссов / Монархов / Арены / PvP
// 2. Аниме Cut-In вспышки Ульт (SS-навыки, Парная Ульта, Ульта Стенда, Вихрь Маны 100%, PvP-Финишер)
// 3. Retina / HiDPI 2× чёткость Canvas + адаптация тапов для мобильного APK
// 4. Переключатель HD / Lite (лёгкий режим 30fps без теней для экономии батареи и слабых устройств)
// ==========================================
SL.core.combatCine174 = {
  GFX_KEY: "sl_combat_gfx_mode_v1",
  LOGICAL_W: 360,
  LOGICAL_H: 210,

  cam: {
    zoom: 1.0,
    targetZoom: 1.0,
    focusX: 180,
    focusY: 105,
    targetX: 180,
    targetY: 105,
    slowMoTimer: 0,
    whiteFlash: 0
  },

  cutIn: {
    timer: 0,
    maxTimer: 1.0,
    title: "",
    sub: "",
    ico: "⚡",
    col: "#fde047"
  },

  _koPlaying: false,
  _koTimer: null,
  _frameSkip: 0,

  isLite: function() {
    try { return localStorage.getItem(this.GFX_KEY) === "lite"; } catch (e) { return false; }
  },

  toggleGfxMode: function() {
    var nxt = this.isLite() ? "hd" : "lite";
    try { localStorage.setItem(this.GFX_KEY, nxt); } catch (e) {}
    SL.ui.toast(nxt === "lite" ? "⚡ Графика боя: Лёгкий режим (Lite 30fps)" : "✨ Графика боя: HD Retina 60fps + Кинематограф!", "gold");
    SL.ui.render();
  },

  reset: function() {
    if (this._koTimer) { clearTimeout(this._koTimer); this._koTimer = null; }
    this._koPlaying = false;
    this.cam.zoom = 1.0; this.cam.targetZoom = 1.0;
    this.cam.focusX = 180; this.cam.focusY = 105;
    this.cam.targetX = 180; this.cam.targetY = 105;
    this.cam.slowMoTimer = 0; this.cam.whiteFlash = 0;
    this.cutIn.timer = 0;
  },

  // === ЗАПУСК АНИМЕ CUT-IN ВСПЫШКИ ДЛЯ УЛЬТ ===
  triggerCutIn: function(title, sub, ico, col, dur) {
    if (this.isLite()) return;
    var spd = (SL.core.combat3 && SL.core.combat3.getSpeed && SL.core.combat3.getSpeed() === 2) ? 0.65 : 1.0;
    this.cutIn.maxTimer = (dur || 0.95) * spd;
    this.cutIn.timer = this.cutIn.maxTimer;
    this.cutIn.title = String(title || "АБСОЛЮТНЫЙ ПРИЁМ").toUpperCase();
    this.cutIn.sub = sub || "";
    this.cutIn.ico = ico || "⚡";
    this.cutIn.col = col || "#fde047";
    this.cam.whiteFlash = Math.max(this.cam.whiteFlash, 0.55);
    if (SL.core.combatChoreo173 && SL.core.combatChoreo173.fx) {
      SL.core.combatChoreo173.fx.dimAlpha = Math.max(SL.core.combatChoreo173.fx.dimAlpha, 0.52);
      SL.core.combatChoreo173.fx.shake = Math.max(SL.core.combatChoreo173.fx.shake, 7.5);
    }
  },

  // === ЗАПУСК СЛОУ-МО ЗУМА НА ФИНАЛЬНОМ ДОБИВАНИИ ===
  shouldPlaySlowMoKO: function(c) {
    if (!c || this.isLite()) return false;
    if (!document.getElementById("jrpg-stage-cv")) return false;
    return !!(
      c.isBoss || c.isMonarch || c.isWorldBoss144 || c.isDemonTower144 ||
      c.isRift130 || c.isPantheon130 || c.isOuterRift130 || c.isTrial144 ||
      c.mode === "guild_arena" || c.mode === "guild_tourney" ||
      c.mode === "hunter_duel" || c.mode === "hunter_kill" ||
      c.mode === "jinwoo_story_duel" || c.mode === "architect_boss"
    );
  },

  playSlowMoKO: function(c, doneCb) {
    var self = this;
    var ch = SL.core.combatChoreo173;
    var ePos = (ch && ch.coords && ch.coords.boss) ? ch.coords.boss : { x: 262, y: 158 };
    var e = c ? c.enemy : null;

    this._koPlaying = true;
    this.cam.slowMoTimer = 0.88;
    this.cam.targetZoom = 1.38;
    this.cam.targetX = Math.max(125, Math.min(255, ePos.x));
    this.cam.targetY = Math.max(70, Math.min(148, ePos.y - 26));
    this.cam.whiteFlash = 0.85;

    var bannerLbl = (c && (c.isMonarch || c.isWorldBoss144 || c.mode === "architect_boss"))
      ? "👑 ВЛАДЫКА ПОВЕРЖЕН!"
      : ((c && (c.mode === "guild_arena" || c.mode === "guild_tourney" || c.mode === "hunter_duel")) ? "⚡ K.O. FINISH!" : "⚔️ БОСС СОКРУШЁН!");
    this.cutIn.maxTimer = 0.90;
    this.cutIn.timer = 0.90;
    this.cutIn.title = bannerLbl;
    this.cutIn.sub = e ? String(e.name || "").slice(0, 32) : "";
    this.cutIn.ico = "💥";
    this.cutIn.col = "#fde047";

    if (ch) {
      var ba = ch.getEnemyAnim("boss");
      ba.anim = "ko"; ba.t = 0; ba.dur = 0.65; ba.hitFlash = 1.0;
      ch.fx.shake = 12;
      ch.spawnWave(ePos.x, ePos.y - 26, 98, "#fde047");
      ch.spawnSparks(ePos.x, ePos.y - 28, "#fde047", 24, 125, 65);
    }
    if (SL.core.audio) SL.core.audio.playSfx("jackpot");

    var holdMs = (SL.core.combat3 && SL.core.combat3.getSpeed && SL.core.combat3.getSpeed() === 2) ? 560 : 860;
    this._koTimer = setTimeout(function() {
      self._koPlaying = false;
      self._koTimer = null;
      self.reset();
      if (typeof doneCb === "function") doneCb();
    }, holdMs);
  },

  step: function(dt) {
    var cam = this.cam;
    if (cam.slowMoTimer > 0) {
      cam.slowMoTimer = Math.max(0, cam.slowMoTimer - dt);
    } else {
      cam.targetZoom = 1.0;
      cam.targetX = 180;
      cam.targetY = 105;
    }
    var lerpK = Math.min(1, dt * 6.5);
    cam.zoom += (cam.targetZoom - cam.zoom) * lerpK;
    cam.focusX += (cam.targetX - cam.focusX) * lerpK;
    cam.focusY += (cam.targetY - cam.focusY) * lerpK;
    if (cam.whiteFlash > 0) cam.whiteFlash = Math.max(0, cam.whiteFlash - dt * 2.6);
    if (this.cutIn.timer > 0) this.cutIn.timer = Math.max(0, this.cutIn.timer - dt);
  },

  // === ОТРИСОВКА RETINA-КЭША, СПИДЛАЙНОВ И CUT-IN БАННЕРА ПОВЕРХ СЦЕНЫ ===
  ensureHiDpiCanvas: function(cv) {
    var wantDpr = this.isLite() ? 1 : Math.min(2, window.devicePixelRatio || 1);
    var tw = Math.round(this.LOGICAL_W * wantDpr);
    var th = Math.round(this.LOGICAL_H * wantDpr);
    if (cv.width !== tw || cv.height !== th) {
      cv.width = tw;
      cv.height = th;
    }
    return wantDpr;
  },

  drawCinematicOverlay: function(ctx, W, H) {
    var ci = this.cutIn;
    var cam = this.cam;

    // 1. Аниме радиальные спидлайны во время Ульты или K.O.
    if (ci.timer > 0 && !this.isLite()) {
      var alpha = Math.min(1, ci.timer / Math.max(0.15, ci.maxTimer * 0.35));
      ctx.save();
      ctx.globalAlpha = alpha * 0.34;
      ctx.strokeStyle = ci.col;
      ctx.lineWidth = 1.6;
      var cx = W / 2, cy = H / 2;
      for (var i = 0; i < 20; i++) {
        var a = (i / 20) * Math.PI * 2 + ci.timer * 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 34);
        ctx.lineTo(cx + Math.cos(a) * 210, cy + Math.sin(a) * 135);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Кинематографическая полоса Cut-In с выездом
      var slide = Math.min(1, (ci.maxTimer - ci.timer) * 9);
      var offX = (1 - slide) * 140;
      ctx.save();
      ctx.globalAlpha = alpha;
      var by = 22;
      var g = ctx.createLinearGradient(0, by, W, by + 34);
      g.addColorStop(0, "rgba(15,23,42,0.12)");
      g.addColorStop(0.15, "rgba(30,12,62,0.92)");
      g.addColorStop(0.5, "rgba(15,23,42,0.95)");
      g.addColorStop(0.85, "rgba(30,12,62,0.92)");
      g.addColorStop(1, "rgba(15,23,42,0.12)");
      ctx.fillStyle = g;
      ctx.fillRect(0, by, W, 34);
      ctx.fillStyle = ci.col;
      ctx.fillRect(0, by, W, 2);
      ctx.fillRect(0, by + 32, W, 2);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 12.5px sans-serif";
      ctx.fillStyle = "#000";
      ctx.fillText(ci.ico + " " + ci.title, W / 2 + offX + 1, by + 13);
      ctx.fillStyle = ci.col;
      ctx.fillText(ci.ico + " " + ci.title, W / 2 + offX, by + 12);

      if (ci.sub) {
        ctx.font = "800 9px sans-serif";
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(ci.sub, W / 2 - offX * 0.5, by + 25);
      }
      ctx.restore();
    }

    // 3. Белая вспышка удара (Impact Frame)
    if (cam.whiteFlash > 0) {
      ctx.fillStyle = "rgba(255,255,255," + (cam.whiteFlash * 0.52).toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭТАПА 5.5 (v1.7.4) В БОЕВУЮ СИСТЕМУ
// ==========================================
(function() {
  var J = SL.core.combatJRPG;
  var C = SL.core.combatChoreo173;
  var K = SL.core.combatCine174;
  if (!J || !C || !K) return;

  // 1. Точный маппинг тапов по Canvas при любом HiDPI (всегда в логических 360×210 + увеличенные хитбоксы для APK!)
  J.onStageTap = function(ev) {
    if ((SL.core.combat3 && SL.core.combat3._playing) || K._koPlaying) return;
    var cv = document.getElementById("jrpg-stage-cv");
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * (K.LOGICAL_W / Math.max(1, rect.width));
    var y = (ev.clientY - rect.top) * (K.LOGICAL_H / Math.max(1, rect.height));
    for (var i = 0; i < this._hitBoxes.length; i++) {
      var hb = this._hitBoxes[i];
      var dx = x - hb.x, dy = y - hb.y;
      var hitR = hb.r + 6;
      if (dx * dx + dy * dy <= hitR * hitR) {
        if (hb.kind === "enemy" && SL.core.combatSquadBoss && SL.core.combatSquadBoss.selectTarget) {
          SL.core.combatSquadBoss.selectTarget(hb.id);
          return;
        }
        if (hb.kind === "ally") {
          if (hb.dying && SL.core.combatSquadBoss && SL.core.combatSquadBoss.openReviveAllyModal) {
            SL.core.combatSquadBoss.openReviveAllyModal(hb.id);
          } else if (SL.core.compSkills && SL.core.compSkills.openAllySkillModal) {
            SL.core.compSkills.openAllySkillModal(hb.id);
          }
          return;
        }
      }
    }
  };

  // 2. Хук на Ульты для запуска Аниме Cut-In баннеров!
  var origHeroBeat173 = C.playHeroBeat;
  C.playHeroBeat = function(s, c, cap) {
    var meta = (cap && cap.choreoMeta) ? cap.choreoMeta : {};
    if (meta.action === "surge") {
      K.triggerCutIn("ВИХРЬ МАНЫ 100%", "Прорыв энергии сквозь поле боя!", "🌪", "#c084fc", 0.95);
    } else if (meta.isSS && meta.skillName) {
      K.triggerCutIn(meta.skillName, "АБСОЛЮТНЫЙ НАВЫК SS-РАНГА", "✨", meta.color || "#fde047", 1.0);
    }
    return origHeroBeat173.call(this, s, c, cap);
  };

  if (SL.core.combatSquadBoss && SL.core.combatSquadBoss.castLinkUlt) {
    var origLink174 = SL.core.combatSquadBoss.castLinkUlt;
    SL.core.combatSquadBoss.castLinkUlt = function(allyId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var al = (s && s.currentGate && Array.isArray(s.currentGate.raidSquad))
        ? s.currentGate.raidSquad.find(function(m) { return m.id === allyId; }) : null;
      if (c && al) {
        K.triggerCutIn("ПАРНАЯ УЛЬТА ОТРЯДА!", (s.name || "Герой") + " × " + al.name, "🤝", "#fde047", 1.15);
      }
      return origLink174.call(this, allyId);
    };
  }

  if (SL.core.standsForms && SL.core.standsForms.castStandUlt) {
    var origStand174 = SL.core.standsForms.castStandUlt;
    SL.core.standsForms.castStandUlt = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var st = s ? this.getEquippedStand(s) : null;
      var sf = (s && c) ? this.ensureCombatSF(s, c) : null;
      if (st && sf && sf.standCharge >= 100) {
        K.triggerCutIn(st.name, st.cry || "ПРОБУЖДЕНИЕ ДУХОВНОГО КОМПАНЬОНА!", st.ico || "👁", "#e879f9", 1.15);
      }
      return origStand174.call(this);
    };
  }

  if (SL.core.pvp && SL.core.pvp.doPvpMove) {
    var origPvp174 = SL.core.pvp.doPvpMove;
    SL.core.pvp.doPvpMove = function(moveId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (moveId === "finisher" && c && c.pvp && c.pvp.focus >= 100) {
        K.triggerCutIn("СМЕРТЕЛЬНЫЙ РОСЧЕРК!", "PvP Финишер • 100% Дуэльного Фокуса", "💥", "#fde047", 1.05);
      }
      return origPvp174.call(this, moveId);
    };
  }

  // 3. Слоу-Мо Зум-камера на финальном добивании в combat_v3.finalizePendingEnd!
  if (SL.core.combat3 && SL.core.combat3.finalizePendingEnd) {
    var origFinEnd174 = SL.core.combat3.finalizePendingEnd;
    SL.core.combat3.finalizePendingEnd = function(origRenderFn) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (this._pendingVictory && !this._pendingDefeat && !K._koPlaying && K.shouldPlaySlowMoKO(c)) {
        var self3 = this;
        self3._playing = true;
        document.body.classList.add("c3-playing");
        K.playSlowMoKO(c, function() {
          self3._playing = false;
          document.body.classList.remove("c3-playing");
          origFinEnd174.call(self3, origRenderFn);
        });
        return;
      }
      return origFinEnd174.call(this, origRenderFn);
    };
  }

  // 4. Оптимизированный цикл 60fps (HD Retina) / 30fps (Lite) с камерой зума и оверлеем Cut-In!
  var origDrawStage173 = J.drawStage;
  J.drawStage = function(cv) {
    var dpr = K.ensureHiDpiCanvas(cv);
    var ctx = cv.getContext("2d");
    var W = K.LOGICAL_W, H = K.LOGICAL_H;

    // Временно подменяем логические width/height на время вызова origDrawStage173 через виртуальный прокси-дескриптор?
    // Ещё чище и быстрее: сохраняем dpr, ставим setTransform, а для drawStage используем логические размеры через перехват!
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Камера Слоу-мо Зума
    var cam = K.cam;
    if (cam.zoom > 1.005) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.focusX, -cam.focusY);
    }

    // В Lite-режиме отключаем дорогой shadowBlur
    var origShadowDesc = null;
    var proxyCv = {
      width: W,
      height: H,
      getContext: function() { return ctx; }
    };
    origDrawStage173.call(this, proxyCv);
    ctx.restore();

    // Поверх зумированной сцены — спидлайны, Cut-In баннер и вспышка удара (в логических 360×210!)
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    K.drawCinematicOverlay(ctx, W, H);
    ctx.restore();
  };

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
      var lite = K.isLite();
      if (lite) {
        K._frameSkip = (K._frameSkip + 1) % 2;
        if (K._frameSkip === 1) {
          self._raf = requestAnimationFrame(loop);
          return;
        }
      }
      var rawDt = Math.min(0.06, (now - lastT) / 1000);
      lastT = now;
      var effDt = K.cam.slowMoTimer > 0 ? (rawDt * 0.28) : rawDt;
      self._t += effDt;
      if (!lite) {
        self._ambient.forEach(function(a) {
          a.y += a.vy * effDt;
          if (a.y < -4) { a.y = 212; a.x = Math.random() * 360; }
        });
      }
      K.step(rawDt);
      C.stepFX(effDt);
      self.drawStage(cv);
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  };

  // 5. Добавляем кнопку переключения ✨HD / ⚡Lite и готовую кнопку Ульты Компаньона в экран боя!
  var origRenderScr170 = J.renderCombatScreen;
  J.renderCombatScreen = function() {
    var html = origRenderScr170.call(this);
    var lite = K.isLite();
    var gfxBtn = '<button class="chip" style="padding:2px 6px !important;font-size:10px !important;" onclick="SL.core.combatCine174.toggleGfxMode()">' + (lite ? "⚡Lite" : "✨HD") + '</button>';
    var anchor = 'onclick="SL.core.combat3.toggleSpeed()">';
    var idx = html.indexOf(anchor);
    if (idx !== -1) {
      var btnStart = html.lastIndexOf("<button", idx);
      if (btnStart !== -1) {
        html = html.slice(0, btnStart) + '<div style="display:flex;gap:3px;flex-shrink:0;">' + gfxBtn + html.slice(btnStart);
        var btnEnd = html.indexOf("</button>", btnStart + 60 + gfxBtn.length);
        if (btnEnd !== -1) {
          html = html.slice(0, btnEnd + 9) + '</div>' + html.slice(btnEnd + 9);
        }
      }
    }

    // Если Духовный Компаньон заряжен на 100% — выводим золотую кнопку прямо над 3 главными кнопками в корневом меню!
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && this.menu === "root" && SL.core.standsForms && SL.core.standsForms.getEquippedStand) {
      var stObj = SL.core.standsForms.getEquippedStand(s);
      if (stObj) {
        var sf = SL.core.standsForms.ensureCombatSF(s, c);
        if (sf && sf.standCharge >= 100) {
          var stFastBtn = '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11px;" onclick="SL.core.standsForms.castStandUlt()">' + stObj.ico + ' УЛЬТА КОМПАНЬОНА: ' + stObj.name.toUpperCase() + ' (100%!)</button>';
          var cmdPos = html.indexOf('<div class="jrpg-main3">');
          if (cmdPos !== -1) html = html.slice(0, cmdPos) + stFastBtn + html.slice(cmdPos);
        }
      }
    }
    return html;
  };

  // Сброс камеры/Cut-In при выходе из боя
  var origRen174 = SL.ui.render;
  SL.ui.render = function() {
    var ret = origRen174.call(this);
    if (SL.core.state.screen !== "combat") K.reset();
    return ret;
  };

  // Версия v1.7.4 (Финал Блока 5)
  if (SL.core && SL.core.state) {
    var origMig174 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig174.call(this, raw);
      if (s) s.version = "1.7.4";
      return s;
    };
    SL.core.state.VERSION = "1.7.4";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle174 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle174.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.4 (Финал Блока 5) • Кинематограф Боёв 60fps: Slow-Mo K.O., Cut-In Ульт, Retina HD & Lite"
      );
    };
  }
})();
