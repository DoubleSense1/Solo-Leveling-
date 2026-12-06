window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 2 (v0.5.1): ДОСЬЕ ГИЛЬДИЙ, ЖИВЫЕ СОСТАВЫ И ДИПЛОМАТИЯ
// Кликабельные досье всех 18 гильдий Кореи и Мира + своей гильдии,
// отношения (Союз / Дружба / Нейтрал / Напряжённость / Вражда),
// переговоры, передача камней и гильдейские субподряды!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.1";
}

window.SL.data.guildDetails = {
  // === КОРЕЙСКИЕ ГИЛЬДИИ ===
  kg_hunters: {
    hq: "Башня Охотников, Каннам, Сеул",
    founded: 2016,
    treasury: "420 млрд ₩",
    specialty: "Двойные ударные отряды A/S-ранга и высшая огненная магия",
    favorsKarma: "light",
    doctrine: "Строгий устав и образцовая дисциплина. Ценят высокую Репутацию и избегают связей с подпольем.",
    perkAlly: "Скидка -20% на найм охотников «Охотников» • +25% оплата субподрядов • +15% Реп. по контрактам",
    match: ["Гильдия «Охотники»", "Охотники"],
    subcontract: { name: "Сопровождение магов-огневиков", pay: 145000, rep: 12, minRankIdx: 1, fat: 22 }
  },
  kg_whitetiger: {
    hq: "Штаб «Белого Тигра», Сонпа, Сеул",
    founded: 2017,
    treasury: "285 млрд ₩",
    specialty: "Агрессивный штурм, Красные Врата и передовая разведка",
    favorsKarma: "neutral",
    doctrine: "Пэк Юн Хо уважает личную силу и смелость больше бумажных титулов. Готовы нанимать сильных одиночек.",
    perkAlly: "Скидка -20% на найм бойцов «Белого Тигра» • Повышенные премии за опасные вылазки",
    match: ["Гильдия «Белый Тигр»", "Белый Тигр", "Ветеран «Белого Тигра»"],
    subcontract: { name: "Зачистка периметра Красных Врат", pay: 130000, rep: 10, minRankIdx: 1, fat: 24 }
  },
  kg_reapers: {
    hq: "База «Жнецов», Мапо, Сеул",
    founded: 2017,
    treasury: "240 млрд ₩",
    specialty: "Дальний бой, снайперские расчёты и разведка разломов",
    favorsKarma: "neutral",
    doctrine: "Хладнокровный расчёт и скорость. Лим Тхэ Гю не терпит потерь по глупости.",
    perkAlly: "Скидка -20% на найм стрелков и разведчиков «Жнецов» • Доп. выплаты за разведданные",
    match: ["Гильдия «Жнецы»", "Жнецы"],
    subcontract: { name: "Картография нестабильного разлома", pay: 115000, rep: 9, minRankIdx: 0, fat: 20 }
  },
  kg_fame: {
    hq: "Крепость «Славы», Йонсан, Сеул",
    founded: 2018,
    treasury: "215 млрд ₩",
    specialty: "Тяжёлые танковые клинья и удержание прорывов Врат",
    favorsKarma: "light",
    doctrine: "Гильдия защитников Ма Дон Ука. Открыто презирают мародёров и «ящеров».",
    perkAlly: "Скидка -20% на найм танков «Славы» • Бонус Репутации при совместной работе",
    match: ["Гильдия «Слава»", "Слава"],
    subcontract: { name: "Дежурство на щите оцепления Врат", pay: 110000, rep: 11, minRankIdx: 0, fat: 22 }
  },
  kg_knights: {
    hq: "Цитадель «Рыцарей», Пусан",
    founded: 2018,
    treasury: "165 млрд ₩",
    specialty: "Слаженные рейды A-ранга без единого S-ранга — ставка на тактику",
    favorsKarma: "light",
    doctrine: "Гордость Пусана. Не имеют S-ранга, но славятся лучшей командной дисциплиной в стране.",
    perkAlly: "Скидка -20% на найм охотников «Рыцарей» • Выгодные субподряды в порту",
    match: ["Гильдия «Рыцари»", "Рыцари"],
    subcontract: { name: "Охрана конвоя кристаллов в Пусан", pay: 95000, rep: 9, minRankIdx: 0, fat: 18 }
  },
  kg_incheon: {
    hq: "Портовый Штаб, Инчхон",
    founded: 2019,
    treasury: "95 млрд ₩",
    specialty: "Прибрежные Врата, морские монстры и портовая безопасность",
    favorsKarma: "neutral",
    doctrine: "Практичные наёмники побережья. Закрывают глаза на прошлое, если работа сделана чисто.",
    perkAlly: "Скидка -20% на найм бойцов Инчхона • Быстрые портовые заказы",
    match: ["Авангард Инчхона"],
    subcontract: { name: "Патруль доков и береговых разломов", pay: 82000, rep: 7, minRankIdx: 0, fat: 18 }
  },
  kg_lotus: {
    hq: "Комплекс «Железный Лотос», Тэгу",
    founded: 2020,
    treasury: "58 млрд ₩",
    specialty: "Зачистка B/C-врат, переработка кристаллов и медицина",
    favorsKarma: "light",
    doctrine: "Спокойная региональная гильдия с сильной школой целителей и мастеров поддержки.",
    perkAlly: "Скидка -20% на найм целителей «Лотоса» • Надёжные контракты без риска",
    match: ["Железный Лотос"],
    subcontract: { name: "Сбор редких эссенций для клиник", pay: 68000, rep: 7, minRankIdx: 0, fat: 16 }
  },
  kg_newwave: {
    hq: "Офис «Новой Волны», Хондэ, Сеул",
    founded: 2022,
    treasury: "34 млрд ₩",
    specialty: "Молодые амбициозные рейдеры C/D-рангов и рискованные контракты",
    favorsKarma: "dark",
    doctrine: "Дерзкие новички, мечтающие потеснить топ-5 Кореи любыми способами.",
    perkAlly: "Скидка -20% на найм рейдеров «Новой Волны» • Не задают лишних вопросов о Карме",
    match: ["Новая Волна"],
    subcontract: { name: "Срочный перехват лицензии на Врата", pay: 64000, rep: 5, minRankIdx: 0, fat: 18 }
  },

  // === МИРОВЫЕ ГИЛЬДИИ ===
  wg_scav: {
    hq: "Цитадель «Падальщиков», Лос-Анджелес, США",
    founded: 2015,
    treasury: "4.8 трлн ₩",
    specialty: "Монополия на крупнейшие S/SS-врата Америки и артефакты Камиша",
    favorsKarma: "dark",
    doctrine: "Закон джунглей Томаса Андре: прав тот, кто сильнее. Скупают S-рангов по всему миру за астрономические суммы.",
    perkAlly: "Скидка -20% на найм американских наёмников • Крупнейшие валютные субподряды",
    match: ["Падальщики", "Падальщики (уехал в США)"],
    subcontract: { name: "Аудит трофейных артефактов для США", pay: 320000, rep: 14, minRankIdx: 3, fat: 26 }
  },
  wg_seven: {
    hq: "Дворец Семи Звёзд, Пекин, Китай",
    founded: 2015,
    treasury: "4.2 трлн ₩",
    specialty: "Государственная супер-армия охотников и массовое сдерживание прорывов",
    favorsKarma: "neutral",
    doctrine: "Военная вертикаль Лю Чжигэна. Восемь S-рангов действуют как единый государственный кулак.",
    perkAlly: "Скидка -20% на найм бойцов Бюро • Доступ к азиатским госзаказам",
    match: ["Бюро Семи Звёзд"],
    subcontract: { name: "Оценка угроз на восточном рубеже", pay: 290000, rep: 15, minRankIdx: 3, fat: 24 }
  },
  wg_drawsword: {
    hq: "Замок «Обнажённого Меча», Токио, Япония",
    founded: 2016,
    treasury: "3.1 трлн ₩",
    specialty: "11 S-рангов, дуэльные школы клинка и амбиции гегемонии в Азии",
    favorsKarma: "dark",
    doctrine: "Жёсткая иерархия Гото Рюдзи. За внешним этикетом скрывается холодный геополитический расчёт.",
    perkAlly: "Скидка -20% на найм японских мечников • Щедрые гонорары за спецоперации",
    match: ["Обнажённый Меч"],
    subcontract: { name: "Секретный спарринг-тест авангарда", pay: 260000, rep: 12, minRankIdx: 2, fat: 24 }
  },
  wg_phoenix: {
    hq: "Башня «Алого Феникса», Нью-Йорк, США",
    founded: 2016,
    treasury: "2.9 трлн ₩",
    specialty: "Огненная магия разрушения и элитные штурмы S-разломов",
    favorsKarma: "neutral",
    doctrine: "Гордая и импульсивная империя Кристофера Рида. Ставят на сокрушительную мощь.",
    perkAlly: "Скидка -20% на найм магов «Феникса» • Высокооплачиваемые рейдовые заказы",
    match: ["Алый Феникс"],
    subcontract: { name: "Испытание огненных рун на полигоне", pay: 255000, rep: 13, minRankIdx: 2, fat: 24 }
  },
  wg_asura: {
    hq: "Храм «Асуры», Мумбаи, Индия",
    founded: 2016,
    treasury: "2.4 трлн ₩",
    specialty: "Индивидуальное мастерство и элитные отряды против боссов-зверей",
    favorsKarma: "light",
    doctrine: "Древний кодекс чести Сиддхарта Баччана. Не работают с убийцами охотников.",
    perkAlly: "Скидка -20% на найм мастеров «Асуры» • Уважение мирового сообщества",
    match: ["Асура"],
    subcontract: { name: "Сопровождение индийской делегации", pay: 240000, rep: 16, minRankIdx: 2, fat: 22 }
  },
  wg_angel: {
    hq: "Базилика «Крыла Ангела», Париж, Франция",
    founded: 2017,
    treasury: "1.9 трлн ₩",
    specialty: "Лучшие целители мира, барьеры света и поддержка международных рейдов",
    favorsKarma: "light",
    doctrine: "Гуманитарная миссия Антуана Мартинеса. Спасают выживших по всей Европе.",
    perkAlly: "Скидка -20% на найм целителей Европы • Бонус Репутации",
    match: ["Крыло Ангела"],
    subcontract: { name: "Доставка эликсиров в зону карантина", pay: 215000, rep: 18, minRankIdx: 2, fat: 20 }
  },
  wg_richter: {
    hq: "Форт «Рихтер», Берлин, Германия",
    founded: 2017,
    treasury: "1.7 трлн ₩",
    specialty: "Инженерная тактика, бронебойные формации и точный расчёт потерь",
    favorsKarma: "light",
    doctrine: "Немецкая точность Леннарта Нирманна. Ценит дисциплину и холодный ум.",
    perkAlly: "Скидка -20% на найм бойцов «Рихтера» • Высокая премия за чистые рейды",
    match: ["Рихтер"],
    subcontract: { name: "Тактический разбор европейских Врат", pay: 205000, rep: 15, minRankIdx: 2, fat: 22 }
  },
  wg_barrier: {
    hq: "Цитадель «Северного Барьера», Москва, Россия",
    founded: 2017,
    treasury: "1.6 трлн ₩",
    specialty: "Гигантские защитные купола, блокировка прорывов и ледяные Врата",
    favorsKarma: "neutral",
    doctrine: "Прагматичная бизнес-модель Юрия Орлова: любой барьер имеет свою цену в миллионах.",
    perkAlly: "Скидка -20% на найм магов барьера • Крупные охранные контракты",
    match: ["Северный Барьер"],
    subcontract: { name: "Калибровка генераторов барьера маны", pay: 195000, rep: 12, minRankIdx: 2, fat: 22 }
  },
  wg_crown: {
    hq: "Вестминстерский Штаб, Лондон, Великобритания",
    founded: 2018,
    treasury: "1.3 трлн ₩",
    specialty: "Аристократические ордена мечников и дипломатический корпус",
    favorsKarma: "light",
    doctrine: "Традиции Короны и безупречная репутация. Требуют высокого стиля и манер.",
    perkAlly: "Скидка -20% на найм рыцарей Альбиона • Бонус к дипломатии",
    match: ["Корона Альбиона"],
    subcontract: { name: "Охрана закрытого аукциона в Лондоне", pay: 185000, rep: 14, minRankIdx: 2, fat: 20 }
  },
  wg_hunters_kr: {
    aliasOf: "kg_hunters"
  }
};

