window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 5 • ЭТАП 5.1 (v1.7.0): ОДНОЭКРАННЫЙ JRPG-БОЙ (100DVH БЕЗ СКРОЛЛА)
// - Лимит 30 ходов (⏳ Ход X/30 → после 30/30 поражение от истощения)
// - Полностью убрано Пробитие Стойки (Poise) и все связанные квесты/задания
// - 3 кнопки под сценой: ⚔️ АТАКА | ⚡ ДЕЙСТВИЕ (Навыки / Зелья / Отряд / Тактика) | 🛡 ПАРИРОВАНИЕ
// - Базовая 60fps HTML5 Canvas сцена боя с 8 локациями, строем Отряда, Свитой и Ордами
// ==========================================
SL.core.combatJRPG = {
  MAX_TURNS: 30,
  menu: "root", // "root" | "action" | "skills" | "items" | "squad" | "tactics"
  _raf: null,
  _t: 0,
  _ambient: [],
  _hitBoxes: [], // [{ kind:"enemy"|"ally", id, x, y, r }]

  injectStyles: function() {
    if (document.getElementById("sl-jrpg-v170-css")) return;
    var st = document.createElement("style");
    st.id = "sl-jrpg-v170-css";
    st.textContent =
      "body.jrpg-in-combat{overflow:hidden !important;height:100dvh !important;}" +
      "body.jrpg-in-combat #screen-root{height:100dvh !important;overflow:hidden !important;padding:0 !important;}" +
      ".jrpg-combat-root{display:flex;flex-direction:column;height:100dvh;max-width:520px;margin:0 auto;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));gap:5px;background:#050814;box-sizing:border-box;overflow:hidden;}" +
      ".jrpg-top-hud{flex:0 0 auto;background:linear-gradient(180deg,rgba(15,23,42,.96),rgba(9,13,28,.96));border:1.5px solid rgba(96,165,250,.38);border-radius:11px;padding:6px 9px;display:flex;flex-direction:column;gap:4px;}" +
      ".jrpg-turn-pill{padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:900;border:1px solid rgba(56,189,248,.5);background:rgba(14,165,233,.14);color:#bae6fd;white-space:nowrap;}" +
      ".jrpg-turn-pill.warn{border-color:#f59e0b;background:rgba(245,158,11,.18);color:#fde047;}" +
      ".jrpg-turn-pill.crit{border-color:#f43f5e;background:rgba(244,63,94,.24);color:#fecdd3;animation:pulseAlert 1s infinite;}" +
      ".jrpg-stage-box{position:relative;flex:1 1 auto;min-height:155px;border-radius:12px;overflow:hidden;border:1.5px solid rgba(129,140,248,.48);background:#020617;box-shadow:inset 0 0 24px rgba(0,0,0,.75);display:flex;flex-direction:column;}" +
      ".jrpg-stage-canvas{display:block;width:100%;height:100%;touch-action:manipulation;cursor:pointer;}" +
      ".jrpg-ticker-ov{position:absolute;left:6px;right:6px;bottom:5px;padding:3px 8px;border-radius:7px;background:rgba(2,6,23,.78);border:1px solid rgba(148,163,184,.28);font-size:10.5px;font-weight:800;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;}" +
      ".jrpg-tgt-strip{position:absolute;left:6px;right:6px;top:5px;display:flex;gap:4px;flex-wrap:wrap;z-index:4;}" +
      ".jrpg-tgt-chip{padding:2px 6px;border-radius:7px;font-size:9.5px;font-weight:900;background:rgba(15,23,42,.86);border:1px solid rgba(148,163,184,.4);color:#e2e8f0;cursor:pointer;}" +
      ".jrpg-tgt-chip.sel{border-color:#fde047;background:rgba(180,83,9,.88);color:#fef9c3;box-shadow:0 0 8px rgba(250,204,21,.5);}" +
      ".jrpg-hero-strip{flex:0 0 auto;background:linear-gradient(180deg,rgba(15,23,42,.95),rgba(9,13,26,.98));border:1.5px solid rgba(56,189,248,.35);border-radius:10px;padding:5px 8px;display:flex;align-items:center;gap:7px;}" +
      ".jrpg-hero-bars{flex:1 1 auto;display:grid;grid-template-columns:1fr 1fr;gap:6px;min-width:0;}" +
      ".jrpg-mini-lbl{display:flex;justify-content:space-between;font-size:10px;font-weight:900;margin-bottom:2px;}" +
      ".jrpg-cmd-panel{flex:0 0 auto;background:linear-gradient(180deg,#0f172a,#070b18);border:1.5px solid rgba(251,191,36,.42);border-radius:12px;padding:7px;display:flex;flex-direction:column;gap:6px;max-height:36dvh;}" +
      ".jrpg-main3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;}" +
      ".jrpg-big-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:66px;padding:7px 4px;border-radius:11px;border:1.8px solid rgba(148,163,184,.35);color:#fff;font-weight:900;cursor:pointer;transition:transform .1s,filter .12s;text-align:center;}" +
      ".jrpg-big-btn:active{transform:scale(.95);filter:brightness(1.18);}" +
      ".jrpg-big-btn:disabled{opacity:.45;cursor:not-allowed;}" +
      ".jrpg-big-btn.atk{border-color:#f43f5e;background:linear-gradient(160deg,#9f1239,#4c0519);box-shadow:0 4px 12px rgba(244,63,94,.28);}" +
      ".jrpg-big-btn.act{border-color:#a855f7;background:linear-gradient(160deg,#6b21a8,#2e1065);box-shadow:0 4px 12px rgba(168,85,247,.28);}" +
      ".jrpg-big-btn.par{border-color:#38bdf8;background:linear-gradient(160deg,#0369a1,#0c4a6e);box-shadow:0 4px 12px rgba(56,189,248,.28);}" +
      ".jrpg-big-btn.par.urgent{border-color:#fde047;background:linear-gradient(160deg,#b45309,#78350f);box-shadow:0 0 16px rgba(250,204,21,.55);}" +
      ".jrpg-big-ico{font-size:20px;line-height:1;}" +
      ".jrpg-big-lbl{font-size:12px;letter-spacing:.3px;}" +
      ".jrpg-big-sub{font-size:9px;opacity:.88;font-weight:700;line-height:1.1;}" +
      ".jrpg-sub-scroll{overflow-y:auto;max-height:24dvh;display:flex;flex-direction:column;gap:5px;padding-right:2px;}" +
      ".jrpg-sub-hdr{display:flex;align-items:center;justify-content:space-between;gap:6px;}" +
      ".jrpg-item-btn{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;padding:7px 9px;border-radius:9px;border:1px solid rgba(148,163,184,.3);background:rgba(30,41,59,.78);color:#f8fafc;text-align:left;cursor:pointer;font-size:11.5px;}" +
      ".jrpg-item-btn:disabled{opacity:.42;cursor:not-allowed;}" +
      ".jrpg-item-btn.violet{border-color:rgba(168,85,247,.55);background:rgba(59,7,100,.52);}" +
      ".jrpg-item-btn.gold{border-color:rgba(250,204,21,.55);background:rgba(120,53,15,.45);}";
    document.head.appendChild(st);
  },

  setMenu: function(m) {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    this.menu = m || "root";
    SL.ui.render();
  },

  doAttack: function() {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    this.menu = "root";
    SL.core.combat.playerAction("attack");
  },

  doParry: function() {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return;
    this.menu = "root";
    if (SL.core.pvp && SL.core.pvp.isPvpCombat && SL.core.pvp.isPvpCombat(c)) {
      SL.core.pvp.doPvpMove("parry");
      return;
    }
    SL.core.combat.playerAction("guard");
  },

  doSkill: function(skId) {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    this.menu = "root";
    SL.core.combat.playerAction("skill", skId);
  },

  doSurge: function() {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    this.menu = "root";
    SL.core.combat.playerAction("surge");
  },

  doQuickPotion: function(pid) {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var s = SL.core.state.run;
    if (!s || !s.combat) return;
    this.menu = "root";
    if (SL.core.combatUX && SL.core.combatUX.useSelectedPotion) {
      SL.core.combatUX.useSelectedPotion(pid);
    } else if (SL.ui && SL.ui.useConsumable) {
      SL.ui.useConsumable(pid, true);
    }
  },

  doBagItem: function(id) {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    this.menu = "root";
    if (SL.core.combatBag100 && SL.core.combatBag100.useItemInCombat) {
      SL.core.combatBag100.useItemInCombat(id);
    }
  },

  doAlchemy: function(id) {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    this.menu = "root";
    if (SL.core.balance130 && SL.core.balance130.useAlchemyInCombat) {
      SL.core.balance130.useAlchemyInCombat(id);
    }
  },

  openLogModal: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!c) return;
    var rows = (c.log || []).map(function(l) {
      return '<div class="log-entry ' + l.type + '" style="font-size:11.5px;">' + l.text + '</div>';
    }).join("");
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 📜 ЖУРНАЛ БОЯ • ХОД ' + (c.turn || 1) + '/' + (c.maxTurns || 30) + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div style="max-height:62vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">' + (rows || '<div class="txt-dim">Лог пуст.</div>') + '</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal()">Закрыть</button>' +
      '</div>'
    );
  },

  onStageTap: function(ev) {
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var cv = document.getElementById("jrpg-stage-cv");
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * (cv.width / Math.max(1, rect.width));
    var y = (ev.clientY - rect.top) * (cv.height / Math.max(1, rect.height));
    for (var i = 0; i < this._hitBoxes.length; i++) {
      var hb = this._hitBoxes[i];
      var dx = x - hb.x, dy = y - hb.y;
      if (dx * dx + dy * dy <= hb.r * hb.r) {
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
  },

  getStageTheme: function(s, c) {
    var g = s ? s.currentGate : null;
    var bId = (g && g.biomeId) ? g.biomeId : "";
    if (c.isMonarch || c.isPantheon130 || c.isOuterRift130 || c.mode === "architect_boss") {
      return { id: "monarch", sky1: "#140526", sky2: "#2e0854", floor1: "#1e1038", floor2: "#090414", line: "#c084fc", part: "#e879f9" };
    }
    if (c.isDemonTower144 || bId === "b_demon_castle" || bId === "b_lava_caldera") {
      return { id: "lava", sky1: "#1c0707", sky2: "#450a0a", floor1: "#2b1212", floor2: "#0f0505", line: "#f97316", part: "#fb923c" };
    }
    if (bId === "b_ice_wastes") {
      return { id: "ice", sky1: "#041628", sky2: "#0c3556", floor1: "#163b59", floor2: "#081c2e", line: "#7dd3fc", part: "#e0f2fe" };
    }
    if (bId === "b_cursed_crypt" || bId === "b_spider_cavern" || bId === "b_mist_city" || c.isRift130) {
      return { id: "crypt", sky1: "#090517", sky2: "#1e1238", floor1: "#17112b", floor2: "#070512", line: "#a855f7", part: "#c084fc" };
    }
    if (c.mode === "guild_arena" || c.mode === "guild_tourney" || c.mode === "hunter_duel" || c.mode === "jinwoo_story_duel") {
      return { id: "coliseum", sky1: "#060b1e", sky2: "#142048", floor1: "#1e293b", floor2: "#0a0f1d", line: "#60a5fa", part: "#fde047" };
    }
    if ((g && g.isRed) || c.isBoss || c.mode === "hunter_kill") {
      return { id: "redgate", sky1: "#180610", sky2: "#3b0a1e", floor1: "#230f1a", floor2: "#0b0408", line: "#fb7185", part: "#fda4af" };
    }
    return { id: "bluegate", sky1: "#040c1e", sky2: "#0d254c", floor1: "#13223b", floor2: "#060c1a", line: "#38bdf8", part: "#7dd3fc" };
  },

  startStageLoop: function() {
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
      self.drawStage(cv);
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  },

  drawUnitToken: function(ctx, x, y, sc, col, rimCol, ico, label, hpPct, opts) {
    opts = opts || {};
    var bob = Math.sin(this._t * 3.8 + x * 0.05) * 2.2;
    ctx.save();
    ctx.translate(x, y);

    if (opts.selected) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 6 * sc, 21 * sc, 7.5 * sc, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (opts.charging) {
      var pulse = 18 + Math.sin(this._t * 9) * 5;
      var rg = ctx.createRadialGradient(0, -18 * sc, 2, 0, -18 * sc, pulse * sc);
      rg.addColorStop(0, "rgba(244,63,94,0.55)");
      rg.addColorStop(1, "rgba(244,63,94,0)");
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, -18 * sc, pulse * sc, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath(); ctx.ellipse(0, 6 * sc, 15 * sc, 5 * sc, 0, 0, Math.PI * 2); ctx.fill();

    var yOff = bob;
    var g = ctx.createRadialGradient(-4 * sc, -22 * sc + yOff, 2, 0, -18 * sc + yOff, 18 * sc);
    g.addColorStop(0, rimCol);
    g.addColorStop(1, col);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-13 * sc, -34 * sc + yOff, 26 * sc, 34 * sc, 9 * sc);
    ctx.fill();
    ctx.strokeStyle = opts.dying ? "#f43f5e" : (opts.selected ? "#fde047" : rimCol);
    ctx.lineWidth = (opts.selected || opts.dying) ? 2.2 : 1.4;
    ctx.stroke();

    ctx.font = Math.round(16 * sc) + "px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(opts.dying ? "🩸" : ico, 0, -17 * sc + yOff);

    if (opts.shield) {
      ctx.strokeStyle = "rgba(56,189,248,0.75)";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, -17 * sc + yOff, 18 * sc, 22 * sc, 0, 0, Math.PI * 2); ctx.stroke();
    }

    if (typeof hpPct === "number") {
      var bw = 30 * sc;
      ctx.fillStyle = "rgba(2,6,23,0.85)";
      ctx.fillRect(-bw / 2, 10 * sc, bw, 4);
      ctx.fillStyle = opts.isEnemy ? "#fb7185" : (hpPct <= 30 ? "#f59e0b" : "#4ade80");
      ctx.fillRect(-bw / 2, 10 * sc, bw * Math.max(0, Math.min(1, hpPct / 100)), 4);
    }

    if (label) {
      ctx.font = "800 8.5px sans-serif";
      ctx.fillStyle = "#000"; ctx.fillText(label, 0.8, -40 * sc + yOff + 0.8);
      ctx.fillStyle = opts.selected ? "#fde047" : "#f1f5f9";
      ctx.fillText(label, 0, -40 * sc + yOff);
    }
    ctx.restore();
  },

  drawStage: function(cv) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var th = this.getStageTheme(s, c);
    this._hitBoxes = [];

    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, th.sky1);
    sky.addColorStop(0.62, th.sky2);
    sky.addColorStop(1, th.floor2);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    if (th.id === "coliseum") {
      ctx.fillStyle = "rgba(30,41,59,0.52)";
      for (var k = 0; k < 7; k++) {
        ctx.fillRect(k * 56 - 4, 28, 14, 102);
      }
    } else {
      var pg = ctx.createRadialGradient(W / 2, 74, 6, W / 2, 74, 72);
      pg.addColorStop(0, th.line + "36");
      pg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(W / 2, 74, 72, 48, 0, 0, Math.PI * 2); ctx.fill();
    }

    var fy = Math.round(H * 0.58);
    var fl = ctx.createLinearGradient(0, fy, 0, H);
    fl.addColorStop(0, th.floor1);
    fl.addColorStop(1, th.floor2);
    ctx.fillStyle = fl;
    ctx.fillRect(0, fy, W, H - fy);
    ctx.strokeStyle = th.line + "77"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();

    ctx.strokeStyle = "rgba(148,163,184,0.10)"; ctx.lineWidth = 1;
    for (var g = -4; g <= 4; g++) {
      ctx.beginPath(); ctx.moveTo(W / 2 + g * 30, fy); ctx.lineTo(W / 2 + g * 68, H); ctx.stroke();
    }

    this._ambient.forEach(function(a) {
      ctx.globalAlpha = a.a;
      ctx.fillStyle = th.part;
      ctx.fillRect(a.x, a.y, a.sz, a.sz);
    });
    ctx.globalAlpha = 1;

    var allies = (c.mode === "gate" && SL.core.combat.getSquad)
      ? SL.core.combat.getSquad().filter(function(m) { return m.alive !== false && !m.fled; })
      : [];
    var frontAllies = allies.filter(function(m) { return m.line === "vanguard" || m.roleKey === "tank" || m.roleKey === "fighter"; });
    var rearAllies = allies.filter(function(m) { return frontAllies.indexOf(m) === -1; });

    var self = this;
    rearAllies.slice(0, 4).forEach(function(m, idx) {
      var rx = 34 + (idx % 2) * 26;
      var ry = fy + 16 + idx * 17;
      var hpP = Math.round((m.hp / Math.max(1, m.maxHp)) * 100);
      self.drawUnitToken(ctx, rx, ry, 0.72, "#1e293b", "#60a5fa", m.roleKey === "healer" ? "✚" : (m.roleKey === "mage" ? "🔮" : "🏹"), m.name.split(" ")[0], hpP, { dying: m.dyingTurns > 0 });
      self._hitBoxes.push({ kind: "ally", id: m.id, x: rx, y: ry - 12, r: 22, dying: m.dyingTurns > 0 });
    });

    frontAllies.slice(0, 4).forEach(function(m, idx) {
      var fx = 86 + (idx % 2) * 20;
      var fyP = fy + 22 + idx * 18;
      var hpP = Math.round((m.hp / Math.max(1, m.maxHp)) * 100);
      self.drawUnitToken(ctx, fx, fyP, 0.80, "#1e3a8a", "#38bdf8", m.roleKey === "tank" ? "🛡" : "⚔️", m.name.split(" ")[0], hpP, { dying: m.dyingTurns > 0 });
      self._hitBoxes.push({ kind: "ally", id: m.id, x: fx, y: fyP - 14, r: 24, dying: m.dyingTurns > 0 });
    });

    var heroX = c.playerLine === "rear" ? 64 : 112;
    var heroY = fy + 44;
    var heroHpP = Math.round((s.hp / Math.max(1, s.maxHp)) * 100);
    var heroShield = (c.shieldPct > 0 || c.guarding || (c.arcaneBarrier > 0));
    this.drawUnitToken(ctx, heroX, heroY, 1.0, "#1d4ed8", "#fde047", "⚔️", s.name.split(" ")[0], heroHpP, { shield: heroShield });

    var sb = c.sb || null;
    var aliveMinions = (sb && Array.isArray(sb.minions)) ? sb.minions.filter(function(m) { return m.alive; }) : [];
    var tgtId = sb ? (sb.targetId || "boss") : "boss";

    if (e.isHorde && (e.count || 1) > 1) {
      var visCnt = Math.min(6, e.count);
      var coords = [[248, fy + 20], [286, fy + 24], [318, fy + 34], [244, fy + 48], [282, fy + 56], [316, fy + 62]];
      for (var h = 0; h < visCnt; h++) {
        var cp = coords[h];
        this.drawUnitToken(ctx, cp[0], cp[1], 0.76, "#7f1d1d", "#fb7185", "👹", h === 0 ? ("×" + e.count) : "", null, { isEnemy: true, charging: e.charging && h === 0 });
      }
    } else {
      var backMin = aliveMinions.filter(function(m) { return m.role !== "tank"; });
      var frontMin = aliveMinions.filter(function(m) { return m.role === "tank"; });

      backMin.forEach(function(mn, idx) {
        var mx = 314 - idx * 10;
        var my = fy + 22 + idx * 30;
        var mp = Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100);
        self.drawUnitToken(ctx, mx, my, 0.78, "#4c1d95", "#c084fc", mn.ico || "🧙", mn.roleLabel || mn.name.split(" ")[0], mp, { isEnemy: true, selected: tgtId === mn.id });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: mx, y: my - 14, r: 24 });
      });

      var bossX = aliveMinions.length ? 268 : 262;
      var bossY = fy + 44;
      var bossSc = (c.isBoss || c.isMonarch) ? 1.24 : 1.04;
      var bossHpP = Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100);
      var bossIco = c.isMonarch ? "👑" : (c.isBoss ? "👹" : "⚔️");
      this.drawUnitToken(ctx, bossX, bossY, bossSc, "#7f1d1d", c.isBoss ? "#f59e0b" : "#f43f5e", bossIco, e.name.split(" ")[0], bossHpP, {
        isEnemy: true,
        selected: tgtId === "boss",
        charging: !!e.charging,
        shield: !!(sb && sb.bossShield > 0)
      });
      this._hitBoxes.push({ kind: "enemy", id: "boss", x: bossX, y: bossY - 20, r: 34 });

      frontMin.forEach(function(mn, idx) {
        var tx = 222;
        var ty = fy + 50 + idx * 18;
        var tp = Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100);
        self.drawUnitToken(ctx, tx, ty, 0.84, "#334155", "#38bdf8", mn.ico || "🛡", mn.roleLabel || "Страж", tp, { isEnemy: true, selected: tgtId === mn.id, shield: true });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: tx, y: ty - 14, r: 24 });
      });
    }
  },

  renderCommandPanel: function(s, c, e) {
    var playing = !!(SL.core.combat3 && SL.core.combat3._playing);
    var dis = playing ? "disabled" : "";
    var isPvp = !!(SL.core.pvp && SL.core.pvp.isPvpCombat && SL.core.pvp.isPvpCombat(c));
    var estAtk = (SL.core.combat3 && SL.core.combat3.estimateDamageRange)
      ? SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 1.0, stat: "str" })
      : { min: 10, max: 15, critChance: 10 };

    var specialStrip = "";
    var liveAllies = (c.mode === "gate" && SL.core.combat.getActiveAllies)
      ? SL.core.combat.getActiveAllies().filter(function(m) { return !(m.dyingTurns > 0); }) : [];
    var dyingAlly = (c.mode === "gate" && SL.core.combat.getSquad)
      ? SL.core.combat.getSquad().find(function(m) { return m.dyingTurns > 0 && m.alive !== false; }) : null;

    if (dyingAlly) {
      specialStrip += '<button class="btn btn-danger pulse-alert" style="padding:6px;font-size:11.5px;" ' + dis + ' onclick="SL.core.combatSquadBoss.openReviveAllyModal(\'' + dyingAlly.id + '\')">🩸 СПАСТИ ' + dyingAlly.name.split(" ")[0].toUpperCase() + ' (' + dyingAlly.dyingTurns + ' х.)!</button>';
    } else if (isPvp && c.pvp && c.pvp.focus >= 100) {
      specialStrip += '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11.5px;" ' + dis + ' onclick="SL.core.pvp.doPvpMove(\'finisher\')">💥 PVP ФИНИШЕР: СМЕРТЕЛЬНЫЙ РОСЧЕРК (100% Фокуса!)</button>';
    } else if ((c.momentum || 0) >= 100) {
      specialStrip += '<div class="' + (liveAllies.length > 0 ? "grid-2" : "") + '" style="gap:5px;">' +
        '<button class="btn btn-violet pulse-alert" style="padding:6px;font-size:11px;" ' + dis + ' onclick="SL.core.combatJRPG.doSurge()">🌪 ВИХРЬ МАНЫ (100%)</button>' +
        (liveAllies.length > 0 ? '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11px;" ' + dis + ' onclick="SL.core.combatSquadBoss.openLinkUltModal()">🤝 ПАРНАЯ УЛЬТА</button>' : '') +
      '</div>';
    } else if (SL.core.combatSquadBoss && SL.core.combatSquadBoss.canForceHordeSurrender && SL.core.combatSquadBoss.canForceHordeSurrender(c)) {
      specialStrip += '<button class="btn btn-success-ui pulse-alert" style="padding:6px;font-size:11px;" ' + dis + ' onclick="SL.core.combatSquadBoss.forceHordeSurrender()">🏳 ОРДА В ПАНИКЕ — ЗАБРАТЬ ПОБЕДУ!</button>';
    }

    if (this.menu === "root") {
      var parryUrgent = !!e.charging || (isPvp && c.pvp && c.pvp.nextIntent === "rush");
      var parrySub = isPvp
        ? "Контр vs Натиск"
        : (e.charging ? "✨ -85% + КОНТР!" : "-60% • Контр • +MP");
      var activeSkCnt = (s.equippedSkills || []).map(function(id) { return SL.core.state.findSkill(id); }).filter(function(k) { return k && k.type === "active"; }).length;

      return specialStrip +
        '<div class="jrpg-main3">' +
          '<button class="jrpg-big-btn atk" ' + dis + ' onclick="SL.core.combatJRPG.doAttack()">' +
            '<span class="jrpg-big-ico">⚔️</span>' +
            '<span class="jrpg-big-lbl">АТАКА</span>' +
            '<span class="jrpg-big-sub">~' + estAtk.min + '–' + estAtk.max + ' • ' + estAtk.critChance + '%</span>' +
          '</button>' +
          '<button class="jrpg-big-btn act" ' + dis + ' onclick="SL.core.combatJRPG.setMenu(\'action\')">' +
            '<span class="jrpg-big-ico">⚡</span>' +
            '<span class="jrpg-big-lbl">ДЕЙСТВИЕ</span>' +
            '<span class="jrpg-big-sub">Навыки (' + activeSkCnt + ') • Зелья</span>' +
          '</button>' +
          '<button class="jrpg-big-btn par' + (parryUrgent ? " urgent" : "") + '" ' + dis + ' onclick="SL.core.combatJRPG.doParry()">' +
            '<span class="jrpg-big-ico">🛡</span>' +
            '<span class="jrpg-big-lbl">ПАРИРОВАНИЕ</span>' +
            '<span class="jrpg-big-sub">' + parrySub + '</span>' +
          '</button>' +
        '</div>';
    }

    if (this.menu === "action") {
      var skCnt = (s.equippedSkills || []).map(function(id) { return SL.core.state.findSkill(id); }).filter(function(k) { return k && k.type === "active"; }).length;
      var potCnt = SL.core.uiCombatHelper ? SL.core.uiCombatHelper.countHealPotions(s) : 0;
      var sqCnt = liveAllies.length;
      return '<div class="jrpg-sub-hdr"><b class="txt-violet" style="font-size:12px;">⚡ ВЫБЕРИ ДЕЙСТВИЕ</b><button class="chip" style="padding:3px 9px !important;font-size:10.5px !important;" onclick="SL.core.combatJRPG.setMenu(\'root\')">← Назад</button></div>' +
        '<div class="grid-2" style="gap:6px;">' +
          '<button class="jrpg-big-btn act" style="min-height:54px;" onclick="SL.core.combatJRPG.setMenu(\'skills\')"><span class="jrpg-big-lbl">✨ НАВЫКИ (' + skCnt + ')</span><span class="jrpg-big-sub">Магия, Ульты, Стенды</span></button>' +
          '<button class="jrpg-big-btn" style="min-height:54px;border-color:#22c55e;background:linear-gradient(160deg,#065f46,#022c22);" onclick="SL.core.combatJRPG.setMenu(\'items\')"><span class="jrpg-big-lbl">🧪 ЗЕЛЬЯ & СУМКА</span><span class="jrpg-big-sub">Зелья (' + potCnt + '), Алхимия, Гранаты</span></button>' +
          '<button class="jrpg-big-btn" style="min-height:54px;border-color:#38bdf8;background:linear-gradient(160deg,#075985,#0c1e36);" onclick="SL.core.combatJRPG.setMenu(\'squad\')"><span class="jrpg-big-lbl">👥 ОТРЯД (' + sqCnt + ')</span><span class="jrpg-big-sub">Приказы, Навыки, Строй</span></button>' +
          '<button class="jrpg-big-btn" style="min-height:54px;border-color:#f59e0b;background:linear-gradient(160deg,#78350f,#2e1405);" onclick="SL.core.combatJRPG.setMenu(\'tactics\')"><span class="jrpg-big-lbl">🌀 ТАКТИКА / ПОБЕГ</span><span class="jrpg-big-sub">' + (isPvp ? "PvP-приёмы • Стойки" : "Стойки • Побег") + '</span></button>' +
        '</div>';
    }

    if (this.menu === "skills") {
      var activeSkills = (s.equippedSkills || []).map(function(id) { return SL.core.state.findSkill(id); }).filter(function(k) { return k && k.type === "active"; });
      var rows = activeSkills.map(function(sk) {
        var cd = (c.cooldowns && c.cooldowns[sk.id]) || 0;
        var cant = playing || cd > 0 || s.mp < sk.mpCost;
        var prev = (SL.core.combat3 && SL.core.combat3.describeSkillPreview) ? SL.core.combat3.describeSkillPreview(s, c, sk) : "";
        return '<button class="jrpg-item-btn violet" ' + (cant ? "disabled" : "") + ' onclick="SL.core.combatJRPG.doSkill(\'' + sk.id + '\')">' +
          '<div style="min-width:0;"><div style="font-weight:900;">⚡ ' + sk.name + '</div>' +
          (prev ? '<div class="txt-dim" style="font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + prev + '</div>' : '') + '</div>' +
          '<span class="pill ' + (cd > 0 ? "pill-danger" : "pill-gold") + '" style="flex-shrink:0;font-size:10px;">' + (cd > 0 ? ("КД " + cd) : (sk.mpCost + " MP")) + '</span>' +
        '</button>';
      }).join("");

      var standBtn = "";
      if (SL.core.standsForms && SL.core.standsForms.getEquippedStand) {
        var stObj = SL.core.standsForms.getEquippedStand(s);
        if (stObj) {
          var sf = SL.core.standsForms.ensureCombatSF(s, c);
          var chg = Math.min(100, Math.round(sf.standCharge || 0));
          var ready = chg >= 100;
          standBtn = '<button class="jrpg-item-btn gold" ' + (playing || !ready ? "disabled" : "") + ' onclick="SL.core.combatJRPG.setMenu(\'root\');SL.core.standsForms.castStandUlt()">' +
            '<div><b>' + stObj.ico + ' УЛЬТА КОМПАНЬОНА: ' + stObj.name + '</b><div class="txt-dim" style="font-size:10px;">' + (ready ? ("⚡ ГОТОВО! " + (stObj.ultName || "Абсолютный приём")) : ("Заряд: " + chg + "% / 100%")) + '</div></div>' +
            '<span class="pill pill-gold">' + chg + '%</span>' +
          '</button>';
        }
      }

      return '<div class="jrpg-sub-hdr"><b class="txt-violet" style="font-size:12px;">✨ НАВЫКИ (MP: ' + s.mp + '/' + s.maxMp + ')</b><button class="chip" style="padding:3px 9px !important;font-size:10.5px !important;" onclick="SL.core.combatJRPG.setMenu(\'action\')">← Назад</button></div>' +
        '<div class="jrpg-sub-scroll">' + standBtn + (rows || '<div class="txt-dim" style="text-align:center;font-size:11px;padding:10px;">Нет активных навыков в ячейках Профиля.</div>') + '</div>';
    }

    if (this.menu === "items") {
      var listHtml = "";
      var potIds = ["p_hp_small", "p_hp_big", "p_full_kit", "p_hp_royal", "p_elixir_s", "p_mp_small", "p_mp_big", "p_bandage", "p_mana_overdrive"];
      potIds.forEach(function(pid) {
        var qty = (s.inventory && s.inventory[pid]) || 0;
        if (qty <= 0) return;
        var it = (SL.data.items && SL.data.items.consumables) ? SL.data.items.consumables.find(function(x) { return x.id === pid; }) : null;
        if (!it) return;
        listHtml += '<button class="jrpg-item-btn" ' + dis + ' onclick="SL.core.combatJRPG.doQuickPotion(\'' + pid + '\')">' +
          '<div><b>🧪 ' + it.name + '</b><div class="txt-dim" style="font-size:10px;">' + it.desc + '</div></div>' +
          '<span class="pill pill-gold">×' + qty + '</span>' +
        '</button>';
      });

      if ((s.inventory && s.inventory.p_berserk_serum > 0) && !c.berserkActive) {
        listHtml += '<button class="jrpg-item-btn gold" ' + dis + ' onclick="SL.core.combatJRPG.setMenu(\'root\');SL.core.combat.playerAction(\'berserk_serum\')">' +
          '<div><b>💉 Сыворотка Берсерка</b><div class="txt-dim" style="font-size:10px;">+35% урона до конца боя (+25% по тебе)</div></div>' +
          '<span class="pill pill-danger">×' + s.inventory.p_berserk_serum + '</span>' +
        '</button>';
      }

      if (SL.core.balance130 && SL.data.alchemy130) {
        SL.core.balance130.ensureFields(s);
        SL.data.alchemy130.forEach(function(rec) {
          if (rec.id === "mana_shackle") return;
          var q = (s.bal130.alchemy && s.bal130.alchemy[rec.id]) || 0;
          if (q <= 0) return;
          listHtml += '<button class="jrpg-item-btn violet" ' + dis + ' onclick="SL.core.combatJRPG.doAlchemy(\'' + rec.id + '\')">' +
            '<div><b>' + rec.ico + ' ' + rec.name + '</b><div class="txt-dim" style="font-size:10px;">' + rec.desc + '</div></div>' +
            '<span class="pill pill-violet">×' + q + '</span>' +
          '</button>';
        });
      }

      if (SL.core.combatBag100 && SL.core.combatBag100.getOwnedList) {
        var bagItems = SL.core.combatBag100.getOwnedList(s).filter(function(x) { return x.qty > 0; });
        bagItems.forEach(function(bi) {
          listHtml += '<button class="jrpg-item-btn gold" ' + dis + ' onclick="SL.core.combatJRPG.doBagItem(\'' + bi.id + '\')">' +
            '<div><b>' + bi.ico + ' ' + bi.name + '</b><div class="txt-dim" style="font-size:10px;">' + bi.desc + '</div></div>' +
            '<span class="pill pill-gold">×' + bi.qty + '</span>' +
          '</button>';
        });
      }

      return '<div class="jrpg-sub-hdr"><b class="txt-success" style="font-size:12px;">🧪 ЗЕЛЬЯ, АЛХИМИЯ И ГРАНАТЫ</b><button class="chip" style="padding:3px 9px !important;font-size:10.5px !important;" onclick="SL.core.combatJRPG.setMenu(\'action\')">← Назад</button></div>' +
        '<div class="jrpg-sub-scroll">' + (listHtml || '<div class="txt-dim" style="text-align:center;font-size:11px;padding:10px;">Сумка пуста — купи зелья, гранаты или алхимию в Сеуле!</div>') + '</div>';
    }

    if (this.menu === "squad") {
      var ordersHtml = liveAllies.length > 0
        ? '<div class="grid-2" style="gap:4px;">' +
            [["balanced","⚖ Баланс"],["assault","⚔ Натиск"],["shield","🛡 Щит"],["focus","🎯 Фокус"]].map(function(o) {
              return '<button class="chip ' + (c.order === o[0] ? "active" : "") + '" style="text-align:center;font-size:10.5px;" onclick="SL.core.combat.setOrder(\'' + o[0] + '\')">' + o[1] + '</button>';
            }).join("") +
          '</div>'
        : '';

      var lineBtn = '<button class="jrpg-item-btn" onclick="SL.core.combat.togglePlayerLine()">' +
        '<span><b>Линия героя:</b> ' + (c.playerLine === "vanguard" ? "🛡 Авангард (полный урон)" : "🏹 Тыл (-35% урона по тебе)") + '</span>' +
        '<span class="pill">⇄ Сменить</span>' +
      '</button>';

      var allyRows = (c.mode === "gate" && SL.core.combat.getSquad)
        ? SL.core.combat.getSquad().filter(function(m) { return m.alive !== false && !m.fled; }).map(function(m) {
            var dying = m.dyingTurns > 0;
            return '<button class="jrpg-item-btn ' + (dying ? "gold" : "") + '" onclick="' +
              (dying ? ("SL.core.combatSquadBoss.openReviveAllyModal('" + m.id + "')") : ("SL.core.compSkills.openAllySkillModal('" + m.id + "')")) + '">' +
              '<div><b>' + (dying ? "🩸 " : "👤 ") + m.name + ' [' + m.rank + ']</b><div class="txt-dim" style="font-size:10px;">' + (dying ? ("ПРИ СМЕРТИ (" + m.dyingTurns + " х.) — Тапни, чтобы спасти!") : (m.role + " • Навыки и приказы ▸")) + '</div></div>' +
              '<span class="pill">' + m.hp + '/' + m.maxHp + '</span>' +
            '</button>';
          }).join("")
        : '<div class="txt-dim" style="text-align:center;font-size:11px;padding:6px;">В этом бою ты сражаешься в одиночку.</div>';

      return '<div class="jrpg-sub-hdr"><b class="txt-accent" style="font-size:12px;">👥 УПРАВЛЕНИЕ ОТРЯДОМ</b><button class="chip" style="padding:3px 9px !important;font-size:10.5px !important;" onclick="SL.core.combatJRPG.setMenu(\'action\')">← Назад</button></div>' +
        '<div class="jrpg-sub-scroll">' + lineBtn + ordersHtml + allyRows + '</div>';
    }

    if (this.menu === "tactics") {
      var body = "";
      if (isPvp && SL.core.pvp) {
        SL.core.pvp.initPvpState(c);
        var focus = c.pvp.focus || 0;
        body += '<div class="grid-2" style="gap:5px;">' +
          '<button class="btn btn-violet" style="padding:7px;font-size:11px;" ' + dis + ' onclick="SL.core.combatJRPG.setMenu(\'root\');SL.core.pvp.doPvpMove(\'interrupt\')">⚡ Перехват (vs Техн.)</button>' +
          '<button class="btn btn-danger" style="padding:7px;font-size:11px;" ' + dis + ' onclick="SL.core.combatJRPG.setMenu(\'root\');SL.core.pvp.doPvpMove(\'feint\')">🗡 Финт (vs Блок)</button>' +
        '</div>';
        if (focus >= 100) {
          body += '<button class="btn btn-gold" style="padding:7px;font-size:11.5px;" ' + dis + ' onclick="SL.core.combatJRPG.setMenu(\'root\');SL.core.pvp.doPvpMove(\'finisher\')">💥 ФИНИШЕР: СМЕРТЕЛЬНЫЙ РОСЧЕРК!</button>';
        }
      }

      if (SL.core.combatTactics) {
        var t = SL.core.combatTactics.ensureCombatTactics(c);
        var stBtns = ["berserk", "balanced", "fortress"].map(function(sid) {
          var so = SL.core.combatTactics.STANCES[sid];
          return '<button class="chip ' + (t.stance === sid ? "active" : "") + '" style="text-align:center;font-size:10px;" onclick="SL.core.combatTactics.setStance(\'' + sid + '\')">' + so.ico + ' ' + so.name + '</button>';
        }).join("");
        body += '<div class="grid-3" style="gap:4px;">' + stBtns + '</div>';
      }

      var noFlee = !!(s.currentGate && s.currentGate.isRed) || isPvp || c.isMonarch;
      body += '<button class="btn btn-ghost" style="border-color:rgba(244,63,94,.45);color:#fda4af;" ' + (noFlee || playing ? "disabled" : "") + ' onclick="SL.core.combatJRPG.setMenu(\'root\');SL.core.combat.playerAction(\'flee\')">' +
        (noFlee ? "🔒 Побег недоступен в этом бою" : "🏃 Попытаться сбежать из боя") +
      '</button>';

      return '<div class="jrpg-sub-hdr"><b class="txt-gold" style="font-size:12px;">🌀 ТАКТИКА И СТОЙКИ</b><button class="chip" style="padding:3px 9px !important;font-size:10.5px !important;" onclick="SL.core.combatJRPG.setMenu(\'action\')">← Назад</button></div>' +
        '<div class="jrpg-sub-scroll">' + body + '</div>';
    }

    return "";
  },

  renderCombatScreen: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return "";
    this.injectStyles();
    SL.core.combat.ensureFields(c);
    if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, c);

    var maxT = c.maxTurns || this.MAX_TURNS;
    var curT = c.turn || 1;
    var turnCls = curT >= maxT - 4 ? "crit" : (curT >= maxT - 9 ? "warn" : "");

    var sb = c.sb || null;
    var minTgt = (sb && SL.core.combatSquadBoss) ? SL.core.combatSquadBoss.getActiveMinionTarget(c) : null;
    var dispName = minTgt ? ("🎯 " + minTgt.ico + " " + minTgt.name + " [" + (minTgt.roleLabel || "Свита") + "]") : e.name;
    var dispHp = Math.max(0, minTgt ? minTgt.hp : e.hp);
    var dispMaxHp = Math.max(1, minTgt ? minTgt.maxHp : e.maxHp);
    var dispPct = Math.max(0, Math.min(100, Math.round((dispHp / dispMaxHp) * 100)));

    var aliveMinions = (sb && Array.isArray(sb.minions)) ? sb.minions.filter(function(m) { return m.alive; }) : [];
    var tgtStripHtml = "";
    if (aliveMinions.length > 0) {
      var bSel = !minTgt;
      tgtStripHtml = '<div class="jrpg-tgt-strip">' +
        '<button class="jrpg-tgt-chip' + (bSel ? " sel" : "") + '" onclick="SL.core.combatSquadBoss.selectTarget(\'boss\')">' + (bSel ? "🎯 " : "") + '👑 Босс ' + Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100) + '%</button>' +
        aliveMinions.map(function(mn) {
          var sel = minTgt && minTgt.id === mn.id;
          return '<button class="jrpg-tgt-chip' + (sel ? " sel" : "") + '" onclick="SL.core.combatSquadBoss.selectTarget(\'' + mn.id + '\')">' + (sel ? "🎯 " : "") + mn.ico + ' ' + (mn.roleLabel || mn.name.split(" ")[0]) + ' ' + Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100) + '%</button>';
        }).join("") +
      '</div>';
    }

    var pills = [];
    if (e.isHorde) pills.push('<span class="pill pill-danger" style="font-size:9.5px;padding:1px 5px;">👹 Орда ' + e.count + '/' + e.maxCount + '</span>');
    if (e.charging) pills.push('<span class="pill pill-danger pulse-alert" style="font-size:9.5px;padding:1px 5px;">⚠ УЛЬТА! Жми Парирование!</span>');
    if (!minTgt && sb && sb.bossShield > 0) pills.push('<span class="pill" style="font-size:9.5px;padding:1px 5px;color:#38bdf8;">🛡 Щит ' + sb.bossShield.toLocaleString("ru-RU") + '</span>');
    if (!minTgt && sb && sb.bossAtkBuffTurns > 0) pills.push('<span class="pill pill-danger" style="font-size:9.5px;padding:1px 5px;">🧙 АТК +25%</span>');
    if (e.bleedTurns > 0 || (minTgt && minTgt.bleedTurns > 0)) pills.push('<span class="pill pill-danger" style="font-size:9.5px;padding:1px 5px;">🩸 Кровоток</span>');
    if (c.markedTurns > 0) pills.push('<span class="pill" style="font-size:9.5px;padding:1px 5px;">👁 Метка</span>');
    if (SL.core.pvp && SL.core.pvp.isPvpCombat && SL.core.pvp.isPvpCombat(c)) {
      SL.core.pvp.initPvpState(c);
      var pInt = SL.core.pvp.getIntentDisplay(s, c);
      if (pInt && pInt.text) pills.push('<span class="pill pill-gold" style="font-size:9.5px;padding:1px 5px;">' + pInt.text.slice(0, 34) + '</span>');
    }

    var pHpPct = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
    var pMpPct = Math.max(0, Math.min(100, Math.round((s.mp / Math.max(1, s.maxMp)) * 100)));
    var momP = Math.max(0, Math.min(100, c.momentum || 0));
    var spd = (SL.core.combat3 && SL.core.combat3.getSpeed) ? SL.core.combat3.getSpeed() : 1;
    var lastLogLine = (SL.core.combat3 && SL.core.combat3._lastTurnSummary)
      ? SL.core.combat3._lastTurnSummary
      : ((c.log && c.log[0]) ? c.log[0].text : "Бой начался!");

    return '<div class="jrpg-combat-root sys-panel">' +
      '<div class="jrpg-top-hud">' +
        '<div class="row-between" style="gap:6px;">' +
          '<span class="jrpg-turn-pill ' + turnCls + '">⏳ Ход ' + curT + '/' + maxT + '</span>' +
          '<span style="font-size:11.5px;font-weight:900;color:' + (minTgt ? "#fde047" : "#fda4af") + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;text-align:center;">' + dispName + '</span>' +
          '<button class="chip" style="padding:2px 6px !important;font-size:10px !important;" onclick="SL.core.combat3.toggleSpeed()">' + (spd === 2 ? "⏩×2" : "▶×1") + '</button>' +
        '</div>' +
        '<div class="row-between" style="font-size:10px;color:#fecdd3;">' +
          '<span>АТК ' + (minTgt ? minTgt.atk : e.atk) + ' • Защ ' + (minTgt ? (minTgt.def || 0) : e.def) + '</span>' +
          '<b class="txt-mono">' + dispHp.toLocaleString("ru-RU") + ' / ' + dispMaxHp.toLocaleString("ru-RU") + ' ОЗ</b>' +
        '</div>' +
        '<div class="bar-wrap" style="height:9px;"><div class="bar-fill bar-enemy" style="width:' + dispPct + '%;' + (minTgt ? "background:linear-gradient(90deg,#d97706,#fde047);" : "") + '"></div></div>' +
        (pills.length ? '<div style="display:flex;gap:4px;flex-wrap:wrap;">' + pills.join("") + '</div>' : '') +
      '</div>' +

      '<div class="jrpg-stage-box">' +
        tgtStripHtml +
        '<canvas id="jrpg-stage-cv" class="jrpg-stage-canvas" width="360" height="210" onclick="SL.core.combatJRPG.onStageTap(event)"></canvas>' +
        '<div class="jrpg-ticker-ov c3-ticker-txt">' + lastLogLine + '</div>' +
      '</div>' +

      '<div class="jrpg-hero-strip">' +
        '<div class="jrpg-hero-bars">' +
          '<div>' +
            '<div class="jrpg-mini-lbl"><span style="color:#6ee7b7;">❤️ ' + s.hp + '/' + s.maxHp + (c.arcaneBarrier > 0 ? (" 🔮" + c.arcaneBarrier) : "") + '</span></div>' +
            '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-hp" style="width:' + pHpPct + '%"></div></div>' +
          '</div>' +
          '<div>' +
            '<div class="jrpg-mini-lbl"><span style="color:#7dd3fc;">💧 ' + s.mp + '/' + s.maxMp + '</span><span style="color:#c084fc;">⚡' + momP + '%</span></div>' +
            '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-mp" style="width:' + pMpPct + '%"></div></div>' +
          '</div>' +
        '</div>' +
        '<button class="chip" style="padding:5px 7px !important;font-size:10.5px !important;flex-shrink:0;" onclick="SL.core.combatJRPG.openLogModal()">📜 Лог</button>' +
      '</div>' +

      '<div class="jrpg-cmd-panel">' +
        this.renderCommandPanel(s, c, e) +
      '</div>' +
    '</div>';
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭТАПА 5.1 (v1.7.0) В ДВИЖОК
// ==========================================
(function() {
  SL.core.combatJRPG.injectStyles();

  if (SL.core.combat) {
    // 1. Полное отключение механики Пробития Стойки
    SL.core.combat.damagePoise = function() { return false; };

    var origAct170 = SL.core.combat.playerAction;
    SL.core.combat.playerAction = function(action, skillId) {
      if (action === "heavy") action = "attack";
      return origAct170.call(this, action, skillId);
    };

    // 2. ЛИМИТ 30 ХОДОВ: после 30/30 -> поражение от истощения!
    var origEnTurn170 = SL.core.combat.enemyTurn;
    SL.core.combat.enemyTurn = function(extraCounter) {
      var ret = origEnTurn170.call(this, extraCounter);
      var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
      if (s && c && e && e.hp > 0 && s.hp > 0 && SL.core.state.screen === "combat") {
        var maxT = c.maxTurns || SL.core.combatJRPG.MAX_TURNS;
        if ((c.turn || 1) > maxT) {
          this.addCLog("bad", "⏳ ЛИМИТ ХОДОВ (" + maxT + "/" + maxT + ") ИСЧЕРПАН! Бой проигран от истощения!");
          SL.ui.toast("⏳ Лимит 30 ходов исчерпан — поражение!", "danger");
          if (c.mode === "hunter_duel") {
            s.hp = 1; s.fatigue = Math.min(100, s.fatigue + 30); s.reputation -= 8;
            s.combat = null; SL.core.state.screen = "main";
            SL.core.time.advancePhase(1, 14); SL.core.state.saveRun(); SL.ui.render();
          } else {
            SL.core.state.triggerDefeat("Превышен лимит боя (" + maxT + "/" + maxT + " ходов) против " + e.name + " [" + (e.rank || "E") + "].");
          }
        }
      }
      return ret;
    };
  }

  // 3. Одноэкранный JRPG viewCombat + защита от старого reorderCombatDOM
  SL.ui.viewCombat = function() {
    return SL.core.combatJRPG.renderCombatScreen();
  };

  if (SL.core.uiHubs && SL.core.uiHubs.reorderCombatDOM) {
    var origRe170 = SL.core.uiHubs.reorderCombatDOM;
    SL.core.uiHubs.reorderCombatDOM = function() {
      if (document.querySelector(".jrpg-combat-root")) return;
      return origRe170.call(this);
    };
  }

  var origRender170 = SL.ui.render;
  SL.ui.render = function() {
    var ret = origRender170.call(this);
    var inC = (SL.core.state.screen === "combat" && SL.core.state.run && SL.core.state.run.combat);
    document.body.classList.toggle("jrpg-in-combat", !!inC);
    if (inC) {
      SL.core.combatJRPG.startStageLoop();
    } else {
      SL.core.combatJRPG.menu = "root";
      if (SL.core.combatJRPG._raf) {
        cancelAnimationFrame(SL.core.combatJRPG._raf);
        SL.core.combatJRPG._raf = null;
      }
    }
    return ret;
  };

  // 4. Авто-очистка старых квестов на Пробитие Стойки при загрузке сейва + версия v1.7.0!
  var origMig170 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig170.call(this, raw);
    if (s) {
      if (Array.isArray(s.guildContracts)) {
        s.guildContracts = s.guildContracts.filter(function(ct) { return ct && ct.metric !== "poiseBreaks"; });
      }
      if (s.urgentQuest && s.urgentQuest.metric === "poiseBreaks") {
        s.urgentQuest = null;
      }
      if (s.urgentSystemQuest && s.urgentSystemQuest.metric === "poise") {
        s.urgentSystemQuest = null;
      }
      s.version = "1.7.0";
    }
    return s;
  };
  if (SL.core && SL.core.state) SL.core.state.VERSION = "1.7.0";

  if (SL.ui && SL.ui.viewTitle) {
    var origTitle170 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle170.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.0 (Этап 5.1) • Одноэкранный JRPG-Бой 60fps, Лимит 30 Ходов, 3 Кнопки и Без Пробития"
      );
    };
  }
})();
