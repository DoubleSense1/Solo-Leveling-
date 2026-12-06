window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 5/15 (v0.5.4): МОТИВАЦИЯ ГЕРОЯ + ЗАПРЕТ НАЙМА СОН ДЖИН-ВУ + ЕГО АРМИЯ ТЕНЕЙ В БОЮ
// 6 главных целей жизни со шкалой прогресса, 4 вехами, наградами и финал-титулом.
// Сон Джин-Ву больше нельзя взять в отряд; в бою он призывает многофазную Армию Теней!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.4";
}

// Дополнительные титулы за завершение Мотивации
(function() {
  SL.data.titles = SL.data.titles || {};
  var motTitles = {
    t_mot_mother:   { id: "t_mot_mother",   name: "Спаситель Семьи",   mods: { hpPct: 15, def: 18 },                    desc: "Цель достигнута: мать спасена от Вечного Сна (+15% HP, +18 защиты)." },
    t_mot_revenge:  { id: "t_mot_revenge",  name: "Кровавый Мститель", mods: { atkPct: 18, crit: 10 },                  desc: "Цель достигнута: месть за павший отряд свершилась (+18% урона, +10% крита)." },
    t_mot_empire:   { id: "t_mot_empire",   name: "Магнат Врат",       mods: { goldPct: 25, def: 12 },                  desc: "Цель достигнута: построена финансовая империя Сеула (+25% Золота, +12 защиты)." },
    t_mot_apex:     { id: "t_mot_apex",     name: "Абсолютная Вершина",mods: { atkPct: 20, magicPct: 20, crit: 10 },    desc: "Цель достигнута: ты стал сильнейшим охотником (+20% атак/магии, +10% крита)." },
    t_mot_rebel:    { id: "t_mot_rebel",    name: "Разрушитель Оков",  mods: { atkPct: 16, crit: 14, goldPct: 15 },     desc: "Цель достигнута: монополия старых гильдий сокрушена (+16% урона, +14% крита, +15% Золота)." },
    t_mot_truth:    { id: "t_mot_truth",    name: "Хранитель Истины",  mods: { magicPct: 22, mpPct: 25, crit: 12 },     desc: "Цель достигнута: тайна Системы и Картенона раскрыта (+22% магии, +25% MP, +12% крита)." }
  };
  Object.keys(motTitles).forEach(function(k) { SL.data.titles[k] = motTitles[k]; });
})();

