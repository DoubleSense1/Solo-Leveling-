window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 12/20 (v0.6.1): ВКЛАДКА «🏛 МОЯ ГИЛЬДИЯ» +
// ЗАМЕНА УБИТЫХ В ТОПАХ НОВЫМИ ОХОТНИКАМИ +
// ПРИМЕРНОЕ МЕСТО ИГРОКА ВНЕ ТОПА + СЧЁТ УБИЙСТВ ЛЮДЕЙ В ПРОФИЛЕ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.1";
}

SL.core.myGuild = {
  filterRegion: "kr", // kr | world

  CAREER_RANKS: [
    { idx: 0, title: "Новобранец",       reqContrib: 0,    salaryMult: 1.00, hireDisc: 0.90, atkPct: 0,  hpPct: 0,  goldPct: 0 },
    { idx: 1, title: "Рейдер",           reqContrib: 100,  salaryMult: 1.35, hireDisc: 0.82, atkPct: 3,  hpPct: 0,  goldPct: 0 },
    { idx: 2, title: "Старший рейдер",   reqContrib: 300,  salaryMult: 1.75, hireDisc: 0.75, atkPct: 6,  hpPct: 4,  goldPct: 5 },
    { idx: 3, title: "Командир звена",   reqContrib: 650,  salaryMult: 2.25, hireDisc: 0.68, atkPct: 10, hpPct: 8,  goldPct: 7 },
    { idx: 4, title: "Заместитель Главы",reqContrib: 1200, salaryMult: 3.00, hireDisc: 0.60, atkPct: 14, hpPct: 12, goldPct: 10 }
  ],

  JOIN_REQ_RANK_IDX: {
    D: 0, // E+
    C: 1, // D+
    B: 2, // C+
    A: 3, // B+
    S: 4, // A+
    "S+": 5, // S+
    SS: 5
  },

  BASE_SALARY_BY_GUILD_RANK: {
    D: 14000, C: 26000, B: 45000, A: 78000, S: 135000, "S+": 210000, SS: 250000
  },

  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.joinedGuild === "undefined") s.joinedGuild = null; // { id, joinedDay, contribution, lastStoneDay }
    if (typeof s.humansKilled !== "number") {
      // Ретроспективно подтягиваем для старых сохранений
      var baseKills = (s.hitsCompleted || 0) + (s.jinwooDead ? 1 : 0);
      s.humansKilled = baseKills;
    }
    if (!Array.isArray(s.dynamicHunters)) s.dynamicHunters = [];
    if (s.guild) {
      if (!Array.isArray(s.guild.rosterIds)) s.guild.rosterIds = [];
      if (typeof s.guild.viceId === "undefined") s.guild.viceId = null;
      if (typeof s.guild.scoutId === "undefined") s.guild.scoutId = null;
      if (typeof s.guild.recruitsCount !== "number") s.guild.recruitsCount = 0;
    }
    // Восстанавливаем динамически рождённых охотников в SL.data.hunters после загрузки сохранения!
    this.syncDynamicHuntersToPool(s);
  },

  syncDynamicHuntersToPool: function(s) {
    if (!s || !Array.isArray(s.dynamicHunters)) return;
    var byId = {};
    (SL.data.hunters || []).forEach(function(h) { byId[h.id] = true; });
    s.dynamicHunters.forEach(function(dh) {
      if (dh && dh.id && !byId[dh.id]) {
        SL.data.hunters.push(dh);
        byId[dh.id] = true;
      }
    });
  },

  // === КАРЬЕРА В ЧУЖОЙ ГИЛЬДИИ ===
  getCareerTier: function(contrib) {
    var c = contrib || 0;
    var cur = this.CAREER_RANKS[0];
    for (var i = 0; i < this.CAREER_RANKS.length; i++) {
      if (c >= this.CAREER_RANKS[i].reqContrib) cur = this.CAREER_RANKS[i];
    }
    return cur;
  },

  getNextCareerTier: function(contrib) {
    var c = contrib || 0;
    for (var i = 0; i < this.CAREER_RANKS.length; i++) {
      if (c < this.CAREER_RANKS[i].reqContrib) return this.CAREER_RANKS[i];
    }
    return null;
  },

  getJoinedGuildObj: function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild || !s.joinedGuild.id) return null;
    return SL.core.guilds ? SL.core.guilds.getGuildById(s.joinedGuild.id) : null;
  },

  getDailyGuildSalary: function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return 0;
    var g = this.getJoinedGuildObj();
    if (!g) return 0;
    var base = this.BASE_SALARY_BY_GUILD_RANK[g.rank] || 20000;
    var tier = this.getCareerTier(s.joinedGuild.contribution);
    return Math.round((base * tier.salaryMult) / 1000) * 1000;
  },

  canJoinGuild: function(guildId) {
    var s = SL.core.state.run;
    if (!s) return { ok: false, reason: "Нет активной игры." };
    if (s.guild) return { ok: false, reason: "У тебя уже есть собственная гильдия!" };
    if (s.joinedGuild) return { ok: false, reason: "Ты уже состоишь в другой гильдии!" };
    var g = SL.core.guilds.getGuildById(guildId);
    if (!g) return { ok: false, reason: "Гильдия не найдена." };
    var norm = SL.core.guilds.normalizeId(guildId);
    var det = SL.core.guilds.getDetails(norm);
    var rel = SL.core.guilds.getRelation(norm);

    var reqIdx = typeof this.JOIN_REQ_RANK_IDX[g.rank] === "number" ? this.JOIN_REQ_RANK_IDX[g.rank] : 0;
    var myIdx = SL.core.state.getRankIndex(s.rank);
    if (myIdx < reqIdx) {
      return { ok: false, reason: "Нужен официальный ранг не ниже " + SL.data.rankOrder[reqIdx] + "-ранга." };
    }
    if (rel < 0) {
      return { ok: false, reason: "Отношения с гильдией отрицательные (" + rel + "). Сначала помирись!" };
    }
    if (det.favorsKarma === "light" && s.karma <= -30) {
      return { ok: false, reason: "Светлая гильдия не принимает злодеев (нужна Карма > -30)." };
    }
    if (det.favorsKarma === "dark" && s.karma >= 60) {
      return { ok: false, reason: "Эта гильдия не работает со «святошами» (нужна Карма < 60)." };
    }
    return { ok: true, reason: "" };
  },

  joinGuild: function(guildId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var chk = this.canJoinGuild(guildId);
    if (!chk.ok) { SL.ui.toast(chk.reason, "danger"); return; }
    var norm = SL.core.guilds.normalizeId(guildId);
    var g = SL.core.guilds.getGuildById(norm);
    s.joinedGuild = { id: norm, joinedDay: s.day, contribution: 0, lastStoneDay: 0 };
    SL.core.guilds.changeRelation(norm, 12);
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🏛 ВСТУПЛЕНИЕ В ГИЛЬДИЮ: Ты принят в «" + g.name + "» на звание Новобранца!");
    s.news.unshift({ day: s.day, tag: "ГИЛЬДИЯ", kind: "personal", headline: "КАРЬЕРА: Охотник " + s.name + " [" + s.rank + "] вступил в " + g.name + "!" });
    SL.ui.toast("Добро пожаловать в " + g.name + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.worldTab = "my_guild";
    SL.ui.render();
  },

  leaveJoinedGuild: function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return;
    var g = this.getJoinedGuildObj();
    var gName = g ? g.name : "гильдию";
    SL.core.guilds.changeRelation(s.joinedGuild.id, -12);
    s.joinedGuild = null;
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("warn", "Ты покинул «" + gName + "» и снова стал вольным охотником (Отн. с гильдией -12).");
    SL.ui.toast("Ты вышел из «" + gName + "».");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  confirmLeaveJoined: function() {
    var g = this.getJoinedGuildObj();
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ПОКИНУТЬ ГИЛЬДИЮ? ]</span></div>' +
        '<div class="txt-dim" style="font-size:12.5px;">Уйти из <b>' + (g ? g.name : "гильдии") + '</b>? Весь накопленный вклад и звание обнулятся, а отношения с гильдией упадут на -12.</div>' +
        '<button class="btn btn-danger" onclick="SL.core.myGuild.leaveJoinedGuild()">🚪 Да, уйти из гильдии</button>' +
        '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button>' +
      '</div>'
    );
  },

  donateToJoinedGuild: function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return;
    if (s.joinedGuild.lastStoneDay === s.day) { SL.ui.toast("Взнос камнями уже сделан сегодня!", "warn"); return; }
    if (s.stones < 5) { SL.ui.toast("Нужно минимум 5 магических камней!", "danger"); return; }
    s.stones -= 5;
    s.joinedGuild.lastStoneDay = s.day;
    var prevTier = this.getCareerTier(s.joinedGuild.contribution);
    s.joinedGuild.contribution += 35;
    var newTier = this.getCareerTier(s.joinedGuild.contribution);
    SL.core.guilds.changeRelation(s.joinedGuild.id, 6);
    SL.core.state.addReputation(4);
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("good", "🏛 Взнос 5 камней в казну гильдии: +35 Вклада, +6 Отн., +4 Реп.");
    if (newTier.idx > prevTier.idx) {
      SL.core.state.addLog("sys", "🏅 ПОВЫШЕНИЕ В ГИЛЬДИИ! Твоё новое звание: «" + newTier.title + "»!");
      SL.ui.toast("ПОВЫШЕНИЕ: " + newTier.title + "!", "gold");
    } else {
      SL.ui.toast("Вклад +35!", "gold");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  addContributionFromRaid: function(gateRank, squadMembers) {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return;
    var g = this.getJoinedGuildObj();
    if (!g) return;
    var ptsMap = { E: 25, D: 40, C: 65, B: 95, A: 135, S: 190, SS: 280 };
    var base = ptsMap[gateRank] || 25;
    var guildmates = 0;
    var det = SL.core.guilds.getDetails(g.id);
    var matches = det.match || [g.name];
    (squadMembers || []).forEach(function(m) {
      if (m.alive !== false && m.guild && matches.some(function(x) { return m.guild === x || m.guild.indexOf(x) !== -1; })) {
        guildmates += 1;
      }
    });
    var total = base + guildmates * 15;
    var prevTier = this.getCareerTier(s.joinedGuild.contribution);
    s.joinedGuild.contribution += total;
    var newTier = this.getCareerTier(s.joinedGuild.contribution);
    SL.core.guilds.changeRelation(s.joinedGuild.id, 3);
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🏛 Вклад в гильдию «" + g.name + "»: +" + total + (guildmates ? " (вкл. +" + (guildmates * 15) + " за рейд с согильдийцами)" : "") + ".");
    if (newTier.idx > prevTier.idx) {
      SL.core.state.addLog("sys", "🏅 ПОВЫШЕНИЕ В ГИЛЬДИИ! Новое звание: «" + newTier.title + "»!");
      SL.ui.toast("ПОВЫШЕНИЕ: " + newTier.title + "!", "gold");
    }
  },

  // === УПРАВЛЕНИЕ СОБСТВЕННОЙ ГИЛЬДИЕЙ ===
  getOwnGuildCapacity: function(s) {
    if (!s || !s.guild) return 0;
    return 6 + s.guild.level * 4;
  },

  recruitNamedToOwnGuild: function(hunterId) {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    this.ensureFields(s);
    if (hunterId === "kr_jinwoo") { SL.ui.toast("Сон Джин-Ву не вступает в чужие гильдии!", "danger"); return; }
    var h = SL.core.world.getHunterById(hunterId);
    if (!h || h.isDead) return;
    if (s.guild.rosterIds.indexOf(hunterId) !== -1) { SL.ui.toast(h.name + " уже в штате твоей гильдии!", "warn"); return; }
    var cap = this.getOwnGuildCapacity(s);
    if (s.guild.rosterIds.length >= cap) { SL.ui.toast("Штат гильдии полон (" + cap + ")! Улучши гильдию.", "danger"); return; }
    var rel = SL.core.relations ? SL.core.relations.getRel(hunterId) : 0;
    if (rel < 15 && (s.party || []).indexOf(hunterId) === -1) {
      SL.ui.toast("Чтобы переманить " + h.name + " в свою гильдию, нужны Отн. ≥ 15 или он должен быть в отряде!", "danger");
      return;
    }
    var cost = Math.max(45000, Math.round((h.hireFee || 50000) * 0.8 / 1000) * 1000);
    if (s.won < cost) { SL.ui.toast("На подъёмные нужно " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }

    s.won -= cost;
    s.guild.rosterIds.push(hunterId);
    s.guild.members = Math.max(s.guild.members, s.guild.rosterIds.length + 1);
    s.guild.prestige += Math.max(25, Math.round((h.power || 100) * 0.08));
    // Обновляем гильдию NPC в живом мире
    if (SL.core.rankings) {
      var st = SL.core.rankings.getStateFor(s, hunterId);
      st.guildOverride = s.guild.name;
    }
    SL.core.relations.addRel(hunterId, 8);
    SL.core.state.addLog("sys", "👑 КОНТРАКТ ГИЛЬДИИ: " + h.name + " [" + (h.officialRank || h.rank) + "] перешёл в твою гильдию «" + s.guild.name + "» (-" + cost.toLocaleString("ru-RU") + " ₩)!");
    SL.ui.toast(h.name + " вступил в «" + s.guild.name + "»!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  hireGenericGuildRecruit: function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    this.ensureFields(s);
    var cap = this.getOwnGuildCapacity(s);
    if (s.guild.rosterIds.length >= cap) { SL.ui.toast("Штат гильдии полон (" + cap + ")! Улучши гильдию.", "danger"); return; }
    var cost = 85000 + s.guild.level * 45000;
    if (s.won < cost) { SL.ui.toast("Набор рядового рейдера стоит " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }

    s.won -= cost;
    s.guild.recruitsCount += 1;
    var rPool = s.guild.level >= 4 ? ["A", "B", "B"] : (s.guild.level >= 2 ? ["B", "C", "C"] : ["C", "D", "D"]);
    var rk = rPool[Math.floor(Math.random() * rPool.length)];
    var nh = this.createReplacementHunter("kr", rk, s.guild.name, null, "recruit_" + s.day + "_" + s.guild.recruitsCount);
    s.dynamicHunters.push(nh);
    SL.data.hunters.push(nh);
    s.guild.rosterIds.push(nh.id);
    s.guild.members += 1;
    s.guild.prestige += 40;
    SL.core.state.addLog("good", "🏛 НАБОР В ГИЛЬДИЮ: Принят новый рядовой охотник " + nh.name + " [" + nh.rank + ", " + nh.role + "] (-" + cost.toLocaleString("ru-RU") + " ₩).");
    SL.ui.toast("Принят " + nh.name + " [" + nh.rank + "]!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  setOfficer: function(roleType, hunterId) {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    this.ensureFields(s);
    if (roleType === "vice") {
      s.guild.viceId = (s.guild.viceId === hunterId) ? null : hunterId;
      if (s.guild.scoutId === hunterId) s.guild.scoutId = null;
    } else {
      s.guild.scoutId = (s.guild.scoutId === hunterId) ? null : hunterId;
      if (s.guild.viceId === hunterId) s.guild.viceId = null;
    }
    SL.core.state.recalcDerived(false);
    SL.ui.toast("Должность в гильдии обновлена!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  openOwnRecruitModal: function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    this.ensureFields(s);
    var cands = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) {
      if (h.isDead || h.id === "kr_jinwoo") return false;
      if (s.guild.rosterIds.indexOf(h.id) !== -1) return false;
      var rel = SL.core.relations ? SL.core.relations.getRel(h.id) : 0;
      return rel >= 15 || (s.party && s.party.indexOf(h.id) !== -1);
    });
    cands.sort(function(a, b) { return b.power - a.power; });

    var rows = !cands.length
      ? '<div class="card txt-dim" style="font-size:11.5px;">Нет подходящих именных кандидатов. Подними отношения с любым охотником до «💚 Доверие» (≥ 15) или возьми его в отряд!</div>'
      : cands.slice(0, 14).map(function(h) {
        var cost = Math.max(45000, Math.round((h.hireFee || 50000) * 0.8 / 1000) * 1000);
        return '<div class="card row-between" style="font-size:11.5px;">' +
          '<div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.name + '</b><div class="txt-dim" style="font-size:10.5px;">' + h.role + ' • Сила ' + h.power + ' • Отн. ' + (SL.core.relations.getRel(h.id)) + '</div></div>' +
          '<button class="btn btn-gold" style="width:auto;padding:5px 8px;font-size:10.5px;" ' + (s.won < cost ? "disabled" : "") + ' onclick="SL.core.myGuild.recruitNamedToOwnGuild(\'' + h.id + '\');SL.ui.closeModal()">Пригласить (' + Math.round(cost / 1000) + 'к)</button>' +
        '</div>';
      }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ПРИГЛАСИТЬ ОХОТНИКА В ШТАТ ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="txt-dim" style="font-size:11px;">Приглашай друзей (Отн. ≥ 15) или бойцов отряда — они перейдут в «' + s.guild.name + '» и усилят гильдию!</div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  },

  disbandOwnGuild: function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    var name = s.guild.name;
    s.guild = null;
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("warn", "Ты распустил собственную гильдию «" + name + "».");
    SL.ui.toast("Гильдия распущена.");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  confirmDisbandOwn: function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ РАСПУСТИТЬ ГИЛЬДИЮ «' + s.guild.name + '»? ]</span></div>' +
        '<div class="txt-dim" style="font-size:12px;">Вложенные воны не вернутся, но ты снова сможешь вступить в любую из 30 гильдий мира.</div>' +
        '<button class="btn btn-danger" onclick="SL.core.myGuild.disbandOwnGuild()">☠ Да, распустить</button>' +
        '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button>' +
      '</div>'
    );
  },

  // ==========================================
  // АВТОМАТИЧЕСКАЯ ЗАМЕНА УБИТЫХ ОХОТНИКОВ В ТОПАХ!
  // ==========================================
  createReplacementHunter: function(region, rank, guildName, refPower, customSuffix) {
    var krFirst = ["Кан", "Со", "Юн", "Пак", "Ли", "Чхве", "Ким", "Хан", "Чон", "Син", "Квон", "О", "Чан", "Лим", "Ан"];
    var krLast  = ["Тхэ О", "Джи Сон", "Мин Су", "Хён Джин", "Со Хён", "У Бин", "До Хён", "Ха Рин", "Джун Со", "Ын У", "Гён Тхэ", "Ю Ра", "Сын У", "Чжэ Вон", "Да Ин"];
    var wCountries = [
      { country: "США", flag: "🇺🇸", f: ["Джеймс", "Виктор", "Эштон", "Кейт", "Лорен"], l: ["Кросс", "Блэквелл", "Мерсер", "Вэнс", "Стоун"], g: "Падальщики" },
      { country: "Китай", flag: "🇨🇳", f: ["Чжао", "Сюй", "Лэй", "Чэнь", "Ван"], l: ["Лун", "Фэн", "Шэнь", "Хао", "Юнь"], g: "Бюро Семи Звёзд" },
      { country: "Япония", flag: "🇯🇵", f: ["Кэнто", "Рёма", "Харука", "Такуя", "Аой"], l: ["Сато", "Танака", "Куросава", "Фудзи", "Накамура"], g: "Обнажённый Меч" },
      { country: "Германия", flag: "🇩🇪", f: ["Лукас", "Йохан", "Клара", "Марк", "Эрик"], l: ["Рихтер", "Крюгер", "Вебер", "Вольф", "Беккер"], g: "Рихтер" },
      { country: "Франция", flag: "🇫🇷", f: ["Анри", "Жюль", "Селин", "Тео", "Луи"], l: ["Дюбуа", "Моро", "Лоран", "Шевалье", "Руссо"], g: "Крыло Ангела" },
      { country: "Россия", flag: "🇷🇺", f: ["Виктор", "Олег", "Артём", "Кира", "Роман"], l: ["Громов", "Волков", "Соколов", "Морозов", "Орлов"], g: "Северный Барьер" }
    ];
    var roles = [
      { key: "tank", name: "Танк", hpM: 1.3, atkM: 0.8, defM: 1.35, crit: 9, sig: "Бастион Маны", perk: "+12% защиты и +8% HP." },
      { key: "fighter", name: "Боец", hpM: 1.05, atkM: 1.05, defM: 1.0, crit: 12, sig: "Сокрушающий Клинок", perk: "+8% физического урона." },
      { key: "assassin", name: "Ассасин", hpM: 0.85, atkM: 1.18, defM: 0.8, crit: 21, sig: "Разрез Тени", perk: "+12% урона и +8% крита." },
      { key: "mage", name: "Маг", hpM: 0.82, atkM: 1.22, defM: 0.76, crit: 14, sig: "Огненный Вихрь", perk: "+10% урона и +10% MP." },
      { key: "ranger", name: "Стрелок", hpM: 0.88, atkM: 1.08, defM: 0.82, crit: 18, sig: "Снайперский Выстрел", perk: "+10% крита и +6% атаки." },
      { key: "healer", name: "Целитель", hpM: 0.96, atkM: 0.68, defM: 0.92, crit: 8, sig: "Свет Возрождения", perk: "Лечит союзников в бою." }
    ];
    var traits = [
      { key: "brave", name: "Храбрый" }, { key: "loyal", name: "Верный" },
      { key: "tactical", name: "Расчётливый" }, { key: "greedy", name: "Жадный" }
    ];
    var rankBase = {
      E: { pow: 62, hp: 56, atk: 12, def: 4, fee: 22000, gold: 22, won: 25000 },
      D: { pow: 185, hp: 155, atk: 28, def: 10, fee: 50000, gold: 58, won: 72000 },
      C: { pow: 460, hp: 380, atk: 60, def: 22, fee: 120000, gold: 155, won: 185000 },
      B: { pow: 1120, hp: 900, atk: 122, def: 46, fee: 270000, gold: 400, won: 480000 },
      A: { pow: 2480, hp: 1950, atk: 235, def: 86, fee: 650000, gold: 1050, won: 1350000 },
      S: { pow: 8400, hp: 6200, atk: 540, def: 210, fee: 2600000, gold: 5800, won: 8200000 },
      "S+": { pow: 15500, hp: 12500, atk: 820, def: 320, fee: 5500000, gold: 22000, won: 24000000 }
    };

    var normRank = (rank === "SS") ? "S" : (rank || "C");
    var rb = rankBase[normRank] || rankBase.C;
    var role = roles[Math.floor(Math.random() * roles.length)];
    var trait = traits[Math.floor(Math.random() * traits.length)];
    var jitter = 0.90 + Math.random() * 0.22;

    var name, country, flag, gName;
    if (region === "world") {
      var wc = wCountries[Math.floor(Math.random() * wCountries.length)];
      name = wc.f[Math.floor(Math.random() * wc.f.length)] + " " + wc.l[Math.floor(Math.random() * wc.l.length)];
      country = wc.country; flag = wc.flag;
      gName = guildName || wc.g;
    } else {
      name = krFirst[Math.floor(Math.random() * krFirst.length)] + " " + krLast[Math.floor(Math.random() * krLast.length)];
      country = "Южная Корея"; flag = "🇰🇷";
      var krList = SL.data.koreanGuilds || [];
      gName = guildName || (krList.length ? krList[Math.floor(Math.random() * krList.length)].name : "Вольный охотник");
    }

    var targetPow = refPower ? Math.max(rb.pow * 0.75, Math.round(refPower * (0.90 + Math.random() * 0.16))) : Math.round(rb.pow * jitter);
    var pRatio = targetPow / Math.max(1, rb.pow);

    return {
      id: "dyn_" + (customSuffix || (Date.now() + "_" + Math.floor(Math.random() * 9999))),
      name: name,
      region: region === "world" ? "world" : "kr",
      country: country,
      flag: flag,
      rank: normRank === "S+" ? "S" : normRank,
      role: role.name,
      roleKey: role.key,
      guild: gName,
      power: targetPow,
      hp: Math.round(rb.hp * role.hpM * Math.pow(pRatio, 0.75)),
      atk: Math.round(rb.atk * role.atkM * Math.pow(pRatio, 0.65)),
      def: Math.round(rb.def * role.defM * Math.pow(pRatio, 0.65)),
      crit: role.crit + (normRank === "S" || normRank === "S+" ? 14 : 4),
      gold: Math.round(rb.gold * jitter),
      won: Math.round(rb.won * jitter),
      exp: Math.round(targetPow * 0.25),
      trait: trait.name,
      traitKey: trait.key,
      hireFee: Math.round((rb.fee * jitter) / 1000) * 1000,
      lootShare: 11,
      signature: role.sig + " [" + (normRank === "S+" ? "S" : normRank) + "]",
      bio: "Восходящая звезда рейтинга (" + country + ", " + gName + "). Занял место в элите после гибели предшественника.",
      companionPerk: role.perk,
      isJinWoo: false,
      isDynamicNewcomer: true
    };
  },

  spawnTopReplacementFor: function(deadHunter) {
    var s = SL.core.state.run;
    if (!s || !deadHunter || deadHunter.id === "kr_jinwoo") return null;
    this.ensureFields(s);
    var rk = deadHunter.officialRank || deadHunter.rank || "C";
    var reg = deadHunter.region === "world" ? "world" : "kr";
    var repl = this.createReplacementHunter(reg, rk, deadHunter.guild, deadHunter.power);
    s.dynamicHunters.push(repl);
    SL.data.hunters.push(repl);

    var note = "✨ НОВОЕ ИМЯ В ТОПЕ: " + repl.flag + " " + repl.name + " [" + repl.rank + ", Сила " + repl.power.toLocaleString("ru-RU") + "] занял место погибшего " + deadHunter.name + "!";
    if (SL.core.rankings) SL.core.rankings.pushFeed(s, "НОВИЧОК", note);
    s.news.unshift({ day: s.day, tag: "РЕЙТИНГ", kind: "world", headline: note });
    if (s.news.length > 80) s.news.pop();
    SL.core.state.addLog("sys", note);
    return repl;
  },

  // === ПРИМЕРНОЕ МЕСТО ИГРОКА ВНЕ ТОПА (КОРЕЯ И МИР) ===
  estimateWorldRank: function(power) {
    // Реальные мировые топы + оценка среди ~18 000 пробуждённых планеты
    var aliveTop = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) { return !h.isDead; });
    var higherInBase = aliveTop.filter(function(h) { return h.power > power; }).length;
    if (higherInBase < 12) return { exact: true, place: higherInBase + 1 };
    var est = higherInBase + 1 + Math.round(Math.max(0, 14000 / Math.pow(Math.max(1, power / 65), 0.72)));
    return { exact: false, place: Math.max(higherInBase + 1, est) };
  },

  estimateKoreaOverallRank: function(power) {
    var aliveKr = (SL.data.hunters || []).filter(function(h) { return h.region === "kr"; })
      .map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) { return !h.isDead; });
    var higher = aliveKr.filter(function(h) { return h.power > power; }).length;
    if (higher < 12) return { exact: true, place: higher + 1 };
    var est = higher + 1 + Math.round(Math.max(0, 2200 / Math.pow(Math.max(1, power / 60), 0.78)));
    return { exact: false, place: Math.max(higher + 1, est) };
  },

  // === РЕНДЕР ВКЛАДКИ «🏛 МОЯ ГИЛЬДИЯ» ===
  setRegionFilter: function(r) {
    this.filterRegion = r;
    SL.ui.render();
  },

  renderMyGuildTab: function() {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var myP = SL.core.state.getPowerRating();
    var kEff = SL.core.state.getKarmaEffects();

    // ВАРИАНТ 1: СОБСТВЕННАЯ СОЗДАННАЯ ГИЛЬДИЯ
    if (s.guild) {
      var g = s.guild;
      var cap = this.getOwnGuildCapacity(s);
      var roster = (g.rosterIds || []).map(function(id) { return SL.core.world.getHunterById(id); }).filter(function(h) { return h && !h.isDead; });
      var liveRosterPower = 0;
      roster.forEach(function(h) { liveRosterPower += (h.power || 0); });
      var viceBonus = g.viceId ? 1.10 : 1.0;
      var gIncome = Math.round((g.level * 145000 + (g.members + roster.length) * 32000) * viceBonus);
      var gCost = g.level * 90000;
      var upgCost = g.level * 1800000;
      var recCost = 85000 + g.level * 45000;

      var rosterCards = !roster.length
        ? '<div class="card txt-dim" style="font-size:11.5px;">В штате пока нет именных бойцов. Пригласи друзей (Отн. ≥ 15) или набери рядовых рейдеров!</div>'
        : roster.map(function(h) {
          var isVice = g.viceId === h.id, isScout = g.scoutId === h.id;
          return '<div class="card stack">' +
            '<div class="row-between"><div style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')"><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.name + '</b> ' + (isVice ? '<span class="pill pill-gold">👑 Зам</span>' : (isScout ? '<span class="pill pill-violet">👁 Разведка</span>' : '<span class="pill">' + h.role + '</span>')) + '</div><span class="txt-accent" style="font-size:11px;">Сила ' + h.power + '</span></div>' +
            '<div class="grid-2">' +
              '<button class="btn ' + (isVice ? "btn-gold" : "btn-ghost") + '" style="padding:4px;font-size:10.5px;" onclick="SL.core.myGuild.setOfficer(\'vice\',\'' + h.id + '\')">' + (isVice ? "✔ Зам (+10% доход)" : "Назначить Замом") + '</button>' +
              '<button class="btn ' + (isScout ? "btn-violet" : "btn-ghost") + '" style="padding:4px;font-size:10.5px;" onclick="SL.core.myGuild.setOfficer(\'scout\',\'' + h.id + '\')">' + (isScout ? "✔ Разведка (+8% 🪙)" : "Начальник разведки") + '</button>' +
            '</div></div>';
        }).join("");

      return '<div class="sys-panel pad stack" style="border-color:var(--gold);">' +
          '<div class="sys-title"><span class="txt-gold">[ 👑 ТВОЯ ГИЛЬДИЯ: ' + g.name + ' ]</span><span class="pill pill-gold">Ур.' + g.level + '</span></div>' +
          '<div class="card stack" style="font-size:11.5px;">' +
            '<div class="row-between"><span class="txt-dim">Глава:</span><b>' + s.name + ' [' + s.rank + '-ранг]</b></div>' +
            '<div class="row-between"><span class="txt-dim">Штат именных / Всего рейдеров:</span><b>' + roster.length + '/' + cap + ' именных • ' + g.members + ' рейд.</b></div>' +
            '<div class="row-between"><span class="txt-dim">Общая мощь / Престиж:</span><b class="txt-accent">' + (myP + g.prestige + Math.round(liveRosterPower * 0.4)).toLocaleString("ru-RU") + ' • Престиж ' + g.prestige + '</b></div>' +
            '<div class="row-between"><span class="txt-dim">Баланс в день:</span><span><b class="txt-success">+' + Math.round(gIncome / 1000) + 'к</b> / <b class="txt-danger">-' + Math.round(gCost / 1000) + 'к ₩</b></span></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-primary" style="padding:7px;font-size:11px;" onclick="SL.core.myGuild.openOwnRecruitModal()">🤝 Пригласить именного</button>' +
            '<button class="btn btn-gold" style="padding:7px;font-size:11px;" ' + (s.won < recCost || roster.length >= cap ? "disabled" : "") + ' onclick="SL.core.myGuild.hireGenericGuildRecruit()">+ Нанять рядового (' + Math.round(recCost / 1000) + 'к)</button>' +
          '</div>' +
          '<button class="btn btn-violet" ' + (s.won < upgCost ? "disabled" : "") + ' onclick="SL.core.world.upgradeGuild()">⬆ Улучшить штаб до Ур.' + (g.level + 1) + ' (' + (upgCost / 1000000).toFixed(1) + 'М ₩ • +4 слота)</button>' +
          '<button class="btn btn-ghost" style="font-size:11px;" onclick="SL.core.myGuild.confirmDisbandOwn()">Распустить гильдию</button>' +
        '</div>' +
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span>[ СОСТАВ ТВОЕЙ ГИЛЬДИИ (' + roster.length + '/' + cap + ') ]</span></div>' +
          rosterCards +
        '</div>';
    }

    // ВАРИАНТ 2: ИГРОК ВСТУПИЛ В ОДНУ ИЗ 30 ГИЛЬДИЙ
    if (s.joinedGuild) {
      var jg = this.getJoinedGuildObj();
      if (!jg) { s.joinedGuild = null; return this.renderMyGuildTab(); }
      var cTier = this.getCareerTier(s.joinedGuild.contribution);
      var nextTier = this.getNextCareerTier(s.joinedGuild.contribution);
      var salary = this.getDailyGuildSalary();
      var rel = SL.core.guilds.getRelation(jg.id);
      var rosterJ = SL.core.guilds.getRoster(jg.id).filter(function(h) { return !h.isDead; });
      rosterJ.sort(function(a, b) { return b.power - a.power; });
      var donDone = s.joinedGuild.lastStoneDay === s.day;
      var progPct = nextTier ? Math.min(100, Math.round((s.joinedGuild.contribution / nextTier.reqContrib) * 100)) : 100;

      var matesHtml = rosterJ.slice(0, 12).map(function(h) {
        return '<button class="chip" style="padding:3px 7px;font-size:10px;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">[' + (h.officialRank || h.rank) + '] ' + h.name + '</button>';
      }).join("");

      return '<div class="sys-panel pad stack" style="border-color:var(--accent);">' +
          '<div class="sys-title"><span class="txt-accent">[ 🏛 ТВОЯ ГИЛЬДИЯ ]</span><span class="rank-badge rank-' + jg.rank + '">' + jg.rank + '</span></div>' +
          '<div style="font-size:16px;font-weight:900;">' + (jg.flag ? jg.flag + ' ' : '🇰🇷 ') + jg.name + '</div>' +
          '<div class="card stack" style="font-size:11.5px;">' +
            '<div class="row-between"><span class="txt-dim">Твоё звание:</span><b class="txt-gold">🏅 ' + cTier.title + '</b></div>' +
            '<div class="row-between"><span class="txt-dim">Вклад / Отношения:</span><b>' + s.joinedGuild.contribution + (nextTier ? ' / ' + nextTier.reqContrib + ' (до «' + nextTier.title + '»)' : ' (МАКС.)') + ' • Отн. ' + rel + '</b></div>' +
            '<div class="bar-wrap" style="height:5px;"><div class="bar-fill bar-poise" style="width:' + progPct + '%"></div></div>' +
            '<div class="row-between"><span class="txt-dim">Ежедневный оклад:</span><b class="txt-success">+' + salary.toLocaleString("ru-RU") + ' ₩/день</b></div>' +
            '<div class="row-between"><span class="txt-dim">Привилегии звания:</span><b class="txt-accent">Найм согильдийцев -' + Math.round((1 - cTier.hireDisc) * 100) + '%' + (cTier.atkPct ? ' • Урон +' + cTier.atkPct + '%' : '') + (cTier.hpPct ? ' • HP +' + cTier.hpPct + '%' : '') + (cTier.goldPct ? ' • 🪙+' + cTier.goldPct + '%' : '') + '</b></div>' +
          '</div>' +
          '<div class="txt-dim" style="font-size:11px;">Повышай вклад: закрывай Врата (+25..+280 вклада, ещё +15 за каждого согильдийца в рейде) или сдавай камни в казну.</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-primary" style="padding:7px;font-size:11px;" ' + (donDone || s.stones < 5 ? "disabled" : "") + ' onclick="SL.core.myGuild.donateToJoinedGuild()">' + (donDone ? "✔ Взнос сегодня был" : "💎 Взнос 5 камн. (+35 вклада)") + '</button>' +
            '<button class="btn" style="padding:7px;font-size:11px;" onclick="SL.core.guilds.openDossier(\'' + jg.id + '\')">📋 Досье гильдии</button>' +
          '</div>' +
          '<button class="btn btn-danger" style="padding:6px;font-size:11px;" onclick="SL.core.myGuild.confirmLeaveJoined()">🚪 Покинуть гильдию</button>' +
        '</div>' +
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span>[ 👥 СОГИЛЬДИЙЦЫ (' + rosterJ.length + ' живых • скидка -' + Math.round((1 - cTier.hireDisc) * 100) + '%) ]</span></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + matesHtml + '</div>' +
        '</div>';
    }

    // ВАРИАНТ 3: ИГРОК ПОКА ОДИНОЧКА — ВЫБОР ВСТУПИТЬ В ОДНУ ИЗ 30 ГИЛЬДИЙ ИЛИ ОСНОВАТЬ СВОЮ!
    var reqGuildRep = Math.ceil(150 * kEff.repReqMult);
    var canFound = SL.core.state.getPowerRating() >= 650 && s.reputation >= reqGuildRep && s.won >= 2500000;
    var createBox = '<div class="sys-panel pad stack" style="border-color:var(--gold);">' +
      '<div class="sys-title"><span class="txt-gold">[ 👑 ОСНОВАТЬ СОБСТВЕННУЮ ГИЛЬДИЮ ]</span><span class="pill">Мощь 650 • Реп.' + reqGuildRep + ' • 2.5М ₩</span></div>' +
      '<input id="myg-new-name" class="sys-input" placeholder="Придумай название гильдии..." />' +
      '<button class="btn btn-gold" ' + (canFound ? "" : "disabled") + ' onclick="SL.core.world.foundGuild(document.getElementById(\'myg-new-name\').value)">🏛 Основать гильдию (2 500 000 ₩)</button>' +
    '</div>';

    var reg = this.filterRegion;
    var pool = (reg === "kr" ? SL.data.koreanGuilds : SL.data.worldGuilds).slice();
    var self = this;
    pool.sort(function(a, b) {
      var aOk = self.canJoinGuild(a.id).ok ? 1 : 0;
      var bOk = self.canJoinGuild(b.id).ok ? 1 : 0;
      if (aOk !== bOk) return bOk - aOk;
      return a.power - b.power;
    });

    var joinCards = pool.map(function(g) {
      var chk = self.canJoinGuild(g.id);
      var baseSal = self.BASE_SALARY_BY_GUILD_RANK[g.rank] || 20000;
      return '<div class="card stack ' + (chk.ok ? "" : "card-locked") + '">' +
        '<div class="row-between"><div style="cursor:pointer;" onclick="SL.core.guilds.openDossier(\'' + g.id + '\')"><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>' + (g.flag ? g.flag + ' ' : '🇰🇷 ') + g.name + '</b></div><span class="txt-success" style="font-size:11px;">Оклад от ' + Math.round(baseSal / 1000) + 'к/д</span></div>' +
        '<div class="txt-dim" style="font-size:10.5px;">Глава: ' + g.leader + ' • ' + (g.city || g.country) + ' • Живых S: ' + SL.core.guilds.getLiveSRanks(g.id) + '</div>' +
        (chk.ok
          ? '<button class="btn btn-primary" style="padding:6px;font-size:11px;" onclick="SL.core.myGuild.joinGuild(\'' + g.id + '\')">🏛 Вступить в «' + g.name.replace("Гильдия ", "") + '»</button>'
          : '<div class="txt-danger" style="font-size:10.5px;">🔒 ' + chk.reason + '</div>') +
      '</div>';
    }).join("");

    return createBox +
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 🏛 ВСТУПИТЬ В ГИЛЬДИЮ (30 ВАРИАНТОВ) ]</span></div>' +
        '<div class="chip-row">' +
          '<button class="chip ' + (reg === "kr" ? "active" : "") + '" onclick="SL.core.myGuild.setRegionFilter(\'kr\')">🇰🇷 Корея (' + SL.data.koreanGuilds.length + ')</button>' +
          '<button class="chip ' + (reg === "world" ? "active" : "") + '" onclick="SL.core.myGuild.setRegionFilter(\'world\')">🌍 Мир (' + SL.data.worldGuilds.length + ')</button>' +
        '</div>' +
        '<div class="txt-dim" style="font-size:11px;">Вступай в гильдию, получай оклад, скидки на согильдийцев и расти от Новобранца до Заместителя Главы!</div>' +
        '<div class="stack">' + joinCards + '</div>' +
      '</div>';
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ВКЛАДКИ «🏛 МОЯ ГИЛЬДИЯ», ЗАМЕН В ТОПЕ, МЕСТА ВНЕ ТОПА И СЧЁТЧИКА УБИЙСТВ ЛЮДЕЙ (v0.6.1)
// ==========================================
(function() {
  // 1. Миграция + восстановление динамических охотников
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.myGuild.ensureFields(s);
    s.version = "0.6.1";
    return s;
  };

  // 2. Пассивные бонусы звания в чужой гильдии или офицеров в своей гильдии!
  var origPass = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass.call(this);
    var s = this.run;
    if (!s) return p;
    if (s.joinedGuild) {
      var ct = SL.core.myGuild.getCareerTier(s.joinedGuild.contribution);
      if (ct.atkPct) p.atkPct += ct.atkPct;
      if (ct.hpPct) p.hpPct += ct.hpPct;
      if (ct.goldPct) p.goldPct += ct.goldPct;
    }
    if (s.guild) {
      if (s.guild.viceId) p.atkPct += 5;
      if (s.guild.scoutId) p.goldPct += 8;
    }
    return p;
  };

  // 3. Ежедневный оклад участника гильдии + бонус зама своей гильдии
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var s = SL.core.state.run;
    if (s) {
      SL.core.myGuild.ensureFields(s);
      if (s.joinedGuild) {
        var sal = SL.core.myGuild.getDailyGuildSalary();
        if (sal > 0) {
          s.won += sal;
          var g = SL.core.myGuild.getJoinedGuildObj();
          SL.core.state.addLog("good", "🏛 Оклад гильдии «" + (g ? g.name : "Гильдия") + "»: +" + sal.toLocaleString("ru-RU") + " ₩.");
        }
      }
      if (s.guild && s.guild.viceId) {
        var extra = Math.round((s.guild.level * 145000 + s.guild.members * 32000) * 0.10);
        s.won += extra;
      }
    }
    // Проверяем: не погиб ли кто-то в фоновой симуляции рейтингов, чтобы сразу выдать замену в топ!
    var deadBefore = (s && Array.isArray(s.deadHunters)) ? s.deadHunters.slice() : [];
    origNewDay.call(this);
    if (s && SL.core.state.screen !== "defeat" && Array.isArray(s.deadHunters)) {
      s.deadHunters.forEach(function(did) {
        if (deadBefore.indexOf(did) === -1) {
          var deadH = SL.core.world.getHunterById(did);
          if (deadH) SL.core.myGuild.spawnTopReplacementFor(deadH);
        }
      });
    }
  };

  // 4. Скидка на найм согильдийцев!
  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (s && h && s.joinedGuild) {
      var g = SL.core.myGuild.getJoinedGuildObj();
      var det = g ? SL.core.guilds.getDetails(g.id) : null;
      var matches = det ? (det.match || [g.name]) : [];
      var isMate = h.guild && matches.some(function(m) { return h.guild === m || h.guild.indexOf(m) !== -1; });
      if (isMate && h.hireFee) {
        var ct = SL.core.myGuild.getCareerTier(s.joinedGuild.contribution);
        var rawH = SL.data.hunters.find(function(x) { return x.id === hunterId; });
        if (rawH) {
          var origFee = rawH.hireFee;
          rawH.hireFee = Math.max(4000, Math.round((origFee * ct.hireDisc) / 1000) * 1000);
          try { origHire.call(this, hunterId); } finally { rawH.hireFee = origFee; }
          return;
        }
      }
    }
    return origHire.call(this, hunterId);
  };

  // 5. ПОБЕДА В БОЮ:
  // - При убийстве охотника (hunter_kill): +1 к humansKilled + АВТО-ЗАМЕНА В ТОПЕ НОВЫМ ОХОТНИКОМ!
  // - При закрытии Врат: начисление вклада в гильдию (если игрок состоит в чужой гильдии)
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var wasKill = !!(c && c.mode === "hunter_kill");
    var victimSnap = (wasKill && c.hunterId) ? SL.core.world.getHunterById(c.hunterId) : null;
    var wasGateBoss = !!(c && c.mode === "gate" && c.isBoss && s.currentGate);
    var gateRank = wasGateBoss ? s.currentGate.rank : null;
    var squadSnap = wasGateBoss ? (s.currentGate.raidSquad || []).slice() : [];

    origVic.call(this);

    if (s) {
      SL.core.myGuild.ensureFields(s);
      if (wasKill) {
        s.humansKilled = (s.humansKilled || 0) + 1;
        if (victimSnap && victimSnap.id !== "kr_jinwoo") {
          SL.core.myGuild.spawnTopReplacementFor(victimSnap);
        }
        SL.core.state.saveRun();
      }
      if (wasGateBoss && s.joinedGuild) {
        SL.core.myGuild.addContributionFromRaid(gateRank, squadSnap);
        SL.core.state.saveRun();
      }
    }
  };

  // Замена также если именной NPC погиб в рейде!
  if (SL.core.raid && SL.core.raid.killRaidNpcPermanently) {
    var origKillRaid = SL.core.raid.killRaidNpcPermanently;
    SL.core.raid.killRaidNpcPermanently = function(npcId, reasonText) {
      var snap = SL.core.world.getHunterById(npcId);
      origKillRaid.call(this, npcId, reasonText);
      if (snap && snap.id !== "kr_jinwoo") {
        SL.core.myGuild.spawnTopReplacementFor(snap);
      }
    };
  }

  // 6. Кнопка «🏛 Вступить в гильдию» в Досье любой из 30 гильдий (если игрок одиночка)
  var origOpenDossier = SL.core.guilds.openDossier;
  SL.core.guilds.openDossier = function(guildId) {
    origOpenDossier.call(this, guildId);
    var s = SL.core.state.run;
    if (!s || s.guild || s.joinedGuild) return;
    var norm = this.normalizeId(guildId);
    var chk = SL.core.myGuild.canJoinGuild(norm);
    var box = document.getElementById("modal-box");
    if (!box) return;
    var joinBtn = chk.ok
      ? '<button class="btn btn-gold" style="padding:8px;font-size:11.5px;margin-top:4px;" onclick="SL.core.myGuild.joinGuild(\'' + norm + '\')">🏛 Подать заявку и вступить в гильдию</button>'
      : '<button class="btn btn-ghost" style="padding:7px;font-size:11px;margin-top:4px;" disabled>🔒 Вступление: ' + chk.reason + '</button>';
    var idx = box.innerHTML.lastIndexOf('</div></div>');
    if (idx !== -1) {
      box.innerHTML = box.innerHTML.slice(0, idx) + joinBtn + box.innerHTML.slice(idx);
    }
  };

  // 7. ВКЛАДКА «🏛 Моя Гильдия» + ПРИМЕРНОЕ МЕСТО ИГРОКА ВНЕ ТОПА (КОРЕЯ И МИР)!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var s = SL.core.state.run;
    if (!s) return origTabWorld.call(this);
    SL.core.myGuild.ensureFields(s);
    var wt = this.worldTab;
    var myP = SL.core.state.getPowerRating();
    var crisisDot = s.worldCrisis ? " 🚨" : "";
    var myGChipLbl = s.guild ? "🏛 " + s.guild.name.slice(0, 10) : (s.joinedGuild ? "🏛 Моя Гильдия" : "🏛 Моя Гильдия");

    if (wt === "my_guild") {
      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "my_guild", lbl: myGChipLbl },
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

      var gTitle = s.guild ? s.guild.name : (s.joinedGuild ? (SL.core.myGuild.getJoinedGuildObj() ? SL.core.myGuild.getJoinedGuildObj().name : "Моя Гильдия") : "Вольный Охотник");
      return this.renderBanner("guild_district.jpg", "city", "ШТАБ ГИЛЬДИИ • КАРЬЕРА И СОСТАВ", gTitle, s.guild ? "Управление собственной гильдией" : (s.joinedGuild ? "Карьера, оклад и согильдийцы" : "Вступи в одну из 30 гильдий или оснуй свою")) +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + SL.core.myGuild.renderMyGuildTab() + '</div>';
    }

    var html = origTabWorld.call(this);

    // Внедряем чип «🏛 Моя Гильдия» на все остальные подвкладки Мира
    if (html.indexOf("setWorldTab('my_guild')") === -1) {
      var myGChip = '<button class="chip" onclick="SL.ui.setWorldTab(\'my_guild\')">' + myGChipLbl + '</button>';
      html = html.replace('<div class="chip-row">', '<div class="chip-row">' + myGChip);
    }

    // Если игрок не попал в показанный Топ-12 Мира или Топ-12 выбранного ранга Кореи — показываем примерное место!
    if (wt === "world_hunters") {
      var listW = SL.data.hunters.filter(function(h) { return h.region === "world"; })
        .map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) { return !h.isDead; });
      listW.sort(function(a, b) { return b.power - a.power; });
      var cutoffW = listW[11] ? listW[11].power : (listW.length ? listW[listW.length - 1].power : 5000);
      if (myP < cutoffW) {
        var estW = SL.core.myGuild.estimateWorldRank(myP);
        var myCardW = '<div class="card stack" style="border-color:var(--gold);background:rgba(251,191,36,0.08);font-size:11.5px;">' +
          '<div class="row-between"><b class="txt-gold">📍 Ты вне Топ-12 Мира</b><span class="pill pill-gold">Примерно: ~#' + estW.place.toLocaleString("ru-RU") + ' в мире</span></div>' +
          '<div class="txt-dim" style="font-size:10.5px;">Твоя сила: <b>' + myP.toLocaleString("ru-RU") + '</b> • Порог входа в Топ-12 Мира: <b>' + cutoffW.toLocaleString("ru-RU") + '</b></div>' +
        '</div>';
        html = html.replace(/<div class="card row-between" style="font-size:11\.5px;border-color:var\(--gold\);">[\s\S]*?<\/div>/, myCardW);
      }
    } else if (wt === "kr_hunters") {
      var rf = this.krRankFilter;
      var listK = SL.data.hunters.filter(function(h) { return h.region === "kr"; })
        .map(function(h) { return SL.core.world.getHunterSnapshot(h); })
        .filter(function(h) { return !h.isDead && h.officialRank === rf; });
      if (s.rank === rf) listK.push({ isPlayer: true, power: myP });
      listK.sort(function(a, b) { return b.power - a.power; });
      var myIdxK = listK.findIndex(function(x) { return x.isPlayer; });
      var estKr = SL.core.myGuild.estimateKoreaOverallRank(myP);

      var extraRankCard = "";
      if (s.rank !== rf) {
        extraRankCard = '<div class="card row-between" style="border-color:var(--gold);background:rgba(251,191,36,0.08);font-size:11.5px;">' +
          '<span>📍 Тебя нет в Топе ' + rf + '-ранга (твой ранг: <b>' + s.rank + '</b>)</span>' +
          '<b class="txt-gold">В Корее: ' + (estKr.exact ? '#' : '~#') + estKr.place.toLocaleString("ru-RU") + '</b></div>';
      } else if (myIdxK >= 12) {
        var cutK = listK[11] ? listK[11].power : myP;
        extraRankCard = '<div class="card stack" style="border-color:var(--gold);background:rgba(251,191,36,0.08);font-size:11.5px;">' +
          '<div class="row-between"><b class="txt-gold">📍 Ты вне Топ-12 ранга ' + rf + '</b><span class="pill pill-gold">Твоё место: #' + (myIdxK + 1) + ' из ' + listK.length + '</span></div>' +
          '<div class="txt-dim" style="font-size:10.5px;">До Топ-12 не хватает: <b>+' + Math.max(1, cutK - myP).toLocaleString("ru-RU") + ' силы</b> • По всей Корее: ' + (estKr.exact ? '#' : '~#') + estKr.place.toLocaleString("ru-RU") + '</div></div>';
      }
      if (extraRankCard) {
        html = html + '<div style="margin-top:6px;">' + extraRankCard + '</div>';
      }
    }

    return html;
  };

  // 8. СЧЁТ УБИЙСТВ ЛЮДЕЙ В ПРОФИЛЕ ИГРОКА!
  var origProfile = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProfile.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.myGuild.ensureFields(s);
    var hk = s.humansKilled || 0;
    var hRow = '<div class="row-between"><span class="txt-dim">Убито людей (охотников):</span><b class="' + (hk > 0 ? "txt-danger" : "txt-dim") + '">☠ ' + hk + '</b></div>';
    var anchor = '<div class="row-between"><span class="txt-dim">Монстров / Врат / Поражений:</span>';
    if (html.indexOf(anchor) !== -1) {
      html = html.replace(anchor, hRow + anchor);
    }
    return html;
  };

  // 9. Подзаголовок Главного Меню v0.6.1
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.0 (Этап 11/20) • 30 Гильдий, Составы 16–22 и Честный Баланс S-рангов",
      "v0.6.1 (Этап 12/20) • Моя Гильдия, Новички в Топе и Счётчик убийств людей"
    );
  };
})();