SL.core.guilds = {
  ensureFields: function(s) {
    if (!s) return;
    if (!s.guildRelations || typeof s.guildRelations !== "object") s.guildRelations = {};
    if (!s.guildActionDays || typeof s.guildActionDays !== "object") s.guildActionDays = {};
  },

  normalizeId: function(guildId) {
    var det = SL.data.guildDetails[guildId];
    if (det && det.aliasOf) return det.aliasOf;
    return guildId;
  },

  getGuildById: function(guildId) {
    var norm = this.normalizeId(guildId);
    var all = (SL.data.koreanGuilds || []).concat(SL.data.worldGuilds || []);
    return all.find(function(g) { return g.id === norm; }) || all.find(function(g) { return g.id === guildId; }) || null;
  },

  getDetails: function(guildId) {
    var norm = this.normalizeId(guildId);
    return SL.data.guildDetails[norm] || {
      hq: "Неизвестный штаб", founded: 2019, treasury: "Засекречено",
      specialty: "Стандартная зачистка Врат", favorsKarma: "neutral",
      doctrine: "Независимая гильдия охотников.", perkAlly: "Скидка -15% на найм бойцов гильдии",
      match: [], subcontract: { name: "Временный субподряд", pay: 70000, rep: 6, minRankIdx: 0, fat: 18 }
    };
  },

  getRoster: function(guildId) {
    var det = this.getDetails(guildId);
    var matches = det.match || [];
    if (!matches.length) return [];
    return (SL.data.hunters || []).filter(function(h) {
      return matches.some(function(m) { return h.guild === m || (h.guild && h.guild.indexOf(m) !== -1); });
    }).map(function(h) { return SL.core.world.getHunterSnapshot(h); });
  },

  findGuildIdForHunter: function(h) {
    if (!h || !h.guild) return null;
    var keys = Object.keys(SL.data.guildDetails);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], det = SL.data.guildDetails[k];
      if (!det || det.aliasOf || !det.match) continue;
      for (var j = 0; j < det.match.length; j++) {
        if (h.guild === det.match[j] || h.guild.indexOf(det.match[j]) !== -1) return k;
      }
    }
    return null;
  },

  getRelation: function(guildId) {
    var s = SL.core.state.run;
    if (!s) return 0;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    return typeof s.guildRelations[norm] === "number" ? s.guildRelations[norm] : 0;
  },

  changeRelation: function(guildId, delta) {
    var s = SL.core.state.run;
    if (!s) return 0;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    var cur = typeof s.guildRelations[norm] === "number" ? s.guildRelations[norm] : 0;
    var next = Math.max(-100, Math.min(100, cur + delta));
    s.guildRelations[norm] = next;
    return next;
  },

  getRelationTier: function(val, isConquered) {
    if (isConquered) return { label: "👑 Данник", pill: "pill-gold", code: "tributary", hireMult: 0.70, payMult: 1.30 };
    if (val >= 50) return { label: "🤝 Союз", pill: "pill-gold", code: "ally", hireMult: 0.80, payMult: 1.25 };
    if (val >= 15) return { label: "● Дружба", pill: "", code: "friendly", hireMult: 0.90, payMult: 1.10 };
    if (val > -15) return { label: "○ Нейтрал", pill: "", code: "neutral", hireMult: 1.00, payMult: 1.00 };
    if (val > -50) return { label: "⚠ Напряж.", pill: "pill-danger", code: "tense", hireMult: 1.20, payMult: 0.85 };
    return { label: "🔥 Вражда", pill: "pill-danger", code: "hostile", hireMult: 1.50, payMult: 0 };
  },

  isConquered: function(guildId) {
    var s = SL.core.state.run;
    if (!s || !s.guildWars || !Array.isArray(s.guildWars.conqueredGuilds)) return false;
    var norm = this.normalizeId(guildId);
    return s.guildWars.conqueredGuilds.indexOf(guildId) !== -1 || s.guildWars.conqueredGuilds.indexOf(norm) !== -1;
  },

  getLiveGuildPower: function(g) {
    var roster = this.getRoster(g.id);
    if (!roster.length) return g.power;
    var deadPower = 0;
    roster.forEach(function(h) { if (h.isDead) deadPower += Math.floor((h.power || 0) * 0.45); });
    return Math.max(Math.floor(g.power * 0.25), g.power - deadPower);
  },

  // === ДИПЛОМАТИЧЕСКИЕ ДЕЙСТВИЯ В ДОСЬЕ ГИЛЬДИИ ===
  diplomacyTalk: function(guildId) {
    var s = SL.core.state.run, g = this.getGuildById(guildId);
    if (!s || !g) return;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    var key = "talk_" + norm;
    if (s.guildActionDays[key] === s.day) {
      SL.ui.toast("Переговоры с этой гильдией уже были сегодня! Приходи завтра.", "warn");
      return;
    }
    var det = this.getDetails(norm);
    var style = SL.core.state.getStyleScore();
    var bonus = Math.min(8, Math.floor(style / 12) + Math.floor(Math.max(0, s.reputation) / 60));
    var karmaFit = 0;
    if (det.favorsKarma === "light") karmaFit = s.karma >= 10 ? 5 : (s.karma <= -25 ? -7 : 0);
    else if (det.favorsKarma === "dark") karmaFit = s.karma <= -10 ? 5 : (s.karma >= 35 ? -4 : 0);
    else karmaFit = 2;

    var delta = Math.max(4, 8 + bonus + karmaFit);
    var nextRel = this.changeRelation(norm, delta);
    s.guildActionDays[key] = s.day;
    SL.core.state.addReputation(3);
    SL.core.state.addLog("good", "ДИПЛОМАТИЯ: Успешная встреча с руководством «" + g.name + "» (Отн. +" + delta + " → " + nextRel + ", +3 Реп.).");
    SL.ui.toast("Отношения с «" + g.name + "»: " + nextRel + " (+" + delta + ")!", "gold");
    SL.core.time.advancePhase(1, 8);
    SL.core.state.saveRun();
    if (SL.core.state.screen !== "defeat") {
      this.openDossier(norm);
      SL.ui.render();
    }
  },

  donateStones: function(guildId) {
    var s = SL.core.state.run, g = this.getGuildById(guildId);
    if (!s || !g) return;
    if (s.stones < 5) { SL.ui.toast("Нужно минимум 5 магических камней для дара гильдии!", "danger"); return; }
    var norm = this.normalizeId(guildId);
    s.stones -= 5;
    var nextRel = this.changeRelation(norm, 14);
    SL.core.state.addReputation(5);
    SL.core.state.addLog("good", "ДИПЛОМАТИЯ: Передано 5 магических камней в казну «" + g.name + "» → Отн. " + nextRel + " (+5 Реп.).");
    SL.ui.toast("Гильдия благодарна! Отн. " + nextRel, "gold");
    SL.core.state.saveRun();
    this.openDossier(norm);
    SL.ui.render();
  },

  doSubcontract: function(guildId) {
    var s = SL.core.state.run, g = this.getGuildById(guildId);
    if (!s || !g) return;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    var det = this.getDetails(norm);
    var sc = det.subcontract;
    if (!sc) return;

    var rel = this.getRelation(norm);
    var tier = this.getRelationTier(rel, this.isConquered(norm));
    if (tier.code === "tense" || tier.code === "hostile") {
      SL.ui.toast("Гильдия не доверяет тебе контракты из-за плохих отношений! Наладь дипломатию.", "danger");
      return;
    }
    if (SL.core.state.getRankIndex(s.rank) < sc.minRankIdx) {
      SL.ui.toast("Для субподряда этой гильдии нужен ранг не ниже " + SL.data.rankOrder[sc.minRankIdx] + "!", "danger");
      return;
    }
    var key = "sub_" + norm;
    if (s.guildActionDays[key] === s.day) {
      SL.ui.toast("Субподряд этой гильдии уже выполнен сегодня!", "warn");
      return;
    }
    if (s.fatigue >= 85) { SL.ui.toast("Слишком устал для контракта!", "danger"); return; }

    var pay = Math.floor(sc.pay * tier.payMult * SL.core.state.getClothes().payMult);
    var repGain = Math.round(sc.rep * (tier.code === "ally" ? 1.15 : 1.0));
    s.won += pay;
    s.fatigue = Math.min(100, s.fatigue + sc.fat);
    s.guildActionDays[key] = s.day;
    SL.core.state.addReputation(repGain);
    var nextRel = this.changeRelation(norm, 6);
    SL.core.state.addLog("good", "СУБПОДРЯД («" + g.name + "»): «" + sc.name + "» → +" + pay.toLocaleString("ru-RU") + " ₩, +" + repGain + " Реп., Отн. " + nextRel + ".");
    SL.ui.spawnFloatText("+" + Math.floor(pay / 1000) + "к ₩", "#fbbf24");
    SL.core.time.advancePhase(1, 12);
    SL.core.state.saveRun();
    if (SL.core.state.screen !== "defeat") {
      this.openDossier(norm);
      SL.ui.render();
    }
  },

  // === МОДАЛЬНОЕ ДОСЬЕ ГИЛЬДИИ ===
  openDossier: function(guildId) {
    var s = SL.core.state.run, g = this.getGuildById(guildId);
    if (!s || !g) return;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    var det = this.getDetails(norm);
    var roster = this.getRoster(norm);
    var aliveCnt = roster.filter(function(h) { return !h.isDead; }).length;
    var deadCnt = roster.length - aliveCnt;
    var livePow = this.getLiveGuildPower(g);
    var conq = this.isConquered(norm);
    var rel = this.getRelation(norm);
    var tier = this.getRelationTier(rel, conq);
    var sc = det.subcontract;

    var talkDone = s.guildActionDays["talk_" + norm] === s.day;
    var subDone = s.guildActionDays["sub_" + norm] === s.day;
    var karmaPrefLbl = det.favorsKarma === "light" ? "Светлые / Законопослушные" : (det.favorsKarma === "dark" ? "Прагматики / Сила важнее морали" : "Нейтральные / Результат");

    var rosterHtml = !roster.length
      ? '<div class="txt-dim" style="font-size:11px;">Именных охотников в открытом реестре нет.</div>'
      : '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + roster.map(function(h) {
        return '<button class="chip ' + (h.isDead ? "" : "active") + '" style="padding:3px 7px;font-size:10.5px;' + (h.isDead ? "opacity:0.45;text-decoration:line-through;border-color:var(--danger);" : "") + '" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">' +
          (h.isDead ? "☠ " : "") + '[' + (h.officialRank || h.rank) + '] ' + h.name + '</button>';
      }).join("") + '</div>';

    var warBtns = "";
    if (s.guild && !conq && SL.core.endgame) {
      var cdLeft = s.guildWars ? Math.max(0, (s.guildWars.cooldownDay || 0) - s.day) : 0;
      warBtns = '<div class="sys-divider"></div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-danger" style="padding:7px;font-size:11px;" ' + (cdLeft > 0 ? "disabled" : "") + ' onclick="SL.ui.closeModal();SL.core.endgame.startGuildWarDuel(\'' + g.id + '\')">⚔ Война: Бой с Главой</button>' +
          '<button class="btn btn-gold" style="padding:7px;font-size:11px;" ' + (cdLeft > 0 ? "disabled" : "") + ' onclick="SL.ui.closeModal();SL.core.endgame.runGuildWarCampaign(\'' + g.id + '\')">📊 Война: Кампания</button>' +
        '</div>' + (cdLeft > 0 ? '<div class="txt-dim" style="font-size:10px;text-align:center;">Война гильдий на перезарядке ещё ' + cdLeft + ' дн.</div>' : '');
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ ДОСЬЕ ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between"><div style="font-size:15.5px;font-weight:900;">' + (g.flag ? g.flag + ' ' : '🇰🇷 ') + g.name + '</div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
        '<div class="row-between"><span class="pill ' + tier.pill + '">' + tier.label + ' (Отн. ' + rel + ')</span><span class="pill pill-violet">S-рангов: ' + g.sRanks + (g.national ? ' • Нац.: ' + g.national : '') + '</span></div>' +

        '<div class="card stack" style="font-size:11.5px;">' +
          '<div class="row-between"><span class="txt-dim">Глава:</span><b>' + g.leader + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Штаб-квартира:</span><b>' + det.hq + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Основана / Казна:</span><b class="txt-gold">' + det.founded + ' • ' + det.treasury + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Живая мощь:</span><b class="txt-accent">' + livePow.toLocaleString("ru-RU") + (livePow < g.power ? ' <span class="txt-danger">(было ' + g.power.toLocaleString("ru-RU") + ')</span>' : '') + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Взгляд на Карму:</span><b>' + karmaPrefLbl + '</b></div>' +
        '</div>' +

        '<div class="card" style="font-size:11.5px;"><b class="txt-accent">Специализация:</b> ' + det.specialty + '<div class="sys-divider"></div>' + det.doctrine + '</div>' +
        '<div class="card card-violet" style="font-size:11px;"><b>Бонус Союза (Отн. ≥ 50):</b> ' + det.perkAlly + '</div>' +

        '<div class="card stack" style="font-size:11.5px;">' +
          '<div class="row-between"><b>👥 Именной состав (' + aliveCnt + ' живых' + (deadCnt ? ', <span class="txt-danger">' + deadCnt + ' погиб.</span>' : '') + ')</b><span class="txt-dim" style="font-size:10px;">Нажми для досье</span></div>' +
          rosterHtml +
        '</div>' +

        '<div class="stack" style="gap:6px;">' +
          '<button class="btn btn-primary" style="padding:8px;font-size:11.5px;" ' + (talkDone ? "disabled" : "") + ' onclick="SL.core.guilds.diplomacyTalk(\'' + norm + '\')">' + (talkDone ? "✔ Переговоры проведены (завтра)" : "🤝 Встреча с руководством (+Отн., +3 Реп.)") + '</button>' +
          '<button class="btn" style="padding:8px;font-size:11.5px;" ' + (s.stones < 5 ? "disabled" : "") + ' onclick="SL.core.guilds.donateStones(\'' + norm + '\')">💎 Передать 5 камней в казну (+14 Отн., +5 Реп. • у тебя ' + s.stones + ')</button>' +
          (sc ? '<button class="btn btn-gold" style="padding:8px;font-size:11.5px;" ' + (subDone || tier.code === "tense" || tier.code === "hostile" ? "disabled" : "") + ' onclick="SL.core.guilds.doSubcontract(\'' + norm + '\')">' + (subDone ? "✔ Субподряд выполнен (завтра)" : "📋 Субподряд: «" + sc.name + "» (~" + Math.round((sc.pay * tier.payMult) / 1000) + "к ₩, Отн.+6)") + '</button>' : '') +
        '</div>' +
        warBtns +
      '</div>'
    );
  },

  openPlayerGuildDossier: function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    var g = s.guild;
    var gIncome = g.level * 145000 + g.members * 32000;
    var gCost = g.level * 90000;
    var trib = SL.core.endgame ? SL.core.endgame.getDailyTributeIncome() : 0;
    var conq = (s.guildWars && Array.isArray(s.guildWars.conqueredGuilds)) ? s.guildWars.conqueredGuilds : [];
    var party = SL.core.world.getPartyMembers();

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ДОСЬЕ ТВОЕЙ ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between"><div style="font-size:16px;font-weight:900;">👑 ' + g.name + '</div><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span></div>' +
        '<div class="card stack" style="font-size:12px;">' +
          '<div class="row-between"><span class="txt-dim">Глава гильдии:</span><b>' + s.name + ' (Ур.' + s.level + ')</b></div>' +
          '<div class="row-between"><span class="txt-dim">Уровень / Рейдеров:</span><b>Ур.' + g.level + ' • ' + g.members + ' рейд. (+' + party.length + ' элит. отряд)</b></div>' +
          '<div class="row-between"><span class="txt-dim">Престиж / Мощь:</span><b class="txt-accent">' + g.prestige + ' • ' + (g.prestige + SL.core.state.getPowerRating()).toLocaleString("ru-RU") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Доход / Содержание / Дань:</span><span><b class="txt-success">+' + Math.round(gIncome / 1000) + 'к</b> / <b class="txt-danger">-' + Math.round(gCost / 1000) + 'к</b>' + (trib ? ' / <b class="txt-gold">+' + Math.round(trib / 1000) + 'к</b>' : '') + ' ₩/д</span></div>' +
          '<div class="row-between"><span class="txt-dim">Покорённых гильдий:</span><b class="txt-gold">' + conq.length + '</b></div>' +
        '</div>' +
        '<button class="btn btn-gold" ' + (s.won < g.level * 1800000 ? "disabled" : "") + ' onclick="SL.ui.closeModal();SL.core.world.upgradeGuild()">⬆ Улучшить гильдию (' + (g.level * 1800000).toLocaleString("ru-RU") + ' ₩)</button>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.setWorldTab(\'endgame\')">⚔ Перейти к Войнам Гильдий</button>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ДОСЬЕ ГИЛЬДИЙ В ДВИЖОК (v0.5.1)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.guilds.ensureFields(s);
    s.version = "0.5.1";
    return s;
  };

  // 2. Учёт дипломатии гильдии при найме её охотника!
  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (s && h) {
      var gid = SL.core.guilds.findGuildIdForHunter(h);
      if (gid) {
        var rel = SL.core.guilds.getRelation(gid);
        var tier = SL.core.guilds.getRelationTier(rel, SL.core.guilds.isConquered(gid));
        if (tier.code === "hostile") {
          SL.ui.toast("Отказ! Гильдия «" + SL.core.guilds.getGuildById(gid).name + "» враждует с тобой — её бойцы не пойдут в твой отряд!", "danger");
          return;
        }
        // Скидка за Союз/Дружбу или наценка за Напряжённость через временную правку hireFee
        if (tier.hireMult !== 1.0 && h.hireFee) {
          var rawH = SL.data.hunters.find(function(x) { return x.id === hunterId; });
          if (rawH) {
            var origFee = rawH.hireFee;
            rawH.hireFee = Math.max(5000, Math.round((origFee * tier.hireMult) / 1000) * 1000);
            try { origHire.call(this, hunterId); } finally { rawH.hireFee = origFee; }
            return;
          }
        }
      }
    }
    return origHire.call(this, hunterId);
  };

  // 3. Падение отношений с гильдией при убийстве её охотника!
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var killedGuildId = null, killedHunterName = "";
    if (c && c.mode === "hunter_kill" && c.hunterId) {
      var h = SL.core.world.getHunterById(c.hunterId);
      if (h) {
        killedGuildId = SL.core.guilds.findGuildIdForHunter(h);
        killedHunterName = h.name;
      }
    }
    origVic.call(this);
    if (killedGuildId) {
      var gObj = SL.core.guilds.getGuildById(killedGuildId);
      var nr = SL.core.guilds.changeRelation(killedGuildId, -35);
      SL.core.state.addLog("bad", "🔥 ВРАЖДА ГИЛЬДИИ: «" + (gObj ? gObj.name : killedGuildId) + "» в ярости из-за гибели " + killedHunterName + " (Отн. -35 → " + nr + ")!");
      SL.core.state.saveRun();
    }
  };

  // 4. Кликабельные карточки гильдий во вкладках 🇰🇷 Гильдии Кореи и 🌍 Гильдии Мира!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var wt = this.worldTab;
    if (wt === "kr_guilds" || wt === "world_guilds") {
      var s = SL.core.state.run, myP = SL.core.state.getPowerRating(), kEff = SL.core.state.getKarmaEffects();
      SL.core.guilds.ensureFields(s);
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

      var body = "";
      if (wt === "kr_guilds") {
        var reqGuildRep = Math.ceil(150 * kEff.repReqMult);
        var guildBox = !s.guild
          ? '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ОСНОВАТЬ ГИЛЬДИЮ ]</span><span class="pill">Мощь 650 • Реп.' + reqGuildRep + ' • 2.5М ₩</span></div>' +
            '<input id="new-guild-name" class="sys-input" placeholder="Название гильдии..." />' +
            '<button class="btn btn-gold" ' + (SL.core.state.getPowerRating() >= 650 && s.reputation >= reqGuildRep && s.won >= 2500000 ? "" : "disabled") + ' onclick="SL.core.world.foundGuild(document.getElementById(\'new-guild-name\').value)">🏛 Основать гильдию (2 500 000 ₩)</button></div>'
          : '<div class="sys-panel pad stack" style="border-color:var(--gold);cursor:pointer;" onclick="SL.core.guilds.openPlayerGuildDossier()">' +
            '<div class="sys-title"><span>[ ГИЛЬДИЯ: ' + s.guild.name + ' ]</span><span class="txt-gold">Ур.' + s.guild.level + ' • Досье ▸</span></div>' +
            '<div class="row-between" style="font-size:12px;"><span>Рейдеров: <b>' + s.guild.members + '</b></span><span>Престиж: <b class="txt-accent">' + s.guild.prestige + '</b></span></div></div>';

        var kgList = SL.data.koreanGuilds.map(function(g) {
          return Object.assign({}, g, { livePower: SL.core.guilds.getLiveGuildPower(g) });
        });
        if (s.guild) {
          kgList.push({ isPlayerGuild: true, id: "player_guild", name: "★ " + s.guild.name + " (Твоя)", city: "Сеул", rank: s.rank, sRanks: s.rank === "S" ? 1 : 0, leader: s.name, livePower: s.guild.prestige + myP, desc: "Твоя гильдия. Нажми для полного досье." });
        }
        kgList.sort(function(a, b) { return b.livePower - a.livePower; });

        body = guildBox + '<div class="txt-dim" style="font-size:11px;padding:0 4px;">Нажми на любую гильдию для открытия Досье (состав, дипломатия, субподряды):</div>' +
          kgList.map(function(g, idx) {
            if (g.isPlayerGuild) {
              return '<div class="card stack" style="border-color:var(--gold);background:rgba(251,191,36,0.10);cursor:pointer;" onclick="SL.core.guilds.openPlayerGuildDossier()">' +
                '<div class="row-between"><b>#' + (idx + 1) + ' ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
                '<div class="row-between txt-dim" style="font-size:11px;"><span>Глава: ' + g.leader + '</span><b class="txt-gold">Мощь: ' + g.livePower.toLocaleString("ru-RU") + ' • Досье ▸</b></div></div>';
            }
            var rel = SL.core.guilds.getRelation(g.id);
            var tier = SL.core.guilds.getRelationTier(rel, SL.core.guilds.isConquered(g.id));
            var rAlive = SL.core.guilds.getRoster(g.id).filter(function(x) { return !x.isDead; }).length;
            return '<div class="card stack" style="cursor:pointer;" onclick="SL.core.guilds.openDossier(\'' + g.id + '\')">' +
              '<div class="row-between"><b>#' + (idx + 1) + ' ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
              '<div class="row-between" style="font-size:11px;"><span>' + g.city + ' • S-рангов: ' + g.sRanks + '</span><span class="pill ' + tier.pill + '">' + tier.label + '</span></div>' +
              '<div class="row-between txt-dim" style="font-size:11px;"><span>Глава: ' + g.leader + ' • В базе: ' + rAlive + '</span><span>Мощь: <b class="txt-accent">' + g.livePower.toLocaleString("ru-RU") + '</b> • Досье ▸</span></div></div>';
          }).join("");
      } else {
        var wgList = SL.data.worldGuilds.map(function(g) {
          return Object.assign({}, g, { livePower: SL.core.guilds.getLiveGuildPower(g) });
        });
        if (s.guild && (s.guild.prestige + myP) >= 10000) {
          wgList.push({ isPlayerGuild: true, id: "player_guild", name: "★ " + s.guild.name + " (Твоя)", country: "Южная Корея", flag: "🇰🇷", rank: s.rank, sRanks: s.rank === "S" ? 1 : 0, national: 0, leader: s.name, livePower: s.guild.prestige + myP, desc: "Твоя гильдия." });
        }
        wgList.sort(function(a, b) { return b.livePower - a.livePower; });

        body = '<div class="txt-dim" style="font-size:11px;padding:0 4px;">Нажми на мировую гильдию для Досье, состава и дипломатии:</div>' +
          wgList.map(function(g, idx) {
            if (g.isPlayerGuild) {
              return '<div class="card stack" style="border-color:var(--gold);background:rgba(251,191,36,0.10);cursor:pointer;" onclick="SL.core.guilds.openPlayerGuildDossier()">' +
                '<div class="row-between"><b>#' + (idx + 1) + ' 🇰🇷 ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
                '<div class="row-between txt-dim" style="font-size:11px;"><span>Глава: ' + g.leader + '</span><b class="txt-gold">Мощь: ' + g.livePower.toLocaleString("ru-RU") + ' • Досье ▸</b></div></div>';
            }
            var rel = SL.core.guilds.getRelation(g.id);
            var tier = SL.core.guilds.getRelationTier(rel, SL.core.guilds.isConquered(g.id));
            return '<div class="card stack" style="cursor:pointer;" onclick="SL.core.guilds.openDossier(\'' + g.id + '\')">' +
              '<div class="row-between"><b>#' + (idx + 1) + ' ' + g.flag + ' ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
              '<div class="row-between" style="font-size:11px;"><span>' + g.country + ' • S: ' + g.sRanks + (g.national ? ' (Нац.: ' + g.national + ')' : '') + '</span><span class="pill ' + tier.pill + '">' + tier.label + '</span></div>' +
              '<div class="row-between txt-dim" style="font-size:11px;"><span>Глава: ' + g.leader + '</span><span>Мощь: <b class="txt-gold">' + g.livePower.toLocaleString("ru-RU") + '</b> • Досье ▸</span></div></div>';
          }).join("");
      }

      return this.renderBanner("guild_district.jpg", "city", "РЕЕСТР ГИЛЬДИЙ • ДОСЬЕ И ДИПЛОМАТИЯ", wt === "kr_guilds" ? "Гильдии Южной Кореи" : "Мировые Супер-Гильдии", "Нажимай на гильдии: состав, переговоры, дары и субподряды") +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + body + '</div>';
    }
    return origTabWorld.call(this);
  };

  // 5. Подзаголовок Главного Меню v0.5.1
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.0 (Этап 1/15) • 44 вехи Хронологии, 5 Эпох и Живые эффекты мира",
      "v0.5.1 (Этап 2/15) • Досье Гильдий, Дипломатия, Составы и Субподряды"
    );
  };
})();
