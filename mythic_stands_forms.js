window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3 (v0.8.2): МИФИЧЕСКИЙ ДРОП ИЗ ЛУТ-БОКСОВ (И СОЛО-ДАНЖЕЙ)
// 1. 👥 ЛЕГИОН КЛОНОВ (1→3 живых боевых клона с собственным HP, дублируют удары и впитывают 55% урона)
// 2. 🔥 4 СИЛЬНЫЕ БОЕВЫЕ ТРАНСФОРМАЦИИ (4→6 ходов, рост Ур.1→10)
// 3. 👁 4 ДУХОВНЫХ НАПАРНИКА / СТЕНДЫ (КАК В JOJO!) — ОТДЕЛЬНЫЙ СЛОТ В ПРОФИЛЕ,
//    ПОСТОЯННАЯ АУРА + УЛЬТА СТЕНДА (0 MP) В ДАНЖАХ И PVP (Ур.1→10)!
// 4. ПРЯМОЙ ШАНС 6% В ЛУТ-БОКСАХ СИСТЕМЫ + ГАРАНТ КАЖДЫЕ 15 БОКСОВ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.2";
}

// ==========================================
// 1. 5 НОВЫХ РАСТУЩИХ МИФИЧЕСКИХ НАВЫКОВ (КЛОНИРОВАНИЕ + 4 ТРАНСФОРМАЦИИ)
// ==========================================
window.SL.data.lootboxMythicSkills = [
  {
    id: "evo_clone_legion",
    name: "Легион Клонов",
    rank: "SS", classKey: "assassin", school: "Лут-бокс • Техника Клонирования",
    type: "active", mpCost: 40, cd: 5, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, isLootboxMythic: true, shadowShopRemoved: true,
    icon: "👥",
    desc: "Призывает 1→3 материальных боевых клонов с собственным HP (30%→55% твоего maxHP каждый). Клоны повторяют каждый твой удар (+22%→+36% за клона!) и принимают 55% вражеского урона на себя! (Ур.1→10)",
    effect: { mythicV82: "clone_legion" }
  },
  {
    id: "evo_form_crimson_beast",
    name: "Зверь Багровой Луны",
    rank: "SS", classKey: "warrior", school: "Лут-бокс • Трансформация Зверя",
    type: "active", mpCost: 44, cd: 6, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, isLootboxMythic: true, shadowShopRemoved: true,
    icon: "🐺",
    desc: "ТРАНСФОРМАЦИЯ (4→6 х.): +40%→+75% физ. урона, +25%→+45% крита, +22%→+40% вампиризма и каждый твой удар вешает +1 стак Кровотока (взрыв на ×5)! (Ур.1→10)",
    effect: { mythicV82: "form_crimson_beast" }
  },
  {
    id: "evo_form_thunder_dragon",
    name: "Воплощение Громового Дракона",
    rank: "SS", classKey: "mage", school: "Лут-бокс • Трансформация Дракона",
    type: "active", mpCost: 46, cd: 6, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, isLootboxMythic: true, shadowShopRemoved: true,
    icon: "🐉",
    desc: "ТРАНСФОРМАЦИЯ (4→6 х.): +40%→+75% урона/магии, все атаки бьют AOE по Ордам (×1.6→×2.2) и Свите, вешают ⚡ Шок и бьют цепной молнией каждый ход! (Ур.1→10)",
    effect: { mythicV82: "form_thunder_dragon" }
  },
  {
    id: "evo_form_void_avatar",
    name: "Аватар Бездны",
    rank: "SS", classKey: "tank", school: "Лут-бокс • Трансформация Бездны",
    type: "active", mpCost: 44, cd: 6, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, isLootboxMythic: true, shadowShopRemoved: true,
    icon: "🌌",
    desc: "ТРАНСФОРМАЦИЯ (4→6 х.): входящий урон -35%→-55%, +20% уворота, 100% игнор брони врага и аура Бездны выжигает 5%→9% HP врага каждый ход! (Ур.1→10)",
    effect: { mythicV82: "form_void_avatar" }
  },
  {
    id: "evo_form_celestial_blade",
    name: "Форма Небесного Клинка",
    rank: "SS", classKey: "ranger", school: "Лут-бокс • Трансформация Клинка",
    type: "active", mpCost: 42, cd: 6, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, isLootboxMythic: true, shadowShopRemoved: true,
    icon: "⚔️",
    desc: "ТРАНСФОРМАЦИЯ (4→6 х.): +35%→+65% урона, ДВОЙНОЙ УДАР каждой базовой атакой, +30% по Стойке, каждый ход КД всех навыков -1 и +15% Импульса! (Ур.1→10)",
    effect: { mythicV82: "form_celestial_blade" }
  }
];

// ==========================================
// 2. 4 ДУХОВНЫХ НАПАРНИКА / СТЕНДА (JOJO-СТИЛЬ)
// ==========================================
window.SL.data.spiritualStands = [
  {
    id: "stand_chronos",
    ico: "⏳", name: "ХРОНОС: Владыка Секунд",
    cry: "«ВРЕМЯ, ОСТАНОВИСЬ!»",
    styleTag: "Контроль Времени",
    grades: { pow: "A", spd: "SS", rng: "B", pot: "SS" },
    passiveMods: { dodge: 12, crit: 12 },
    passiveText: "+12% уворота, +12% крита, +10% набора Импульса",
    ultName: "Остановка Времени",
    ultDesc: "Замораживает врага на 2 хода (срыв ульты!), чистый урон ×2.6→×4.5 сквозь броню и -2 х. КД всех навыков!"
  },
  {
    id: "stand_star_breaker",
    ico: "⭐", name: "ЗВЁЗДНЫЙ КРУШИТЕЛЬ",
    cry: "«ОРА-ОРА-ОРА-ОРА!»",
    styleTag: "Сокрушительный Шквал",
    grades: { pow: "SS", spd: "SS", rng: "C", pot: "A" },
    passiveMods: { atkPct: 18 },
    passiveText: "+18% физ. урона, +20% по Стойке, 35% шанс контратаки Стенда при ударе по тебе!",
    ultName: "Шквал Тысячи Ударов",
    ultDesc: "5 молниеносных ударов подряд (×3.2→×5.4 суммарно, AOE по Орде), мгновенный слом 100% Стойки + Пробой брони Ур.2!"
  },
  {
    id: "stand_crimson_prophet",
    ico: "👁", name: "БАГРОВЫЙ ПРОРОК",
    cry: "«Я СТЁР ЭТО МГНОВЕНИЕ!»",
    styleTag: "Предвидение / PvP",
    grades: { pow: "S", spd: "S", rng: "B", pot: "S" },
    passiveMods: { crit: 15, atkPct: 14 },
    passiveText: "100% точное чтение соперника в PvP, +15% крита и +14% урона по Боссам и Свите!",
    ultName: "Стирание Мгновения",
    ultDesc: "100% неуязвимость к следующей атаке/ульте врага + удар в спину (гарант КРИТ ×2.8→×4.8 чист.) и 🩸×2 Кровотока!"
  },
  {
    id: "stand_golden_requiem",
    ico: "✨", name: "ЗОЛОТОЙ РЕКВИЕМ",
    cry: "«ВОЗВРАТ К НУЛЮ!»",
    styleTag: "Абсолютный Откат",
    grades: { pow: "A", spd: "S", rng: "A", pot: "SS" },
    passiveMods: { hpPct: 18, mpPct: 15, lifesteal: 0.08 },
    passiveText: "+18% HP, +15% MP, +8% вампиризма и +4% реген HP каждый ход боя!",
    ultName: "Откат к Нулю",
    ultDesc: "Восстанавливает +65% HP и +50% MP, поднимает павших «При смерти» союзников, снимает все травмы/Коконы/Контрстойку босса + удар ×2.2→×3.8 и 🌫 Слепота!"
  }
];