window.SL.data.motivations = [
  {
    id: "m_save_mother",
    name: "Спасти мать от «Вечного Сна»",
    icon: "💙",
    tag: "Семья",
    bio: "Твоя мать лежит в коме от болезни маны. Чтобы оплачивать клинику и добыть Эликсир Жизни, ты обязан пробиться в элиту охотников.",
    passiveText: "+8% макс. HP • +10% к получаемой Репутации • клиника -15%",
    mods: { hpPct: 8, clinicDisc: 0.85, repMult: 1.10 },
    titleId: "t_mot_mother",
    steps: [
      { id: "ms1", title: "Оплатить интенсивную терапию", desc: "Накопи 200 000 ₩ или закрой 2 Врат", rewardTxt: "+150 🪙, +12 Реп.", gold: 150, won: 0, rep: 12, check: function(s) { return s.won >= 200000 || s.gatesCleared >= 2; } },
      { id: "ms2", title: "Пробиться к средним разломам", desc: "Получи официальный C-ранг", rewardTxt: "+500 🪙, +20 Реп.", gold: 500, won: 0, rep: 20, check: function(s) { return SL.core.state.getRankIndex(s.rank) >= 2; } },
      { id: "ms3", title: "Найти след компонентов Эликсира", desc: "Получи A-ранг или закрой 1 Мировой Кризис", rewardTxt: "+1 800 🪙, +35 Реп.", gold: 1800, won: 0, rep: 35, check: function(s) { return SL.core.state.getRankIndex(s.rank) >= 4 || (s.clearedCrises && s.clearedCrises.length >= 1); } },
      { id: "ms4", title: "Создать Эликсир Жизни", desc: "Достигни S-ранга и закрой ≥ 10 Врат (или 2 Кризиса)", rewardTxt: "+4 500 🪙 + Титул «Спаситель Семьи»", gold: 4500, won: 0, rep: 80, check: function(s) { return SL.core.state.getRankIndex(s.rank) >= 5 && (s.gatesCleared >= 10 || (s.clearedCrises && s.clearedCrises.length >= 2)); } }
    ]
  },
  {
    id: "m_revenge",
    name: "Отомстить за погибший отряд",
    icon: "🩸",
    tag: "Месть",
    bio: "В первом рейде наёмники бросили твоих товарищей умирать. Ты выжил благодаря Системе и поклялся стать силой, которой боятся предатели.",
    passiveText: "+10% к урону • +6% к шансу крита",
    mods: { atkPct: 10, crit: 6 },
    titleId: "t_mot_revenge",
    steps: [
      { id: "mr1", title: "Собрать верное ядро", desc: "Найми ≥ 2 напарников и закрой 2 Врат", rewardTxt: "+160 🪙, +90 000 ₩", gold: 160, won: 90000, rep: 8, check: function(s) { return (s.party || []).length >= 2 && s.gatesCleared >= 2; } },
      { id: "mr2", title: "Закалить клинок в крови", desc: "Убей ≥ 35 монстров и достигни 6 уровня", rewardTxt: "+550 🪙, +220 000 ₩", gold: 550, won: 220000, rep: 14, check: function(s) { return s.monstersKilled >= 35 && s.level >= 6; } },
      { id: "mr3", title: "Выйти на уровень элиты", desc: "Получи B-ранг и закрой ≥ 6 Врат", rewardTxt: "+1 600 🪙, +550 000 ₩", gold: 1600, won: 550000, rep: 25, check: function(s) { return SL.core.state.getRankIndex(s.rank) >= 3 && s.gatesCleared >= 6; } },
      { id: "mr4", title: "Свершить возмездие", desc: "Покори ≥ 1 гильдию или убей ≥ 3 именных охотников", rewardTxt: "+4 000 🪙 + Титул «Кровавый Мститель»", gold: 4000, won: 1000000, rep: 50, check: function(s) { return (s.guildWars && s.guildWars.wins >= 1) || (s.deadHunters && s.deadHunters.length >= 3); } }
    ]
  },
  {
    id: "m_empire",
    name: "Построить финансовую империю",
    icon: "👑",
    tag: "Власть",
    bio: "В мире Врат всем правят деньги и монополии. Ты хочешь вырваться из нищеты, основать свою супер-гильдию и диктовать цены Сеулу.",
    passiveText: "+12% к Золоту с монстров • +10% оплата подработок",
    mods: { goldPct: 12, jobMult: 1.10 },
    titleId: "t_mot_empire",
    steps: [
      { id: "me1", title: "Выбраться со дна", desc: "Достигни Стиля ≥ 15 и накопи ≥ 300 000 ₩", rewardTxt: "+180 🪙, +120 000 ₩", gold: 180, won: 120000, rep: 10, check: function(s) { return SL.core.state.getStyleScore() >= 15 && s.won >= 300000; } },
      { id: "me2", title: "Первый капитал магната", desc: "Оснуй свою Гильдию или накопи ≥ 2 500 000 ₩", rewardTxt: "+750 🪙, +400 000 ₩", gold: 750, won: 400000, rep: 25, check: function(s) { return !!s.guild || s.won >= 2500000; } },
      { id: "me3", title: "Расширение корпорации", desc: "Улучши Гильдию до Ур.2 и накопи ≥ 4 000 000 ₩", rewardTxt: "+2 000 🪙, +900 000 ₩", gold: 2000, won: 900000, rep: 40, check: function(s) { return s.guild && s.guild.level >= 2 && s.won >= 4000000; } },
      { id: "me4", title: "Хозяин рынка Сеула", desc: "Покори ≥ 2 гильдии в войнах и достигни Стиля ≥ 45", rewardTxt: "+5 000 🪙 + Титул «Магнат Врат»", gold: 5000, won: 2500000, rep: 80, check: function(s) { return s.guildWars && s.guildWars.conqueredGuilds.length >= 2 && SL.core.state.getStyleScore() >= 45; } }
    ]
  },
  {
    id: "m_apex",
    name: "Стать Сильнейшим на Земле",
    icon: "⚡",
    tag: "Вершина",
    bio: "Тебе плевать на бюрократию. Ты хочешь сломать прибор оценки маны, превзойти охотников Национального уровня и самого Монарха Теней.",
    passiveText: "+8% физ. урона • +8% магии",
    mods: { atkPct: 8, magicPct: 8 },
    titleId: "t_mot_apex",
    steps: [
      { id: "ma1", title: "Первое преодоление", desc: "Достигни 5 уровня и Силы ≥ 320", rewardTxt: "+200 🪙, +10 Реп.", gold: 200, won: 0, rep: 10, check: function(s) { return s.level >= 5 && SL.core.state.getPowerRating() >= 320; } },
      { id: "ma2", title: "Среди сильнейших Кореи", desc: "Получи B-ранг и Силу ≥ 1 500", rewardTxt: "+750 🪙, +25 Реп.", gold: 750, won: 0, rep: 25, check: function(s) { return SL.core.state.getRankIndex(s.rank) >= 3 && SL.core.state.getPowerRating() >= 1500; } },
      { id: "ma3", title: "За пределами приборов", desc: "Получи S-ранг и убей ≥ 150 монстров", rewardTxt: "+2 400 🪙, +50 Реп.", gold: 2400, won: 0, rep: 50, check: function(s) { return SL.core.state.getRankIndex(s.rank) >= 5 && s.monstersKilled >= 150; } },
      { id: "ma4", title: "Абсолютный Пик", desc: "Сила ≥ 12 000 или победа над Джин-Ву / Архитектором", rewardTxt: "+6 000 🪙 + Титул «Абсолютная Вершина»", gold: 6000, won: 0, rep: 120, check: function(s) { return SL.core.state.getPowerRating() >= 12000 || s.jinwooDead || (s.jinwooArc && (s.jinwooArc.duelWon || s.jinwooArc.architectCleared)); } }
    ]
  },
  {
    id: "m_break_monopoly",
    name: "Сломать монополию гильдий",
    icon: "🔥",
    tag: "Бунт",
    bio: "Ассоциация и топ-гильдии забирают 80% крови рядовых охотников. Ты разрушишь их картель и установишь собственные правила игры.",
    passiveText: "+8% крита • +8% уворота • Свободный вход на Чёрный Рынок",
    mods: { crit: 8, dodge: 8, freeBlackMarket: true },
    titleId: "t_mot_rebel",
    steps: [
      { id: "mb1", title: "Связи в тени", desc: "Посети Переулок Хондэ и закрой 3 Врат", rewardTxt: "+180 🪙, +100 000 ₩", gold: 180, won: 100000, rep: 8, check: function(s) { return s.gatesCleared >= 3 && (s.zoneId === "zone_alley" || s.karma <= -5 || s.level >= 4); } },
      { id: "mb2", title: "Угроза порядку", desc: "Закрой ≥ 6 Врат и достигни 8 уровня", rewardTxt: "+700 🪙, +300 000 ₩", gold: 700, won: 300000, rep: 18, check: function(s) { return s.gatesCleared >= 6 && s.level >= 8; } },
      { id: "mb3", title: "Первый удар по картелю", desc: "Оснуй Гильдию и выиграй ≥ 1 Войну Гильдий", rewardTxt: "+2 000 🪙, +800 000 ₩", gold: 2000, won: 800000, rep: 35, check: function(s) { return !!s.guild && s.guildWars && s.guildWars.wins >= 1; } },
      { id: "mb4", title: "Конец старой элиты", desc: "Покори ≥ 3 гильдии или закрой 2 Мировых Кризиса", rewardTxt: "+5 000 🪙 + Титул «Разрушитель Оков»", gold: 5000, won: 2000000, rep: 90, check: function(s) { return (s.guildWars && s.guildWars.conqueredGuilds.length >= 3) || (s.clearedCrises && s.clearedCrises.length >= 2); } }
    ]
  },
  {
    id: "m_system_truth",
    name: "Раскрыть тайну Системы",
    icon: "🔮",
    tag: "Тайна",
    bio: "Почему в мире двое Игроков и кто создал окно Магазина? Ты пойдёшь по следу Картенона, пока не доберёшься до самого Архитектора.",
    passiveText: "+15% макс. MP • +12% магии • +2 Восприятия",
    mods: { mpPct: 15, magicPct: 12, per: 2 },
    titleId: "t_mot_truth",
    steps: [
      { id: "mt1", title: "Изучить механику Системы", desc: "Купи ≥ 3 навыка Системы и доживи до 6-го дня", rewardTxt: "+200 🪙, +10 Реп.", gold: 200, won: 0, rep: 10, check: function(s) { return (s.ownedSkills || []).length >= 3 && s.day >= 6; } },
      { id: "mt2", title: "Контакт с Первым Игроком", desc: "Пройди Главу I сюжета и купи ≥ 7 навыков", rewardTxt: "+750 🪙, +20 Реп.", gold: 750, won: 0, rep: 20, check: function(s) { return (s.jinwooArc && s.jinwooArc.stage >= 1) && (s.ownedSkills || []).length >= 7; } },
      { id: "mt3", title: "Разгадка разломов", desc: "Пройди Главу III сюжета и получи A-ранг", rewardTxt: "+2 400 🪙, +45 Реп.", gold: 2400, won: 0, rep: 45, check: function(s) { return (s.jinwooArc && s.jinwooArc.stage >= 3) && SL.core.state.getRankIndex(s.rank) >= 4; } },
      { id: "mt4", title: "Лицом к лицу с Архитектором", desc: "Пройди Храм Архитектора (Глава IV)", rewardTxt: "+6 000 🪙 + Титул «Хранитель Истины»", gold: 6000, won: 0, rep: 120, check: function(s) { return !!(s.jinwooArc && s.jinwooArc.architectCleared); } }
    ]
  }
];

