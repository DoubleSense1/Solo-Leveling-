window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 21/21 (v0.7.0 — ФИНАЛЬНЫЙ РЕЛИЗ):
// ПЕРСОНАЛЬНЫЕ ЭПИЛОГИ, КАРТОЧКА ИТОГОВ КАРЬЕРЫ,
// БЕСКОНЕЧНАЯ ИГРА ПОСЛЕ ФИНАЛА И СМЕНА ГЛАВНОЙ ЦЕЛИ (МОТИВАЦИИ)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.0";
}

(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_destiny_shaper = {
    id: "t_destiny_shaper",
    name: "Повелитель Судьбы",
    mods: { atkPct: 16, magicPct: 16, hpPct: 15, goldPct: 20 },
    desc: "Выполнено ≥ 3 разных Главных Целей (Мотиваций) в одном прохождении (+16% атак/магии, +15% HP, +20% Золота)."
  };
  SL.data.titles.t_absolute_second_player = {
    id: "t_absolute_second_player",
    name: "Абсолют Второго Игрока",
    mods: { atkPct: 25, magicPct: 25, hpPct: 25, mpPct: 25, crit: 20, goldPct: 35 },
    desc: "Выполнены ВСЕ 6 Главных Целей жизни (+25% атак/магии/HP/MP, +20% крита, +35% Золота)!"
  };
})();