// ==========================================
// 3. ЯДРО КЛОНОВ, ТРАНСФОРМАЦИЙ И СТЕНДОВ (SL.core.standsForms)
// ==========================================
SL.core.standsForms = {
  PITY_MAX: 15, // Гарант мифика каждые 15 Лут-боксов!

  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.ownedStands)) s.ownedStands = [];
    if (typeof s.equippedStandId === "undefined") s.equippedStandId = null;
    if (!s.standLevels || typeof s.standLevels !== "object") s.standLevels = {}; // { standId: { level: 1..10, xp: 0, uses: 0 } }
    if (typeof s.lootboxMythicPity !== "number") s.lootboxMythicPity = 0;
  },

  getStandById: function(id) {
    if (!id) return null;
    return (SL.data.spiritualStands || []).find(function(st) { return st.id === id; }) || null;
  },

  getEquippedStand: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s || !s.equippedStandId) return null;
    return this.getStandById(s.equippedStandId);
  },

  getStandLevel: function(standId) {
    var s = SL.core.state.run;
    if (!s || !s.standLevels || !s.standLevels[standId]) return 1;
    return Math.max(1, Math.min(10, s.standLevels[standId].level || 1));
  },

  addStandXp: function(standId, xpAmt) {
    var s = SL.core.state.run;
    if (!s || !standId) return;
    this.ensureFields(s);
    if (!s.standLevels[standId]) s.standLevels[standId] = { level: 1, xp: 0, uses: 0 };
    var st = s.standLevels[standId];
    st.uses = (st.uses || 0) + 1;
    if (st.level >= 10) return;
    st.xp += (xpAmt || 25);
    var req = st.level * 100;
    if (st.xp >= req && st.level < 10) {
      st.xp -= req;
      st.level += 1;
      var def = this.getStandById(standId);
      SL.core.state.addLog("sys", "👁 ПРОБУЖДЕНИЕ СТЕНДА! «" + (def ? def.name : standId) + "» вырос до Уровня " + st.level + "/10!");
      SL.ui.toast("👁 Стенд → Ур." + st.level + "/10!", "gold");
    }
  },

  equipStand: function(standId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (standId && s.ownedStands.indexOf(standId) === -1) return;
    s.equippedStandId = standId || null;
    SL.core.state.recalcDerived(false);
    var def = this.getStandById(standId);
    SL.ui.toast(def ? ("👁 Призван Духовный Напарник: " + def.name) : "Стенд убран в запас.", def ? "gold" : "");
    SL.core.state.saveRun();
    this.openStandsHallModal();
    SL.ui.render();
  },

  // Выдача случайного мифика из нового пула (Клонирование / 4 Трансформации / 4 Стенда)
  grantRandomLootboxMythic: function(s) {
    this.ensureFields(s);
    if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);

    var unownedSkills = SL.data.lootboxMythicSkills.filter(function(sk) { return s.ownedSkills.indexOf(sk.id) === -1; });
    var unownedStands = SL.data.spiritualStands.filter(function(st) { return s.ownedStands.indexOf(st.id) === -1; });

    if (!unownedSkills.length && !unownedStands.length) return null;

    var pickStand = unownedStands.length > 0 && (!unownedSkills.length || Math.random() < 0.45);
    if (pickStand) {
      var st = unownedStands[Math.floor(Math.random() * unownedStands.length)];
      s.ownedStands.push(st.id);
      s.standLevels[st.id] = { level: 1, xp: 0, uses: 0 };
      if (!s.equippedStandId) s.equippedStandId = st.id;
      SL.core.state.recalcDerived(false);
      SL.core.state.addLog("sys", "👁✨ МИФИЧЕСКИЙ ДРОП! Пробуждён Духовный Напарник (Стенд): " + st.ico + " «" + st.name + "»!");
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "ДУХОВНЫЙ СТЕНД", ico: st.ico, tone: "violet",
          title: "Пробуждён Стенд: " + st.name + "!",
          text: st.cry + " • " + st.passiveText,
          action: null
        });
      }
      return { kind: "stand", item: st };
    } else {
      var sk = unownedSkills[Math.floor(Math.random() * unownedSkills.length)];
      s.ownedSkills.push(sk.id);
      s.evolvingSkills[sk.id] = { level: 1, xp: 0, uses: 0 };
      var lim = SL.core.state.getSkillLimit(s.level);
      if (s.equippedSkills.length < lim) s.equippedSkills.push(sk.id);
      SL.core.state.recalcDerived(false);
      SL.core.state.addLog("sys", "👑✨ МИФИЧЕСКИЙ ДРОП! Получен Растущий Навык: " + sk.icon + " «" + sk.name + "» (Ур.1/10)!");
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "МИФИЧЕСКИЙ НАВЫК", ico: sk.icon, tone: "gold",
          title: "Получен навык: " + sk.name + "!",
          text: sk.school + " • Растёт от боёв до Ур.10!",
          action: null
        });
      }
      return { kind: "skill", item: sk };
    }
  },

  // === ЗАЛ ДУХОВНЫХ СТЕНДОВ, КЛОНОВ И ТРАНСФОРМАЦИЙ ===
  openStandsHallModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);

    var self = this;
    var standCards = SL.data.spiritualStands.map(function(st) {
      var owned = s.ownedStands.indexOf(st.id) !== -1;
      var eq = s.equippedStandId === st.id;
      var lvObj = s.standLevels[st.id] || { level: 1, xp: 0 };
      var req = lvObj.level * 100;

      var gradesHtml = '<div class="stand-grades">' +
        '<div class="stand-grade-pill">Сила<span class="stand-grade-val">' + st.grades.pow + '</span></div>' +
        '<div class="stand-grade-pill">Скор.<span class="stand-grade-val">' + st.grades.spd + '</span></div>' +
        '<div class="stand-grade-pill">Дальн.<span class="stand-grade-val">' + st.grades.rng + '</span></div>' +
        '<div class="stand-grade-pill">Потенц.<span class="stand-grade-val">' + st.grades.pot + '</span></div>' +
      '</div>';

      var btnHtml = !owned
        ? '<button class="btn btn-ghost" disabled>🔒 Выпадает из 🎁 Лут-боксов (6% / Гарант 15) и Соло-Данжей</button>'
        : (eq
          ? '<button class="btn btn-ghost" onclick="SL.core.standsForms.equipStand(null)">✕ Убрать из слота Стенда</button>'
          : '<button class="btn btn-gold" onclick="SL.core.standsForms.equipStand(\'' + st.id + '\')">👁 ПРИЗВАТЬ В СЛОТ СТЕНДА</button>');

      return '<div class="stand-card ' + (eq ? "st-equipped" : (!owned ? "st-locked" : "")) + '">' +
        '<div class="row-between"><b style="font-size:14.5px;">' + st.ico + ' ' + st.name + '</b><span class="pill ' + (eq ? "pill-gold" : (owned ? "pill-violet" : "")) + '">' + (eq ? "⚡ АКТИВЕН" : (owned ? ("Ур." + lvObj.level + "/10") : "🔒 ЗАКРЫТ")) + '</span></div>' +
        '<div style="font-size:11.5px;color:#fde68a;font-style:italic;">' + st.cry + ' • ' + st.styleTag + (owned && lvObj.level < 10 ? (' • XP ' + lvObj.xp + '/' + req) : '') + '</div>' +
        gradesHtml +
        '<div style="font-size:12px;"><b>Аура:</b> <span class="txt-accent">' + st.passiveText + '</span></div>' +
        '<div style="font-size:12px;"><b>Ульта (0 MP):</b> ' + st.ultName + ' — <span class="txt-dim">' + st.ultDesc + '</span></div>' +
        btnHtml +
      '</div>';
    }).join("");

    var skillCards = SL.data.lootboxMythicSkills.map(function(sk) {
      var owned = s.ownedSkills.indexOf(sk.id) !== -1;
      var eq = s.equippedSkills.indexOf(sk.id) !== -1;
      var lvObj = (s.evolvingSkills && s.evolvingSkills[sk.id]) ? s.evolvingSkills[sk.id] : { level: 1, xp: 0 };
      return '<div class="card ' + (owned ? "card-violet" : "card-locked") + ' stack" style="gap:5px;' + (owned ? "border-color:var(--gold);" : "") + '">' +
        '<div class="row-between"><b>' + sk.icon + ' ' + sk.name + '</b><span class="pill ' + (owned ? "pill-gold" : "") + '">' + (owned ? ("Ур." + lvObj.level + "/10" + (eq ? " • В ЯЧЕЙКЕ" : "")) : "🔒 Лут-бокс / Соло") + '</span></div>' +
        '<div class="txt-dim" style="font-size:12px;">' + sk.desc + '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 👁 ДУХОВНЫЕ СТЕНДЫ, КЛОНЫ И ТРАНСФОРМАЦИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:12px;"><span>🎁 Прогресс до Гаранта Мифика из Лут-бокса:</span><b class="txt-gold">' + (s.lootboxMythicPity || 0) + ' / ' + this.PITY_MAX + '</b></div>' +
        '<div class="sys-title"><span>👁 Духовные Напарники — Стенды (' + s.ownedStands.length + '/4)</span></div>' +
        '<div class="stack">' + standCards + '</div>' +
        '<div class="sys-title"><span>👥 Клонирование и 4 Трансформации</span></div>' +
        '<div class="stack">' + skillCards + '</div>' +
        '<button class="btn btn-violet" onclick="SL.core.repSolo.openSoloHubModal()">🎁 Перейти к Лут-боксам и Соло-Данжам ▸</button>' +
      '</div>'
    );
  },

  // === БОЕВОЕ СОСТОЯНИЕ СТЕНДА, КЛОНОВ И ТРАНСФОРМАЦИЙ ===
  ensureCombatSF: function(s, c) {
    if (!s || !c) return null;
    this.ensureFields(s);
    if (!c.sf) {
      c.sf = {
        clones: null,        // { count, maxCount, hp, maxHp, lv, echoPct }
        form: null,          // { id, name, ico, cls, turns, lv }
        standCharge: 50,     // 0..100% (старт 50%, +25% каждый ход, +15% при ударе по тебе!)
        standInvuln: false   // Багровый Пророк: 100% неуязвимость на 1 ход!
      };
    }
    return c.sf;
  },

  getActiveFormMods: function(c) {
    if (!c || !c.sf || !c.sf.form || c.sf.form.turns <= 0) return null;
    var f = c.sf.form, lv = f.lv || 1;
    if (f.id === "form_crimson_beast") {
      return { dmgMult: 1.40 + (lv - 1) * 0.039, critAdd: 25 + Math.round((lv - 1) * 2.2), lsAdd: 0.22 + (lv - 1) * 0.02, takenMult: 1.0, bleedOnHit: true };
    }
    if (f.id === "form_thunder_dragon") {
      return { dmgMult: 1.40 + (lv - 1) * 0.039, critAdd: 12, lsAdd: 0, takenMult: 0.90, hordeMult: 1.60 + (lv - 1) * 0.067, shockOnHit: true, chainLightning: true };
    }
    if (f.id === "form_void_avatar") {
      return { dmgMult: 1.25 + (lv - 1) * 0.03, critAdd: 10, lsAdd: 0.08, takenMult: Math.max(0.45, 0.65 - (lv - 1) * 0.022), dodgeAdd: 20, ignoreArmor: true, voidBurnPct: 0.05 + (lv - 1) * 0.0045 };
    }
    if (f.id === "form_celestial_blade") {
      return { dmgMult: 1.35 + (lv - 1) * 0.033, critAdd: 15, lsAdd: 0, takenMult: 0.92, doubleBasic: true, poiseMult: 1.30, cdTick: true };
    }
    return null;
  },

  // === АКТИВАЦИЯ ЛЕГИОНА КЛОНОВ ИЛИ 1 ИЗ 4 ТРАНСФОРМАЦИЙ ===
  castMythicSkill: function(s, c, sk) {
    var e = c.enemy;
    var sf = this.ensureCombatSF(s, c);
    var lv = SL.core.repSolo ? SL.core.repSolo.getEvoLevel(sk.id) : 1;
    if (SL.core.repSolo) SL.core.repSolo.addEvoXp(sk.id, 30);

    s.mp -= sk.mpCost;
    c.guarding = false; c.shieldPct = 0;
    if (sk.cd > 0) c.cooldowns[sk.id] = sk.cd + 1;
    var sp = sk.effect.mythicV82;

    if (sp === "clone_legion") {
      var cnt = lv >= 8 ? 3 : (lv >= 4 ? 2 : 1);
      var hpPer = Math.max(40, Math.round(s.maxHp * (0.30 + (lv - 1) * 0.028)));
      var totalHp = hpPer * cnt;
      var echoPct = 0.22 + (lv - 1) * 0.0155;
      sf.clones = { count: cnt, maxCount: cnt, hp: totalHp, maxHp: totalHp, hpPer: hpPer, lv: lv, echoPct: echoPct };
      // Клоны сразу делают первый синхронный удар при появлении!
      var initR = SL.core.combat.calcDamage({ dmgMult: 0.85 * cnt, stat: "agi", pierce: true });
      e.hp -= initR.dmg;
      if (e.isHorde) SL.core.combat.syncHordeState(e);
      SL.core.combat.addCLog("sys", "👥 [ЛЕГИОН КЛОНОВ Ур." + lv + "] Призвано " + cnt + " боевых клонов (HP " + totalHp.toLocaleString("ru-RU") + ")! Синхронный налёт: -" + initR.dmg.toLocaleString("ru-RU") + " HP!");
    } else {
      var dur = 4 + Math.floor(lv / 4);
      var fmCfg = {
        form_crimson_beast:   { name: "Зверь Багровой Луны",        ico: "🐺", cls: "fm-beast" },
        form_thunder_dragon:  { name: "Воплощение Громового Дракона",ico: "🐉", cls: "fm-dragon" },
        form_void_avatar:     { name: "Аватар Бездны",              ico: "🌌", cls: "fm-void" },
        form_celestial_blade: { name: "Форма Небесного Клинка",     ico: "⚔️", cls: "fm-blade" }
      }[sp] || { name: sk.name, ico: sk.icon, cls: "" };

      sf.form = { id: sp, name: fmCfg.name, ico: fmCfg.ico, cls: fmCfg.cls, turns: dur, lv: lv };
      // Взрыв ауры трансформации сразу наносит урон врагу!
      var burstR = SL.core.combat.calcDamage({ dmgMult: 1.55 + lv * 0.12, stat: (sp === "form_thunder_dragon" ? "int" : "str"), ignoreArmor: (sp === "form_void_avatar") });
      var burstDmg = (sp === "form_thunder_dragon" && e.isHorde) ? Math.floor(burstR.dmg * 1.8) : burstR.dmg;
      e.hp -= burstDmg;
      SL.core.combat.damagePoise(e, 35);
      if (sp === "form_crimson_beast" && SL.core.combatTactics) SL.core.combatTactics.addBleedStack(c, 2);
      if (sp === "form_thunder_dragon" && c.tact) c.tact.statuses.shockTurns = 2;
      if (e.isHorde) SL.core.combat.syncHordeState(e);
      SL.core.combat.addCLog("sys", fmCfg.ico + " [ТРАНСФОРМАЦИЯ Ур." + lv + " • " + fmCfg.name + " на " + dur + " х.!] Всплеск ауры нанёс -" + burstDmg.toLocaleString("ru-RU") + " HP!");
    }

    if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
    if (c.mode === "gate" && SL.core.combat.alliesTurn) {
      SL.core.combat.alliesTurn();
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
    }
    SL.core.combat.enemyTurn(false);
  },

  // === УЛЬТА ДУХОВНОГО СТЕНДА В БОЮ (0 MP, ПРИ 100% ЗАРЯДА СТЕНДА!) ===
  castStandUlt: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var stand = this.getEquippedStand(s);
    if (!stand) return;
    var sf = this.ensureCombatSF(s, c);
    if (sf.standCharge < 100) {
      SL.ui.toast("Стенд заряжен на " + sf.standCharge + "% (нужно 100%)!", "warn");
      return;
    }

    var lv = this.getStandLevel(stand.id);
    this.addStandXp(stand.id, 35);

    SL.core.combat3.beginCapture(s, c, "stand_ult");
    try {
      sf.standCharge = 0;
      c.guarding = false; c.shieldPct = 0;
      var dmg = 0;

      if (stand.id === "stand_chronos") {
        var multC = 2.6 + (lv - 1) * 0.21;
        dmg = SL.core.combat.calcDamage({ dmgMult: multC, stat: "agi", ignoreArmor: true, bonusCrit: 25 }).dmg;
        e.hp -= dmg;
        e.stunned = true; e.charging = false;
        if (c.tact) c.tact.statuses.frozenTurns = 2;
        Object.keys(c.cooldowns || {}).forEach(function(k) {
          if (c.cooldowns[k] > 0) c.cooldowns[k] = Math.max(0, c.cooldowns[k] - 2);
        });
        SL.core.combat.addCLog("sys", "⏳ [" + stand.name + " Ур." + lv + "] " + stand.cry + " Остановка Времени (2 х.): -" + dmg.toLocaleString("ru-RU") + " чист. урона, КД навыков -2!");
      } else if (stand.id === "stand_star_breaker") {
        var multS = 3.2 + (lv - 1) * 0.24;
        var rS = SL.core.combat.calcDamage({ dmgMult: multS, stat: "str", pierce: true, bonusCrit: 20 });
        dmg = e.isHorde ? Math.floor(rS.dmg * 1.9) : rS.dmg;
        e.hp -= dmg;
        SL.core.combat.damagePoise(e, (e.poise || 200) + 999);
        if (SL.core.combatTactics) SL.core.combatTactics.applyArmorBreak(c, 2);
        SL.core.combat.addCLog("sys", "⭐ [" + stand.name + " Ур." + lv + "] " + stand.cry + " 5 ударов: -" + dmg.toLocaleString("ru-RU") + " HP, 100% слом Стойки + Пробой брони Ур.2!");
      } else if (stand.id === "stand_crimson_prophet") {
        var multP = 2.8 + (lv - 1) * 0.22;
        dmg = SL.core.combat.calcDamage({ dmgMult: multP, stat: "agi", ignoreArmor: true, bonusCrit: 100 }).dmg;
        e.hp -= dmg;
        sf.standInvuln = true;
        c.shieldPct = 1.0;
        if (SL.core.combatTactics) SL.core.combatTactics.addBleedStack(c, 2);
        SL.core.combat.addCLog("sys", "👁 [" + stand.name + " Ур." + lv + "] " + stand.cry + " Стирание удара (100% неуязвимость) + КРИТ -" + dmg.toLocaleString("ru-RU") + " чист. + 🩸×2!");
      } else if (stand.id === "stand_golden_requiem") {
        var multR = 2.2 + (lv - 1) * 0.18;
        dmg = SL.core.combat.calcDamage({ dmgMult: multR, stat: "int", ignoreArmor: true }).dmg;
        e.hp -= dmg;
        var hAdd = Math.floor(s.maxHp * 0.65);
        var mAdd = Math.floor(s.maxMp * 0.50);
        s.hp = Math.min(s.maxHp, s.hp + hAdd);
        s.mp = Math.min(s.maxMp, s.mp + mAdd);
        s.injuries = [];
        if (c.sb) { c.sb.bossCocoonHits = 0; c.sb.bossCounterTurn = false; }
        if (c.tact) c.tact.statuses.blindTurns = 2;
        if (c.mode === "gate" && s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
          s.currentGate.raidSquad.forEach(function(al) {
            if (al.dyingTurns > 0) { al.dyingTurns = 0; al.alive = true; al.hp = Math.floor(al.maxHp * 0.50); }
            else if (al.alive !== false && !al.fled) al.hp = Math.min(al.maxHp, al.hp + Math.floor(al.maxHp * 0.35));
          });
        }
        SL.core.combat.addCLog("sys", "✨ [" + stand.name + " Ур." + lv + "] " + stand.cry + " Откат к Нулю: +" + hAdd + " HP, +" + mAdd + " MP, очищение + -" + dmg.toLocaleString("ru-RU") + " чист.!");
      }

      if (e.isHorde) SL.core.combat.syncHordeState(e);
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      if (c.mode === "gate" && SL.core.combat.alliesTurn) {
        SL.core.combat.alliesTurn();
        if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      }
      SL.core.combat.enemyTurn(false);
    } finally {
      SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
    }
  }
};