SL.core.motivation = {
  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.motivationId === "undefined") s.motivationId = null;
    if (!Array.isArray(s.motivationClaimed)) s.motivationClaimed = [];
  },

  getCurrent: function() {
    var s = SL.core.state.run;
    if (!s || !s.motivationId) return null;
    return SL.data.motivations.find(function(m) { return m.id === s.motivationId; }) || null;
  },

  getNextStep: function() {
    var s = SL.core.state.run, m = this.getCurrent();
    if (!s || !m) return null;
    this.ensureFields(s);
    for (var i = 0; i < m.steps.length; i++) {
      if (s.motivationClaimed.indexOf(m.steps[i].id) === -1) {
        return { index: i, step: m.steps[i], ready: !!m.steps[i].check(s), total: m.steps.length };
      }
    }
    return { index: m.steps.length, step: null, ready: false, total: m.steps.length, completed: true };
  },

  selectMotivation: function(motId) {
    var s = SL.core.state.run;
    var m = SL.data.motivations.find(function(x) { return x.id === motId; });
    if (!s || !m) return;
    this.ensureFields(s);
    if (s.motivationId) { SL.ui.toast("Главная цель уже выбрана!", "warn"); return; }
    s.motivationId = m.id;
    s.motivationClaimed = [];
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🎯 ГЛАВНАЯ МОТИВАЦИЯ: «" + m.name + "» — " + m.passiveText + ".");
    SL.ui.toast("Цель выбрана: " + m.name, "gold");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  openPickerModal: function() {
    var cards = SL.data.motivations.map(function(m) {
      return '<div class="card stack" style="cursor:pointer;" onclick="SL.core.motivation.selectMotivation(\'' + m.id + '\')">' +
        '<div class="row-between"><b>' + m.icon + ' ' + m.name + '</b><span class="pill pill-gold">' + m.tag + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + m.bio + '</div>' +
        '<div class="txt-accent" style="font-size:10.5px;"><b>Бонус пути:</b> ' + m.passiveText + '</div>' +
      '</div>';
    }).join("");
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎯 ВЫБЕРИ ГЛАВНУЮ МОТИВАЦИЮ ГЕРОЯ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Ради чего ты рискуешь жизнью во Вратах? Выбор даёт постоянный пассивный бонус, 4 сюжетные вехи с наградами и уникальный финал-титул!</div>' +
        cards +
      '</div>'
    );
  },

  claimCurrentStep: function() {
    var s = SL.core.state.run, m = this.getCurrent();
    if (!s || !m) return;
    var info = this.getNextStep();
    if (!info || !info.step || !info.ready) {
      SL.ui.toast("Условия текущей вехи ещё не выполнены!", "warn");
      return;
    }
    var st = info.step;
    s.motivationClaimed.push(st.id);
    if (st.gold) s.gold += st.gold;
    if (st.won) s.won += st.won;
    if (st.rep) SL.core.state.addReputation(st.rep);

    SL.core.state.addLog("sys", "🎯 ВЕХА МОТИВАЦИИ (" + (info.index + 1) + "/4): «" + st.title + "» выполнена! Награда: " + st.rewardTxt);
    SL.ui.spawnFloatText("ВЕХА " + (info.index + 1) + "/4!", "#fbbf24");

    if (s.motivationClaimed.length >= m.steps.length && m.titleId && SL.core.endgame) {
      SL.core.endgame.awardTitle(m.titleId);
      s.news.unshift({ day: s.day, tag: "ЛЕГЕНДА", kind: "personal", headline: "ЦЕЛЬ ДОСТИГНУТА: Охотник " + s.name + " исполнил свою мечту — «" + m.name + "»!" });
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  openDetailModal: function() {
    var s = SL.core.state.run, m = this.getCurrent();
    if (!s) return;
    if (!m) { this.openPickerModal(); return; }
    var nextInfo = this.getNextStep();

    var stepRows = m.steps.map(function(st, i) {
      var done = s.motivationClaimed.indexOf(st.id) !== -1;
      var ready = !done && !!st.check(s);
      var isCur = nextInfo && nextInfo.step && nextInfo.step.id === st.id;
      return '<div class="card stack" style="' + (done ? "opacity:0.65;border-color:var(--success);" : (ready ? "border-color:var(--gold);background:rgba(251,191,36,0.10);" : "")) + '">' +
        '<div class="row-between"><b>' + (done ? "✔ " : (ready ? "✦ " : (i + 1) + ". ")) + st.title + '</b><span class="pill ' + (done ? "" : (ready ? "pill-gold" : "")) + '">' + (done ? "Готово" : (ready ? "ЗАБРАТЬ!" : "Этап " + (i + 1) + "/4")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + st.desc + '</div>' +
        '<div class="txt-gold" style="font-size:10.5px;">Награда: ' + st.rewardTxt + '</div>' +
        (isCur && ready ? '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11.5px;" onclick="SL.core.motivation.claimCurrentStep();SL.core.motivation.openDetailModal()">🏆 Забрать награду вехи!</button>' : '') +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ' + m.icon + ' МОТИВАЦИЯ ГЕРОЯ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div style="font-size:15px;font-weight:900;">' + m.name + '</div>' +
        '<div class="txt-dim" style="font-size:12px;">' + m.bio + '</div>' +
        '<div class="card card-violet" style="font-size:11.5px;"><b>Постоянный бонус мотивации:</b> ' + m.passiveText + '</div>' +
        '<div class="stack">' + stepRows + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// АРМИЯ ТЕНЕЙ СОН ДЖИН-ВУ (МНОГОФАЗНАЯ БИТВА)
// ==========================================
SL.core.jinwooArmy = {
  buildWaves: function(jwEnemy, day, lethal) {
    var d = day || 1;
    var waves = [];
    var baseHp = Math.max(120, jwEnemy.maxHp || jwEnemy.hp || 200);
    var baseAtk = Math.max(18, jwEnemy.atk || 25);
    var baseDef = Math.max(4, jwEnemy.def || 8);
    var lMult = lethal ? 1.08 : 0.95;

    function makeHordeWave(id, name, rank, count, hpRatio, atkRatio, defRatio, tele) {
      var totalHp = Math.max(count * 8, Math.round(baseHp * hpRatio * lMult));
      var unitHp = Math.max(5, Math.ceil(totalHp / count));
      totalHp = unitHp * count;
      var atk = Math.max(8, Math.round(baseAtk * atkRatio * lMult));
      return {
        id: id, baseName: name, name: "Орда: " + name + " ×" + count, rank: rank,
        isHorde: true, count: count, maxCount: count, unitHp: unitHp,
        hp: totalHp, maxHp: totalHp, baseAtk: atk, atk: atk,
        def: Math.max(2, Math.round(baseDef * defRatio)), crit: 18,
        poise: 120, maxPoise: 120, brokenTurns: 0,
        telegraph: tele, specialMult: 1.9, bleedChance: 25, injuryChance: 25,
        charging: false, stunned: false, bleedTurns: 0,
        isShadowWave: true, waveLabel: "АРМИЯ ТЕНЕЙ"
      };
    }

    function makeGeneralWave(id, name, rank, hpRatio, atkRatio, defRatio, poise, tele) {
      var hp = Math.max(90, Math.round(baseHp * hpRatio * lMult));
      return {
        id: id, name: name, rank: rank,
        isHorde: false, count: 1, maxCount: 1,
        hp: hp, maxHp: hp,
        atk: Math.max(12, Math.round(baseAtk * atkRatio * lMult)),
        def: Math.max(4, Math.round(baseDef * defRatio)), crit: 26,
        poise: poise, maxPoise: poise, brokenTurns: 0,
        telegraph: tele, specialMult: 2.15, bleedChance: 40, injuryChance: 45,
        charging: false, stunned: false, bleedTurns: 0,
        isShadowWave: true, waveLabel: "ГЕНЕРАЛ ТЕНЕЙ"
      };
    }

    if (d < 36) {
      // Ранняя фаза: пробуждающийся авангард теней (2 фазы: Орда -> Сам Сон Джин-Ву)
      waves.push(makeHordeWave(
        "sw_early", "Тени Картенона", jwEnemy.rank || "E", 16, 0.62, 0.72, 0.65,
        "Теневые воины смыкают строй и бросаются со всех сторон!"
      ));
    } else if (d < 77) {
      // Средняя фаза (Дни 36–76): Легион Теней -> Игрис и Танк -> Сон Джин-Ву (3 фазы)
      waves.push(makeHordeWave(
        "sw_mid_legion", "Легион Теневой Пехоты и Магов", "A", 48, 0.72, 0.78, 0.70,
        "Теневые маги выпускают фиолетовый шквал, пока пехота давит щитами!"
      ));
      waves.push(makeGeneralWave(
        "sw_mid_igris", "Командир Теней Игрис и Танк [Элита Теней]", "S", 0.82, 0.88, 0.90, 165,
        "Игрис раскручивает двуручный клинок под прикрытием рёва гигантского медведя Танка!"
      ));
    } else {
      // Поздняя фаза (День 77+): Армия Теней -> Игрис/Железный/Клык -> Маршал Беру -> Истинный Монарх Сон Джин-Ву (4 фазы!)
      waves.push(makeHordeWave(
        "sw_late_horde", "Авангард Стотысячной Армии Теней", "S", 110, 0.78, 0.80, 0.72,
        "Тьма поглощает зал — десятки теневых рыцарей и высших орков рвутся в атаку!"
      ));
      waves.push(makeGeneralWave(
        "sw_late_gens", "Генералы Теней: Игрис, Железный и Клык", "S", 0.85, 0.90, 0.92, 185,
        "Клык обрушивает Гимн Огненного Дракона, пока Игрис и Железный атакуют с флангов!"
      ));
      waves.push(makeGeneralWave(
        "sw_late_beru", "Маршал Теней Беру [Командующий Армией]", "SS", 0.92, 0.96, 0.95, 200,
        "Беру срывается на сверхзвуке с визгом Короля Муравьёв — смертельный удар по горлу!"
      ));
    }

    // Финальная фаза — сам Сон Джин-Ву!
    var finalJW = Object.assign({}, jwEnemy);
    finalJW.isShadowWave = false;
    finalJW.isFinalJinWoo = true;
    finalJW.waveLabel = "МОНАРХ ТЕНЕЙ";
    waves.push(finalJW);
    return waves;
  },

  attachToCombat: function(c, day, lethal) {
    if (!c || !c.enemy) return;
    var waves = this.buildWaves(c.enemy, day, lethal);
    c.shadowWaves = waves;
    c.shadowWaveIdx = 0;
    c.enemy = waves[0];
    c.log.unshift({
      type: "sys",
      text: "🌑 «ВОССТАНЬ!» Сон Джин-Ву шагает в тень и выставляет свою Армию Теней (Фаза 1/" + waves.length + ": " + waves[0].name + ")! Прорвись сквозь армию, чтобы добраться до него!"
    });
  }
};

// ==========================================
// ИНТЕГРАЦИЯ МОТИВАЦИИ И ЗАПРЕТА/АРМИИ ДЖИН-ВУ (v0.5.4)
// ==========================================
(function() {
  // 1. Миграция: удаляем kr_jinwoo из s.party, если был нанят в старой версии!
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.motivation.ensureFields(s);
    if (Array.isArray(s.party) && s.party.indexOf("kr_jinwoo") !== -1) {
      s.party = s.party.filter(function(id) { return id !== "kr_jinwoo"; });
      s.log.unshift({ stamp: "Д" + s.day + " Утро", type: "sys", text: "Сон Джин-Ву действует только в одиночку — он покинул твой отряд." });
    }
    s.version = "0.5.4";
    return s;
  };

  // 2. Пассивные бонусы Мотивации в getPassiveTotals, addReputation, doJob, doRest, hasBlackMarketAccess
  var origPass = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass.call(this);
    var m = SL.core.motivation.getCurrent();
    if (m && m.mods) {
      if (m.mods.atkPct) p.atkPct += m.mods.atkPct;
      if (m.mods.magicPct) p.magicPct += m.mods.magicPct;
      if (m.mods.crit) p.crit += m.mods.crit;
      if (m.mods.hpPct) p.hpPct += m.mods.hpPct;
      if (m.mods.mpPct) p.mpPct += m.mods.mpPct;
      if (m.mods.dodge) p.dodge += m.mods.dodge;
      if (m.mods.per) p.per += m.mods.per;
      if (m.mods.goldPct) p.goldPct += m.mods.goldPct;
    }
    return p;
  };

  var origAddRep = SL.core.state.addReputation;
  SL.core.state.addReputation = function(delta) {
    var m = SL.core.motivation.getCurrent();
    if (delta > 0 && m && m.mods && m.mods.repMult) {
      delta = Math.max(1, Math.round(delta * m.mods.repMult));
    }
    return origAddRep.call(this, delta);
  };

  var origHasBM = SL.core.world.hasBlackMarketAccess;
  SL.core.world.hasBlackMarketAccess = function() {
    var m = SL.core.motivation.getCurrent();
    if (m && m.mods && m.mods.freeBlackMarket) return true;
    return origHasBM.call(this);
  };

  // 3. Выбор Мотивации на экране создания персонажа!
  var origStartCreate = SL.ui.startCreate;
  SL.ui.startCreate = function() {
    origStartCreate.call(this);
    if (this.createDraft) this.createDraft.motivationId = SL.data.motivations[0].id;
  };

  SL.ui.selectCreateMotivation = function(id) {
    if (this.createDraft) { this.createDraft.motivationId = id; this.render(); }
  };

  var origViewCreate = SL.ui.viewCreate;
  SL.ui.viewCreate = function() {
    var html = origViewCreate.call(this);
    var d = this.createDraft;
    if (!d) return html;
    if (!d.motivationId) d.motivationId = SL.data.motivations[0].id;

    var motCards = SL.data.motivations.map(function(m) {
      var act = d.motivationId === m.id ? "border-color:var(--gold);box-shadow:0 0 12px rgba(251,191,36,0.35);background:rgba(251,191,36,0.12);" : "";
      return '<div class="card" style="cursor:pointer;' + act + '" onclick="SL.ui.selectCreateMotivation(\'' + m.id + '\')">' +
        '<div class="row-between"><b>' + m.icon + ' ' + m.name + '</b><span class="pill pill-gold">' + m.tag + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;margin:3px 0;">' + m.bio + '</div>' +
        '<div class="txt-accent" style="font-size:10.5px;">✦ ' + m.passiveText + '</div></div>';
    }).join("");

    var motSection = '<div class="sys-title"><span>🎯 Мотивация Героя (Цель жизни)</span></div>' +
      '<div class="stack" style="max-height:220px;overflow-y:auto;padding-right:2px;">' + motCards + '</div>';
    return html.replace('<div class="sys-title"><span>Характеристики</span>', motSection + '<div class="sys-title"><span>Характеристики</span>');
  };

  var origFinishCreate = SL.ui.finishCreate;
  SL.ui.finishCreate = function() {
    var pickedMot = this.createDraft ? this.createDraft.motivationId : SL.data.motivations[0].id;
    origFinishCreate.call(this);
    var s = SL.core.state.run;
    if (s && pickedMot) {
      SL.core.motivation.ensureFields(s);
      s.motivationId = pickedMot;
      SL.core.state.recalcDerived(true);
      var m = SL.core.motivation.getCurrent();
      if (m) SL.core.state.addLog("sys", "🎯 ГЛАВНАЯ ЦЕЛЬ: «" + m.name + "» (" + m.passiveText + ").");
      SL.core.state.saveRun();
      this.render();
    }
  };

  // 4. Плашка Мотивации в 🏙 Сеул и в Профиле!
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.motivation.ensureFields(s);
    var m = SL.core.motivation.getCurrent();
    var motWidget = "";
    if (!m) {
      motWidget = '<button class="btn btn-gold pulse-alert" onclick="SL.core.motivation.openPickerModal()">🎯 ВЫБРАТЬ МОТИВАЦИЮ ГЕРОЯ (Ради чего ты сражаешься?)</button>';
    } else {
      var ni = SL.core.motivation.getNextStep();
      var doneCnt = s.motivationClaimed.length;
      if (ni && ni.completed) {
        motWidget = '<div class="card row-between" style="border-color:var(--gold);background:rgba(251,191,36,0.09);cursor:pointer;font-size:11.5px;" onclick="SL.core.motivation.openDetailModal()">' +
          '<span>' + m.icon + ' <b class="txt-gold">' + m.name + '</b> — ЦЕЛЬ ДОСТИГНУТА!</span><span class="pill pill-gold">🏆 4/4</span></div>';
      } else if (ni && ni.step) {
        motWidget = '<div class="card stack" style="border-color:' + (ni.ready ? "var(--gold)" : "rgba(56,189,248,0.45)") + ';cursor:pointer;font-size:11.5px;" onclick="SL.core.motivation.openDetailModal()">' +
          '<div class="row-between"><span>' + m.icon + ' <b>Цель:</b> ' + m.name + '</span><span class="pill ' + (ni.ready ? "pill-gold" : "") + '">' + (ni.ready ? "✦ ЗАБРАТЬ!" : "Веха " + (doneCnt + 1) + "/4") + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Текущий шаг: <b>' + ni.step.title + '</b> — ' + ni.step.desc + '</div>' +
        '</div>';
      }
    }
    return html.replace('<div class="sys-panel pad stack">', motWidget + '<div class="sys-panel pad stack">');
  };

  var origProfile = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProfile.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.motivation.ensureFields(s);
    var m = SL.core.motivation.getCurrent();
    var mBox = !m
      ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.motivation.openPickerModal()">🎯 Выбрать главную Мотивацию Героя</button>'
      : '<div class="sys-panel pad stack" style="border-color:var(--gold);cursor:pointer;" onclick="SL.core.motivation.openDetailModal()">' +
          '<div class="sys-title"><span class="txt-gold">[ ' + m.icon + ' МОТИВАЦИЯ: ' + m.name + ' ]</span><span class="pill pill-gold">' + s.motivationClaimed.length + '/4</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + m.passiveText + ' • Нажми, чтобы открыть вехи ▸</div></div>';
    return html.replace('<div class="sys-panel pad stack">', mBox + '<div class="sys-panel pad stack">');
  };

  // 5. ЖЁСТКИЙ ЗАПРЕТ БРАТЬ СОН ДЖИН-ВУ В КОМАНДУ (НАЁМ + РАНДОМЫ + ДОСЬЕ)
  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    if (hunterId === "kr_jinwoo") {
      SL.ui.toast("Сон Джин-Ву — Одиночка и Монарх Теней! Он никогда не вступает в чужие отряды.", "danger");
      return;
    }
    return origHire.call(this, hunterId);
  };

  var origRollRand = SL.core.raid.rollRandomCandidates;
  SL.core.raid.rollRandomCandidates = function(rank, rerender) {
    origRollRand.call(this, rank, false);
    if (this.lobby && Array.isArray(this.lobby.randomCandidates)) {
      this.lobby.randomCandidates = this.lobby.randomCandidates.filter(function(id) { return id !== "kr_jinwoo"; });
    }
    if (rerender) {
      SL.ui.toast("У входа во Врата собралась новая группа охотников!");
      SL.ui.render();
    }
  };

  var origShowDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origShowDossier.call(this, hunterId);
    if (hunterId !== "kr_jinwoo") return;
    var box = document.getElementById("modal-box");
    if (!box) return;
    var html = box.innerHTML;
    html = html.replace(
      /<button class="btn btn-gold" onclick="SL\.core\.world\.hireCompanion\('kr_jinwoo'\)">.*?<\/button>/,
      '<button class="btn btn-ghost" disabled>🔒 ОДИНОЧКА (Сон Джин-Ву нельзя взять в команду)</button>'
    );
    html = html.replace(
      '<b>Перк в отряде:</b>',
      '<div class="txt-violet" style="margin-bottom:4px;">🌑 <b>АРМИЯ ТЕНЕЙ В БОЮ:</b> В сражении против него сначала придётся сокрушить волны его Теневой Армии!</div><b>Особенность:</b>'
    );
    box.innerHTML = html;
  };

  // 6. МНОГОФАЗНАЯ АРМИЯ ТЕНЕЙ В БОЮ ПРОТИВ СОН ДЖИН-ВУ (ДУЭЛЬ, УБИЙСТВО, СЮЖЕТНАЯ ДУЭЛЬ)
  var origStartHunter = SL.core.combat.startHunterBattle;
  SL.core.combat.startHunterBattle = function(hunterId, lethal) {
    origStartHunter.call(this, hunterId, lethal);
    var s = SL.core.state.run;
    if (hunterId === "kr_jinwoo" && s && s.combat && s.combat.enemy) {
      SL.core.jinwooArmy.attachToCombat(s.combat, s.day, lethal);
      SL.core.state.saveRun();
      SL.ui.render();
    }
  };

  if (SL.core.endgame && SL.core.endgame.resolveStory) {
    var origResStory = SL.core.endgame.resolveStory;
    SL.core.endgame.resolveStory = function(chNum, choice) {
      origResStory.call(this, chNum, choice);
      var s = SL.core.state.run;
      if (chNum === 3 && choice === "duel" && s && s.combat && s.combat.mode === "jinwoo_story_duel") {
        SL.core.jinwooArmy.attachToCombat(s.combat, s.day, false);
        SL.core.state.saveRun();
        SL.ui.render();
      }
    };
  }

  // Перехват onVictory: если побеждена очередная волна Армии Теней — переходим к следующей волне, пока не падёт сам Джин-Ву!
  var origOnVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && Array.isArray(c.shadowWaves) && c.shadowWaveIdx < c.shadowWaves.length - 1) {
      var beaten = c.enemy;
      if (beaten.isHorde) s.monstersKilled += (beaten.maxCount || 1);
      else s.monstersKilled += 1;

      c.shadowWaveIdx += 1;
      var nextEnemy = c.shadowWaves[c.shadowWaveIdx];
      c.enemy = nextEnemy;
      c.turn = 1;
      c._v97VicLock = false;
      c._v97VicLockKey = null;
      c._v87VictoryQueued = false;
      c._v87VicLockKey = null;
      c._crysAwarded130 = false;
      // Короткая передышка между волнами теней (+12% HP и +18% MP, чтобы не сгореть по мане)
      var bHp = Math.floor(s.maxHp * 0.12), bMp = Math.floor(s.maxMp * 0.18);
      s.hp = Math.min(s.maxHp, s.hp + bHp);
      s.mp = Math.min(s.maxMp, s.mp + bMp);

      var phaseNum = c.shadowWaveIdx + 1, totalPh = c.shadowWaves.length;
      SL.ui.playSlash("violet");
      SL.ui.triggerShake();
      SL.ui.spawnFloatText(nextEnemy.isFinalJinWoo ? "МОНАРХ ВЫХОДИТ!" : "ВОЛНА " + phaseNum + "/" + totalPh + "!", "#c084fc");
      this.addCLog("sys", "🌑 Волна «" + beaten.name + "» рассеяна! Передышка: +" + bHp + " HP, +" + bMp + " MP.");
      this.addCLog("bad", nextEnemy.isFinalJinWoo
        ? "👑 АРМИЯ ТЕНЕЙ ПОВЕРЖЕНА! Из фиолетового тумана выходит сам Сон Джин-Ву (Финальная фаза " + phaseNum + "/" + totalPh + ")!"
        : "🌑 «ВОССТАНЬ!» Новая волна Армии Теней (Фаза " + phaseNum + "/" + totalPh + "): " + nextEnemy.name + "!");
      SL.ui.toast(nextEnemy.isFinalJinWoo ? "Армия пала! Выходит сам Сон Джин-Ву!" : "Следующая волна Армии Теней (" + phaseNum + "/" + totalPh + ")!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }
    return origOnVic.call(this);
  };

  // Индикатор фазы Армии Теней на экране боя!
  var origViewCombat = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && Array.isArray(c.shadowWaves) && c.shadowWaves.length > 1) {
      var curN = c.shadowWaveIdx + 1, totN = c.shadowWaves.length;
      var rem = totN - curN;
      var waveCard = '<div class="card card-violet row-between" style="padding:6px 9px;font-size:11.5px;border-color:var(--violet);">' +
        '<span>🌑 <b>АРМИЯ ТЕНЕЙ ДЖИН-ВУ: ФАЗА ' + curN + ' / ' + totN + '</b></span>' +
        '<span class="pill pill-violet">' + (rem === 0 ? "👑 САМ ДЖИН-ВУ!" : "До Джин-Ву: " + rem + " волн.") + '</span></div>';
      html = html.replace('<div class="sys-panel pad stack">', '<div class="sys-panel pad stack">' + waveCard);
    }
    return html;
  };

  // 7. Подзаголовок Главного Меню v0.5.4
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.3 (Этап 4/15) • Общение с NPC и Многовариантные Диалоги",
      "v0.5.4 (Этап 5/15) • Мотивация Героя и Армия Теней Сон Джин-Ву"
    );
  };
})();
