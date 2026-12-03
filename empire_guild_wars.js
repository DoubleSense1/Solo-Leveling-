window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3 (v0.8.6):
// 1. ИЕРАРХИЯ ДОЛЖНОСТЕЙ ДЛЯ ВСЕХ 32 ГИЛЬДИЙ:
//    👑 Президент → 🦅 Вице-президент → ⚔️ Капитан 1-го отряда →
//    💎 Офицер звена → 🔥 Старший рейдер → 🌱 Рядовой охотник
// 2. ВОЙНЫ БАНД И ЗЛОДЕЯ С ГИЛЬДИЯМИ (КАРМА < 0):
//    - 🔥 ПОЛНОЕ УНИЧТОЖЕНИЕ И ОГРАБЛЕНИЕ (3 волны: убить ВСЕХ членов и вынести ВСЮ казну!)
//    - 🏴 РЕЙДЕРСКИЙ ЗАХВАТ ГИЛЬДИИ (убить только Руководство: Президента, Вице-президента и Капитана →
//      выжившие присягают тебе, ты Теневой Президент, назначаешь Вице-президента и получаешь дань!)
// 3. СВЯЗКА ВСЕХ СИСТЕМ ИМПЕРИИ (ЭТАП 3):
//    - 12 живых событий Бизнеса и Криминала (Серая схема, Кодекс чести, VIP S-ранг, Тендер, Облава)
//    - Бесплатная лицензия Врат (0 ₩) в подконтрольных районах твоей банды
//    - Спонсорство Арены (Бизнес +30% Вон) и Договорняки (Банда +25% Вон)
//    - Реакция светлых/тёмных напарников + Титул «☠️ Пожиратель Гильдий»!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.6";
}

// 1. Новый эндгейм-титул «Пожиратель Гильдий»
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_guild_devourer = {
    id: "t_guild_devourer",
    name: "Пожиратель Гильдий",
    mods: { atkPct: 22, magicPct: 22, crit: 15, goldPct: 30 },
    desc: "Уничтожено или захвачено ≥ 3 гильдии (+22% атак/магии, +15% крита, +30% Золота и дани гильдий)!"
  };
})();

// 2. Справочник 6 должностей внутри каждой гильдии
window.SL.data.guildPositions = {
  president: { key: "president", order: 1, ico: "👑", title: "Президент (Глава)",       isExec: true,  badgeCls: "" },
  vice:      { key: "vice",      order: 2, ico: "🦅", title: "Вице-президент",          isExec: true,  badgeCls: "" },
  captain:   { key: "captain",   order: 3, ico: "⚔️", title: "Капитан ударного отряда", isExec: true,  badgeCls: "" },
  officer:   { key: "officer",   order: 4, ico: "💎", title: "Офицер / Командир звена", isExec: false, badgeCls: "rb-officer" },
  senior:    { key: "senior",    order: 5, ico: "🔥", title: "Старший рейдер",          isExec: false, badgeCls: "rb-rank" },
  member:    { key: "member",    order: 6, ico: "🌱", title: "Рядовой охотник",         isExec: false, badgeCls: "rb-rank" }
};

// 3. 12 Живых событий Бизнеса и Криминала
window.SL.data.empireRandomEvents = [
  // Бизнес-события (Свет)
  {
    id: "ev_biz_vip", side: "biz", ico: "🌟", title: "VIP-визит S-ранга в твой бизнес!",
    text: "Известный S-ранговый охотник заглянул в твоё заведение без предупреждения. Журналисты уже у входа!",
    choices: [
      { lbl: "👑 Принять по высшему разряду (-45к ₩ → Хайп +32% 4 дн., +50 Реп., +3 Кармы)", fn: "vip_gold" },
      { lbl: "🤝 Обычный честный приём (+25 Реп., +2 Кармы)", fn: "vip_std" }
    ]
  },
  {
    id: "ev_biz_tax", side: "biz", ico: "🏛️", title: "Внеплановая проверка Налоговой Ассоциации",
    text: "Инспекторы проверяют отчётность и происхождение магических кристаллов на твоих точках.",
    choices: [
      { lbl: "📜 Открыть все книги честно (Чисто → Грант +120к ₩, +40 Реп., +4 Кармы!)", fn: "tax_honest" },
      { lbl: "💸 Серая схема: занести конверт (-60к ₩ → 0 проблем, -6 Кармы)", fn: "tax_bribe" }
    ]
  },
  {
    id: "ev_biz_tender", side: "biz", ico: "📊", title: "Крупный госзаказ от Ассоциации Охотников",
    text: "Ассоциация ищет поставщика на экстренную зачистку Врат. Нужен аванс на закупку ресурсов.",
    choices: [
      { lbl: "💼 Вложиться в тендер (-110к ₩ → 78% шанс +340к ₩ и +35 🪙!)", fn: "tender_go" },
      { lbl: "✋ Отказаться от риска (без потерь)", fn: "skip" }
    ]
  },
  {
    id: "ev_biz_grey", side: "biz", ico: "☠️", title: "Соблазн «Серой схемы» (Контрабандные кристаллы)",
    text: "Перекупщик предлагает партию дешёвых ворованных камней маны — прибыль бизнеса взлетит!",
    choices: [
      { lbl: "😈 Купить тайно (+220к ₩, +4 камн., но -10 Кармы!)", fn: "grey_yes" },
      { lbl: "🛡️ Сдать перекупщика Надзору (+6 Кармы, +45 Реп., +55к ₩ премия!)", fn: "grey_no" }
    ]
  },
  {
    id: "ev_biz_strike", side: "biz", ico: "⚠️", title: "Недовольство персонала в бизнесе",
    text: "Работники требуют премию из-за возросшей опасности налётов банд.",
    choices: [
      { lbl: "💰 Выплатить премии (-55к ₩ → Хайп +32% 3 дн. и +4 Кармы)", fn: "strike_pay" },
      { lbl: "😠 Отказать жёстко (-3 Кармы, риск просадки выручки на 2 дня)", fn: "strike_no" }
    ]
  },
  {
    id: "ev_biz_rival", side: "biz", ico: "📰", title: "Чёрный пиар конкурентов в «Вестнике Сеула»",
    text: "Конкурирующая корпорация заказала грязную статью против твоего бренда!",
    choices: [
      { lbl: "📺 Ответная кампания и суд (-75к ₩ → +60 Реп., +1 🎁 Лут-бокс!)", fn: "rival_sue" },
      { lbl: "🤷 Проигнорировать (-20 Реп.)", fn: "rival_ign" }
    ]
  },
  // Криминальные события (Тень)
  {
    id: "ev_gang_code", side: "gang", ico: "⚖️", title: "Кодекс Чести Ночного Сеула",
    text: "Твои боевики поймали в твоём районе мелких грабителей, обиравших семьи погибших охотников.",
    choices: [
      { lbl: "🛡️ Защитить мирных (+5 Кармы, +15 Устрашения, -10% Жары!)", fn: "code_honor" },
      { lbl: "☠️ Забрать их добычу себе (+140к ₩, -5 Кармы, +6 Жары)", fn: "code_take" }
    ]
  },
  {
    id: "ev_gang_betray", side: "gang", ico: "🗡", title: "Дипломатия Теней: Тайный союз банд",
    text: "Ослабленная вражеская группировка предлагает сдать маршруты инкассаторов гильдии в обмен на перемирие.",
    choices: [
      { lbl: "🤝 Принять наводку (+260к ₩, +45 🪙, +10 Жары)", fn: "dip_take" },
      { lbl: "🐍 Предать их на встрече (+380к ₩, +1 🎁 Лут-бокс, -8 Кармы, +15 Жары)", fn: "dip_betray" }
    ]
  },
  {
    id: "ev_gang_snitch", side: "gang", ico: "🕵️", title: "Крыса внутри банды!",
    text: "Твой Капо выяснил, что один из новичков сливает координаты складов Надзору Ассоциации.",
    choices: [
      { lbl: "☠️ Убрать показательно (-1 боевик, -18% Жары, +10 Устрашения, -5 Кармы)", fn: "snitch_kill" },
      { lbl: "🎭 Использовать для дезинформации (-25% Жары, -40к ₩)", fn: "snitch_feed" }
    ]
  },
  {
    id: "ev_gang_arms", side: "gang", ico: "💣", title: "Ночной контейнер с боевыми гранатами",
    text: "В порту Инчхона всплыл бесхозный контейнер со спецснаряжением для штурмов.",
    choices: [
      { lbl: "📦 Забрать весь груз (+2 боевые гранаты, +1 Камень Возврата, +8 Жары)", fn: "arms_take" },
      { lbl: "💰 Продать перекупщикам (+190к ₩, +30 🪙, +4 Жары)", fn: "arms_sell" }
    ]
  },
  {
    id: "ev_gang_guild_bribe", side: "gang", ico: "🏛️", title: "Тайный гонец от Гильдии",
    text: "Анонимный вице-президент крупной гильдии предлагает заплатить твоей банде за срыв рейда конкурентов.",
    choices: [
      { lbl: "💵 Выполнить грязный заказ (+320к ₩, +55 🪙, -6 Кармы, +12 Жары)", fn: "guild_job_yes" },
      { lbl: "📢 Шантажировать самого гонца (+180к ₩, +10 Устрашения, +4 Жары)", fn: "guild_job_blackmail" }
    ]
  },
  {
    id: "ev_gang_recruits", side: "gang", ico: "🔫", title: "Приток отступников под твоё знамя",
    text: "Слава о твоей банде гремит по подполью — пятеро опытных наёмников просятся в ряды!",
    choices: [
      { lbl: "🔥 Принять всех (+4 боевика бесплатно, +6 Устрашения, +6 Жары)", fn: "rec_all" },
      { lbl: "💎 Взять вступительный взнос (+150к ₩, +2 боевика)", fn: "rec_fee" }
    ]
  }
];