SL.core.epilogue = {
  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.completedMotivations)) s.completedMotivations = [];
    if (typeof s.endingChoice === "undefined") s.endingChoice = null; // "assoc" | "shadow" | "solo"
    if (typeof s.epilogueUnlocked !== "boolean") s.epilogueUnlocked = false;
    if (typeof s.epilogueDay !== "number") s.epilogueDay = 0;

    // Ретроспективная синхронизация, если текущая мотивация или 12-я глава уже завершены
    if (s.motivationId && SL.core.motivation) {
      var m = SL.core.motivation.getCurrent();
      if (m && Array.isArray(s.motivationClaimed)) {
        var allDone = m.steps.every(function(st) { return s.motivationClaimed.indexOf(st.id) !== -1; });
        if (allDone && s.completedMotivations.indexOf(m.id) === -1) {
          s.completedMotivations.push(m.id);
        }
      }
    }
    if (s.storyState && Array.isArray(s.storyState.completed) && s.storyState.completed.indexOf(12) !== -1) {
      s.epilogueUnlocked = true;
      if (!s.epilogueDay) s.epilogueDay = s.day;
    }
  },

  // === РАСЧЁТ РАНГА ЛЕГЕНДЫ (ИТОГИ КАРЬЕРЫ) ===
  calcCareerScore: function(s) {
    this.ensureFields(s);
    var myP = SL.core.state.getPowerRating();
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var storyDone = (s.storyState && Array.isArray(s.storyState.completed)) ? s.storyState.completed.length : 0;
    var crisesDone = (s.clearedCrises && s.clearedCrises.length) || 0;
    var tourneys = (s.arenaState && s.arenaState.tourneyTitles) || 0;
    var aWins = (s.arenaState && s.arenaState.wins) || 0;
    var seenB = (s.seenBiomes && s.seenBiomes.length) || 0;
    var seenC = (s.seenCreatures && s.seenCreatures.length) || 0;
    var arcsDone = s.companionProgress
      ? Object.keys(s.companionProgress).filter(function(k) { return s.companionProgress[k].arcStage >= 3; }).length
      : 0;
    var motsDone = s.completedMotivations.length;
    var titlesCnt = (s.unlockedTitles && s.unlockedTitles.length) || 0;

    var score =
      rIdx * 450 +
      (s.level || 1) * 45 +
      Math.min(4000, Math.round(myP * 0.22)) +
      (s.gatesCleared || 0) * 35 +
      (s.superHardCleared || 0) * 220 +
      storyDone * 140 +
      crisesDone * 320 +
      tourneys * 400 +
      aWins * 18 +
      seenB * 30 +
      Math.min(1000, seenC * 2) +
      arcsDone * 180 +
      motsDone * 350 +
      titlesCnt * 65 +
      (s.guild ? 250 : 0);

    var grade = "D • Новобранец Сеула", pill = "";
    if (score >= 7500)      { grade = "SSS • АБСОЛЮТНЫЙ МОНАРХ"; pill = "pill-violet"; }
    else if (score >= 5200) { grade = "SS • НАЦИОНАЛЬНАЯ ЛЕГЕНДА"; pill = "pill-gold"; }
    else if (score >= 3400) { grade = "S • ГЕРОЙ ЭПОХИ"; pill = "pill-gold"; }
    else if (score >= 2000) { grade = "A • ЭЛИТА КОРЕИ"; pill = ""; }
    else if (score >= 1000) { grade = "B • ЗАКАЛЁННЫЙ РЕЙДЕР"; pill = ""; }
    else if (score >= 450)  { grade = "C • ВОСХОДЯЩАЯ ЗВЕЗДА"; pill = ""; }

    return {
      score: score, grade: grade, pill: pill,
      myP: myP, storyDone: storyDone, crisesDone: crisesDone,
      tourneys: tourneys, aWins: aWins, seenB: seenB, seenC: seenC,
      arcsDone: arcsDone, motsDone: motsDone, titlesCnt: titlesCnt
    };
  },

  // === СБОРКА ПЕРСОНАЛЬНОГО ЭПИЛОГА ===
  buildEpilogueParagraphs: function(s) {
    this.ensureFields(s);
    var paras = [];

    // 1. Судьба мира (Глава 12 или текущая доминирующая линия)
    var endPath = s.endingChoice || (s.storyState && s.storyState.alignment
      ? (s.storyState.alignment.assoc >= s.storyState.alignment.shadow && s.storyState.alignment.assoc >= s.storyState.alignment.solo
        ? "assoc" : (s.storyState.alignment.shadow >= s.storyState.alignment.solo ? "shadow" : "solo"))
      : "solo");

    if (endPath === "assoc") {
      paras.push({
        ico: "🛡", title: "Рассвет под Щитом Человечества",
        text: "После закрытия великих разломов твоё имя высекли на мемориале Ассоциации в Сеуле. Гильдии мира объединились под единым уставом безопасности, а " + s.name + " [" + s.rank + "-ранг] стал главным гарантом того, что человечество больше никогда не встретит Монархов безоружным."
      });
    } else if (endPath === "shadow") {
      paras.push({
        ico: "👑", title: "Трон Императора Закулисья",
        text: "Официальные газеты пишут о героях, но те, кто действительно правит Сеулом, знают правду: от Чёрного Рынка Хондэ до закрытых аукционов Каннама — всё движется по слову " + s.name + ". Старые монополии пали, уступив место твоей теневой империи."
      });
    } else {
      paras.push({
        ico: "🌌", title: "Путь Свободного Монарха",
        text: "Ты отверг поводки Ассоциации, гильдий и самой Системы. Перешагнув предел, который Архитектор считал невозможным, " + s.name + " стал существом вне рейтингов — свободным Вторым Игроком, перед которым открыты любые Врата и новые миры."
      });
    }

    // 2. Судьба Главной Мотивации (Цели жизни)
    var motStories = {
      m_save_mother:   "Эликсир Жизни сработал: твоя мать открыла глаза в клинике Каннама, впервые за годы увидев, каким сильным ты стал.",
      m_revenge:       "Счета за павший первый отряд закрыты до последнего предателя. Их имена наконец обрели покой.",
      m_empire:        "Финансовые потоки Врат и кристаллов стекаются в твою казну — ты вырвался с самого дна Сеула на вершину мира.",
      m_apex:          "Приборы оценки маны трескаются от одного твоего шага. Твоя сила стала новой точкой отсчёта на Земле.",
      m_break_monopoly:"Картель старых гильдий сломан навсегда: теперь рядовые охотники работают по твоим правилам.",
      m_system_truth:  "Тайна Картенона и Второго Окна раскрыта до конца — Система больше не управляет тобой, она служит тебе."
    };
    if (s.completedMotivations.length > 0) {
      var mLines = s.completedMotivations.map(function(mid) { return motStories[mid] || ""; }).filter(Boolean);
      paras.push({
        ico: "🎯", title: "Исполненные Цели (" + s.completedMotivations.length + "/6)",
        text: mLines.join(" ")
      });
    } else if (s.motivationId) {
      var curM = SL.core.motivation ? SL.core.motivation.getCurrent() : null;
      paras.push({
        ico: "🎯", title: "Незавершённая Цель",
        text: "Главная цель «" + (curM ? curM.name : "Твой путь") + "» всё ещё впереди — ты можешь продолжить игру и довести её до конца или выбрать новую цель!"
      });
    }

    // 3. Судьба Сон Джин-Ву
    if (s.jinwooDead) {
      paras.push({
        ico: "🌑", title: "Сломанный Канон",
        text: "Сон Джин-Ву пал в столкновении с тобой, и его Армия Теней рассеялась в пустоте. В этом мире остался лишь один Игрок — и его имя " + s.name + "."
      });
    } else if (s.jinwooArc && s.jinwooArc.allyUnlocked) {
      paras.push({
        ico: "🤝", title: "Союз Двух Игроков",
        text: "Вы с Сон Джин-Ву не стали врагами. Два Игрока, прикрывающих разные фронты, превратили Корею в самую неприступную крепость планеты."
      });
    } else {
      paras.push({
        ico: "⚔️", title: "Вечное Соперничество",
        text: "Монарх Теней Сон Джин-Ву и Второй Игрок " + s.name + " разошлись разными путями — но каждый знает, что где-то в ночном Сеуле ходит единственный равный ему соперник."
      });
    }

    // 4. Мораль, Архетип и Счёт убийств людей
    var arch = SL.core.karmaRep ? SL.core.karmaRep.getArchetype() : { title: "Охотник" };
    var hk = s.humansKilled || 0;
    var moralTxt = "В летописях тебя запомнили как «" + arch.title + "» (Карма " + s.karma + ", Репутация " + s.reputation + "). ";
    if (hk === 0) moralTxt += "За всю карьеру твои руки остались чисты от крови других охотников — редчайшая выдержка в жестоком мире Врат.";
    else if (hk <= 3) moralTxt += "На твоём счету " + hk + " павших охотников — ты не колебался, когда враги вставали у тебя на пути.";
    else moralTxt += "За тобой тянется кровавый след из " + hk + " ликвидированных охотников — одно твоё имя заставляет цепенеть переулки Хондэ.";
    paras.push({ ico: "⚖️", title: "Память Сеула", text: moralTxt });

    // 5. Гильдия, Арена и Верные спутники
    var gTxt = "";
    if (s.guild) {
      gTxt = "Твоя гильдия «" + s.guild.name + "» (Ур." + s.guild.level + ", престиж " + s.guild.prestige + ") вошла в элиту 30 гильдий мира. ";
    } else if (s.joinedGuild && SL.core.myGuild) {
      var jg = SL.core.myGuild.getJoinedGuildObj();
      var ct = SL.core.myGuild.getCareerTier(s.joinedGuild.contribution);
      gTxt = "В составе «" + (jg ? jg.name : "гильдии") + "» ты прошёл путь до звания «" + ct.title + "». ";
    } else {
      gTxt = "Ты прошёл путь как легендарный вольный охотник, не склонив голову ни перед одним знаменем. ";
    }
    if (s.arenaState && s.arenaState.tourneyTitles > 0) {
      gTxt += "На Гранд-Турнире 30 Гильдий твоё имя выгравировано в Зале Чемпионов (" + s.arenaState.tourneyTitles + " кубк.)! ";
    }
    var mates = SL.core.world.getPartyMembers();
    if (mates.length > 0) {
      var best = mates.slice().sort(function(a, b) {
        return (SL.core.relations ? SL.core.relations.getRel(b.id) : 0) - (SL.core.relations ? SL.core.relations.getRel(a.id) : 0);
      }).slice(0, 3).map(function(m) { return m.name + " [" + (m.officialRank || m.rank) + "]"; });
      gTxt += "Бок о бок с тобой в историю вошёл твой верный отряд: " + best.join(", ") + ".";
    }
    paras.push({ ico: "🏛️", title: "Наследие и Соратники", text: gTxt });

    return paras;
  },

  // === СМЕНА ГЛАВНОЙ ЦЕЛИ (МОТИВАЦИИ) В СВОБОДНОЙ ИГРЕ / ПОСЛЕ ЗАВЕРШЕНИЯ ===
  canSwitchMotivation: function(s) {
    if (!s) return false;
    this.ensureFields(s);
    if (!s.motivationId) return true;
    // Можно сменить цель, если:
    // 1) текущая цель завершена (4/4), ИЛИ
    // 2) пройдена 12-я глава сюжета (финал открыт -> бесконечная игра с выбором новой цели!)
    if (s.completedMotivations.indexOf(s.motivationId) !== -1) return true;
    if (s.epilogueUnlocked) return true;
    return false;
  },

  openSwitchMotivationModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (!this.canSwitchMotivation(s)) {
      SL.ui.toast("Заверши текущую цель (4/4) или пройди 12-ю главу сюжета, чтобы выбрать новую цель!", "warn");
      return;
    }

    var remaining = SL.data.motivations.filter(function(m) {
      return s.completedMotivations.indexOf(m.id) === -1 && m.id !== s.motivationId;
    });

    if (!remaining.length) {
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 👑 ВСЕ 6 ЦЕЛЕЙ ВЫПОЛНЕНЫ! ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card card-violet">Ты исполнил абсолютно все 6 Главных Целей жизни Второго Игрока и обрёл статус «Абсолют Второго Игрока»! Ты можешь продолжать свободную игру бесконечно.</div>' +
          '<button class="btn btn-primary" onclick="SL.ui.closeModal()">Продолжить игру</button>' +
        '</div>'
      );
      return;
    }

    var cards = remaining.map(function(m) {
      return '<div class="card stack" style="cursor:pointer;border-color:var(--gold);" onclick="SL.core.epilogue.switchToMotivation(\'' + m.id + '\')">' +
        '<div class="row-between"><b>' + m.icon + ' ' + m.name + '</b><span class="pill pill-gold">' + m.tag + '</span></div>' +
        '<div class="txt-dim">' + m.bio + '</div>' +
        '<div class="txt-accent" style="font-size:12px;"><b>Бонус новой цели:</b> ' + m.passiveText + '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎯 ВЫБРАТЬ НОВУЮ ЦЕЛЬ (' + s.completedMotivations.length + '/6 ГОТОВО) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="txt-dim">Все уже полученные титулы, награды и статы <b>остаются с тобой навсегда</b>! Выбери следующую цель, чтобы продолжить путь:</div>' +
        '<div class="stack">' + cards + '</div>' +
      '</div>'
    );
  },

  switchToMotivation: function(newMotId) {
    var s = SL.core.state.run;
    var m = SL.data.motivations.find(function(x) { return x.id === newMotId; });
    if (!s || !m) return;
    this.ensureFields(s);
    if (!this.canSwitchMotivation(s)) return;

    s.motivationId = m.id;
    // Не стираем motivationClaimed прошлых целей, чтобы вехи разных целей не конфликтовали!
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🎯 НОВАЯ ЦЕЛЬ ПОСЛЕ ФИНАЛА: Выбрана мотивация «" + m.name + "» (" + m.passiveText + ")!");
    SL.ui.toast("Новая цель: " + m.name + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  // === БЕСКОНЕЧНЫЙ ПОСТГЕЙМ: ПРИЗЫВ SS-ВРАТ НОВОЙ ЭРЫ ===
  summonPostgameGate: function() {
    var s = SL.core.state.run;
    if (!s) return;
    if (s.activeGates.length >= 6) {
      SL.ui.toast("На радаре уже максимум Врат (6)! Закрой текущие.", "warn");
      return;
    }
    var targetRank = s.rank || "S";
    if (s.epilogueUnlocked && SL.core.state.getRankIndex(targetRank) >= 5) targetRank = "SS";
    SL.core.world.spawnGate(targetRank);
    SL.ui.toast("🌀 Радар засёк новый разлом [" + targetRank + "-ранг]!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ОТКРЫТИЕ ОКНА ЭПИЛОГА / КАРТОЧКИ ИТОГОВ КАРЬЕРЫ ===
  openEpilogueModal: function(justFinishedStory) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var st = this.calcCareerScore(s);
    var paras = this.buildEpilogueParagraphs(s);
    var canSwitch = this.canSwitchMotivation(s);
    var leftMots = SL.data.motivations.length - s.completedMotivations.length;
    var estW = SL.core.myGuild ? SL.core.myGuild.estimateWorldRank(st.myP) : { exact: false, place: 1 };

    var paraHtml = paras.map(function(p) {
      return '<div class="card stack" style="gap:4px;">' +
        '<div style="font-size:14px;font-weight:900;color:#fde68a;">' + p.ico + ' ' + p.title + '</div>' +
        '<div style="font-size:13px;color:#e2e8f0;line-height:1.48;">' + p.text + '</div>' +
      '</div>';
    }).join("");

    var kpiHtml =
      '<div class="profile-kpi-grid">' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">ОЦЕНКА ЛЕГЕНДЫ</div><div class="profile-kpi-val txt-gold">' + st.score.toLocaleString("ru-RU") + ' очк.</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">МЕСТО В МИРЕ</div><div class="profile-kpi-val txt-accent">' + (estW.exact ? "#" : "~#") + estW.place.toLocaleString("ru-RU") + '</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">ДНИ / РАНГ / УР.</div><div class="profile-kpi-val">Д' + s.day + ' • ' + s.rank + ' • Ур.' + s.level + '</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">ВРАТА / СУПЕР-ТЯЖ.</div><div class="profile-kpi-val txt-gold">' + (s.gatesCleared || 0) + ' • 🟣' + (s.superHardCleared || 0) + '</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">МОНСТРЫ / ЛЮДИ</div><div class="profile-kpi-val">' + (s.monstersKilled || 0) + ' • <span class="txt-danger">☠' + (s.humansKilled || 0) + '</span></div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">БЕСТИАРИЙ</div><div class="profile-kpi-val txt-accent">' + st.seenB + '/20 • ' + st.seenC + '/1000</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">СЮЖЕТ / КРИЗИСЫ</div><div class="profile-kpi-val txt-violet">' + st.storyDone + '/12 • ' + st.crisesDone + '/5</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">ЦЕЛИ / АРКИ / ТИТУЛЫ</div><div class="profile-kpi-val txt-gold">' + st.motsDone + '/6 • ' + st.arcsDone + ' • ' + st.titlesCnt + '</div></div>' +
      '</div>';

    var headerTitle = justFinishedStory
      ? "🏆 ВЕЛИКИЙ ЭПИЛОГ КАМПАНИИ"
      : (s.epilogueUnlocked ? "🏆 ЭПИЛОГ И ИТОГИ КАРЬЕРЫ" : "📜 КАРТОЧКА ИТОГОВ КАРЬЕРЫ");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ' + headerTitle + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet row-between">' +
          '<div><div style="font-size:16px;font-weight:900;">' + s.name + '</div><div class="txt-dim">Ранг карьеры • Бесконечная игра открыта</div></div>' +
          '<span class="pill ' + st.pill + '">' + st.grade + '</span>' +
        '</div>' +
        kpiHtml +
        '<div class="sys-title"><span>Персональная летопись</span></div>' +
        '<div class="stack">' + paraHtml + '</div>' +
        (canSwitch && leftMots > 0
          ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.epilogue.openSwitchMotivationModal()">🎯 ВЫБРАТЬ ДРУГУЮ ЦЕЛЬ ЖИЗНИ (осталось ' + leftMots + '/6) ▸</button>'
          : '') +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">▶ Играть дальше</button>' +
          '<button class="btn" onclick="SL.core.epilogue.copySummaryText()">📋 Копировать итоги</button>' +
        '</div>' +
      '</div>'
    );
  },

  copySummaryText: function() {
    var s = SL.core.state.run;
    if (!s) return;
    var st = this.calcCareerScore(s);
    var txt =
      "=== SOLO LEVELING: ВТОРОЙ ИГРОК [v0.7.0] ===\n" +
      "Охотник: " + s.name + " [" + s.rank + "-ранг • Ур." + s.level + "]\n" +
      "Оценка карьеры: " + st.grade + " (" + st.score + " очк.)\n" +
      "День: " + s.day + " | Личная сила: " + st.myP + " | Репутация: " + s.reputation + " | Карма: " + s.karma + "\n" +
      "Врата: " + (s.gatesCleared || 0) + " (Супер-Тяж.: " + (s.superHardCleared || 0) + ") | Монстры: " + (s.monstersKilled || 0) + " | Люди: " + (s.humansKilled || 0) + "\n" +
      "Сюжет: " + st.storyDone + "/12 | Цели: " + st.motsDone + "/6 | Бестиарий: " + st.seenB + "/20 биомов, " + st.seenC + "/1000 существ\n" +
      "Арена: " + st.aWins + " побед, " + st.tourneys + " кубков Гранд-Турнира | Титулов: " + st.titlesCnt;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt);
        SL.ui.toast("Летопись скопирована в буфер!", "gold");
        return;
      }
    } catch (e) {}
    SL.ui.toast("Скопируй итоги с экрана!", "gold");
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭПИЛОГОВ, СМЕНЫ ЦЕЛИ И ФИНАЛЬНОГО РЕЛИЗА v0.7.0
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.epilogue.ensureFields(s);
    s.version = "0.7.0";
    return s;
  };

  // 2. Перехват завершения 12-й главы сюжета → сохраняем endingChoice и открываем Великий Эпилог!
  if (SL.core.story && SL.core.story.completeChapter) {
    var origCompCh = SL.core.story.completeChapter;
    SL.core.story.completeChapter = function(num, path, res) {
      origCompCh.call(this, num, path, res);
      if (num === 12 && SL.core.state.run) {
        var s = SL.core.state.run;
        SL.core.epilogue.ensureFields(s);
        s.endingChoice = path || "solo";
        s.epilogueUnlocked = true;
        s.epilogueDay = s.day;
        SL.core.state.saveRun();
        SL.core.epilogue.openEpilogueModal(true);
      }
    };
  }

  // 3. Перехват завершения текущей Мотивации (4/4) → записываем в completedMotivations, выдаём бонус-титулы за 3 и 6 целей и разрешаем выбрать новую!
  if (SL.core.motivation && SL.core.motivation.claimCurrentStep) {
    var origClaimMot = SL.core.motivation.claimCurrentStep;
    SL.core.motivation.claimCurrentStep = function() {
      var s = SL.core.state.run;
      var curM = this.getCurrent();
      origClaimMot.call(this);
      if (!s || !curM) return;
      SL.core.epilogue.ensureFields(s);
      var allDone = curM.steps.every(function(st) { return s.motivationClaimed.indexOf(st.id) !== -1; });
      if (allDone) {
        if (s.completedMotivations.indexOf(curM.id) === -1) {
          s.completedMotivations.push(curM.id);
        }
        if (s.completedMotivations.length >= 3 && SL.core.endgame) {
          SL.core.endgame.awardTitle("t_destiny_shaper");
        }
        if (s.completedMotivations.length >= SL.data.motivations.length && SL.core.endgame) {
          SL.core.endgame.awardTitle("t_absolute_second_player");
        }
        SL.core.state.saveRun();
      }
    };
  }

  // 4. Кнопка «🎯 Выбрать новую Цель жизни» внутри окна Мотивации (openDetailModal)!
  if (SL.core.motivation && SL.core.motivation.openDetailModal) {
    var origMotDetail = SL.core.motivation.openDetailModal;
    SL.core.motivation.openDetailModal = function() {
      origMotDetail.call(this);
      var s = SL.core.state.run;
      if (!s) return;
      SL.core.epilogue.ensureFields(s);
      var box = document.getElementById("modal-box");
      if (!box) return;
      var canSw = SL.core.epilogue.canSwitchMotivation(s);
      var left = SL.data.motivations.length - s.completedMotivations.length;
      var footer = '<div class="card row-between" style="font-size:12px;"><span>Выполнено целей в прохождении:</span><b class="txt-gold">' + s.completedMotivations.length + ' / ' + SL.data.motivations.length + '</b></div>';
      if (canSw && left > 0) {
        footer += '<button class="btn btn-gold pulse-alert" onclick="SL.core.epilogue.openSwitchMotivationModal()">🎯 Выбрать другую Цель жизни (осталось ' + left + ') ▸</button>';
      }
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) {
        box.innerHTML = box.innerHTML.slice(0, idx) + footer + box.innerHTML.slice(idx);
      }
    };
  }

  // 5. Плашка «🎯 Цель достигнута — выбрать новую!» в 🏙 Сеул + кнопка «🏆 Эпилог / Карьера» в Меню ☰ и Профиле!
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.epilogue.ensureFields(s);
    var left = SL.data.motivations.length - s.completedMotivations.length;
    if (SL.core.epilogue.canSwitchMotivation(s) && left > 0 && s.motivationId && s.completedMotivations.indexOf(s.motivationId) !== -1) {
      var swBtn = '<button class="btn btn-gold pulse-alert" onclick="SL.core.epilogue.openSwitchMotivationModal()">🎯 ЦЕЛЬ ВЫПОЛНЕНА! ВЫБРАТЬ НОВУЮ ЦЕЛЬ (' + s.completedMotivations.length + '/6) ▸</button>';
      html = html.replace('— ЦЕЛЬ ДОСТИГНУТА!</span><span class="pill pill-gold">🏆 4/4</span></div>', '— ЦЕЛЬ ДОСТИГНУТА!</span><span class="pill pill-gold">🏆 4/4</span></div>' + swBtn);
    }
    return html;
  };

  var origPause = SL.ui.openPauseMenu;
  SL.ui.openPauseMenu = function() {
    origPause.call(this);
    var box = document.getElementById("modal-box");
    var s = SL.core.state.run;
    if (!box || !s) return;
    SL.core.epilogue.ensureFields(s);
    var epBtn = '<button class="btn btn-violet" onclick="SL.ui.closeModal();SL.core.epilogue.openEpilogueModal(false)">' +
      (s.epilogueUnlocked ? '🏆 Великий Эпилог и Итоги Карьеры' : '📜 Карточка Итогов Карьеры') + '</button>';
    box.innerHTML = box.innerHTML.replace(
      '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.goScreen(\'profile\')">',
      epBtn + '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.goScreen(\'profile\')">'
    );
  };

  var origProfile = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProfile.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.epilogue.ensureFields(s);
    var btn = '<button class="btn btn-violet" onclick="SL.core.epilogue.openEpilogueModal(false)">' +
      (s.epilogueUnlocked ? '🏆 Открыть Великий Эпилог и Итоги Карьеры ▸' : '📜 Карточка Итогов Карьеры и Ранг Легенды ▸') + '</button>';
    var anchor = '<div class="profile-kpi-grid">';
    if (html.indexOf(anchor) !== -1) {
      html = html.replace(anchor, btn + anchor);
    }
    return html;
  };

  // 6. Кнопка постгейм-призыва Врат Новой Эры во вкладке 🌀 Врата (когда пройдена 12-я глава или S/SS-ранг!)
  var origGates = SL.ui.tabGates;
  SL.ui.tabGates = function() {
    var html = origGates.call(this);
    var s = SL.core.state.run;
    if (s && (s.epilogueUnlocked || SL.core.state.getRankIndex(s.rank || "E") >= 5)) {
      var pgBtn = '<button class="btn btn-gold" onclick="SL.core.epilogue.summonPostgameGate()">🌀 Постгейм: Призвать новый разлом Новой Эры (' + (s.epilogueUnlocked ? 'SS' : s.rank) + ')</button>';
      html = html.replace('<div class="stack">', pgBtn + '<div class="stack">');
    }
    return html;
  };

  // 7. Финальный подзаголовок Главного Меню v0.7.0!
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.13 (UI 3/3) • Профиль 2.0, Слоты Экипировки и Настройка Шрифта",
      "v0.7.0 • ФИНАЛЬНЫЙ РЕЛИЗ (21/21) • Эпилоги, Карьера и Бесконечная Игра"
    );
  };
})();
