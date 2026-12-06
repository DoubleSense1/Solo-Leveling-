window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ СТАБИЛЬНОСТИ И ИСПРАВЛЕНИЯ БАГОВ (v0.8.7)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.7";
}

(function() {
  var origMig87 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig87.call(this, raw);
    s.version = "0.8.7";
    return s;
  };

  var origVic87 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return origVic87.call(this);
    if (s.hp <= 0 || (SL.core.combat3 && SL.core.combat3._pendingDefeat)) return;
    var curEnKey87 = c.enemy ? ((c.enemy.id || c.enemy.name || "e") + "_" + (c.shadowWaveIdx || 0) + "_" + (c.pantheonPhase2Done ? 2 : 1)) : "none";
    if (c._v87VictoryQueued && c._v87VicLockKey === curEnKey87) return;
    c._v87VictoryQueued = true;
    c._v87VicLockKey = curEnKey87;

    var wasArena = (c.mode === "guild_arena");
    var gwMode = (s.guildWarState && s.guildWarState.arenaSponsorMode) ? s.guildWarState.arenaSponsorMode : "none";
    var hasBiz = !!(s.empire && s.empire.businesses && s.empire.businesses.length > 0);
    var hasGang = !!(s.gangState && s.gangState.created);

    function applyArenaBonus(wonDelta) {
      if (!wasArena || wonDelta <= 0) return;
      if (gwMode === "biz" && hasBiz) {
        var extraB = Math.round(wonDelta * 0.30);
        if (extraB > 0) {
          s.won += extraB;
          SL.core.state.addLog("good", "📺 Спонсорство бизнеса на Арене (+30%): +₩" + extraB.toLocaleString("ru-RU") + "!");
          SL.core.state.saveRun();
        }
      } else if (gwMode === "gang" && hasGang) {
        var extraG = Math.round(wonDelta * 0.25);
        if (extraG > 0) {
          s.won += extraG;
          s.gangState.heat = Math.min(100, (s.gangState.heat || 0) + 4);
          SL.core.state.addLog("good", "☠️ Договорные ставки банды на Арене (+25%): +₩" + extraG.toLocaleString("ru-RU") + " (+4 Жары)!");
          SL.core.state.saveRun();
        }
      }
    }

    var isCap = !!(SL.core.combat3 && SL.core.combat3._capturing);
    var ret = origVic87.call(this);

    if (isCap && wasArena && SL.core.combat3 && typeof SL.core.combat3._pendingVictory === "function") {
      var wrappedPending = SL.core.combat3._pendingVictory;
      SL.core.combat3._pendingVictory = function() {
        var wPre = s.won;
        wrappedPending();
        applyArenaBonus(s.won - wPre);
      };
    }
    return ret;
  };

  var origDef87 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    var wasArena = !!(c && c.mode === "guild_arena");
    var isCap = !!(SL.core.combat3 && SL.core.combat3._capturing);
    var ret = origDef87.call(this, cause, repPenalty);
    if (wasArena && isCap && SL.core.combat3 && SL.core.combat3._pendingDefeat && typeof SL.core.combat3._pendingDefeat.exec === "function") {
      var origExec = SL.core.combat3._pendingDefeat.exec;
      SL.core.combat3._pendingDefeat.exec = function() {
        origExec();
        if (s && s.arenaState) {
          if (s.arenaState.rating < 500) s.arenaState.rating = 500;
          if (SL.core.arenaV3 && SL.core.arenaV3.rollRankedOpponents) SL.core.arenaV3.rollRankedOpponents(s);
          SL.core.state.saveRun();
        }
      };
    }
    return ret;
  };

  var origEnTurn87 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var res = origEnTurn87.call(this, extraCounter);
    var s = SL.core.state.run;
    if (s && s.hp <= 0 && SL.core.combat3 && SL.core.combat3._pendingDefeat) {
      SL.core.combat3._pendingVictory = null;
    }
    return res;
  };

  if (SL.core.guildWars && SL.core.guildWars.resolveEmpireEvent) {
    var origResolveEv87 = SL.core.guildWars.resolveEmpireEvent;
    var eventCosts = { vip_gold: 45000, tax_bribe: 60000, tender_go: 110000, strike_pay: 55000, rival_sue: 75000, snitch_feed: 40000 };
    SL.core.guildWars.resolveEmpireEvent = function(fnKey) {
      var s = SL.core.state.run;
      if (!s || !s.guildWarState) return;
      var need = eventCosts[fnKey] || 0;
      if (need > 0 && s.won < need) {
        SL.ui.toast("Не хватает Вон для этого решения (нужно " + need.toLocaleString("ru-RU") + " ₩)!", "danger");
        return;
      }
      return origResolveEv87.call(this, fnKey);
    };
  }

  if (SL.core.empire && SL.core.empire.sellBusiness) {
    SL.core.empire.sellBusiness = function(bizIdx, val) {
      var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
      if (!biz) return;
      var def = this.getBizDef(biz.id);
      s.empire.businesses.splice(bizIdx, 1);
      if (s.empire.activeRaid) {
        if (s.empire.activeRaid.bizIdx === bizIdx) s.empire.activeRaid = null;
        else if (s.empire.activeRaid.bizIdx > bizIdx) s.empire.activeRaid.bizIdx -= 1;
      }
      s.won += val;
      SL.core.state.recalcDerived(false);
      SL.core.state.addLog("sys", "💼 ПРОДАЖА БИЗНЕСА (Exit): «" + def.name + "» продан за +" + val.toLocaleString("ru-RU") + " ₩!");
      SL.ui.toast("💼 Продано за +" + val.toLocaleString("ru-RU") + " ₩!", "gold");
      SL.core.state.saveRun();
      SL.ui.closeModal();
      SL.ui.render();
    };
  }

  if (SL.core.tourneyV2 && SL.core.tourneyV2.finalizeRoundWin) {
    var origFinWin87 = SL.core.tourneyV2.finalizeRoundWin;
    SL.core.tourneyV2.finalizeRoundWin = function(s, scoreStr, isCleanSweep) {
      origFinWin87.call(this, s, scoreStr, isCleanSweep);
      var t = (s && s.arenaState) ? s.arenaState.activeTourney : null;
      if (t && t.bracket && t.bracket[1] && Array.isArray(s.log) && s.log[0] && /ТУРНИР 32/.test(s.log[0].text || "")) {
        s.log[0].text = s.log[0].text.replace(/vs «[^»]+»/, "vs «" + t.bracket[1].name + "»");
      }
    };
  }

  if (SL.core.arena && SL.core.arena.getAll30Guilds) {
    var origAll30_87 = SL.core.arena.getAll30Guilds;
    SL.core.arena.getAll30Guilds = function() {
      var list = origAll30_87.call(this);
      var s = SL.core.state.run;
      if (!s || !SL.core.guildWars) return list;
      var alive = list.filter(function(g) { return !SL.core.guildWars.isGuildDestroyed(s, g.id); });
      return alive.length >= 4 ? alive : list;
    };
  }

  if (SL.core.gangs && SL.core.gangs.findRoofGuildObj) {
    var origFindRoof87 = SL.core.gangs.findRoofGuildObj;
    SL.core.gangs.findRoofGuildObj = function(distDef) {
      var rg = origFindRoof87.call(this, distDef);
      var s = SL.core.state.run;
      if (rg && s && SL.core.guildWars && SL.core.guildWars.isGuildDestroyed(s, rg.id)) return null;
      return rg;
    };
  }

  if (SL.core.gangs && SL.core.gangs.startDistrictBattle) {
    var origStartDist87 = SL.core.gangs.startDistrictBattle;
    SL.core.gangs.startDistrictBattle = function(distId, stageNum) {
      origStartDist87.call(this, distId, stageNum);
      var s = SL.core.state.run, c = s ? s.combat : null;
      var def = this.getDistrictDef(distId);
      if (c && c.sb && Array.isArray(c.sb.minions) && def && def.guildRoof && !this.findRoofGuildObj(def)) {
        c.sb.minions = c.sb.minions.filter(function(m) { return m.id !== "min_guild_officer"; });
      }
    };
  }

  if (SL.core.empire && SL.core.empire.setView) {
    var origSetView87 = SL.core.empire.setView;
    SL.core.empire.setView = function(v) {
      if (v === "split" && SL.core.gangs) SL.core.gangs._activeSubTab = "map";
      return origSetView87.call(this, v);
    };
  }

  if (SL.ui && SL.ui.closeModal) {
    var origCloseModal87 = SL.ui.closeModal;
    SL.ui.closeModal = function() {
      if (SL.core.minigames && SL.core.minigames.stopReactLoop) {
        SL.core.minigames.stopReactLoop();
        if (SL.core.minigames._reactState) SL.core.minigames._reactState.running = false;
      }
      return origCloseModal87.call(this);
    };
  }

  if (SL.ui && SL.ui.buildSkillsListHtml) {
    var origBuildSk87 = SL.ui.buildSkillsListHtml;
    SL.ui.buildSkillsListHtml = function() {
      var html = origBuildSk87.call(this);
      html = html.replace(/(<div class="sk3-tag-row">[\s\S]*?<\/div>)(\s*<div class="sk3-tag-row">[\s\S]*?<\/div>)+/g, "$1");
      return html;
    };
  }

  if (SL.core.guildWars && SL.core.guildWars.liquidateCapturedGuild) {
    var origLiq87 = SL.core.guildWars.liquidateCapturedGuild;
    SL.core.guildWars.liquidateCapturedGuild = function(guildId) {
      origLiq87.call(this, guildId);
      var s = SL.core.state.run;
      if (s && s.guildWarState) {
        var tot = Object.keys(s.guildWarState.destroyedGuilds || {}).length + Object.keys(s.guildWarState.capturedGuilds || {}).length;
        if (tot >= 3 && SL.core.endgame) SL.core.endgame.awardTitle("t_guild_devourer");
        SL.core.state.recalcDerived(false);
        SL.core.state.saveRun();
      }
    };
  }

  var stEl = document.createElement("style");
  stEl.textContent =
    ".bottom-nav .nav-btn span:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}" +
    "@media(max-width:370px){.bottom-nav .nav-btn{font-size:9px !important;}.bottom-nav .nav-ico{font-size:18px !important;}}";
  document.head.appendChild(stEl);
})();
