window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 10/20 (v0.5.9): ЖИВЫЕ РЕЙТИНГИ МИРА
// NPC ходят в рейды, растут в силе, проходят переоценку,
// получают травмы, меняют гильдии, обгоняют игрока и гибнут в прорывах!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.9";
}

SL.core.rankings = {
  // Сюжетно важные NPC не гибнут случайно в фоновой симуляции
  PROTECTED_IDS: {
    kr_jinwoo: true, kr_s_1: true, kr_s_2: true, kr_s_3: true,
    kr_s_4: true, kr_a_1: true, kr_d_1: true, hw_thomas: true
  },

  RANK_UP_THRESHOLDS: {
    E: { next: "D", power: 135 },
    D: { next: "C", power: 360 },
    C: { next: "B", power: 920 },
    B: { next: "A", power: 2300 }
  },

  ensureFields: function(s) {
    if (!s) return;
    if (!s.npcLiveState || typeof s.npcLiveState !== "object") s.npcLiveState = {};
    if (!Array.isArray(s.rankingFeed)) s.rankingFeed = [];
    if (!s.prevRankPos || typeof s.prevRankPos !== "object") s.prevRankPos = {};
    if (typeof s.lastRankSimDay !== "number") s.lastRankSimDay = 0;
  },

  getStateFor: function(s, id) {
    this.ensureFields(s);
    if (!s.npcLiveState[id]) {
      s.npcLiveState[id] = {
        powerDelta: 0,
        rankOverride: null,
        guildOverride: null,
        injuredDays: 0,
        lastDelta: 0,
        raidsCleared: 0
      };
    }
    return s.npcLiveState[id];
  },

  pushFeed: function(s, tag, text) {
    this.ensureFields(s);
    s.rankingFeed.unshift({ day: s.day, tag: tag, text: text });
    if (s.rankingFeed.length > 24) s.rankingFeed.pop();
  },

  // === ЕЖЕДНЕВНАЯ ЖИВАЯ СИМУЛЯЦИЯ МИРА ОХОТНИКОВ ===
  tickDaily: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.lastRankSimDay === s.day) return;
    s.lastRankSimDay = s.day;

    var self = this;
    var myPower = SL.core.state.getPowerRating();

    // 1. Восстановление травмированных NPC и сброс флага последнего дельта-прыжка
    Object.keys(s.npcLiveState).forEach(function(id) {
      var st = s.npcLiveState[id];
      if (!st) return;
      if (st.injuredDays > 0) st.injuredDays = Math.max(0, st.injuredDays - 1);
      st.lastDelta = 0;
    });

    // 2. Собираем живых кандидатов (не в отряде игрока, не Джин-Ву)
    var alivePool = (SL.data.hunters || []).filter(function(h) {
      if (s.deadHunters && s.deadHunters.indexOf(h.id) !== -1) return false;
      if (h.id === "kr_jinwoo") return false;
      if (s.party && s.party.indexOf(h.id) !== -1) return false;
      return true;
    });
    if (!alivePool.length) return;

    // 3. Симулируем 4 активных события за день среди охотников Кореи и Мира
    var eventsCount = 4;
    var used = {};
    for (var i = 0; i < eventsCount; i++) {
      var pick = alivePool[Math.floor(Math.random() * alivePool.length)];
      if (!pick || used[pick.id]) continue;
      used[pick.id] = true;

      var st = this.getStateFor(s, pick.id);
      if (st.injuredDays > 0) continue; // В госпитале не ходит в рейды

      var snapBefore = SL.core.world.getHunterSnapshot(pick);
      var roll = Math.random();

      if (roll < 0.70) {
        // УСПЕШНЫЙ РЕЙД / РОСТ СИЛЫ!
        var baseP = Math.max(20, pick.power || 50);
        var capBonus = Math.round(baseP * 0.65); // Максимум +65% от базовой мощи, чтобы не ломать баланс
        if (st.powerDelta < capBonus) {
          var gain = Math.max(3, Math.round(baseP * (0.015 + Math.random() * 0.032)));
          st.powerDelta = Math.min(capBonus, st.powerDelta + gain);
          st.lastDelta = gain;
          st.raidsCleared += 1;

          var newPower = snapBefore.power + gain;
          // Проверка: обогнал ли игрока в его ранге?
          if (snapBefore.officialRank === s.rank && snapBefore.power <= myPower && newPower > myPower) {
            this.pushFeed(s, "ОБГОН", "⚡ " + pick.name + " [" + snapBefore.officialRank + "] закрыл рейд (+" + gain + ") и обошёл тебя в рейтинге!");
            SL.core.state.addLog("warn", "РЕЙТИНГ: Охотник " + pick.name + " [" + snapBefore.officialRank + "] усилился и обогнал тебя в таблице!");
          } else if (gain >= 25 || i === 0) {
            this.pushFeed(s, "РЕЙД", "▲ " + pick.name + " [" + snapBefore.officialRank + "] успешно закрыл Врата (Сила +" + gain + ").");
          }

          // Проверка на ПЕРЕОЦЕНКУ РАНГА для E/D/C/B охотников!
          var curRk = st.rankOverride || pick.rank;
          var ru = this.RANK_UP_THRESHOLDS[curRk];
          if (ru && newPower >= ru.power && Math.random() < 0.35) {
            st.rankOverride = ru.next;
            var msgUp = "🏆 ПЕРЕОЦЕНКА NPC: " + pick.name + " прорвался из " + curRk + " в " + ru.next + "-ранг!";
            this.pushFeed(s, "РАНГ ▲", msgUp);
            s.news.unshift({ day: s.day, tag: "РЕЙТИНГ", kind: "world", headline: msgUp });
            if (s.news.length > 80) s.news.pop();
          }
        }
      } else if (roll < 0.87) {
        // ТРАВМА В СЛОЖНЫХ ВРАТАХ (выбывает на 2–4 дня, временный штраф силы -20%)
        st.injuredDays = 2 + Math.floor(Math.random() * 3);
        st.lastDelta = -Math.max(5, Math.round(snapBefore.power * 0.20));
        this.pushFeed(s, "ТРАВМА", "🩹 " + pick.name + " [" + snapBefore.officialRank + "] ранен в рейде (в госпитале на " + st.injuredDays + " дн.).");
      } else if (roll < 0.96 && pick.region === "kr" && !this.PROTECTED_IDS[pick.id]) {
        // СМЕНА ГИЛЬДИИ (только для рядовых и региональных корейских охотников)
        var krGuilds = (SL.data.koreanGuilds || []).map(function(g) { return g.name; });
        if (krGuilds.length) {
          var nextG = krGuilds[Math.floor(Math.random() * krGuilds.length)];
          if (nextG && nextG !== snapBefore.guild) {
            st.guildOverride = nextG;
            this.pushFeed(s, "ТРАНСФЕР", "🏛 " + pick.name + " [" + snapBefore.officialRank + "] перешёл в «" + nextG.replace("Гильдия ", "") + "».");
          }
        }
      } else if (!this.PROTECTED_IDS[pick.id] && snapBefore.officialRank !== "S" && snapBefore.officialRank !== "S+" && snapBefore.officialRank !== "SS") {
        // ГИБЕЛЬ В ПРОРЫВЕ ВРАТ (~4% на выбранного, никогда не трогает S-рангов и ключевых героев)
        if (s.deadHunters.indexOf(pick.id) === -1) {
          s.deadHunters.push(pick.id);
          if (SL.core.murderWantedFix && SL.core.murderWantedFix.markNonPlayerDeath) SL.core.murderWantedFix.markNonPlayerDeath(s, pick.id);
          var deadMsg = "☠ ПРОРЫВ ВРАТ: Охотник " + pick.name + " [" + snapBefore.officialRank + ", " + snapBefore.guild + "] погиб в подземелье!";
          this.pushFeed(s, "ГИБЕЛЬ", deadMsg);
          s.news.unshift({ day: s.day, tag: "ТРАГЕДИЯ", kind: "world", headline: deadMsg });
          if (s.news.length > 80) s.news.pop();
        }
      }
    }

    // 4. Обновляем снимки позиций для стрелок ▲/▼
    this.snapshotPositions(s);
  },

  snapshotPositions: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var myP = SL.core.state.getPowerRating();
    // Считаем позиции живых мировых и корейских топов
    var listW = (SL.data.hunters || []).filter(function(h) { return h.region === "world"; })
      .map(function(h) { return SL.core.world.getHunterSnapshot(h); })
      .filter(function(h) { return !h.isDead; });
    listW.sort(function(a, b) { return b.power - a.power; });
    listW.forEach(function(h, idx) {
      if (typeof s.prevRankPos[h.id] === "undefined") s.prevRankPos[h.id] = idx + 1;
    });

    ["S", "A", "B", "C", "D", "E"].forEach(function(rk) {
      var listK = (SL.data.hunters || []).filter(function(h) { return h.region === "kr"; })
        .map(function(h) { return SL.core.world.getHunterSnapshot(h); })
        .filter(function(h) { return !h.isDead && h.officialRank === rk; });
      if (s.rank === rk) listK.push({ id: "__player__", power: myP });
      listK.sort(function(a, b) { return b.power - a.power; });
      listK.forEach(function(h, idx) {
        if (typeof s.prevRankPos[h.id] === "undefined") s.prevRankPos[h.id] = idx + 1;
      });
    });
  },

  getTrendBadge: function(s, id, curPlace, lastDelta) {
    var prev = (s && s.prevRankPos) ? s.prevRankPos[id] : undefined;
    if (typeof prev === "number" && prev !== curPlace) {
      if (curPlace < prev) return '<span class="txt-success" style="font-size:10px;font-weight:800;">▲' + (prev - curPlace) + '</span>';
      return '<span class="txt-danger" style="font-size:10px;font-weight:800;">▼' + (curPlace - prev) + '</span>';
    }
    if (lastDelta > 0) return '<span class="txt-success" style="font-size:10px;">+' + lastDelta + '</span>';
    if (lastDelta < 0) return '<span class="txt-danger" style="font-size:10px;">' + lastDelta + '</span>';
    return '';
  },

  renderFeedBox: function(s) {
    this.ensureFields(s);
    if (!s.rankingFeed.length) {
      return '<div class="card txt-dim" style="font-size:11px;">📡 Живой рейтинг активен: каждый день охотники Кореи и Мира ходят в рейды, растут в силе, получают травмы и меняют гильдии.</div>';
    }
    var rows = s.rankingFeed.slice(0, 4).map(function(f) {
      var cls = f.tag === "ГИБЕЛЬ" || f.tag === "ТРАВМА" ? "bad" : (f.tag === "РАНГ ▲" || f.tag === "ОБГОН" ? "sys" : "good");
      return '<div class="log-entry ' + cls + '" style="font-size:11px;"><span class="txt-dim txt-mono">[Д' + f.day + ']</span> ' + f.text + '</div>';
    }).join("");
    return '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ 📡 ЖИВАЯ ЛЕНТА РЕЙТИНГОВ ]</span><span class="pill">Погибших в мире: ' + (s.deadHunters ? s.deadHunters.length : 0) + '</span></div>' +
      '<div class="stack" style="gap:4px;">' + rows + '</div>' +
    '</div>';
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЖИВЫХ РЕЙТИНГОВ В ДВИЖОК (v0.5.9)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.rankings.ensureFields(s);
    s.version = "0.5.9";
    return s;
  };

  // 2. Патчим getHunterSnapshot для применения живой силы, ранга, гильдии и травм!
  var origSnap = SL.core.world.getHunterSnapshot;
  SL.core.world.getHunterSnapshot = function(h) {
    var snap = origSnap.call(this, h);
    var s = SL.core.state.run;
    if (!s || !h || h.isJinWoo || snap.isDead) return snap;
    SL.core.rankings.ensureFields(s);
    var st = s.npcLiveState[h.id];
    if (!st) return snap;

    if (st.rankOverride) snap.officialRank = st.rankOverride;
    if (st.guildOverride) snap.guild = st.guildOverride;
    snap.injuredDays = st.injuredDays || 0;
    snap.lastDelta = st.lastDelta || 0;
    snap.raidsCleared = st.raidsCleared || 0;

    var baseP = Math.max(1, snap.power || 1);
    var liveP = Math.max(10, baseP + (st.powerDelta || 0));
    if (snap.injuredDays > 0) liveP = Math.max(10, Math.round(liveP * 0.80));
    var ratio = liveP / baseP;
    snap.power = liveP;
    if (ratio !== 1) {
      snap.hp = Math.max(20, Math.round((snap.hp || 50) * Math.pow(ratio, 0.75)));
      snap.atk = Math.max(5, Math.round((snap.atk || 10) * Math.pow(ratio, 0.65)));
      snap.def = Math.max(1, Math.round((snap.def || 3) * Math.pow(ratio, 0.65)));
    }
    return snap;
  };

  // 3. Обновляем поиск состава гильдии с учётом живых трансферов (guildOverride)!
  if (SL.core.guilds && SL.core.guilds.getRoster) {
    SL.core.guilds.getRoster = function(guildId) {
      var det = this.getDetails(guildId);
      var matches = det.match || [];
      if (!matches.length) return [];
      return (SL.data.hunters || []).map(function(h) {
        return SL.core.world.getHunterSnapshot(h);
      }).filter(function(snap) {
        return matches.some(function(m) { return snap.guild === m || (snap.guild && snap.guild.indexOf(m) !== -1); });
      });
    };
  }

  // 4. Запрещаем нанимать раненого в госпитале NPC (пока не вылечится!)
  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var h = this.getHunterById(hunterId);
    if (h && h.injuredDays > 0) {
      SL.ui.toast(h.name + " сейчас в госпитале после рейда (ещё " + h.injuredDays + " дн.)!", "warn");
      return;
    }
    return origHire.call(this, hunterId);
  };

  // 5. Ежедневный тик живых рейтингов
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.rankings.tickDaily();
    }
  };

  // 6. Обновлённые вкладки 🇰🇷 Топ Кореи и 🏆 Топ Мира с живыми позициями, трендами и лентой!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var wt = this.worldTab;
    if (wt === "kr_hunters" || wt === "world_hunters") {
      var s = SL.core.state.run, myP = SL.core.state.getPowerRating();
      SL.core.rankings.ensureFields(s);
      var crisisDot = (s && s.worldCrisis) ? " 🚨" : "";
      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "my_party", lbl: "👥 Отряд (" + (1 + SL.core.world.getPartyMembers().length) + "/8)" },
        { id: "npcs", lbl: "🤝 Биржа NPC" },
        { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
        { id: "world_hunters", lbl: "🏆 Топ Мира" },
        { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
        { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
        { id: "canon", lbl: "📜 Хроника" }
      ].map(function(t) {
        return '<button class="chip ' + (wt === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>';
      }).join("");

      function renderLiveRow(h, place) {
        if (h.isPlayer) {
          var trP = SL.core.rankings.getTrendBadge(s, "__player__", place, 0);
          return '<div class="card" style="border-color:var(--gold);background:rgba(251,191,36,0.12);">' +
            '<div class="row-between"><b>#' + place + ' ' + h.name + ' ' + trP + '</b><span class="rank-badge rank-' + h.rank + '">' + h.rank + '</span></div>' +
            '<div class="row-between txt-dim" style="font-size:11.5px;"><span>' + h.role + ' • ' + h.guild + '</span><b class="txt-gold">Сила: ' + h.power.toLocaleString("ru-RU") + '</b></div></div>';
        }
        var tr = SL.core.rankings.getTrendBadge(s, h.id, place, h.lastDelta || 0);
        var injBadge = h.injuredDays > 0 ? ' <span class="pill pill-danger">🩹 ' + h.injuredDays + 'д</span>' : '';
        return '<div class="card ' + (h.isJinWoo ? "card-violet" : "") + '" style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">' +
          '<div class="row-between"><div><b>#' + place + ' ' + h.flag + ' ' + h.name + '</b> ' + tr + injBadge + '</div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span></div>' +
          '<div class="row-between txt-dim" style="font-size:11.5px;margin-top:3px;"><span>' + h.role + ' • ' + h.guild + '</span><span>Сила: <b class="txt-accent">' + h.power.toLocaleString("ru-RU") + '</b> • Досье ▸</span></div></div>';
      }

      var body = "";
      var feedHtml = SL.core.rankings.renderFeedBox(s);

      if (wt === "world_hunters") {
        var listW = SL.data.hunters.filter(function(h) { return h.region === "world"; })
          .map(function(h) { return SL.core.world.getHunterSnapshot(h); })
          .filter(function(h) { return !h.isDead; });
        var jwSnap = SL.core.world.getHunterById("kr_jinwoo");
        if (jwSnap && !jwSnap.isDead && s.day >= 182) listW.push(jwSnap);
        listW.push({ isPlayer: true, id: "__player__", name: "★ " + s.name + " (ТЫ)", flag: "🇰🇷", country: "Южная Корея", rank: s.rank, role: "Второй Игрок", guild: s.guild ? s.guild.name : "Одиночка", power: myP });
        listW.sort(function(a, b) { return b.power - a.power; });
        var myPlaceW = listW.findIndex(function(x) { return x.isPlayer; }) + 1;
        body = feedHtml +
          '<div class="card row-between" style="font-size:11.5px;border-color:var(--gold);"><span>🏆 Твоя позиция в мировом рейтинге:</span><b class="txt-gold">#' + myPlaceW + ' из ' + listW.length + '</b></div>' +
          listW.slice(0, 12).map(function(h, idx) { return renderLiveRow(h, idx + 1); }).join("");
      } else {
        var rf = this.krRankFilter;
        var rChips = ["S", "A", "B", "C", "D", "E"].map(function(r) {
          return '<button class="chip ' + (rf === r ? "active" : "") + '" onclick="SL.ui.setKrRank(\'' + r + '\')">Ранг ' + r + '</button>';
        }).join("");
        var listK = SL.data.hunters.filter(function(h) { return h.region === "kr"; })
          .map(function(h) { return SL.core.world.getHunterSnapshot(h); })
          .filter(function(h) { return !h.isDead && h.officialRank === rf; });
        if (s.rank === rf) listK.push({ isPlayer: true, id: "__player__", name: "★ " + s.name + " (ТЫ)", flag: "🇰🇷", country: "Южная Корея", rank: s.rank, role: "Второй Игрок", guild: s.guild ? s.guild.name : "Одиночка", power: myP });
        listK.sort(function(a, b) { return b.power - a.power; });
        var myPlaceK = listK.findIndex(function(x) { return x.isPlayer; }) + 1;
        body = feedHtml +
          '<div class="sys-panel pad stack">' +
            '<div class="sys-title"><span>[ ЖИВОЙ РЕЙТИНГ КОРЕИ: РАНГ ' + rf + ' (' + listK.length + ' живых) ]</span>' + (myPlaceK > 0 ? '<span class="pill pill-gold">Ты #' + myPlaceK + '</span>' : '') + '</div>' +
            '<div class="chip-row">' + rChips + '</div>' +
          '</div>' +
          listK.slice(0, 12).map(function(h, idx) { return renderLiveRow(h, idx + 1); }).join("");
      }

      return this.renderBanner("guild_district.jpg", "city", "ЖИВЫЕ РЕЙТИНГИ ОХОТНИКОВ", wt === "kr_hunters" ? "Топ Южной Кореи" : "Мировой Топ Сильнейших", "NPC растут в рейдах, получают травмы, меняют гильдии и гибнут") +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + body + '</div>';
    }
    return origTabWorld.call(this);
  };

  // 7. Статус травмы в Досье охотника
  var origDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origDossier.call(this, hunterId);
    var h = SL.core.world.getHunterById(hunterId);
    if (!h || h.isDead) return;
    var box = document.getElementById("modal-box");
    if (!box) return;
    if (h.injuredDays > 0) {
      box.innerHTML = box.innerHTML.replace(
        '● Жив',
        '🩹 В госпитале (' + h.injuredDays + ' дн., сила -20%)'
      );
    }
  };

  // 8. Подзаголовок Главного Меню v0.5.9
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.8 (Этап 9/15) • 2D-Система Кармы и Репутации (9 Архетипов)",
      "v0.5.9 (Этап 10/20) • Живые Рейтинги Мира (рейды, травмы, трансферы NPC)"
    );
  };
})();