// ==========================================
// 4. РЕГИСТРАЦИЯ И ИНТЕГРАЦИЯ ВСЕХ СИСТЕМ v0.8.2
// ==========================================
(function() {
  // 1. Добавляем 5 новых растущих навыков в SL.data.skills и SL.data.evolvingMythicSkills!
  if (!Array.isArray(SL.data.skills)) SL.data.skills = [];
  if (!Array.isArray(SL.data.evolvingMythicSkills)) SL.data.evolvingMythicSkills = [];
  SL.data.lootboxMythicSkills.forEach(function(sk) {
    if (!SL.data.skills.some(function(x) { return x.id === sk.id; })) SL.data.skills.push(sk);
    if (!SL.data.evolvingMythicSkills.some(function(x) { return x.id === sk.id; })) SL.data.evolvingMythicSkills.push(sk);
  });

  // 2. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.standsForms.ensureFields(s);
    s.version = "0.8.2";
    return s;
  };

  // 3. Пассивная аура надетого Духовного Стенда в getPassiveTotals!
  var origPass82 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass82.call(this);
    var s = this.run;
    if (!s) return p;
    var st = SL.core.standsForms.getEquippedStand(s);
    if (st && st.passiveMods) {
      var lv = SL.core.standsForms.getStandLevel(st.id);
      var scale = 1 + (lv - 1) * 0.08;
      Object.keys(st.passiveMods).forEach(function(k) {
        if (k === "lifesteal") p[k] = (p[k] || 0) + st.passiveMods[k] * scale;
        else p[k] = (p[k] || 0) + Math.round(st.passiveMods[k] * scale);
      });
    }
    return p;
  };

  // 4. УЛУЧШЕННОЕ ОТКРЫТИЕ ЛУТ-БОКСОВ (5% КЛЮЧ + 6% МИФИК КЛОНЫ/ТРАНСФОРМАЦИЯ/СТЕНД + ГАРАНТ 15!)
  if (SL.core.repSolo) {
    SL.core.repSolo.openLootbox = function() {
      var s = SL.core.state.run;
      if (!s) return;
      this.ensureFields(s);
      SL.core.standsForms.ensureFields(s);
      if (s.systemLootboxes <= 0) {
        SL.ui.toast("У тебя нет Лут-боксов Системы! Выполняй Срочные задания.", "warn");
        return;
      }

      s.systemLootboxes -= 1;
      s.lootboxesOpened += 1;
      s.lootboxMythicPity = (s.lootboxMythicPity || 0) + 1;

      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var hasUnownedMythic =
        SL.data.lootboxMythicSkills.some(function(sk) { return s.ownedSkills.indexOf(sk.id) === -1; }) ||
        SL.data.spiritualStands.some(function(st) { return s.ownedStands.indexOf(st.id) === -1; });

      var hitPity = hasUnownedMythic && (s.lootboxMythicPity >= SL.core.standsForms.PITY_MAX);
      var roll = Math.random();
      var resHtml = "";

      // A) 6% ШАНС (или ГАРАНТ 15/15) — ПРЯМОЙ МИФИЧЕСКИЙ ДРОП: КЛОНИРОВАНИЕ / ТРАНСФОРМАЦИЯ / СТЕНД!
      if (hasUnownedMythic && (hitPity || roll < 0.06)) {
        s.lootboxMythicPity = 0;
        var drop = SL.core.standsForms.grantRandomLootboxMythic(s);
        if (drop && drop.kind === "stand") {
          var st = drop.item;
          SL.ui.spawnFloatText("👁 СТЕНД: " + st.name.split(":")[0] + "!", "#fde047");
          resHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
            '<div style="font-size:34px;">' + st.ico + '✨</div>' +
            '<b class="txt-gold" style="font-size:16px;">' + (hitPity ? "ГАРАНТ 15/15 • " : "") + 'ДУХОВНЫЙ НАПАРНИК (СТЕНД)!</b>' +
            '<div style="font-size:15px;font-weight:900;margin-top:5px;">' + st.name + '</div>' +
            '<div style="font-style:italic;color:#fde68a;font-size:12px;">' + st.cry + '</div>' +
            '<div class="txt-dim" style="margin-top:4px;">' + st.passiveText + '<br><b>Ульта (0 MP):</b> ' + st.ultName + '</div>' +
          '</div>';
        } else if (drop && drop.kind === "skill") {
          var sk = drop.item;
          SL.ui.spawnFloatText(sk.icon + " " + sk.name + "!", "#fbbf24");
          resHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
            '<div style="font-size:34px;">' + sk.icon + '✨</div>' +
            '<b class="txt-gold" style="font-size:16px;">' + (hitPity ? "ГАРАНТ 15/15 • " : "") + 'МИФИЧЕСКИЙ НАВЫК (Ур.1/10)!</b>' +
            '<div style="font-size:15px;font-weight:900;margin-top:5px;">' + sk.name + '</div>' +
            '<div class="txt-dim" style="margin-top:4px;">' + sk.desc + '</div>' +
          '</div>';
        }
      }
      // B) 5% ШАНС — КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ!
      else if (roll < 0.11) {
        var key = this.generateSoloKey(s);
        s.soloKeys.push(key);
        SL.core.state.addLog("sys", "🗝 РЕДКИЙ ДРОП (5%)! Из Лут-бокса выпал Ключ Соло-Данжа: " + key.themeIco + " «" + key.themeName + "» [" + key.rank + ", " + key.sizeLabel + "]!");
        SL.ui.spawnFloatText("🗝 КЛЮЧ СОЛО-ДАНЖА!", "#c084fc");
        resHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
          '<div style="font-size:30px;">🗝✨</div>' +
          '<b class="txt-gold" style="font-size:16px;">КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ (5%!)</b>' +
          '<div style="margin-top:6px;">' + key.themeIco + ' <b>' + key.themeName + '</b> [' + key.rank + '-ранг]</div>' +
          '<div class="txt-dim">' + key.sizeLabel + '</div>' +
        '</div>';
      }
      // C) Обычные награды (Золото / Воны / Камни и Зелья)
      else if (roll < 0.58) {
        var gAmt = Math.round((25 + rIdx * 45) * (0.75 + Math.random() * 0.55));
        s.gold += gAmt;
        SL.core.state.addLog("good", "🎁 Лут-бокс Системы: +" + gAmt + " 🪙 Золота Системы.");
        resHtml = '<div class="card" style="text-align:center;"><div style="font-size:26px;">🪙</div><b class="txt-gold">+' + gAmt.toLocaleString("ru-RU") + ' Золота Системы</b><div class="txt-dim">Гарант Мифика (Стенд/Клоны/Форма): ' + s.lootboxMythicPity + '/' + SL.core.standsForms.PITY_MAX + '</div></div>';
      } else if (roll < 0.90) {
        var wAmt = Math.round(((18000 + rIdx * 32000) * (0.75 + Math.random() * 0.55)) / 1000) * 1000;
        s.won += wAmt;
        SL.core.state.addLog("good", "🎁 Лут-бокс Системы: +" + wAmt.toLocaleString("ru-RU") + " ₩.");
        resHtml = '<div class="card" style="text-align:center;"><div style="font-size:26px;">💵</div><b class="txt-success">+' + wAmt.toLocaleString("ru-RU") + ' ₩</b><div class="txt-dim">Гарант Мифика: ' + s.lootboxMythicPity + '/' + SL.core.standsForms.PITY_MAX + '</div></div>';
      } else {
        var stAmt = 1 + Math.floor(rIdx * 0.8);
        s.stones += stAmt;
        s.inventory.p_hp_small = (s.inventory.p_hp_small || 0) + 1;
        SL.core.state.addLog("good", "🎁 Лут-бокс Системы: +" + stAmt + " маг. камн. и Зелье крови.");
        resHtml = '<div class="card" style="text-align:center;"><div style="font-size:26px;">🧪💎</div><b class="txt-accent">+' + stAmt + ' маг. камн. + Зелье крови</b><div class="txt-dim">Гарант Мифика: ' + s.lootboxMythicPity + '/' + SL.core.standsForms.PITY_MAX + '</div></div>';
      }

      SL.core.state.saveRun();
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🎁 ЛУТ-БОКС СИСТЕМЫ ОТКРЫТ ]</span></div>' +
          resHtml +
          (s.systemLootboxes > 0
            ? '<button class="btn btn-gold" onclick="SL.core.repSolo.openLootbox()">🎁 Открыть ещё (осталось ' + s.systemLootboxes + ')</button>'
            : '') +
          '<button class="btn btn-violet" onclick="SL.core.standsForms.openStandsHallModal()">👁 Зал Стендов, Клонов и Трансформаций ▸</button>' +
          '<button class="btn btn-primary" onclick="SL.core.repSolo.openSoloHubModal()">Вернуться к Соло-Данжам</button>' +
        '</div>'
      );
      SL.ui.render();
    };
  }

  // 5. БОЕВАЯ МЕХАНИКА: ТРАНСФОРМАЦИИ, ЛЕГИОН КЛОНОВ И СТЕНДЫ!
  var origCalc82 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var fm = c ? SL.core.standsForms.getActiveFormMods(c) : null;
    var o = Object.assign({}, opts || {});
    if (fm) {
      if (fm.critAdd) o.bonusCrit = (o.bonusCrit || 0) + fm.critAdd;
      if (fm.ignoreArmor) o.ignoreArmor = true;
    }
    var out = origCalc82.call(this, o);
    if (fm && fm.dmgMult) out.dmg = Math.floor(out.dmg * fm.dmgMult);
    if (fm && fm.hordeMult && c && c.enemy && c.enemy.isHorde) out.dmg = Math.floor(out.dmg * fm.hordeMult);
    return out;
  };

  // Прогноз урона на кнопках учитывает активную Трансформацию и Клонов!
  if (SL.core.combat3 && SL.core.combat3.estimateDamageRange) {
    var origEst82 = SL.core.combat3.estimateDamageRange;
    SL.core.combat3.estimateDamageRange = function(s, c, opts) {
      var res = origEst82.call(this, s, c, opts);
      var fm = c ? SL.core.standsForms.getActiveFormMods(c) : null;
      if (fm) {
        var m = fm.dmgMult || 1.0;
        if (fm.hordeMult && c && c.enemy && c.enemy.isHorde) m *= fm.hordeMult;
        res.min = Math.floor(res.min * m);
        res.max = Math.ceil(res.max * m);
        if (fm.critAdd) res.critChance = Math.min(100, res.critChance + fm.critAdd);
        if (fm.lsAdd) res.lsEst = Math.max(res.lsEst, Math.floor(((res.min + res.max) / 2) * fm.lsAdd));
      }
      return res;
    };
  }

  // Прогноз на кнопках новых мифических навыков (describeSkillPreview)
  if (SL.core.combat3 && SL.core.combat3.describeSkillPreview) {
    var origPrev82 = SL.core.combat3.describeSkillPreview;
    SL.core.combat3.describeSkillPreview = function(s, c, sk) {
      if (sk && sk.effect && sk.effect.mythicV82) {
        var lv = SL.core.repSolo ? SL.core.repSolo.getEvoLevel(sk.id) : 1;
        var sp = sk.effect.mythicV82;
        var dur = 4 + Math.floor(lv / 4);
        if (sp === "clone_legion") {
          var cnt = lv >= 8 ? 3 : (lv >= 4 ? 2 : 1);
          return "[Ур." + lv + "/10] 👥 " + cnt + " клона • Повтор +" + Math.round((22 + (lv - 1) * 1.55) * cnt) + "% • Принимают 55% урона";
        }
        if (sp === "form_crimson_beast") return "[Ур." + lv + "/10] 🐺 " + dur + "х • +" + Math.round(40 + (lv - 1) * 3.9) + "% ур. • +" + Math.round(22 + (lv - 1) * 2) + "% 🩸 • Кровоток";
        if (sp === "form_thunder_dragon") return "[Ур." + lv + "/10] 🐉 " + dur + "х • +" + Math.round(40 + (lv - 1) * 3.9) + "% • AOE + ⚡ Молнии каждый ход";
        if (sp === "form_void_avatar") return "[Ур." + lv + "/10] 🌌 " + dur + "х • Броня врага 0 • Щит -" + Math.min(55, Math.round(35 + (lv - 1) * 2.2)) + "% • Выжиг HP";
        if (sp === "form_celestial_blade") return "[Ур." + lv + "/10] ⚔️ " + dur + "х • Двойной удар • КД -1/ход • +15% Имп.";
      }
      return origPrev82.call(this, s, c, sk);
    };
  }

  // Перехват playerAction для 5 новых мифических навыков (с полным захватом Боёвки 3.0!)
  var origAct82 = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (action === "skill" && s && c && e) {
      var sk = SL.core.state.findSkill(skillId);
      if (sk && sk.effect && sk.effect.mythicV82) {
        if (SL.core.combat3 && SL.core.combat3._playing) return;
        if ((c.cooldowns[skillId] || 0) > 0) { SL.ui.toast("Навык на перезарядке!", "danger"); return; }
        if (s.mp < sk.mpCost) { SL.ui.toast("Мало маны!", "danger"); return; }

        if (SL.core.combat3 && !SL.core.combat3._capturing) {
          SL.core.combat3.beginCapture(s, c, skillId);
          try {
            SL.core.standsForms.castMythicSkill(s, c, sk);
          } finally {
            SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
          }
        } else {
          SL.core.standsForms.castMythicSkill(s, c, sk);
        }
        return;
      }
    }
    if (s && c && (action === "attack" || action === "heavy" || action === "skill")) {
      c._lastActV82 = action;
    } else if (c) {
      c._lastActV82 = null;
    }
    return origAct82.call(this, action, skillId);
  };

  // Пост-ударные эффекты Клонов, Трансформаций и Стендов ВНУТРИ snapshotAfterPlayer (до alliesTurn и enemyTurn!)
  if (SL.core.combat3 && SL.core.combat3.snapshotAfterPlayer) {
    var origSnap82 = SL.core.combat3.snapshotAfterPlayer;
    SL.core.combat3.snapshotAfterPlayer = function(s, c) {
      var cap = SL.core.combat3._cap;
      if (s && c && c.enemy && c.enemy.hp > 0 && cap && cap.eHpAfterPlayer === null) {
        var sf = SL.core.standsForms.ensureCombatSF(s, c);
        var e = c.enemy;
        var dealt = Math.max(0, cap.eHpStart - Math.max(0, e.hp));
        var fm = SL.core.standsForms.getActiveFormMods(c);

        // Заряжаем Духовный Стенд (+25% каждый ход!)
        var st = SL.core.standsForms.getEquippedStand(s);
        if (st && cap.actionLabel !== "stand_ult") {
          sf.standCharge = Math.min(100, (sf.standCharge || 0) + 25);
        }

        if (dealt > 0 && cap.actionLabel !== "clone_legion") {
          // 1. 👥 ЛЕГИОН КЛОНОВ: дублирует удар игрока (+22%..36% × кол-во живых клонов!)
          if (sf.clones && sf.clones.count > 0 && sf.clones.hp > 0 && e.hp > 0) {
            var clDmg = Math.max(8, Math.floor(dealt * sf.clones.echoPct * sf.clones.count));
            e.hp = Math.max(0, e.hp - clDmg);
            if (e.isHorde) SL.core.combat.syncHordeState(e);
            SL.core.combat.addCLog("sys", "👥 Легион Клонов (×" + sf.clones.count + ") повторил удар: -" + clDmg.toLocaleString("ru-RU") + " HP!");
          }

          // 2. 🔥 ТРАНСФОРМАЦИИ: вампиризм Зверя, кровоток, Шок Дракона, Двойной удар Небесного Клинка!
          if (fm) {
            if (fm.lsAdd > 0) {
              var lsH = Math.max(6, Math.floor(dealt * fm.lsAdd));
              s.hp = Math.min(s.maxHp, s.hp + lsH);
            }
            if (fm.bleedOnHit && e.hp > 0 && SL.core.combatTactics) {
              SL.core.combatTactics.addBleedStack(c, 1);
            }
            if (fm.shockOnHit && e.hp > 0 && c.tact) {
              c.tact.statuses.shockTurns = Math.max(c.tact.statuses.shockTurns || 0, 2);
            }
            if (fm.doubleBasic && c._lastActV82 === "attack" && e.hp > 0) {
              var dbl = Math.max(8, Math.floor(dealt * 0.72));
              e.hp = Math.max(0, e.hp - dbl);
              SL.core.combat.damagePoise(e, 20);
              if (e.isHorde) SL.core.combat.syncHordeState(e);
              SL.core.combat.addCLog("sys", "⚔️ [Небесный Клинок] Второй молниеносный разрез: -" + dbl.toLocaleString("ru-RU") + " HP!");
            }
          }

          if (e.hp <= 0 && !SL.core.combat3._pendingVictory) {
            SL.core.combat.onVictory();
          }
        }
      }
      return origSnap82.call(this, s, c);
    };
  }

  // Защита Клонов (принимают 55% урона!), Аватар Бездны, Багровый Пророк (неуязвимость) и контратака Звёздного Крушителя!
  var origHit82 = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !e) return origHit82.call(this, e, mult, extraCounter, pass, armor, clothes);
    var sf = SL.core.standsForms.ensureCombatSF(s, c);

    // 1. Багровый Пророк: 100% стирание удара!
    if (sf.standInvuln) {
      sf.standInvuln = false;
      this.addCLog("sys", "👁 [БАГРОВЫЙ ПРОРОК] Атака " + e.name + " СТЁРТА ИЗ ВРЕМЕНИ (0 урона)!");
      return;
    }

    var fm = SL.core.standsForms.getActiveFormMods(c);
    if (fm && fm.dodgeAdd && Math.random() * 100 < fm.dodgeAdd) {
      this.addCLog("sys", "🌌 [Аватар Бездны] Удар прошёл сквозь пустоту (0 урона)!");
      return;
    }

    var adjM = (mult || 1.0) * (fm ? (fm.takenMult || 1.0) : 1.0);

    // 2. 👥 Клоны Легиона принимают 55% входящего урона на себя!
    if (sf.clones && sf.clones.count > 0 && sf.clones.hp > 0) {
      var absorb = Math.max(10, Math.floor((e.atk || 20) * adjM * 0.55));
      sf.clones.hp = Math.max(0, sf.clones.hp - absorb);
      sf.clones.count = sf.clones.hp > 0 ? Math.max(1, Math.ceil(sf.clones.hp / Math.max(1, sf.clones.hpPer))) : 0;
      adjM *= 0.45;
      this.addCLog("good", "👥 Клоны приняли -" + absorb + " урона на себя" + (sf.clones.count > 0 ? (" (живых: " + sf.clones.count + "/" + sf.clones.maxCount + ")") : " (клоны рассеялись!)") + "!");
    }

    var hpPre = s.hp;
    origHit82.call(this, e, adjM, extraCounter, pass, armor, clothes);

    if (s.hp < hpPre) {
      sf.standCharge = Math.min(100, (sf.standCharge || 0) + 15);
      // 3. ⭐ Звёздный Крушитель: 35% шанс контратаки Стенда при ударе по тебе!
      var st = SL.core.standsForms.getEquippedStand(s);
      if (st && st.id === "stand_star_breaker" && s.hp > 0 && e.hp > 0 && Math.random() < 0.35) {
        var ctr = SL.core.combat.calcDamage({ dmgMult: 0.95, stat: "str", pierce: true });
        e.hp = Math.max(1, e.hp - ctr.dmg);
        SL.core.combat.damagePoise(e, 28);
        this.addCLog("sys", "⭐ [Звёздный Крушитель] ОРА! Мгновенная контратака Стенда: -" + ctr.dmg + " HP!");
      }
    }
  };

  // Ежеходовые эффекты Трансформаций (Молния Дракона, Выжиг Бездны, КД -1 Клинка) и реген Золотого Реквиема!
  var origEnTurn82 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    origEnTurn82.call(this, extraCounter);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || e.hp <= 0 || SL.core.state.screen !== "combat") return;

    var sf = SL.core.standsForms.ensureCombatSF(s, c);
    var fm = SL.core.standsForms.getActiveFormMods(c);
    var st = SL.core.standsForms.getEquippedStand(s);

    // Реген Золотого Реквиема (+4% HP/ход)
    if (st && st.id === "stand_golden_requiem" && s.hp > 0 && s.hp < s.maxHp) {
      var rH = Math.max(6, Math.floor(s.maxHp * 0.04));
      s.hp = Math.min(s.maxHp, s.hp + rH);
    }

    if (sf.form && sf.form.turns > 0 && fm) {
      if (fm.chainLightning && e.hp > 0) {
        var zR = SL.core.combat.calcDamage({ dmgMult: 0.85, stat: "int", ignoreArmor: true });
        var zD = e.isHorde ? Math.floor(zR.dmg * 1.6) : zR.dmg;
        e.hp = Math.max(0, e.hp - zD);
        SL.core.combat.damagePoise(e, 24);
        this.addCLog("sys", "🐉⚡ Цепная молния Дракона: -" + zD.toLocaleString("ru-RU") + " HP!");
      }
      if (fm.voidBurnPct && e.hp > 0) {
        var effBurn = (c.isBoss || c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130) ? Math.min(0.025, fm.voidBurnPct * 0.35) : fm.voidBurnPct;
        var vB = Math.max(15, Math.floor(e.hp * effBurn));
        e.hp = Math.max(0, e.hp - vB);
        this.addCLog("sys", "🌌 Аура Аватара Бездны выжгла -" + vB.toLocaleString("ru-RU") + " HP!");
      }
      if (fm.cdTick) {
        Object.keys(c.cooldowns || {}).forEach(function(k) {
          if (c.cooldowns[k] > 0) c.cooldowns[k] = Math.max(0, c.cooldowns[k] - 1);
        });
        if (SL.core.combat.addMomentum) SL.core.combat.addMomentum(15);
      }
      sf.form.turns -= 1;
      if (sf.form.turns <= 0) {
        this.addCLog("warn", sf.form.ico + " Трансформация «" + sf.form.name + "» завершилась.");
        sf.form = null;
      }
    }

    if (e.isHorde) this.syncHordeState(e);
    if (e.hp <= 0) this.onVictory();
  };

  // Прокачка опыта надетого Стенда при победе!
  var origVic82 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var wasBoss = !!(c && c.isBoss);
    origVic82.call(this);
    if (s && s.equippedStandId) {
      SL.core.standsForms.addStandXp(s.equippedStandId, wasBoss ? 40 : 15);
    }
  };

  // 👁 Багровый Пророк даёт 100% точное чтение соперника в PvP!
  if (SL.core.pvp && SL.core.pvp.getIntentDisplay) {
    var origPvpDisp = SL.core.pvp.getIntentDisplay;
    SL.core.pvp.getIntentDisplay = function(s, c) {
      var st = SL.core.standsForms.getEquippedStand(s);
      if (st && st.id === "stand_crimson_prophet" && c && c.pvp) {
        var stanceObj = this.STANCES[c.pvp.nextIntent] || this.STANCES.rush;
        return { cls: stanceObj.cls, text: "👁 [Багровый Пророк] " + stanceObj.exact };
      }
      return origPvpDisp.call(this, s, c);
    };
  }

  // 6. ОТДЕЛЬНЫЙ СЛОТ СТЕНДА В ПРОФИЛЕ (viewProfile) + РАЗДЕЛ В ХАБЕ НАВЫКОВ!
  var origProf82 = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProf82.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.standsForms.ensureFields(s);
    var st = SL.core.standsForms.getEquippedStand(s);
    var lv = st ? SL.core.standsForms.getStandLevel(st.id) : 1;

    var standTile =
      '<button class="equip-tile eq-stand ' + (!st ? "eq-empty" : "") + '" onclick="SL.core.standsForms.openStandsHallModal()">' +
        '<div class="equip-tile-head"><span>👁 ДУХОВНЫЙ НАПАРНИК (СТЕНД • ' + s.ownedStands.length + '/4)</span><span class="pill ' + (st ? "pill-gold" : "") + '">' + (st ? ("Ур." + lv + "/10") : "Открыть зал ▸") + '</span></div>' +
        '<div class="equip-tile-name">' + (st ? (st.ico + " " + st.name) : "Слот Стенда пуст — выбивай из 🎁 Лут-боксов!") + '</div>' +
        '<div class="equip-tile-sub">' + (st ? (st.passiveText + " • Ульта: " + st.ultName) : "4 уникальных Стенда (как в JoJo) + 100% гарант на 15-м боксе") + '</div>' +
      '</button>';

    var eqEnd = html.indexOf('</div></div>', html.indexOf('<div class="equip-grid">'));
    if (eqEnd !== -1) {
      html = html.slice(0, eqEnd) + standTile + html.slice(eqEnd);
    }
    return html;
  };

  // Добавляем строку «👁 Стенды, Клоны и Трансформации» в хаб ⚡ Навыки!
  var origSkills82 = SL.ui.tabSkills;
  SL.ui.tabSkills = function() {
    var html = origSkills82.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.uiHubs && !SL.core.uiHubs.skillsView) {
      SL.core.standsForms.ensureFields(s);
      var ownedNew = s.ownedStands.length + SL.data.lootboxMythicSkills.filter(function(sk) { return s.ownedSkills.indexOf(sk.id) !== -1; }).length;
      var row = SL.core.uiHubs.renderHubRow({
        ico: "👁", title: "Стенды (JoJo), Клоны и Трансформации",
        sub: "4 Духовных Напарника, Легион Клонов и 4 Формы из 🎁 Лут-боксов",
        badge: ownedNew + "/9", badgeCls: "pill-gold", cls: "hub-gold",
        onclick: "SL.core.standsForms.openStandsHallModal()"
      });
      var anchor = "SL.core.uiHubs.openSkills('EVO')";
      var idx = html.indexOf(anchor);
      if (idx !== -1) {
        var btnStart = html.lastIndexOf('<button class="hub-item', idx);
        if (btnStart !== -1) html = html.slice(0, btnStart) + row + html.slice(btnStart);
      }
    }
    return html;
  };

  // 7. ОТОБРАЖЕНИЕ ТРАНСФОРМАЦИИ, ЖИВЫХ КЛОНОВ И КНОПКИ УЛЬТЫ СТЕНДА НА ЭКРАНЕ БОЯ!
  var origViewCombat82 = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat82.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.enemy) return html;
    var sf = SL.core.standsForms.ensureCombatSF(s, c);
    var st = SL.core.standsForms.getEquippedStand(s);

    var uiChunk = "";

    // 1. Баннер активной Трансформации
    if (sf.form && sf.form.turns > 0) {
      uiChunk += '<div class="c3-form-banner ' + sf.form.cls + ' c3-v82-form"><span>' + sf.form.ico + ' ТРАНСФОРМАЦИЯ: ' + sf.form.name.toUpperCase() + ' (Ур.' + sf.form.lv + ')</span><span class="pill pill-gold">⏳ ' + sf.form.turns + ' х.</span></div>';
    }

    // 2. Полоска живых Клонов Легиона
    if (sf.clones && sf.clones.count > 0 && sf.clones.hp > 0) {
      var clP = Math.max(0, Math.min(100, Math.round((sf.clones.hp / Math.max(1, sf.clones.maxHp)) * 100)));
      uiChunk += '<div class="c3-clones-bar c3-v82-clones">' +
        '<div class="row-between" style="font-size:11.5px;font-weight:900;"><span>👥 ЛЕГИОН КЛОНОВ: ' + sf.clones.count + '/' + sf.clones.maxCount + ' (Принимают 55% ур.)</span><span class="txt-mono">HP ' + sf.clones.hp.toLocaleString("ru-RU") + '</span></div>' +
        '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-clones" style="width:' + clP + '%"></div></div>' +
      '</div>';
    }

    // 3. Панель Духовного Стенда (заряд 0..100% + кнопка Ульты Стенда 0 MP!)
    if (st) {
      var chg = Math.max(0, Math.min(100, Math.round(sf.standCharge || 0)));
      var rdy = chg >= 100;
      var lvS = SL.core.standsForms.getStandLevel(st.id);
      uiChunk += '<div class="c3-stand-box ' + (rdy ? "stand-ready" : "") + ' c3-v82-stand">' +
        '<div class="row-between" style="font-size:11.5px;font-weight:900;"><span>' + st.ico + ' СТЕНД: ' + st.name.split(":")[0] + ' [Ур.' + lvS + ']</span><span class="txt-gold txt-mono">Заряд ' + chg + '%</span></div>' +
        '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-stand" style="width:' + chg + '%"></div></div>' +
        (rdy
          ? '<button class="btn btn-gold pulse-alert" style="min-height:44px;padding:8px 12px;font-size:13px;" onclick="SL.core.standsForms.castStandUlt()">' + st.ico + ' УЛЬТА СТЕНДА: ' + st.ultName.toUpperCase() + ' (0 MP!)</button>'
          : '') +
      '</div>';
    }

    if (uiChunk) {
      var anchor = '<div class="c3-intent-strip';
      var idx = html.indexOf(anchor);
      if (idx !== -1) html = html.slice(0, idx) + uiChunk + html.slice(idx);
    }
    return html;
  };

  if (SL.core.uiHubs && SL.core.uiHubs.reorderCombatDOM) {
    var origRe82 = SL.core.uiHubs.reorderCombatDOM;
    SL.core.uiHubs.reorderCombatDOM = function() {
      origRe82.call(this);
      var panel = document.querySelector("#screen-root .main-content .sys-panel");
      if (!panel) return;
      var hdrAct = Array.prototype.slice.call(panel.children).find(function(el) {
        return el.classList.contains("combat-section-hdr") && el.textContent.indexOf("БОЕВЫЕ КНОПКИ") !== -1;
      });
      if (!hdrAct) return;
      [".c3-v82-form", ".c3-v82-clones"].forEach(function(sel) {
        var el = panel.querySelector(sel);
        if (el) panel.insertBefore(el, hdrAct);
      });
      var stEl = panel.querySelector(".c3-v82-stand");
      if (stEl) panel.insertBefore(stEl, hdrAct.nextSibling);
    };
  }

  // 8. Версия v0.8.2 на Титульном экране
  var origViewTitle82 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle82.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.2 • Лут-Бокс Мифики: Легион Клонов, 4 Трансформации и 4 Стенда (JoJo)"
    );
  };
})();