// ==========================================
// 4. ЯДРО ИЕРАРХИИ И ВОЙН С ГИЛЬДИЯМИ (SL.core.guildWars)
// ==========================================
SL.core.guildWars = {
  _guildRegionFilter: "kr", // "kr" | "world"

  TREASURY_BY_RANK: {
    D:    { won: 480000,   gold: 180,  stones: 10, boxes: 1, dailyWon: 55000,   dailyGold: 15, dailyStones: 1 },
    C:    { won: 1150000,  gold: 360,  stones: 18, boxes: 2, dailyWon: 125000,  dailyGold: 28, dailyStones: 2 },
    B:    { won: 2700000,  gold: 680,  stones: 30, boxes: 2, dailyWon: 260000,  dailyGold: 48, dailyStones: 3 },
    A:    { won: 6800000,  gold: 1250, stones: 50, boxes: 3, dailyWon: 540000,  dailyGold: 85, dailyStones: 5 },
    S:    { won: 18500000, gold: 2400, stones: 85, boxes: 3, dailyWon: 1150000, dailyGold: 150,dailyStones: 8 },
    "S+": { won: 38000000, gold: 4200, stones: 130,boxes: 4, dailyWon: 2100000, dailyGold: 240,dailyStones: 12 },
    SS:   { won: 45000000, gold: 5000, stones: 150,boxes: 4, dailyWon: 2500000, dailyGold: 280,dailyStones: 15 }
  },

  ensureFields: function(s) {
    if (!s) return;
    if (!s.guildWarState || typeof s.guildWarState !== "object") {
      s.guildWarState = {
        destroyedGuilds: {},  // { guildId: { day, name, lootedWon } }
        capturedGuilds: {},   // { guildId: { day, name, rank, viceName, totalTribute } }
        activeSiege: null,    // { guildId, guildName, mode: "destroy"|"capture", wave: 1..3 }
        arenaSponsorMode: "none", // "none" | "biz" | "gang"
        pendingEvent: null,   // { id, day }
        lastEventDay: 0
      };
    }
    var gw = s.guildWarState;
    if (!gw.destroyedGuilds) gw.destroyedGuilds = {};
    if (!gw.capturedGuilds) gw.capturedGuilds = {};
  },

  getAll32Guilds: function() {
    var kr = (SL.data.koreanGuilds || []).map(function(g) { return Object.assign({ region: "kr", flag: "🇰🇷" }, g); });
    var wd = (SL.data.worldGuilds || []).map(function(g) { return Object.assign({ region: "world" }, g); });
    return kr.concat(wd);
  },

  getTreasuryConfig: function(rank) {
    return this.TREASURY_BY_RANK[rank] || this.TREASURY_BY_RANK.C;
  },

  isGuildDestroyed: function(s, guildId) {
    if (!s || !s.guildWarState || !s.guildWarState.destroyedGuilds) return false;
    var norm = SL.core.guilds ? SL.core.guilds.normalizeId(guildId) : guildId;
    return !!s.guildWarState.destroyedGuilds[norm];
  },

  isGuildCaptured: function(s, guildId) {
    if (!s || !s.guildWarState || !s.guildWarState.capturedGuilds) return false;
    var norm = SL.core.guilds ? SL.core.guilds.normalizeId(guildId) : guildId;
    return !!s.guildWarState.capturedGuilds[norm];
  },

  // === ПОСТРОЕНИЕ ИЕРАРХИИ ДОЛЖНОСТЕЙ ДЛЯ ЛЮБОЙ ИЗ 32 ГИЛЬДИЙ ===
  getGuildHierarchy: function(guildId, s) {
    if (!s) s = SL.core.state.run;
    var norm = SL.core.guilds ? SL.core.guilds.normalizeId(guildId) : guildId;
    var gObj = SL.core.guilds ? SL.core.guilds.getGuildById(norm) : null;
    if (!gObj) return { guild: null, members: [], execs: [], aliveExecs: [], aliveAll: [] };

    var rawRoster = SL.core.guilds ? SL.core.guilds.getRoster(norm) : [];
    // Сортируем: Глава гильдии (gObj.leader) всегда первым, затем по убыванию силы!
    var sorted = rawRoster.slice().sort(function(a, b) {
      var aLead = (gObj.leader && a.name && a.name.indexOf(gObj.leader) !== -1) ? 1 : 0;
      var bLead = (gObj.leader && b.name && b.name.indexOf(gObj.leader) !== -1) ? 1 : 0;
      if (aLead !== bLead) return bLead - aLead;
      return (b.power || 0) - (a.power || 0);
    });

    var posMap = SL.data.guildPositions;
    var members = sorted.map(function(h, idx) {
      var posKey = "member";
      if (idx === 0) posKey = "president";
      else if (idx === 1) posKey = "vice";
      else if (idx === 2 || (idx === 3 && sorted.length >= 10)) posKey = "captain";
      else if (idx <= 5) posKey = "officer";
      else if (idx <= 10) posKey = "senior";

      var pos = posMap[posKey];
      var isDead = !!(h.isDead || (s && Array.isArray(s.deadHunters) && s.deadHunters.indexOf(h.id) !== -1));
      return {
        id: h.id, name: h.name, rank: h.officialRank || h.rank || gObj.rank,
        role: h.role, power: h.power || 100, hp: h.hp || 200, atk: h.atk || 30, def: h.def || 12,
        crit: h.crit || 15, isDead: isDead,
        posKey: posKey, posIco: pos.ico, posTitle: pos.title, isExec: pos.isExec, badgeCls: pos.badgeCls
      };
    });

    // Гарантируем виртуальное руководство, если ростер вдруг пустой
    if (!members.length) {
      var rIdx = SL.core.state.getRankIndex(gObj.rank === "S+" ? "S" : (gObj.rank || "C"));
      var baseHp = [450, 950, 2100, 4800, 11000, 24000, 38000][rIdx] || 2100;
      var baseAtk = [40, 75, 145, 260, 480, 820, 1150][rIdx] || 145;
      members = [
        { id: "vpres_" + norm, name: gObj.leader || "Президент гильдии", rank: gObj.rank, role: "Лидер", power: gObj.power || 1000, hp: baseHp, atk: baseAtk, def: Math.round(baseAtk * 0.42), crit: 22, isDead: false, posKey: "president", posIco: "👑", posTitle: posMap.president.title, isExec: true, badgeCls: "" },
        { id: "vvice_" + norm, name: "Вице-президент " + gObj.name.replace("Гильдия ", ""), rank: gObj.rank, role: "Танк", power: Math.round((gObj.power || 1000) * 0.7), hp: Math.round(baseHp * 0.78), atk: Math.round(baseAtk * 0.80), def: Math.round(baseAtk * 0.40), crit: 18, isDead: false, posKey: "vice", posIco: "🦅", posTitle: posMap.vice.title, isExec: true, badgeCls: "" },
        { id: "vcap_" + norm,  name: "Капитан 1-го отряда", rank: gObj.rank, role: "Боец", power: Math.round((gObj.power || 1000) * 0.55), hp: Math.round(baseHp * 0.65), atk: Math.round(baseAtk * 0.72), def: Math.round(baseAtk * 0.35), crit: 18, isDead: false, posKey: "captain", posIco: "⚔️", posTitle: posMap.captain.title, isExec: true, badgeCls: "" }
      ];
    }

    var execs = members.filter(function(m) { return m.isExec; });
    var aliveExecs = execs.filter(function(m) { return !m.isDead; });
    var aliveAll = members.filter(function(m) { return !m.isDead; });

    return { guild: gObj, normId: norm, members: members, execs: execs, aliveExecs: aliveExecs, aliveAll: aliveAll };
  },

  killHunterSilently: function(s, hunterId) {
    if (!s || !hunterId || hunterId.indexOf("v") === 0) return;
    if (!Array.isArray(s.deadHunters)) s.deadHunters = [];
    if (s.deadHunters.indexOf(hunterId) === -1) s.deadHunters.push(hunterId);
    if (Array.isArray(s.party)) {
      var pIdx = s.party.indexOf(hunterId);
      if (pIdx !== -1) s.party.splice(pIdx, 1);
    }
  },

  // === ОТКРЫТИЕ ОКНА ШТУРМА ГИЛЬДИИ (ВЫБОР: УНИЧТОЖИТЬ ВСЮ ИЛИ ЗАХВАТИТЬ УБИВ РУКОВОДСТВО!) ===
  openGuildWarModal: function(guildId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var h = this.getGuildHierarchy(guildId, s);
    if (!h.guild) return;

    var norm = h.normId;
    var g = h.guild;
    var destroyed = this.isGuildDestroyed(s, norm);
    var captured = this.isGuildCaptured(s, norm);
    var capData = captured ? s.guildWarState.capturedGuilds[norm] : null;
    var tr = this.getTreasuryConfig(g.rank);
    var activeSiege = s.guildWarState.activeSiege;
    var isSiegingThis = !!(activeSiege && activeSiege.guildId === norm);
    var canAttack = (s.karma < 0) && !destroyed;

    var execRows = h.execs.map(function(m) {
      return '<div class="gw-exec-row is-exec ' + (m.isDead ? "is-dead" : "") + '">' +
        '<span><span class="gw-role-badge">' + m.posIco + ' ' + m.posTitle + '</span> <b>' + m.name + '</b></span>' +
        '<span class="rank-badge rank-' + m.rank + '" style="height:18px;min-width:18px;font-size:10px;">' + (m.isDead ? "☠" : m.rank) + '</span>' +
      '</div>';
    }).join("");

    var staffRows = h.members.filter(function(m) { return !m.isExec; }).slice(0, 8).map(function(m) {
      return '<div class="gw-exec-row ' + (m.isDead ? "is-dead" : "") + '">' +
        '<span><span class="gw-role-badge ' + m.badgeCls + '">' + m.posIco + ' ' + m.posTitle.split(" ")[0] + '</span> ' + m.name + '</span>' +
        '<span class="txt-dim">' + (m.isDead ? "☠ Мёртв" : ("[" + m.rank + "] ⚡" + m.power)) + '</span>' +
      '</div>';
    }).join("");

    var actionsHtml = "";
    if (destroyed) {
      actionsHtml = '<div class="card card-danger" style="text-align:center;">☠️ <b>ГИЛЬДИЯ УНИЧТОЖЕНА И РАЗГРАБЛЕНА!</b><br>Все члены мертвы, казна пуста.</div>';
    } else if (captured) {
      var viceCost = 120000;
      var hasVice = !!(capData && capData.viceName);
      var dailyW = Math.round(tr.dailyWon * (hasVice ? 1.25 : 1.0));
      actionsHtml =
        '<div class="card card-violet stack" style="border-color:var(--gold);gap:6px;">' +
          '<div class="row-between"><b>🏴 ТВОЯ ЗАХВАЧЕННАЯ ГИЛЬДИЯ</b><span class="pill pill-gold">👑 Ты — Президент</span></div>' +
          '<div class="row-between" style="font-size:12px;"><span>Ежедневная дань:</span><b class="txt-success">+₩' + dailyW.toLocaleString("ru-RU") + ' • +' + tr.dailyGold + ' 🪙 • +' + tr.dailyStones + ' 💎</b></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">Вице-президент: <b>' + (hasVice ? capData.viceName : "Не назначен (назначь ради +25% дани!)") + '</b> • Выживших бойцов: ' + h.aliveAll.length + '</div>' +
          (!hasVice ? '<button class="btn btn-gold" ' + (s.won < viceCost ? "disabled" : "") + ' onclick="SL.core.guildWars.appointCapturedVice(\'' + norm + '\')">🦅 Назначить Вице-президента (-120к ₩ → +25% дани)</button>' : '') +
          '<button class="btn btn-danger" onclick="SL.core.guildWars.liquidateCapturedGuild(\'' + norm + '\')">🔥 Ликвидировать и забрать остаток казны (+₩' + Math.round(tr.won * 0.75).toLocaleString("ru-RU") + ')</button>' +
        '</div>';
    } else if (s.karma >= 0) {
      actionsHtml = '<div class="card card-danger" style="font-size:12px;text-align:center;">🔒 Для уничтожения или захвата гильдий нужна <b>отрицательная Карма (&lt; 0)</b>! Сейчас твоя Карма: <b>' + s.karma + '</b>.</div>';
    } else if (isSiegingThis) {
      var wNum = activeSiege.wave || 1;
      var wLbl = wNum === 1 ? "Волна 1/3: Периметр и Рядовые" : (wNum === 2 ? "Волна 2/3: Офицеры и Капитаны" : "Волна 3/3: Вице-президент и Президент!");
      actionsHtml =
        '<div class="card card-danger stack" style="gap:6px;">' +
          '<b class="txt-danger">🔥 ИДЁТ ШТУРМ НА УНИЧТОЖЕНИЕ (Волна ' + wNum + '/3)!</b>' +
          '<div class="gw-wave-bar">' +
            '<div class="dist-stage-step ' + (wNum > 1 ? "ds-done" : "ds-cur") + '">1. Рядовые</div>' +
            '<div class="dist-stage-step ' + (wNum > 2 ? "ds-done" : (wNum === 2 ? "ds-cur" : "")) + '">2. Офицеры</div>' +
            '<div class="dist-stage-step ' + (wNum === 3 ? "ds-cur" : "") + '">3. Президент</div>' +
          '</div>' +
          '<button class="btn btn-danger pulse-alert" onclick="SL.core.guildWars.launchGuildWarBattle(\'' + norm + '\',\'destroy\',' + wNum + ')">⚔️ НАЧАТЬ: ' + wLbl + '</button>' +
        '</div>';
    } else {
      actionsHtml =
        '<div class="stack" style="gap:7px;">' +
          '<button class="btn btn-danger" onclick="SL.core.guildWars.launchGuildWarBattle(\'' + norm + '\',\'destroy\',1)">🔥 УНИЧТОЖИТЬ И ОГРАБИТЬ ВСЮ (3 волны → Казна ' + (tr.won >= 1000000 ? (tr.won / 1000000).toFixed(1) + "М" : Math.round(tr.won / 1000) + "к") + ' ₩ + ' + tr.boxes + ' 🎁)</button>' +
          '<button class="btn btn-violet" onclick="SL.core.guildWars.launchGuildWarBattle(\'' + norm + '\',\'capture\',1)">🏴 ЗАХВАТИТЬ ГИЛЬДИЮ (Убить ' + Math.max(1, h.aliveExecs.length) + ' Рук-лей → +' + Math.round(tr.dailyWon / 1000) + 'к ₩/д + 🪙!)</button>' +
        '</div>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🏛️ ШТАБ И ИЕРАРХИЯ: ' + g.name.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:12px;">' +
          '<span><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> Живых бойцов: <b>' + h.aliveAll.length + '/' + h.members.length + '</b></span>' +
          '<b class="txt-gold">💰 Казна: ' + (tr.won >= 1000000 ? (tr.won / 1000000).toFixed(1) + "М ₩" : Math.round(tr.won / 1000) + "к ₩") + '</b>' +
        '</div>' +
        actionsHtml +
        '<div class="sys-title"><span class="txt-gold">👑 Руководство гильдии (Цели для Захвата)</span></div>' +
        '<div class="stack" style="gap:4px;">' + execRows + '</div>' +
        (staffRows ? '<div class="sys-title"><span>💎 Офицеры и Состав гильдии</span></div><div class="stack" style="gap:4px;">' + staffRows + '</div>' : '') +
      '</div>'
    );
  },

  // === СТАРТ БОЯ ПРОТИВ ГИЛЬДИИ (УНИЧТОЖЕНИЕ 3 ВОЛНЫ ИЛИ ЗАХВАТ РУКОВОДСТВА!) ===
  launchGuildWarBattle: function(guildId, mode, waveNum) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.karma >= 0) { SL.ui.toast("Нужна отрицательная Карма (< 0)!", "danger"); return; }
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }
    if (s.fatigue >= 90) { SL.ui.toast("Ты слишком истощён — отдохни перед штурмом гильдии!", "danger"); return; }

    var h = this.getGuildHierarchy(guildId, s);
    if (!h.guild) return;
    var norm = h.normId, g = h.guild;

    // Если игрок состоял в этой гильдии по контракту — мгновенное кровавое предательство!
    if (s.joinedGuild && s.joinedGuild.id === norm) {
      s.joinedGuild = null;
      SL.core.state.addKarma(-10);
      SL.core.state.addLog("bad", "☠️ КРОВАВОЕ ПРЕДАТЕЛЬСТВО: Ты поднял клинок против собственной гильдии «" + g.name + "»!");
    }

    if (SL.core.guilds) SL.core.guilds.changeRelation(norm, -50);

    var raidSquad = SL.core.gangs ? SL.core.gangs.buildGangBattleSquad(s) : [];
    var pres = h.aliveExecs[0] || h.members[0];
    var vice = h.aliveExecs[1] || h.members[1] || null;
    var cap  = h.aliveExecs[2] || h.members[2] || null;

    var scaleSquad = 1 + raidSquad.length * 0.08;
    var enemyObj = null;
    var customMinions = [];
    var bannerText = "";

    if (mode === "capture") {
      // РЕЙДЕРСКИЙ ЗАХВАТ: Сразу Зал Совета — Президент (Босс) + Вице-президент и Капитан в Свите!
      var pHp = Math.max(400, Math.round((pres.hp || 1200) * 1.45 * scaleSquad));
      var pAtk = Math.max(35, Math.round((pres.atk || 90) * 1.15));
      enemyObj = {
        id: pres.id, name: "👑 " + pres.name + " [Президент " + g.name.replace("Гильдия ", "") + "]",
        baseName: pres.name, rank: pres.rank || g.rank,
        hp: pHp, maxHp: pHp, atk: pAtk, baseAtk: pAtk, def: Math.round((pres.def || 30) * 1.1), crit: 24,
        gold: 0, won: 0, exp: 0, stones: 0, isHorde: false, count: 1, maxCount: 1,
        poise: 240, maxPoise: 240, brokenTurns: 0,
        telegraph: "Президент " + pres.name + " высвобождает всю мощь гильдии!", specialMult: 2.15,
        injuryChance: 18, bleedChance: 22, charging: false, stunned: false, bleedTurns: 0
      };
      if (vice) {
        var vHp = Math.max(180, Math.round((vice.hp || 700) * 0.70));
        customMinions.push({ id: vice.id, ico: "🦅", name: "Вице-през. " + vice.name.split(" ")[0], role: "healer", hp: vHp, maxHp: vHp, atk: Math.max(20, Math.round((vice.atk || 60) * 0.65)), alive: true });
      }
      if (cap) {
        var cHp = Math.max(180, Math.round((cap.hp || 650) * 0.72));
        customMinions.push({ id: cap.id, ico: "⚔️", name: "Капитан " + cap.name.split(" ")[0], role: "tank", hp: cHp, maxHp: cHp, atk: Math.max(22, Math.round((cap.atk || 65) * 0.68)), alive: true });
      }
      bannerText = "🏴 [РЕЙДЕРСКИЙ ЗАХВАТ] Штурм Зала Совета «" + g.name + "»: убей Руководство (Президента, Вице-президента и Капитана), чтобы подчинить всю гильдию!";
    } else {
      // ПОЛНОЕ УНИЧТОЖЕНИЕ (3 ВОЛНЫ!)
      s.guildWarState.activeSiege = { guildId: norm, guildName: g.name, mode: "destroy", wave: waveNum };
      if (waveNum === 1) {
        var cnt1 = Math.max(4, Math.min(10, h.aliveAll.filter(function(m) { return !m.isExec; }).length || 6));
        var avgHp = Math.max(180, Math.round((pres.hp || 900) * 0.95));
        var avgAtk = Math.max(22, Math.round((pres.atk || 70) * 0.72));
        enemyObj = {
          id: "gw_w1_" + norm, name: "⚔️ Рядовые и Старшие «" + g.name.replace("Гильдия ", "") + "» (×" + cnt1 + ")",
          baseName: "Бойцы " + g.name, rank: g.rank,
          hp: avgHp, maxHp: avgHp, atk: avgAtk, baseAtk: avgAtk, def: Math.round((pres.def || 25) * 0.72), crit: 14,
          gold: 0, won: 0, exp: 0, stones: 0, isHorde: true, count: cnt1, maxCount: cnt1,
          poise: 140, maxPoise: 140, brokenTurns: 0,
          telegraph: "Рейдеры гильдии идут в плотную контратаку!", specialMult: 1.85,
          injuryChance: 14, bleedChance: 18, charging: false, stunned: false, bleedTurns: 0
        };
        bannerText = "🔥 [УНИЧТОЖЕНИЕ • ВОЛНА 1/3] Резня на внешнем периметре «" + g.name + "»!";
      } else if (waveNum === 2) {
        var lead2 = cap || vice || pres;
        var w2Hp = Math.max(300, Math.round((lead2.hp || 1000) * 1.20 * scaleSquad));
        var w2Atk = Math.max(30, Math.round((lead2.atk || 80) * 0.96));
        enemyObj = {
          id: lead2.id, name: "⚔️ Капитан " + lead2.name + " [Гвардия штаба]",
          baseName: lead2.name, rank: lead2.rank || g.rank,
          hp: w2Hp, maxHp: w2Hp, atk: w2Atk, baseAtk: w2Atk, def: Math.round((lead2.def || 28) * 0.95), crit: 20,
          gold: 0, won: 0, exp: 0, stones: 0, isHorde: false, count: 1, maxCount: 1,
          poise: 190, maxPoise: 190, brokenTurns: 0,
          telegraph: "Капитан ударного отряда готовит пробивной залп!", specialMult: 2.0,
          injuryChance: 16, bleedChance: 22, charging: false, stunned: false, bleedTurns: 0
        };
        var off1 = h.aliveAll.find(function(m) { return m.posKey === "officer"; });
        if (off1) {
          var oHp = Math.max(130, Math.round((off1.hp || 550) * 0.65));
          customMinions.push({ id: off1.id, ico: "💎", name: "Офицер " + off1.name.split(" ")[0], role: "tank", hp: oHp, maxHp: oHp, atk: Math.max(18, Math.round((off1.atk || 55) * 0.60)), alive: true });
        }
        bannerText = "🔥 [УНИЧТОЖЕНИЕ • ВОЛНА 2/3] Штурм штабной гвардии и офицеров «" + g.name + "»!";
      } else {
        var fHp = Math.max(420, Math.round((pres.hp || 1300) * 1.50 * scaleSquad));
        var fAtk = Math.max(38, Math.round((pres.atk || 95) * 1.18));
        enemyObj = {
          id: pres.id, name: "👑 " + pres.name + " [ПОСЛЕДНИЙ РУБЕЖ]",
          baseName: pres.name, rank: pres.rank || g.rank,
          hp: fHp, maxHp: fHp, atk: fAtk, baseAtk: fAtk, def: Math.round((pres.def || 32) * 1.12), crit: 25,
          gold: 0, won: 0, exp: 0, stones: 0, isHorde: false, count: 1, maxCount: 1,
          poise: 250, maxPoise: 250, brokenTurns: 0,
          telegraph: "Президент " + pres.name + " бьётся насмерть за честь гильдии!", specialMult: 2.20,
          injuryChance: 20, bleedChance: 25, charging: false, stunned: false, bleedTurns: 0
        };
        if (vice) {
          var fvHp = Math.max(180, Math.round((vice.hp || 720) * 0.75));
          customMinions.push({ id: vice.id, ico: "🦅", name: "Вице-през. " + vice.name.split(" ")[0], role: "healer", hp: fvHp, maxHp: fvHp, atk: Math.max(22, Math.round((vice.atk || 65) * 0.68)), alive: true });
        }
        bannerText = "🔥 [УНИЧТОЖЕНИЕ • ФИНАЛ 3/3] Уничтожь Президента " + pres.name + " и Вице-президента — и забери ВСЮ казну «" + g.name + "»!";
      }
    }

    s.currentGate = {
      id: "gw_raid_" + norm + "_" + Date.now(),
      isGuildSiege: true, isCrisis: true, rank: g.rank,
      district: (mode === "capture" ? "🏴 Захват: " : "🔥 Уничтожение: ") + g.name.replace("Гильдия ", ""),
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: raidSquad,
      lootGold: 0, lootStones: 0, roomText: g.name
    };

    s.combat = {
      mode: "gate",
      isBoss: (mode === "capture" || waveNum >= 2),
      isGuildSiege: true,
      gwGuildId: norm,
      gwMode: mode,
      gwWave: waveNum,
      enemy: enemyObj,
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 20, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: bannerText }]
    };

    if (SL.core.combatSquadBoss) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      sb.minions = customMinions;
    }

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ПОБЕДА В БОЮ ПРОТИВ ГИЛЬДИИ ===
  onGuildSiegeVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isGuildSiege) return;
    this.ensureFields(s);

    var norm = c.gwGuildId, mode = c.gwMode, wave = c.gwWave || 1;
    var h = this.getGuildHierarchy(norm, s);
    var g = h.guild;
    var tr = this.getTreasuryConfig(g ? g.rank : "C");

    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";

    if (mode === "destroy" && wave < 3) {
      // Реально убиваем бойцов пройденной волны!
      var toKill = wave === 1
        ? h.aliveAll.filter(function(m) { return m.posKey === "member" || m.posKey === "senior"; })
        : h.aliveAll.filter(function(m) { return m.posKey === "officer" || m.posKey === "captain"; });
      toKill.forEach(function(m) { SL.core.guildWars.killHunterSilently(s, m.id); });

      s.guildWarState.activeSiege = { guildId: norm, guildName: g.name, mode: "destroy", wave: wave + 1 };
      if (s.gangState) s.gangState.heat = Math.min(100, (s.gangState.heat || 0) + 12);
      var waveLoot = Math.round(tr.won * 0.14);
      s.won += waveLoot;
      SL.core.state.addKarma(-7);
      SL.core.state.addLog("sys", "🔥 [ШТУРМ «" + g.name + "» • ВОЛНА " + wave + "/3 ПРОЙДЕНА!] Погибло " + toKill.length + " бойцов гильдии, трофей +₩" + waveLoot.toLocaleString("ru-RU") + "! Осталась Волна " + (wave + 1) + "/3!");
      SL.ui.toast("🔥 Волна " + wave + "/3 пройдена! Добивай гильдию!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
      this.openGuildWarModal(norm);
      return;
    }

    // Реакция светлых и тёмных напарников на падение гильдии!
    if (SL.core.relations) {
      (SL.core.world.getPartyMembers() || []).forEach(function(al) {
        if (!al || al.isRandom) return;
        if (al.traitKey === "greedy" || al.traitKey === "ruthless") SL.core.relations.addRel(al.id, 8);
        else if (al.traitKey === "loyal" || al.traitKey === "honorable") SL.core.relations.addRel(al.id, -10);
      });
    }

    if (mode === "destroy") {
      // ФИНАЛ УНИЧТОЖЕНИЯ: ВСЕ ЧЛЕНЫ ГИЛЬДИИ МЕРТВЫ, ВСЯ КАЗНА РАЗГРАБЛЕНА!
      h.members.forEach(function(m) { SL.core.guildWars.killHunterSilently(s, m.id); });
      s.guildWarState.destroyedGuilds[norm] = { day: s.day, name: g.name, rank: g.rank, lootedWon: tr.won };
      s.guildWarState.activeSiege = null;

      s.won += tr.won;
      s.gold += tr.gold;
      s.stones += tr.stones;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + tr.boxes;

      SL.core.state.addKarma(-25);
      if (s.gangState) {
        s.gangState.heat = Math.min(100, (s.gangState.heat || 0) + 35);
        s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 25);
      }

      var msgD = "☠️ ГИЛЬДИЯ «" + g.name + "» ПОЛНОСТЬЮ УНИЧТОЖЕНА И РАЗГРАБЛЕНА! Убиты все члены! Добыча: +₩" + tr.won.toLocaleString("ru-RU") + ", +" + tr.gold + " 🪙, +" + tr.stones + " 💎, +" + tr.boxes + " 🎁 Лут-боксов!";
      SL.core.state.addLog("sys", msgD);
      s.news.unshift({ day: s.day, tag: "КАТАСТРОФА", kind: "personal", headline: "РЕЗНЯ В ШТАБЕ: " + s.name + " полностью вырезал и ограбил " + g.name + " — вынесена вся казна!" });
      if (SL.core.notify) {
        SL.core.notify.push({ tag: "ГИЛЬДИЯ УНИЧТОЖЕНА", ico: "🔥", tone: "danger", title: g.name + " стёрта с лица земли!", text: "Вынесена вся казна: +₩" + tr.won.toLocaleString("ru-RU") + " и +" + tr.boxes + " 🎁!", action: "empire" });
      }
    } else {
      // РЕЙДЕРСКИЙ ЗАХВАТ: УБИТЫ ТОЛЬКО РУКОВОДИТЕЛИ, ВЫЖИВШИЕ ПРИСЯГНУЛИ ТЕБЕ!
      h.execs.forEach(function(m) { SL.core.guildWars.killHunterSilently(s, m.id); });
      s.guildWarState.capturedGuilds[norm] = { day: s.day, name: g.name, rank: g.rank, viceName: null, totalTribute: 0 };

      var capBonusW = Math.round(tr.won * 0.25);
      s.won += capBonusW;
      s.gold += Math.round(tr.gold * 0.40);
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;

      SL.core.state.addKarma(-16);
      if (s.gangState) {
        s.gangState.heat = Math.min(100, (s.gangState.heat || 0) + 22);
        s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 18);
      }

      SL.core.state.addLog("sys", "🏴 ЗАХВАТ ГИЛЬДИИ «" + g.name + "»! Руководство ликвидировано — выжившие бойцы признали тебя Теневым Президентом! Аванс: +₩" + capBonusW.toLocaleString("ru-RU") + ", +1 🎁 и дань +" + tr.dailyWon.toLocaleString("ru-RU") + " ₩/д!");
      s.news.unshift({ day: s.day, tag: "ЗАХВАТ", kind: "personal", headline: "ПЕРЕВОРОТ: " + s.name + " ликвидировал руководство " + g.name + " и стал её Теневым Президентом!" });
      if (SL.core.notify) {
        SL.core.notify.push({ tag: "ГИЛЬДИЯ ЗАХВАЧЕНА", ico: "🏴", tone: "violet", title: "Ты — Теневой Президент «" + g.name.replace("Гильдия ", "") + "»!", text: "Дань: +₩" + tr.dailyWon.toLocaleString("ru-RU") + "/д + 🪙 + 💎! Назначь Вице-президента!", action: "empire" });
      }
    }

    // Проверка титула «Пожиратель Гильдий» (≥ 3 уничтоженных + захваченных гильдий!)
    var totalFallen = Object.keys(s.guildWarState.destroyedGuilds).length + Object.keys(s.guildWarState.capturedGuilds).length;
    if (totalFallen >= 3 && SL.core.endgame) {
      SL.core.endgame.awardTitle("t_guild_devourer");
    }

    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
    SL.ui.render();
    this.openGuildWarModal(norm);
  },

  onGuildSiegeLoss: function() {
    var s = SL.core.state.run;
    if (!s) return;
    s.hp = Math.max(1, Math.floor(s.maxHp * 0.20));
    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";
    if (s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 3);
    SL.core.state.addLog("bad", "☠️ Штурм штаба гильдии провалился — тебя отбросили назад (потеряно 3 боевика банды)!");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  appointCapturedVice: function(guildId) {
    var s = SL.core.state.run;
    if (!s || !s.guildWarState || !s.guildWarState.capturedGuilds[guildId]) return;
    if (s.won < 120000) { SL.ui.toast("Нужно 120 000 ₩!", "danger"); return; }
    var h = this.getGuildHierarchy(guildId, s);
    var cand = h.aliveAll[0];
    s.won -= 120000;
    s.guildWarState.capturedGuilds[guildId].viceName = cand ? (cand.name + " [" + cand.rank + "]") : ("Наместник «" + (s.gangState && s.gangState.name ? s.gangState.name : s.name) + "»");
    SL.ui.toast("🦅 Вице-президент назначен (+25% дани гильдии)!", "gold");
    SL.core.state.saveRun();
    this.openGuildWarModal(guildId);
    SL.ui.render();
  },

  liquidateCapturedGuild: function(guildId) {
    var s = SL.core.state.run;
    if (!s || !s.guildWarState || !s.guildWarState.capturedGuilds[guildId]) return;
    var cap = s.guildWarState.capturedGuilds[guildId];
    var tr = this.getTreasuryConfig(cap.rank);
    var h = this.getGuildHierarchy(guildId, s);
    h.members.forEach(function(m) { SL.core.guildWars.killHunterSilently(s, m.id); });

    delete s.guildWarState.capturedGuilds[guildId];
    s.guildWarState.destroyedGuilds[guildId] = { day: s.day, name: cap.name, rank: cap.rank, lootedWon: Math.round(tr.won * 0.75) };
    var cash = Math.round(tr.won * 0.75);
    s.won += cash;
    s.gold += Math.round(tr.gold * 0.50);
    SL.core.state.addKarma(-15);
    SL.core.state.addLog("sys", "🔥 ЛИКВИДАЦИЯ ГИЛЬДИИ «" + cap.name + "»: вынесен остаток казны +₩" + cash.toLocaleString("ru-RU") + "!");
    SL.ui.toast("🔥 Гильдия ликвидирована: +₩" + cash.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  // === ЕЖЕДНЕВНЫЙ ТИК ЗАХВАЧЕННЫХ ГИЛЬДИЙ + РОЛЛ ЖИВЫХ СОБЫТИЙ ИМПЕРИИ ===
  tickDailyGuildWars: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var gw = s.guildWarState;
    var capIds = Object.keys(gw.capturedGuilds || {});
    if (capIds.length > 0) {
      var totW = 0, totG = 0, totS = 0;
      var devMult = (s.unlockedTitles && s.unlockedTitles.indexOf("t_guild_devourer") !== -1) ? 1.30 : 1.0;
      capIds.forEach(function(id) {
        var cObj = gw.capturedGuilds[id];
        var tr = SL.core.guildWars.getTreasuryConfig(cObj.rank);
        var w = Math.round(tr.dailyWon * (cObj.viceName ? 1.25 : 1.0) * devMult);
        totW += w; totG += tr.dailyGold; totS += tr.dailyStones;
        cObj.totalTribute = (cObj.totalTribute || 0) + w;
      });
      s.won += totW; s.gold += totG; s.stones += totS;
      SL.core.state.addLog("good", "🏴 ДАНЬ ЗАХВАЧЕННЫХ ГИЛЬДИЙ (" + capIds.length + "): +₩" + totW.toLocaleString("ru-RU") + " • +" + totG + " 🪙 • +" + totS + " 💎!");
    }

    // Ролл живого события Империи (раз в 3 дня, если есть бизнес или банда)
    var hasBiz = !!(s.empire && s.empire.businesses && s.empire.businesses.length > 0);
    var hasGang = !!(s.gangState && s.gangState.created);
    if (!gw.pendingEvent && (hasBiz || hasGang) && (s.day - (gw.lastEventDay || 0)) >= 3 && Math.random() < 0.65) {
      var pool = SL.data.empireRandomEvents.filter(function(ev) {
        return (ev.side === "biz" && hasBiz) || (ev.side === "gang" && hasGang);
      });
      if (pool.length) {
        var pick = pool[Math.floor(Math.random() * pool.length)];
        gw.pendingEvent = { id: pick.id, day: s.day };
        gw.lastEventDay = s.day;
        if (SL.core.notify) {
          SL.core.notify.push({
            tag: pick.side === "biz" ? "СОБЫТИЕ БИЗНЕСА" : "СОБЫТИЕ СИНДИКАТА",
            ico: pick.ico, tone: pick.side === "biz" ? "gold" : "violet",
            title: pick.title, text: "Прими решение во вкладке «⚖️ Путь»!", action: "empire"
          });
        }
      }
    }
  },

  resolveEmpireEvent: function(fnKey) {
    var s = SL.core.state.run;
    if (!s || !s.guildWarState) return;
    s.guildWarState.pendingEvent = null;
    var biz0 = (s.empire && s.empire.businesses && s.empire.businesses[0]) ? s.empire.businesses[0] : null;
    var g = s.gangState;

    if (fnKey === "vip_gold") {
      if (s.won >= 45000) s.won -= 45000;
      if (biz0) biz0.hypeDays = 4;
      SL.core.state.addReputation(50); SL.core.state.addKarma(3);
      SL.ui.toast("🌟 VIP в восторге! Хайп 4 дн. и +50 Реп.!", "gold");
    } else if (fnKey === "vip_std") {
      SL.core.state.addReputation(25); SL.core.state.addKarma(2);
      SL.ui.toast("🤝 +25 Реп. и +2 Кармы!", "gold");
    } else if (fnKey === "tax_honest") {
      s.won += 120000; SL.core.state.addReputation(40); SL.core.state.addKarma(4);
      SL.ui.toast("📜 Проверка пройдена идеально! Грант +120к ₩!", "gold");
    } else if (fnKey === "tax_bribe") {
      s.won = Math.max(0, s.won - 60000); SL.core.state.addKarma(-6);
      SL.ui.toast("💸 Проверка замята (-60к ₩, -6 Кармы).", "warn");
    } else if (fnKey === "tender_go") {
      if (s.won < 110000) { SL.ui.toast("Не хватает 110к ₩!", "danger"); return; }
      s.won -= 110000;
      if (Math.random() < 0.78) { s.won += 340000; s.gold += 35; SL.ui.toast("💼 Тендер выигран: +340к ₩ и +35 🪙!", "gold"); }
      else { SL.ui.toast("📉 Тендер сорвался — аванс потерян.", "danger"); }
    } else if (fnKey === "grey_yes") {
      s.won += 220000; s.stones += 4; SL.core.state.addKarma(-10);
      SL.ui.toast("😈 Серая сделка: +220к ₩, +4 камн. (-10 Кармы)!", "warn");
    } else if (fnKey === "grey_no") {
      s.won += 55000; SL.core.state.addReputation(45); SL.core.state.addKarma(6);
      SL.ui.toast("🛡️ Перекупщик сдан: +55к ₩, +45 Реп., +6 Кармы!", "gold");
    } else if (fnKey === "strike_pay") {
      s.won = Math.max(0, s.won - 55000); if (biz0) biz0.hypeDays = 3; SL.core.state.addKarma(4);
      SL.ui.toast("💰 Персонал доволен! Хайп 3 дн.!", "gold");
    } else if (fnKey === "strike_no") {
      SL.core.state.addKarma(-3); if (biz0) biz0.debuff = { title: "Забастовка", mult: 0.70, days: 2 };
      SL.ui.toast("😠 Забастовка: -30% дохода на 2 дня.", "danger");
    } else if (fnKey === "rival_sue") {
      s.won = Math.max(0, s.won - 75000); SL.core.state.addReputation(60);
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      SL.ui.toast("📺 Суд выигран: +60 Реп. и +1 🎁 Лут-бокс!", "gold");
    } else if (fnKey === "rival_ign") {
      SL.core.state.addReputation(-20);
    } else if (fnKey === "code_honor") {
      SL.core.state.addKarma(5); if (g) { g.fear = Math.min(100, (g.fear || 0) + 15); g.heat = Math.max(0, (g.heat || 0) - 10); }
      SL.ui.toast("🛡️ Кодекс Чести: +5 Кармы, +15 Страха, -10% Жары!", "gold");
    } else if (fnKey === "code_take") {
      s.won += 140000; SL.core.state.addKarma(-5); if (g) g.heat = Math.min(100, (g.heat || 0) + 6);
      SL.ui.toast("☠️ +140к ₩ (-5 Кармы)!", "gold");
    } else if (fnKey === "dip_take") {
      s.won += 260000; s.gold += 45; if (g) g.heat = Math.min(100, (g.heat || 0) + 10);
      SL.ui.toast("🤝 +260к ₩ и +45 🪙!", "gold");
    } else if (fnKey === "dip_betray") {
      s.won += 380000; SL.core.state.addKarma(-8); if (g) g.heat = Math.min(100, (g.heat || 0) + 15);
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      SL.ui.toast("🐍 Предательство окупилось: +380к ₩ и +1 🎁 Лут-бокс!", "gold");
    } else if (fnKey === "snitch_kill") {
      if (g) { g.fighters = Math.max(0, g.fighters - 1); g.heat = Math.max(0, g.heat - 18); g.fear = Math.min(100, (g.fear || 0) + 10); }
      SL.core.state.addKarma(-5); SL.ui.toast("☠️ Крыса убрана: -18% Жары, +10 Страха!", "gold");
    } else if (fnKey === "snitch_feed") {
      s.won = Math.max(0, s.won - 40000); if (g) g.heat = Math.max(0, g.heat - 25);
      SL.ui.toast("🎭 Дезинформация сработала: -25% Жары!", "gold");
    } else if (fnKey === "arms_take") {
      s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;
      s.inventory.g_frag = (s.inventory.g_frag || 0) + 1;
      s.inventory.p_teleport = (s.inventory.p_teleport || 0) + 1;
      if (g) g.heat = Math.min(100, (g.heat || 0) + 8);
      SL.ui.toast("📦 +2 Гранаты и Камень Возврата!", "gold");
    } else if (fnKey === "arms_sell") {
      s.won += 190000; s.gold += 30; if (g) g.heat = Math.min(100, (g.heat || 0) + 4);
      SL.ui.toast("💰 +190к ₩ и +30 🪙!", "gold");
    } else if (fnKey === "guild_job_yes") {
      s.won += 320000; s.gold += 55; SL.core.state.addKarma(-6); if (g) g.heat = Math.min(100, (g.heat || 0) + 12);
      SL.ui.toast("💵 Грязный заказ выполнен: +320к ₩, +55 🪙!", "gold");
    } else if (fnKey === "guild_job_blackmail") {
      s.won += 180000; if (g) { g.fear = Math.min(100, (g.fear || 0) + 10); g.heat = Math.min(100, (g.heat || 0) + 4); }
      SL.ui.toast("📢 Шантаж удался: +180к ₩ и +10 Страха!", "gold");
    } else if (fnKey === "rec_all") {
      if (g) { g.fighters = Math.min(40, g.fighters + 4); g.fear = Math.min(100, (g.fear || 0) + 6); g.heat = Math.min(100, (g.heat || 0) + 6); }
      SL.ui.toast("🔥 +4 боевика в банду!", "gold");
    } else if (fnKey === "rec_fee") {
      s.won += 150000; if (g) g.fighters = Math.min(40, g.fighters + 2);
      SL.ui.toast("💎 +150к ₩ и +2 боевика!", "gold");
    }

    SL.core.state.saveRun();
    SL.ui.render();
  },

  setRegionFilter: function(reg) {
    this._guildRegionFilter = reg;
    SL.ui.render();
  },

  // === РЕНДЕР ПОДВКЛАДКИ «🏛️ ВОЙНЫ С ГИЛЬДИЯМИ» В ТЁМНОЙ СТОРОНЕ ===
  renderGuildWarsSubTab: function(s) {
    this.ensureFields(s);
    var gw = s.guildWarState;
    var all = this.getAll32Guilds().filter(function(g) { return g.region === SL.core.guildWars._guildRegionFilter; });
    var capCnt = Object.keys(gw.capturedGuilds).length;
    var desCnt = Object.keys(gw.destroyedGuilds).length;
    var self = this;

    var filterBar = '<div class="grid-2">' +
      '<button class="chip ' + (this._guildRegionFilter === "kr" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.guildWars.setRegionFilter(\'kr\')">🇰🇷 Гильдии Кореи (16)</button>' +
      '<button class="chip ' + (this._guildRegionFilter === "world" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.guildWars.setRegionFilter(\'world\')">🌍 Мировые Гильдии (16)</button>' +
    '</div>';

    var cards = all.map(function(g) {
      var norm = SL.core.guilds ? SL.core.guilds.normalizeId(g.id) : g.id;
      var isDes = self.isGuildDestroyed(s, norm);
      var isCap = self.isGuildCaptured(s, norm);
      var h = self.getGuildHierarchy(norm, s);
      var tr = self.getTreasuryConfig(g.rank);
      var pres = h.execs[0];

      return '<div class="gw-guild-card ' + (isCap ? "gw-captured" : (isDes ? "gw-destroyed" : "")) + '">' +
        '<div class="row-between">' +
          '<div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>' + (g.flag || "🇰🇷") + ' ' + g.name + '</b></div>' +
          '<span class="pill ' + (isCap ? "pill-gold" : (isDes ? "" : "pill-danger")) + '">' + (isCap ? "🏴 ТВОЯ" : (isDes ? "☠ УНИЧТОЖЕНА" : ("💰 " + (tr.won >= 1000000 ? (tr.won / 1000000).toFixed(1) + "М" : Math.round(tr.won / 1000) + "к")))) + '</span>' +
        '</div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + (isDes ? "Штаб выжжен, все бойцы мертвы." : ('👑 Президент: <b>' + (isCap ? (s.name + " (ТЫ)") : (pres ? pres.name : g.leader)) + '</b> • Рук-во: ' + h.aliveExecs.length + ' • Живых: ' + h.aliveAll.length)) + '</div>' +
        '<button class="btn ' + (isCap ? "btn-gold" : (isDes ? "btn-ghost" : "btn-danger")) + '" style="min-height:42px;padding:8px;" onclick="SL.core.guildWars.openGuildWarModal(\'' + norm + '\')">' +
          (isCap ? "👑 Управлять захваченной гильдией ▸" : (isDes ? "☠ Осмотреть руины" : "⚔️ Иерархия / Уничтожить / Захватить ▸")) +
        '</button>' +
      '</div>';
    }).join("");

    return '<div class="card card-danger" style="font-size:12px;">' +
      '<b>☠️ Войны с 32 Гильдиями (Карма &lt; 0):</b><br>' +
      '• <b>🔥 Уничтожить (3 волны)</b> — убить всех бойцов и вынести <b>100% казны</b>!<br>' +
      '• <b>🏴 Захватить</b> — убить только <b>Президента, Вице-президента и Капитана</b>, чтобы гильдия платила тебе дань!<br>' +
      'Захвачено: <b class="txt-gold">' + capCnt + '</b> • Уничтожено: <b class="txt-danger">' + desCnt + '</b> (3 гильдии → титул «Пожиратель Гильдий»!)' +
    '</div>' + filterBar + '<div class="stack">' + cards + '</div>';
  },

  // === СПОНСОРСТВО АРЕНЫ (БИЗНЕС +30%) И ДОГОВОРНЯКИ (БАНДА +25%) ===
  toggleArenaScheme: function(mode) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var cur = s.guildWarState.arenaSponsorMode;
    s.guildWarState.arenaSponsorMode = (cur === mode ? "none" : mode);
    SL.ui.toast(s.guildWarState.arenaSponsorMode === "biz"
      ? "📺 Спонсорство бизнеса на Арене ВКЛ (+30% призовых Вон)!"
      : (s.guildWarState.arenaSponsorMode === "gang"
        ? "☠️ Договорные ставки банды на Арене ВКЛ (+25% Вон, +4 Жары/бой)!"
        : "Аренная схема отключена."), "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// 5. ИНТЕГРАЦИЯ ВСЕХ СИСТЕМ v0.8.6 В ИГРУ
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.guildWars.ensureFields(s);
    s.version = "0.8.6";
    return s;
  };

  // 2. Ежедневный тик захваченных гильдий и событий Империи
  var origNewDay86 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay86.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.guildWars.tickDailyGuildWars(s);
    }
  };

  // 3. Победа / Поражение в штурме гильдии + Бонус Спонсорства / Договорняков на Арене!
  var origVic86 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isGuildSiege) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic86.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.guildWars.onGuildSiegeVictory(); };
        return;
      }
      SL.core.guildWars.onGuildSiegeVictory();
      return;
    }

    var wasArena = !!(c && c.mode === "guild_arena");
    var wonBefore = s ? s.won : 0;
    var ret = origVic86.call(this);

    if (wasArena && s && s.guildWarState && s.won > wonBefore) {
      var gain = s.won - wonBefore;
      if (s.guildWarState.arenaSponsorMode === "biz" && s.empire && s.empire.businesses.length > 0) {
        var extraB = Math.round(gain * 0.30);
        s.won += extraB;
        SL.core.state.addLog("good", "📺 Спонсорство твоего бизнеса на Арене принесло +₩" + extraB.toLocaleString("ru-RU") + "!");
      } else if (s.guildWarState.arenaSponsorMode === "gang" && s.gangState && s.gangState.created) {
        var extraG = Math.round(gain * 0.25);
        s.won += extraG;
        s.gangState.heat = Math.min(100, (s.gangState.heat || 0) + 4);
        SL.core.state.addLog("good", "☠️ Договорные ставки банды на Арене: +₩" + extraG.toLocaleString("ru-RU") + " (+4 Жары)!");
      }
      SL.core.state.saveRun();
    }
    return ret;
  };

  var origDef86 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isGuildSiege) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef86.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) {
          SL.core.combat3._pendingDefeat.exec = function() { SL.core.guildWars.onGuildSiegeLoss(); };
        }
        return;
      }
      SL.core.guildWars.onGuildSiegeLoss();
      return;
    }
    return origDef86.call(this, cause, repPenalty);
  };

  // 4. Запрещаем вступать по контракту в УНИЧТОЖЕННУЮ гильдию!
  if (SL.core.myGuild && SL.core.myGuild.canJoinGuild) {
    var origCanJoin86 = SL.core.myGuild.canJoinGuild;
    SL.core.myGuild.canJoinGuild = function(guildId) {
      var s = SL.core.state.run;
      if (s && SL.core.guildWars.isGuildDestroyed(s, guildId)) {
        return { ok: false, reason: "Эта гильдия была полностью уничтожена!" };
      }
      return origCanJoin86.call(this, guildId);
    };
  }

  // 5. ДОБАВЛЯЕМ ИЕРАРХИЮ ДОЛЖНОСТЕЙ И КНОПКУ ВОЙНЫ В ДОСЬЕ КАЖДОЙ ГИЛЬДИИ (SL.core.guilds.openDossier)!
  if (SL.core.guilds && SL.core.guilds.openDossier) {
    var origDoss86 = SL.core.guilds.openDossier;
    SL.core.guilds.openDossier = function(guildId) {
      origDoss86.call(this, guildId);
      var s = SL.core.state.run;
      var box = document.getElementById("modal-box");
      if (!s || !box) return;
      SL.core.guildWars.ensureFields(s);

      var h = SL.core.guildWars.getGuildHierarchy(guildId, s);
      if (!h.guild) return;
      var norm = h.normId;
      var isDes = SL.core.guildWars.isGuildDestroyed(s, norm);
      var isCap = SL.core.guildWars.isGuildCaptured(s, norm);
      var tr = SL.core.guildWars.getTreasuryConfig(h.guild.rank);

      var hierRows = h.execs.map(function(m) {
        return '<div class="gw-exec-row is-exec ' + (m.isDead ? "is-dead" : "") + '">' +
          '<span><span class="gw-role-badge">' + m.posIco + ' ' + m.posTitle + '</span> <b>' + m.name + '</b></span>' +
          '<span class="txt-dim">' + (m.isDead ? "☠" : ("[" + m.rank + "]")) + '</span>' +
        '</div>';
      }).join("");

      var statusHtml = isDes
        ? '<div class="card card-danger" style="padding:7px;text-align:center;">☠️ ГИЛЬДИЯ УНИЧТОЖЕНА И РАЗГРАБЛЕНА!</div>'
        : (isCap ? '<div class="card card-violet" style="padding:7px;text-align:center;border-color:var(--gold);">🏴 ЗАХВАЧЕНА ТОБОЙ • 👑 Теневой Президент: ' + s.name + '</div>' : '');

      var inject = '<div class="card stack" style="gap:5px;border-color:rgba(251,191,36,0.45);">' +
        '<div class="row-between"><b class="txt-gold" style="font-size:12px;">👑 Должности и Руководство гильдии</b><span class="txt-dim" style="font-size:11px;">Казна: ' + (tr.won >= 1000000 ? (tr.won / 1000000).toFixed(1) + "М ₩" : Math.round(tr.won / 1000) + "к ₩") + '</span></div>' +
        statusHtml + hierRows +
        '<button class="btn ' + (isCap ? "btn-gold" : "btn-danger") + '" style="min-height:42px;padding:8px;font-size:12.5px;" onclick="SL.core.guildWars.openGuildWarModal(\'' + norm + '\')">' +
          (isCap ? "🏴 Управлять захваченной гильдией ▸" : (isDes ? "☠ Посмотреть руины гильдии" : "⚔️ Штаб / Война с гильдией (Уничтожить / Захватить) ▸")) +
        '</button>' +
      '</div>';

      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + inject + box.innerHTML.slice(idx);
    };
  }

  // 6. ДОБАВЛЯЕМ 4-Ю ПОДВКЛАДКУ «🏛️ ГИЛЬДИИ» В ТЁМНУЮ СТОРОНУ + ЖИВОЕ СОБЫТИЕ ИМПЕРИИ И АРЕННЫЕ СХЕМЫ!
  if (SL.core.gangs && SL.core.gangs.renderDarkSideScreen) {
    var origRenderDark86 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      var s = SL.core.state.run;
      if (!s) return "";
      SL.core.guildWars.ensureFields(s);

      // Если банда ещё не создана, но Карма < 0 — всё равно даём доступ к Войнам с Гильдиями!
      if (!s.gangState || !s.gangState.created) {
        if (this._activeSubTab === "guilds") {
          return SL.core.uiHubs.renderBackBar("🏛️ Войны с 32 Гильдиями", "SL.core.gangs.setSubTab('map')") +
            SL.core.guildWars.renderGuildWarsSubTab(s);
        }
        var baseHtml = origRenderDark86.call(this);
        if (s.karma < 0) {
          baseHtml += '<button class="btn btn-violet" onclick="SL.core.gangs.setSubTab(\'guilds\')">🏛️ Войны с 32 Гильдиями (Уничтожить / Захватить без банды ▸)</button>';
        }
        return baseHtml;
      }

      if (this._activeSubTab === "guilds") {
        // Рендерим шапку и подвкладки, а тело подменяем на Войны с Гильдиями!
        this._activeSubTab = "ops";
        var shell = origRenderDark86.call(this);
        this._activeSubTab = "guilds";
        var tabsIdx = shell.indexOf('<div class="font-switch-row">');
        var afterTabs = shell.indexOf('</div>', tabsIdx);
        if (tabsIdx !== -1 && afterTabs !== -1) {
          var newTabs = '<div class="gw-subtab-grid">' +
            '<button class="chip" onclick="SL.core.gangs.setSubTab(\'map\')">🗺 Районы</button>' +
            '<button class="chip active" onclick="SL.core.gangs.setSubTab(\'guilds\')">🏛️ Гильдии</button>' +
            '<button class="chip" onclick="SL.core.gangs.setSubTab(\'ops\')">☠️ Дела</button>' +
            '<button class="chip" onclick="SL.core.gangs.setSubTab(\'smuggle\')">📦 Склад</button>' +
          '</div>';
          return shell.slice(0, tabsIdx) + newTabs + SL.core.guildWars.renderGuildWarsSubTab(s);
        }
      }

      var html = origRenderDark86.call(this);
      // Превращаем 3 подвкладки в 4 (добавляем «🏛️ Гильдии»!)
      var oldTabsStart = html.indexOf('<div class="font-switch-row">');
      var oldTabsEnd = oldTabsStart !== -1 ? html.indexOf('</div>', oldTabsStart) : -1;
      if (oldTabsStart !== -1 && oldTabsEnd !== -1) {
        var cur = this._activeSubTab;
        var fourTabs = '<div class="gw-subtab-grid">' +
          '<button class="chip ' + (cur === "map" ? "active" : "") + '" onclick="SL.core.gangs.setSubTab(\'map\')">🗺 Районы</button>' +
          '<button class="chip ' + (cur === "guilds" ? "active" : "") + '" onclick="SL.core.gangs.setSubTab(\'guilds\')">🏛️ Гильдии</button>' +
          '<button class="chip ' + (cur === "ops" ? "active" : "") + '" onclick="SL.core.gangs.setSubTab(\'ops\')">☠️ Дела</button>' +
          '<button class="chip ' + (cur === "smuggle" ? "active" : "") + '" onclick="SL.core.gangs.setSubTab(\'smuggle\')">📦 Склад</button>' +
        '</div>';
        html = html.slice(0, oldTabsStart) + fourTabs + html.slice(oldTabsEnd + 6);
      }
      return html;
    };
  }

  // Показываем активное событие Империи + Спонсорство Арены / Договорняки на главном экране «⚖️ Путь»!
  if (SL.core.empire && SL.core.empire.renderEmpireTab) {
    var origRenderEmp86 = SL.core.empire.renderEmpireTab;
    SL.core.empire.renderEmpireTab = function() {
      var html = origRenderEmp86.call(this);
      var s = SL.core.state.run;
      if (!s || this._view !== "split") return html;
      SL.core.guildWars.ensureFields(s);
      var gw = s.guildWarState;

      // 1. Активное живое событие Бизнеса / Банды
      var evHtml = "";
      if (gw.pendingEvent) {
        var evObj = SL.data.empireRandomEvents.find(function(x) { return x.id === gw.pendingEvent.id; });
        if (evObj) {
          evHtml = '<div class="gw-event-banner stack" style="gap:7px;">' +
            '<div class="sys-title"><span class="txt-gold">[ ' + evObj.ico + ' ' + evObj.title.toUpperCase() + ' ]</span><span class="pill pill-gold">РЕШЕНИЕ</span></div>' +
            '<div style="font-size:12.5px;">' + evObj.text + '</div>' +
            '<div class="stack" style="gap:6px;">' + evObj.choices.map(function(ch) {
              return '<button class="btn btn-primary" style="min-height:42px;padding:8px 10px;font-size:12px;text-align:left;" onclick="SL.core.guildWars.resolveEmpireEvent(\'' + ch.fn + '\')">' + ch.lbl + '</button>';
            }).join("") + '</div>' +
          '</div>';
        }
      }

      // 2. Карточка Спонсорства Арены / Договорняков + Сводка Захваченных Гильдий
      var capCnt = Object.keys(gw.capturedGuilds || {}).length;
      var desCnt = Object.keys(gw.destroyedGuilds || {}).length;
      var extraCards = "";
      if (capCnt > 0 || desCnt > 0) {
        extraCards += '<div class="card card-violet row-between" style="border-color:var(--gold);font-size:12px;">' +
          '<span>🏛️ Захвачено гильдий: <b class="txt-gold">' + capCnt + '</b> • Уничтожено: <b class="txt-danger">' + desCnt + '</b></span>' +
          '<button class="btn btn-danger" style="width:auto;min-height:36px;padding:5px 10px;font-size:11.5px;" onclick="SL.core.gangs._activeSubTab=\'guilds\';SL.core.empire.setView(\'dark_preview\')">Войны ▸</button>' +
        '</div>';
      }

      var hasBiz = !!(s.empire && s.empire.businesses && s.empire.businesses.length > 0);
      var hasGang = !!(s.gangState && s.gangState.created);
      if (hasBiz || hasGang) {
        extraCards += '<div class="card stack" style="gap:6px;padding:10px;">' +
          '<b style="font-size:12px;color:#fde68a;">🏟️ Влияние на Арену Сеула:</b>' +
          '<div class="grid-2">' +
            (hasBiz ? '<button class="chip ' + (gw.arenaSponsorMode === "biz" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.guildWars.toggleArenaScheme(\'biz\')">📺 Спонсор (+30% ₩)</button>' : '<button class="chip" disabled>📺 Нужен бизнес</button>') +
            (hasGang ? '<button class="chip ' + (gw.arenaSponsorMode === "gang" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.guildWars.toggleArenaScheme(\'gang\')">☠️ Договорняк (+25%)</button>' : '<button class="chip" disabled>☠️ Нужна банда</button>') +
          '</div>' +
        '</div>';
      }

      if (evHtml) {
        var sp = html.indexOf('<div class="split-morality-grid">');
        if (sp !== -1) html = html.slice(0, sp) + evHtml + html.slice(sp);
      }
      return html + extraCards;
    };
  }

  // 7. БЕСПЛАТНАЯ ЛИЦЕНЗИЯ ВРАТ (0 ₩) В ПОДКОНТРОЛЬНЫХ РАЙОНАХ ТВОЕЙ БАНДЫ!
  function isGateInOwnedDistrict(s, gateObj) {
    if (!s || !gateObj) return false;
    var gDist = (gateObj.district || "").toLowerCase();
    if (s.seoulMap24 && SL.core.seoulMap && SL.core.seoulMap.getGangDistricts) {
      var my48 = SL.core.seoulMap.getGangDistricts(s, "player") || [];
      if (my48.some(function(d) {
        var shortName = (d.name || "").split(" ")[0].toLowerCase();
        return shortName.length >= 3 && gDist.indexOf(shortName) !== -1;
      })) return true;
    }
    if (!s.gangState || !s.gangState.districts) return false;
    return SL.data.gangDistricts.some(function(d) {
      var st = s.gangState.districts[d.id];
      if (!st || !st.owned) return false;
      var shortName = d.name.split(" ")[0].toLowerCase();
      return gDist.indexOf(shortName) !== -1;
    });
  }

  var origTabGates86 = SL.ui.tabGates;
  SL.ui.tabGates = function() {
    var s = SL.core.state.run;
    if (s && Array.isArray(s.activeGates)) {
      s.activeGates.forEach(function(g) {
        if (!g.isCrisis && g.entryFee > 0 && isGateInOwnedDistrict(s, g)) {
          g.entryFee = 0;
          g._freeByDistrict = true;
        }
      });
    }
    var html = origTabGates86.call(this);
    if (s && Array.isArray(s.activeGates) && s.activeGates.some(function(g) { return g._freeByDistrict; })) {
      html = html.replace(/Лицензия: <b class="txt-gold">Бесплатно<\/b>/g, 'Лицензия: <b class="txt-success">🏴 0 ₩ (Твой район!)</b>');
    }
    return html;
  };

  // 8. Версия v0.8.6 на Титульном экране
  var origViewTitle86 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle86.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.6 • Войны с 32 Гильдиями (Уничтожение / Захват), Должности и События"
    );
  };
})();
