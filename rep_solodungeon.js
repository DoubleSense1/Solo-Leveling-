window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ 1/2 (v0.7.1):
// 1. КЛИКАБЕЛЬНАЯ РЕПУТАЦИЯ В ШАПКЕ + 7 УРОВНЕЙ РЕПУТАЦИИ
//    + СОЛО-ДОПУСК ВО ВРАТА НА ВЫСОКОМ УРОВНЕ РЕПУТАЦИИ
// 2. СРОЧНЫЕ ЗАДАНИЯ СИСТЕМЫ → ЛУТ-БОКСЫ (5% КЛЮЧ СОЛО-ДАНЖА)
// 3. СОЛО-ПОДЗЕМЕЛЬЯ (КОРОТКИЕ / СРЕДНИЕ / ОГРОМНЫЕ)
//    + 10% ШАНС НА 6 РАСТУЩИХ УНИКАЛЬНЫХ НАВЫКОВ УРОВНЯ «ПРИЗЫВА ТЕНИ»
//    ИЛИ 6 УНИКАЛЬНЫХ АРТЕФАКТОВ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.1";
}

// ==========================================
// 1. 7 УРОВНЕЙ РЕПУТАЦИИ И СОЛО-ДОПУСК ВО ВРАТА
// ==========================================
window.SL.data.reputationLevels = [
  {
    lvl: 1, minRep: 0, title: "Новичок Сеула", ico: "🌱",
    soloMaxRank: "E", bonusGoldPct: 0,
    desc: "Тебя почти никто не знает. В одиночку Ассоциация пускает только в E-врата."
  },
  {
    lvl: 2, minRep: 40, title: "Заметный Рейдер", ico: "⚔️",
    soloMaxRank: "E", bonusGoldPct: 4,
    desc: "Твоё имя мелькает в сводках районов (+4% Золота Системы)."
  },
  {
    lvl: 3, minRep: 100, title: "Имя на Слуху", ico: "🌟",
    soloMaxRank: "D", bonusGoldPct: 8,
    desc: "Ассоциация признала твой опыт: ОТКРЫТ СОЛО-ДОПУСК в D-врата! (+8% Золота)"
  },
  {
    lvl: 4, minRep: 200, title: "Признанный Мастер", ico: "🔥",
    soloMaxRank: "C", bonusGoldPct: 12,
    desc: "Гильдии уважают твою силу: ОТКРЫТ СОЛО-ДОПУСК во Врата до C-ранга! (+12% Золота)"
  },
  {
    lvl: 5, minRep: 350, title: "Элита Кореи", ico: "💎",
    soloMaxRank: "B", bonusGoldPct: 16,
    desc: "Твоё имя знают по всей стране: ОТКРЫТ СОЛО-ДОПУСК во Врата до B-ранга! (+16% Золота)"
  },
  {
    lvl: 6, minRep: 550, title: "Живая Легенда", ico: "👑",
    soloMaxRank: "A", bonusGoldPct: 22,
    desc: "Даже топ-гильдии не спорят с тобой: ОТКРЫТ СОЛО-ДОПУСК во Врата до A-ранга! (+22% Золота)"
  },
  {
    lvl: 7, minRep: 850, title: "Абсолютный Авторитет", ico: "🌌",
    soloMaxRank: "SS", bonusGoldPct: 30,
    desc: "Весь мир знает твою мощь! ПОЛНЫЙ СОЛО-ДОПУСК: можешь входить в ЛЮБЫЕ Врата (вплоть до S и SS) в одиночку! (+30% Золота)"
  }
];

// ==========================================
// 2. 6 УНИКАЛЬНЫХ РАСТУЩИХ НАВЫКОВ (УРОВНЯ ПРИЗЫВА ТЕНИ, РОСТ УР.1 → УР.10!)
// ==========================================
window.SL.data.evolvingMythicSkills = [
  {
    id: "evo_boss_echo",
    name: "Эхо Побеждённых",
    rank: "SS", classKey: "mage", school: "Соло-Данж • Призыв Фантома Босса",
    type: "active", mpCost: 42, cd: 5, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, shadowShopRemoved: true,
    icon: "👑",
    desc: "Призывает Фантом сильнейшего поверженного тобой босса Врат (3–5 ходов): Фантом бьёт врага каждый ход и поглощает часть входящих атак! Растёт с твоими боями (Ур.1→10).",
    effect: { evoSpecial: "boss_echo" }
  },
  {
    id: "evo_mirror_twin",
    name: "Зеркальный Двойник",
    rank: "SS", classKey: "assassin", school: "Соло-Данж • Автономный Клон",
    type: "active", mpCost: 38, cd: 5, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, shadowShopRemoved: true,
    icon: "🪞",
    desc: "Создаёт боевого Двойника из чистой маны (3–6 ходов): Двойник ПОВТОРЯЕТ каждый твой удар и навык (45%→115% силы) и перехватывает 1 смертельный удар! Растёт (Ур.1→10).",
    effect: { evoSpecial: "mirror_twin" }
  },
  {
    id: "evo_chrono_seal",
    name: "Печать Хрономанта",
    rank: "SS", classKey: "healer", school: "Соло-Данж • Остановка Времени",
    type: "active", mpCost: 44, cd: 5, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, shadowShopRemoved: true,
    icon: "⏳",
    desc: "Останавливает время для врага (Оглушение + срыв ульты), сокращает КД всех твоих навыков, усиливает твой следующий урон (+40%→+120%) и возвращает потерянное HP! Растёт (Ур.1→10).",
    effect: { evoSpecial: "chrono_seal" }
  },
  {
    id: "evo_soul_devour",
    name: "Алтарь Поглощения Душ",
    rank: "SS", classKey: "warrior", school: "Соло-Данж • Вечная Жатва",
    type: "active", mpCost: 36, cd: 4, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, shadowShopRemoved: true,
    icon: "🩸",
    desc: "Чистый удар в обход брони + вампиризм (40%→85%). ПОГЛОЩАЕТ ДУШИ убитых врагов, НАВСЕГДА повышая твою атаку (+1% за 3 души) и maxHP! Растёт (Ур.1→10).",
    effect: { evoSpecial: "soul_devour" }
  },
  {
    id: "evo_thunder_domain",
    name: "Домен Громового Монарха",
    rank: "SS", classKey: "ranger", school: "Соло-Данж • Поле Молний",
    type: "active", mpCost: 45, cd: 5, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, shadowShopRemoved: true,
    icon: "⚡",
    desc: "Разворачивает Громовой Домен на 4–6 ходов: каждый ход молнии автоматически выжигают врага и ВСЮ ОРДУ (×2.5→×5.0 AOE!), ломают Стойку и могут оглушать! Растёт (Ур.1→10).",
    effect: { evoSpecial: "thunder_domain" }
  },
  {
    id: "evo_void_devourer",
    name: "Разлом Пожирателя",
    rank: "SS", classKey: "tank", school: "Соло-Данж • Чёрная Дыра",
    type: "active", mpCost: 40, cd: 4, minLevel: 1, minKarma: -100, maxKarma: 100,
    costGold: 0, isSoloMythic: true, shadowShopRemoved: true,
    icon: "🌌",
    desc: "Открывает пространственный разлом: срезает 10%→22% HP врага, поглощает 80%→95% следующей атаки (включая ульту босса!) и ОТРАЖАЕТ ×2.2→×4.0 урона обратно! Растёт (Ур.1→10).",
    effect: { evoSpecial: "void_devourer" }
  }
];

// ==========================================
// 3. 6 УНИКАЛЬНЫХ АРТЕФАКТОВ СОЛО-ПОДЗЕМЕЛИЙ
// ==========================================
window.SL.data.soloDungeonArtifacts = [
  { id: "sart_infinite_ring",  rank: "SS", slot: "ring",   name: "Кольцо Бесконечного Роста",  price: 0, isSoloRelic: true, mods: { atkPct: 16, hpPct: 14, goldPct: 18 }, desc: "Реликвия Соло-Данжа: +16% урона, +14% HP, +18% Золота + растёт на +1% урона за каждый твой Уровень!" },
  { id: "sart_rift_heart",     rank: "SS", slot: "amulet", name: "Амулет Сердца Разлома",      price: 0, isSoloRelic: true, mods: { hpPct: 22, mpPct: 26, def: 28 },      desc: "Реликвия Соло-Данжа: +22% HP, +26% MP, +28 защиты + регенерация +5% HP и +8% MP каждый ход боя!" },
  { id: "sart_second_monarch", rank: "SS", slot: "rune",   name: "Руна Второго Монарха",       price: 0, isSoloRelic: true, mods: { atkPct: 28, magicPct: 28, crit: 18, dodge: 12 }, desc: "Реликвия Соло-Данжа: +28% физ. урона и магии, +18% крита, +12% уворота!" },
  { id: "sart_chrono_signet",  rank: "SS", slot: "ring",   name: "Перстень Повелителя Времени",price: 0, isSoloRelic: true, mods: { crit: 22, dodge: 15, per: 6 },        desc: "Реликвия Соло-Данжа: +22% крита, +15% уворота, +6 Восприятия, 25% шанс сбросить КД навыка каждый ход!" },
  { id: "sart_crimson_harvest",rank: "SS", slot: "amulet", name: "Кулон Багровой Жатвы",       price: 0, isSoloRelic: true, mods: { atkPct: 24, lifesteal: 0.14, injRes: 100 }, desc: "Реликвия Соло-Данжа: +24% урона, +14% вампиризма и 100% иммунитет к боевым травмам!" },
  { id: "sart_architect_core", rank: "SS", slot: "rune",   name: "Ядро Архитектора",           price: 0, isSoloRelic: true, mods: { magicPct: 32, mpPct: 35, goldPct: 30 }, desc: "Реликвия Соло-Данжа: +32% магии, +35% MP, +30% Золота и +20% опыта с монстров!" }
];

// ==========================================
// 4. ТЕМЫ СОЛО-ПОДЗЕМЕЛИЙ И СРОЧНЫЕ ЗАДАНИЯ СИСТЕМЫ
// ==========================================
window.SL.data.soloDungeonThemes = [
  { id: "sd_metro",     ico: "🚇", name: "Забытая Станция Хапчжон",  boss: "Синий Ликан-Альфа Хапчжона",     mobs: ["Стальной Ликан", "Туннельный Гуль", "Кровавый Пёс Метро"] },
  { id: "sd_tower",     ico: "🔥", name: "Башня Белого Пламени",     boss: "Эхо Короля Демонов Барана",      mobs: ["Адский Рыцарь", "Огненный Цербер", "Демон-Инквизитор"] },
  { id: "sd_chrono",    ico: "⏳", name: "Цитадель Хрономанта",       boss: "Хранитель Разбитых Часов",       mobs: ["Часовой Голем", "Хроно-Фантом", "Маятниковый Страж"] },
  { id: "sd_mirror",    ico: "🪞", name: "Зеркальный Лабиринт",      boss: "Тёмное Отражение Игрока",        mobs: ["Осколочный Ассасин", "Зеркальный Рыцарь", "Призрачный Двойник"] },
  { id: "sd_kertenon",  ico: "🏛️", name: "Тайный Зал Картенона",      boss: "Оживший Архонт Статуй",          mobs: ["Мраморный Палач", "Рунный Хранитель", "Каменный Берсерк"] },
  { id: "sd_storm",     ico: "⚡", name: "Грозовой Трон Архитектора", boss: "Владыка Молний Пустоты",        mobs: ["Громовой Драконид", "Элементаль Бури", "Валькирия Разлома"] }
];

window.SL.data.urgentSystemQuests = [
  { id: "uq_kills",  title: "Срочный приказ: Зачистка",        desc: "Уничтожь 4 монстров/орд в любых Вратах",        metric: "monsters", goal: 4 },
  { id: "uq_gate",   title: "Срочный приказ: Закрыть Разлом",  desc: "Полностью зачисти 1 любые Врата",               metric: "gates",    goal: 1 },
  { id: "uq_poise",  title: "Срочный приказ: Сокрушение",      desc: "Соверши 3 Пробития Стойки врага в боях",        metric: "poise",    goal: 3 },
  { id: "uq_arena",  title: "Срочный приказ: Проверка Силы",   desc: "Одержи 1 победу на Арене Гильдий",              metric: "arena",    goal: 1 },
  { id: "uq_stones", title: "Срочный приказ: Добыча Маны",     desc: "Сдай камни на бирже или добудь 5 маг. камней",  metric: "stones",   goal: 5 }
];

// ==========================================
// 5. ЯДРО РЕПУТАЦИИ, ЛУТ-БОКСОВ, СОЛО-ДАНЖЕЙ И РАСТУЩИХ НАВЫКОВ
// ==========================================
SL.core.repSolo = {
  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.systemLootboxes !== "number") s.systemLootboxes = 0;
    if (typeof s.lootboxesOpened !== "number") s.lootboxesOpened = 0;
    if (!Array.isArray(s.soloKeys)) s.soloKeys = []; // [{ id, rank, sizeId, sizeLabel, rooms, themeId, name }]
    if (!s.evolvingSkills || typeof s.evolvingSkills !== "object") s.evolvingSkills = {}; // { skillId: { level: 1..10, xp: 0, uses: 0 } }
    if (!Array.isArray(s.ownedSoloRelics)) s.ownedSoloRelics = [];
    if (typeof s.soulsDevoured !== "number") s.soulsDevoured = 0;
    if (!s.bestBossEcho || typeof s.bestBossEcho !== "object") s.bestBossEcho = null; // { name, rank, atk, hp }
    if (!s.urgentSystemQuest || typeof s.urgentSystemQuest !== "object") s.urgentSystemQuest = null;
    if (typeof s.lastUrgentDay !== "number") s.lastUrgentDay = 0;
    if (typeof s.soloDungeonsCleared !== "number") s.soloDungeonsCleared = 0;
  },

  // === УРОВНИ РЕПУТАЦИИ И СОЛО-ДОПУСК ===
  getRepLevelInfo: function(repOverride) {
    var s = SL.core.state.run;
    var r = typeof repOverride === "number" ? repOverride : (s ? (s.reputation || 0) : 0);
    var levels = SL.data.reputationLevels;
    var cur = levels[0], next = null;
    for (var i = 0; i < levels.length; i++) {
      if (r >= levels[i].minRep) {
        cur = levels[i];
        next = levels[i + 1] || null;
      }
    }
    return { cur: cur, next: next, rep: r };
  },

  canEnterGateSolo: function(gateRank) {
    if (gateRank === "E") return true;
    var info = this.getRepLevelInfo();
    var allowIdx = SL.core.state.getRankIndex(info.cur.soloMaxRank || "E");
    var gateIdx = SL.core.state.getRankIndex(gateRank || "E");
    return gateIdx <= allowIdx;
  },

  openReputationModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var info = this.getRepLevelInfo();
    var pct = info.next
      ? Math.max(0, Math.min(100, Math.round(((info.rep - info.cur.minRep) / Math.max(1, info.next.minRep - info.cur.minRep)) * 100)))
      : 100;

    var rows = SL.data.reputationLevels.map(function(lv) {
      var reached = info.rep >= lv.minRep;
      var isCur = lv.lvl === info.cur.lvl;
      return '<div class="card stack" style="gap:4px;' + (isCur ? "border-color:var(--gold);background:rgba(251,191,36,0.12);" : (reached ? "border-color:var(--success);opacity:0.82;" : "opacity:0.58;")) + '">' +
        '<div class="row-between"><b>' + lv.ico + ' Ур.' + lv.lvl + ' • ' + lv.title + '</b><span class="pill ' + (isCur ? "pill-gold" : (reached ? "" : "pill-danger")) + '">' + (reached ? "✔ " : "🔒 ") + 'Реп. ' + lv.minRep + '+</span></div>' +
        '<div class="txt-dim">' + lv.desc + '</div>' +
        '<div class="row-between" style="font-size:12px;"><span>Соло-допуск во Врата: <b class="txt-accent">до ' + lv.soloMaxRank + '-ранга</b></span><span class="txt-gold">Золото +' + lv.bonusGoldPct + '%</span></div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ★ УРОВНИ РЕПУТАЦИИ И СОЛО-ДОПУСК ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet stack" style="gap:6px;">' +
          '<div class="row-between"><b style="font-size:15px;">' + info.cur.ico + ' ' + info.cur.title + ' (Ур.' + info.cur.lvl + '/7)</b><span class="pill pill-gold">★ ' + info.rep + '</span></div>' +
          '<div class="txt-dim">Текущий Соло-Допуск: <b class="txt-accent">Врата E–' + info.cur.soloMaxRank + ' можно проходить в одиночку (1/1)!</b></div>' +
          (info.next ? '<div class="row-between" style="font-size:12px;"><span>До «' + info.next.title + '» (Соло ' + info.next.soloMaxRank + '):</span><b class="txt-gold">' + info.rep + ' / ' + info.next.minRep + '</b></div><div class="bar-wrap"><div class="bar-fill bar-poise" style="width:' + pct + '%"></div></div>' : '<div class="txt-success" style="font-weight:800;">👑 ДОСТИГНУТ МАКСИМАЛЬНЫЙ АВТОРИТЕТ — ВСЕ ВРАТА ДОСТУПНЫ СОЛО!</div>') +
        '</div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  },

  // === СРОЧНЫЕ ЗАДАНИЯ СИСТЕМЫ → ЛУТ-БОКСЫ ===
  rollUrgentQuest: function(s, force) {
    if (!s) s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (!force && s.urgentSystemQuest && !s.urgentSystemQuest.claimed) return;
    if (!force && s.lastUrgentDay === s.day) return;

    var tpl = SL.data.urgentSystemQuests[Math.floor(Math.random() * SL.data.urgentSystemQuests.length)];
    s.urgentSystemQuest = {
      id: tpl.id,
      title: tpl.title,
      desc: tpl.desc,
      metric: tpl.metric,
      goal: tpl.goal,
      progress: 0,
      claimed: false,
      day: s.day
    };
    s.lastUrgentDay = s.day;
    SL.core.state.addLog("sys", "⚡ СРОЧНОЕ ЗАДАНИЕ СИСТЕМЫ: «" + tpl.title + "» — " + tpl.desc + " (Награда: 🎁 Лут-бокс Системы)!");
  },

  progressUrgent: function(metric, amount) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var uq = s.urgentSystemQuest;
    if (!uq || uq.claimed || uq.metric !== metric) return;
    uq.progress = Math.min(uq.goal, (uq.progress || 0) + (amount || 1));
    if (uq.progress >= uq.goal) {
      SL.ui.toast("⚡ Срочное задание выполнено! Забери 🎁 Лут-бокс!", "gold");
    }
    SL.core.state.saveRun();
  },

  claimUrgentQuest: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var uq = s.urgentSystemQuest;
    if (!uq || uq.claimed || uq.progress < uq.goal) {
      SL.ui.toast("Срочное задание ещё не выполнено!", "warn");
      return;
    }
    uq.claimed = true;
    s.systemLootboxes += 1;
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var bonusG = 30 + rIdx * 40;
    s.gold += bonusG;
    SL.core.state.addLog("sys", "🎁 СРОЧНОЕ ЗАДАНИЕ ЗАКРЫТО! Получен 1 Лут-бокс Системы (+ " + bonusG + " 🪙)!");
    SL.ui.spawnFloatText("+1 🎁 ЛУТ-БОКС!", "#fbbf24");
    SL.core.state.saveRun();
    this.openSoloHubModal();
    SL.ui.render();
  },

  // === ОТКРЫТИЕ ЛУТ-БОКСА СИСТЕМЫ (5% КЛЮЧ СОЛО-ДАНЖА, 95% ЗОЛОТО / ВОНЫ / РАСХОДНИК) ===
  generateSoloKey: function(s) {
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var rank = s.rank || "E";
    var sizeRoll = Math.random();
    var sizeCfg;
    if (sizeRoll < 0.36) {
      sizeCfg = { sizeId: "short", sizeLabel: "Короткий (4–5 залов)", rooms: 4 + Math.floor(Math.random() * 2), minis: [], lootMult: 1.0 };
    } else if (sizeRoll < 0.74) {
      var rMid = 8 + Math.floor(Math.random() * 3);
      sizeCfg = { sizeId: "medium", sizeLabel: "Средний (" + rMid + " залов)", rooms: rMid, minis: [Math.floor(rMid / 2)], lootMult: 1.35 };
    } else {
      var rBig = 14 + Math.floor(Math.random() * 5);
      sizeCfg = { sizeId: "huge", sizeLabel: "Огромный (" + rBig + " залов)", rooms: rBig, minis: [Math.floor(rBig * 0.35), Math.floor(rBig * 0.70)], lootMult: 1.85 };
    }
    var theme = SL.data.soloDungeonThemes[Math.floor(Math.random() * SL.data.soloDungeonThemes.length)];
    return {
      id: "skey_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      rank: rank,
      sizeId: sizeCfg.sizeId,
      sizeLabel: sizeCfg.sizeLabel,
      rooms: sizeCfg.rooms,
      minibossRooms: sizeCfg.minis,
      lootMult: sizeCfg.lootMult,
      themeId: theme.id,
      themeIco: theme.ico,
      themeName: theme.name
    };
  },

  openLootbox: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.systemLootboxes <= 0) {
      SL.ui.toast("У тебя нет Лут-боксов Системы! Выполняй Срочные задания.", "warn");
      return;
    }
    s.systemLootboxes -= 1;
    s.lootboxesOpened += 1;

    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var roll = Math.random();
    var resHtml = "";

    // 5% ШАНС — КЛЮЧ ДЛЯ СОЛО-ПОДЗЕМЕЛЬЯ СИСТЕМЫ!
    if (roll < 0.05) {
      var key = this.generateSoloKey(s);
      s.soloKeys.push(key);
      SL.core.state.addLog("sys", "🗝 РЕДЧАЙШИЙ ДРОП (5%)! Из Лут-бокса выпал Ключ Соло-Данжа: " + key.themeIco + " «" + key.themeName + "» [" + key.rank + ", " + key.sizeLabel + "]!");
      SL.ui.spawnFloatText("🗝 КЛЮЧ СОЛО-ДАНЖА!", "#c084fc");
      resHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
        '<div style="font-size:30px;">🗝✨</div>' +
        '<b class="txt-gold" style="font-size:16px;">КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ (5%!)</b>' +
        '<div style="margin-top:6px;">' + key.themeIco + ' <b>' + key.themeName + '</b> [' + key.rank + '-ранг]</div>' +
        '<div class="txt-dim">' + key.sizeLabel + ' • 10% шанс на Уникальный Растущий Навык или Артефакт!</div>' +
      '</div>';
    } else if (roll < 0.55) {
      // Небольшое количество Золота Системы
      var gAmt = Math.round((25 + rIdx * 45) * (0.75 + Math.random() * 0.55));
      s.gold += gAmt;
      SL.core.state.addLog("good", "🎁 Лут-бокс Системы: +" + gAmt + " 🪙 Золота Системы.");
      SL.ui.spawnFloatText("+" + gAmt + " 🪙", "#fbbf24");
      resHtml = '<div class="card" style="text-align:center;"><div style="font-size:26px;">🪙</div><b class="txt-gold">+' + gAmt.toLocaleString("ru-RU") + ' Золота Системы</b><div class="txt-dim">Скромный приз Системы (шанс Ключа: 5%).</div></div>';
    } else if (roll < 0.90) {
      // Небольшое количество Вон
      var wAmt = Math.round(((18000 + rIdx * 32000) * (0.75 + Math.random() * 0.55)) / 1000) * 1000;
      s.won += wAmt;
      SL.core.state.addLog("good", "🎁 Лут-бокс Системы: +" + wAmt.toLocaleString("ru-RU") + " ₩.");
      SL.ui.spawnFloatText("+" + Math.round(wAmt / 1000) + "к ₩", "#10b981");
      resHtml = '<div class="card" style="text-align:center;"><div style="font-size:26px;">💵</div><b class="txt-success">+' + wAmt.toLocaleString("ru-RU") + ' ₩</b><div class="txt-dim">Денежный грант Системы (шанс Ключа: 5%).</div></div>';
    } else {
      // Зелье / Маг. камни
      var stAmt = 1 + Math.floor(rIdx * 0.8);
      s.stones += stAmt;
      s.inventory.p_hp_small = (s.inventory.p_hp_small || 0) + 1;
      SL.core.state.addLog("good", "🎁 Лут-бокс Системы: +" + stAmt + " маг. камн. и Зелье крови.");
      resHtml = '<div class="card" style="text-align:center;"><div style="font-size:26px;">🧪💎</div><b class="txt-accent">+' + stAmt + ' маг. камн. + Зелье крови</b></div>';
    }

    SL.core.state.saveRun();
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎁 ЛУТ-БОКС СИСТЕМЫ ОТКРЫТ ]</span></div>' +
        resHtml +
        (s.systemLootboxes > 0
          ? '<button class="btn btn-gold" onclick="SL.core.repSolo.openLootbox()">🎁 Открыть ещё (осталось ' + s.systemLootboxes + ')</button>'
          : '') +
        '<button class="btn btn-primary" onclick="SL.core.repSolo.openSoloHubModal()">Вернуться к Соло-Данжам</button>' +
      '</div>'
    );
    SL.ui.render();
  },

  // === ВХОД В СОЛО-ПОДЗЕМЕЛЬЕ ПО КЛЮЧУ (СТРОГО 1/1!) ===
  enterSoloDungeon: function(keyId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.currentGate) { SL.ui.toast("Ты уже внутри Врат!", "danger"); return; }
    if (s.fatigue >= 90) { SL.ui.toast("Слишком устал для Соло-Подземелья!", "danger"); return; }

    var kIdx = s.soloKeys.findIndex(function(k) { return k.id === keyId; });
    if (kIdx === -1) return;
    var key = s.soloKeys.splice(kIdx, 1)[0];
    var theme = SL.data.soloDungeonThemes.find(function(t) { return t.id === key.themeId; }) || SL.data.soloDungeonThemes[0];

    s.currentGate = {
      id: "solo_inst_" + Date.now(),
      isSoloInstance: true,
      soloThemeId: theme.id,
      soloThemeIco: theme.ico,
      soloThemeName: theme.name,
      soloSizeId: key.sizeId,
      soloSizeLabel: key.sizeLabel,
      soloLootMult: key.lootMult || 1.0,
      rank: key.rank,
      district: "🗝 СОЛО: " + theme.name,
      room: 1,
      roomsTotal: key.rooms,
      minibossRooms: (key.minibossRooms || []).slice(),
      isRed: false,
      raidSquad: [], // СТРОГО ОДИН!
      lootGold: 0,
      lootStones: 0,
      roomText: theme.ico + " <b>СОЛО-ПОДЗЕМЕЛЬЕ СИСТЕМЫ: «" + theme.name + "»!</b><br>" +
        "Масштаб: <b>" + key.sizeLabel + "</b> • Вход строго 1/1.<br>" +
        "<span class=\"txt-gold\">Босс в финальном зале имеет 10% шанс выронить Уникальный Растущий Навык или Реликвию!</span>"
    };

    SL.core.state.screen = "gate";
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🗝 ВХОД В СОЛО-ПОДЗЕМЕЛЬЕ: " + theme.ico + " «" + theme.name + "» [" + key.rank + ", " + key.sizeLabel + "]!");
    SL.ui.closeModal();
    SL.core.state.saveRun();
    SL.ui.render();
  },

  buildSoloEnemy: function(g, tier) {
    var theme = SL.data.soloDungeonThemes.find(function(t) { return t.id === g.soloThemeId; }) || SL.data.soloDungeonThemes[0];
    var sc = (SL.core.dungeons && SL.core.dungeons.RANK_SCALES[g.rank]) ? SL.core.dungeons.RANK_SCALES[g.rank] : { mobHp: 70, mobAtk: 14, mobDef: 4, mobGold: 28, mobExp: 35, mobSt: 2, mbHp: 210, mbAtk: 24, mbDef: 8, bHp: 320, bAtk: 28, bDef: 11, bGold: 110, bExp: 120, bSt: 7 };
    var mult = g.soloLootMult || 1.0;

    if (tier === "boss") {
      return {
        id: "solo_boss_" + theme.id, isBoss: true, isSoloBoss: true,
        name: "👑 " + theme.boss, rank: g.rank,
        hp: Math.round(sc.bHp * 1.15), atk: Math.round(sc.bAtk * 1.05), def: sc.bDef,
        crit: 18, gold: Math.round(sc.bGold * 1.45 * mult), exp: Math.round(sc.bExp * 1.4 * mult),
        stones: Math.max(3, Math.round(sc.bSt * 1.3 * mult)),
        telegraph: theme.boss + " накапливает запретную силу Соло-Подземелья!",
        specialMult: 2.15, bleedChance: 30, injuryChance: 35
      };
    }
    if (tier === "miniboss") {
      var mName = theme.mobs[Math.floor(Math.random() * theme.mobs.length)];
      return {
        id: "solo_mb_" + Date.now(), isMiniboss: true,
        name: "Страж Зала: " + mName + " [ПРЕДБОСС]", rank: g.rank,
        hp: Math.round(sc.mbHp * 1.05), atk: sc.mbAtk, def: sc.mbDef,
        crit: 15, gold: Math.round(sc.mobGold * 2.8 * mult), exp: Math.round(sc.mobExp * 2.5 * mult),
        stones: Math.max(2, Math.round(sc.mobSt * 2.4 * mult)),
        telegraph: "Страж Соло-Зала готовит сокрушающий удар!",
        specialMult: 1.95, bleedChance: 22, injuryChance: 25
      };
    }
    var rName = theme.mobs[Math.floor(Math.random() * theme.mobs.length)];
    return {
      id: "solo_mob_" + Date.now(),
      name: rName, rank: g.rank,
      hp: Math.round(sc.mobHp * 1.05), atk: sc.mobAtk, def: sc.mobDef,
      crit: 12, gold: Math.round(sc.mobGold * 1.25 * mult), exp: Math.round(sc.mobExp * 1.2 * mult),
      stones: Math.max(1, Math.round(sc.mobSt * 1.2 * mult)),
      telegraph: rName + " бросается в яростную атаку!",
      specialMult: 1.65, bleedChance: 15, injuryChance: 15
    };
  },

  // === РОЗЫГРЫШ НАГРАДЫ ФИНАЛЬНОГО БОССА СОЛО-ПОДЗЕМЕЛЬЯ (10% УНИКАЛЬНЫЙ НАВЫК / АРТЕФАКТ, 90% ОБЫЧНЫЕ НАГРАДЫ) ===
  grantSoloDungeonBossDrop: function(s, g) {
    this.ensureFields(s);
    s.soloDungeonsCleared += 1;
    var rIdx = SL.core.state.getRankIndex((g && g.rank) || s.rank || "E");
    var sizeMult = (g && g.soloLootMult) ? g.soloLootMult : 1.0;

    var unownedSkills = SL.data.evolvingMythicSkills.filter(function(sk) { return s.ownedSkills.indexOf(sk.id) === -1; });
    var unownedRelics = SL.data.soloDungeonArtifacts.filter(function(ar) { return s.ownedSoloRelics.indexOf(ar.id) === -1; });
    var hasMythicPool = (unownedSkills.length > 0 || unownedRelics.length > 0);

    var dropRoll = Math.random();
    var titleMsg = "";
    var detailHtml = "";

    // 10% ШАНС НА НЕВЕРОЯТНЫЙ РАСТУЩИЙ НАВЫК ИЛИ УНИКАЛЬНЫЙ АРТЕФАКТ!
    if (dropRoll < 0.10 && hasMythicPool) {
      var pickSkill = unownedSkills.length > 0 && (unownedRelics.length === 0 || Math.random() < 0.55);
      if (pickSkill) {
        var sk = unownedSkills[Math.floor(Math.random() * unownedSkills.length)];
        s.ownedSkills.push(sk.id);
        s.evolvingSkills[sk.id] = { level: 1, xp: 0, uses: 0 };
        var lim = SL.core.state.getSkillLimit(s.level);
        if (s.equippedSkills.length < lim) s.equippedSkills.push(sk.id);
        SL.core.state.recalcDerived(false);
        titleMsg = "👑 МИФИЧЕСКИЙ ДРОП (10%)! РАСТУЩИЙ НАВЫК!";
        detailHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
          '<div style="font-size:32px;">' + sk.icon + '</div>' +
          '<b class="txt-gold" style="font-size:16px;">[' + sk.name + ' • Ур.1/10]</b>' +
          '<div style="margin-top:5px;">' + sk.desc + '</div>' +
          '<div class="txt-success" style="margin-top:6px;font-weight:800;">Этот навык будет РАСТИ вместе с тобой (до Ур.10) при использовании в боях!</div>' +
        '</div>';
        SL.core.state.addLog("sys", "👑 СОЛО-ДАНЖ (10% ДРОП): Получен Уникальный Растущий Навык «" + sk.name + "»!");
      } else {
        var art = unownedRelics[Math.floor(Math.random() * unownedRelics.length)];
        s.ownedSoloRelics.push(art.id);
        if (art.slot === "ring") s.ringId = art.id;
        else if (art.slot === "amulet") s.amuletId = art.id;
        else s.runeId = art.id;
        SL.core.state.recalcDerived(false);
        titleMsg = "💎 МИФИЧЕСКИЙ ДРОП (10%)! УНИКАЛЬНЫЙ АРТЕФАКТ!";
        detailHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
          '<div style="font-size:32px;">💎✨</div>' +
          '<b class="txt-gold" style="font-size:16px;">' + art.name + ' [SS • Авто-надет!]</b>' +
          '<div style="margin-top:5px;">' + art.desc + '</div>' +
        '</div>';
        SL.core.state.addLog("sys", "💎 СОЛО-ДАНЖ (10% ДРОП): Получен Уникальный Артефакт «" + art.name + "»!");
      }
    } else {
      // 90% ШАНС — ПОЛЕЗНЫЕ ОБЫЧНЫЕ НАГРАДЫ СОЛО-ПОДЗЕМЕЛЬЯ
      var normRoll = Math.random();
      titleMsg = "🏆 СОЛО-ПОДЗЕМЕЛЬЕ ЗАЧИЩЕНО!";
      if (normRoll < 0.35) {
        var gB = Math.round((85 + rIdx * 120) * sizeMult);
        var stB = Math.max(2, Math.round((4 + rIdx * 3) * sizeMult));
        s.gold += gB; s.stones += stB;
        detailHtml = '<div class="card" style="text-align:center;"><b>Добыча босса:</b><br><span class="txt-gold">+' + gB.toLocaleString("ru-RU") + ' 🪙 Золота</span> и <span class="txt-accent">+' + stB + ' маг. камн.</span><div class="txt-dim" style="margin-top:4px;">(Шанс мифического навыка/артефакта: 10%)</div></div>';
        SL.core.state.addLog("good", "🏆 Соло-Подземелье зачищено: +" + gB + " 🪙, +" + stB + " камн.");
      } else if (normRoll < 0.70) {
        s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 2;
        s.inventory.p_mp_small = (s.inventory.p_mp_small || 0) + 2;
        s.inventory.p_teleport = (s.inventory.p_teleport || 0) + 1;
        var wB = Math.round(((45000 + rIdx * 85000) * sizeMult) / 1000) * 1000;
        s.won += wB;
        detailHtml = '<div class="card" style="text-align:center;"><b>Сундук припасов:</b><br>+2 Больших зелья крови, +2 Зелья маны, +1 Камень Возврата и <span class="txt-success">+' + wB.toLocaleString("ru-RU") + ' ₩</span>!</div>';
        SL.core.state.addLog("good", "🏆 Соло-Подземелье зачищено: набор зелий, Камень Возврата и +" + wB.toLocaleString("ru-RU") + " ₩.");
      } else {
        s.statPoints += 1;
        var gC = Math.round((60 + rIdx * 90) * sizeMult);
        s.gold += gC;
        detailHtml = '<div class="card" style="text-align:center;"><b>Кристалл Озарения:</b><br><span class="txt-gold">+1 свободное очко характеристик</span> и +' + gC + ' 🪙!</div>';
        SL.core.state.addLog("sys", "🏆 Соло-Подземелье зачищено: +1 очко статов и +" + gC + " 🪙!");
      }
    }

    SL.core.state.saveRun();
    setTimeout(function() {
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ ' + titleMsg + ' ]</span></div>' +
          detailHtml +
          '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Забрать награду</button>' +
        '</div>'
      );
    }, 120);
  },

  // === РОСТ УНИКАЛЬНЫХ НАВЫКОВ (УР. 1 → УР. 10) ===
  getEvoLevel: function(skillId) {
    var s = SL.core.state.run;
    if (!s || !s.evolvingSkills || !s.evolvingSkills[skillId]) return 1;
    return Math.max(1, Math.min(10, s.evolvingSkills[skillId].level || 1));
  },

  addEvoXp: function(skillId, xpAmt) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (!s.evolvingSkills[skillId]) s.evolvingSkills[skillId] = { level: 1, xp: 0, uses: 0 };
    var st = s.evolvingSkills[skillId];
    st.uses = (st.uses || 0) + 1;
    if (st.level >= 10) return;
    st.xp += (xpAmt || 25);
    var req = st.level * 100;
    if (st.xp >= req && st.level < 10) {
      st.xp -= req;
      st.level += 1;
      var sk = SL.data.evolvingMythicSkills.find(function(x) { return x.id === skillId; });
      SL.core.state.addLog("sys", "👑 РОСТ МИФИЧЕСКОГО НАВЫКА! «" + (sk ? sk.name : skillId) + "» вырос до Уровня " + st.level + "/10!");
      SL.ui.toast("👑 " + (sk ? sk.name : "Навык") + " → Ур." + st.level + "/10!", "gold");
    }
  },

  // === ХАБ СОЛО-ДАНЖЕЙ, ЛУТ-БОКСОВ И СРОЧНЫХ ЗАДАНИЙ ===
  openSoloHubModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (!s.urgentSystemQuest) this.rollUrgentQuest(s, true);

    var uq = s.urgentSystemQuest;
    var uqReady = uq && !uq.claimed && uq.progress >= uq.goal;
    var uqHtml = uq
      ? '<div class="card stack" style="border-color:' + (uqReady ? "var(--gold)" : "var(--accent)") + ';">' +
          '<div class="row-between"><b>⚡ ' + uq.title + '</b><span class="pill ' + (uqReady ? "pill-gold" : "") + '">' + (uq.claimed ? "✔ Получено" : uq.progress + "/" + uq.goal) + '</span></div>' +
          '<div class="txt-dim">' + uq.desc + ' → <b>🎁 Лут-бокс Системы</b></div>' +
          (uqReady
            ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.repSolo.claimUrgentQuest()">🎁 Забрать Лут-бокс Системы!</button>'
            : (uq.claimed ? '<div class="txt-success" style="font-size:12px;">✔ Выполнено сегодня! Новое срочное задание появится завтра.</div>' : '')) +
        '</div>'
      : '';

    var keyRows = !s.soloKeys.length
      ? '<div class="card txt-dim">Ключей Соло-Подземелий пока нет. Выбивай их из 🎁 Лут-боксов Системы (шанс 5%)!</div>'
      : s.soloKeys.map(function(k) {
        return '<div class="card stack" style="border-color:var(--violet);">' +
          '<div class="row-between"><b>' + k.themeIco + ' ' + k.themeName + '</b><span class="rank-badge rank-' + k.rank + '">' + k.rank + '</span></div>' +
          '<div class="txt-dim">Масштаб: <b>' + k.sizeLabel + '</b> • Режим: строго <b>СОЛО (1/1)</b></div>' +
          '<button class="btn btn-violet" onclick="SL.core.repSolo.enterSoloDungeon(\'' + k.id + '\')">🗝 ОТКРЫТЬ И ВОЙТИ СОЛО (1/1)</button>' +
        '</div>';
      }).join("");

    var ownedEvos = SL.data.evolvingMythicSkills.filter(function(sk) { return s.ownedSkills.indexOf(sk.id) !== -1; });
    var evoHtml = !ownedEvos.length
      ? '<div class="txt-dim" style="font-size:12px;">Уникальных растущих навыков: 0/6 • Реликвий: ' + s.ownedSoloRelics.length + '/6 (шанс 10% с босса Соло-Данжа).</div>'
      : ownedEvos.map(function(sk) {
        var st = s.evolvingSkills[sk.id] || { level: 1, xp: 0 };
        var req = st.level * 100;
        return '<div class="card card-violet" style="padding:8px 10px;">' +
          '<div class="row-between"><b>' + sk.icon + ' ' + sk.name + '</b><span class="pill pill-gold">Ур.' + st.level + '/10' + (st.level < 10 ? ' (' + st.xp + '/' + req + ')' : ' MAX') + '</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + sk.desc + '</div></div>';
      }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 🗝 СОЛО-ПОДЗЕМЕЛЬЯ И ЛУТ-БОКСЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        uqHtml +
        '<div class="card row-between" style="border-color:var(--gold);">' +
          '<div><b>🎁 Лут-боксы Системы: ' + s.systemLootboxes + '</b><div class="txt-dim">Золото/Воны + 5% Ключ Соло-Данжа</div></div>' +
          '<button class="btn btn-gold" style="width:auto;min-width:110px;" ' + (s.systemLootboxes <= 0 ? "disabled" : "") + ' onclick="SL.core.repSolo.openLootbox()">Открыть</button>' +
        '</div>' +
        '<div class="sys-title"><span>🗝 Ключи Соло-Подземелий (' + s.soloKeys.length + ')</span></div>' +
        '<div class="stack">' + keyRows + '</div>' +
        '<div class="sys-title"><span>👑 Твои Растущие Навыки (' + ownedEvos.length + '/6) и Реликвии (' + s.ownedSoloRelics.length + '/6)</span></div>' +
        '<div class="stack">' + evoHtml + '</div>' +
        (s.soulsDevoured > 0 ? '<div class="txt-danger" style="font-size:12px;">🩸 Поглощено душ Алтарём: <b>' + s.soulsDevoured + '</b> (+' + Math.floor(s.soulsDevoured / 3) + '% урона навсегда)</div>' : '') +
        (s.bestBossEcho ? '<div class="txt-accent" style="font-size:12px;">👑 Сильнейшее Эхо Босса: <b>' + s.bestBossEcho.name + '</b> [' + s.bestBossEcho.rank + ']</div>' : '') +
      '</div>'
    );
  }
};

// ==========================================
// 6. РЕГИСТРАЦИЯ НАВЫКОВ/АРТЕФАКТОВ И ИНТЕГРАЦИЯ В ДВИЖОК (v0.7.1)
// ==========================================
(function() {
  // 1. Регистрируем 6 мифических растущих навыков в SL.data.skills и 6 реликвий в getAllArtifacts!
  if (!Array.isArray(SL.data.skills)) SL.data.skills = [];
  SL.data.evolvingMythicSkills.forEach(function(sk) {
    if (!SL.data.skills.some(function(x) { return x.id === sk.id; })) {
      SL.data.skills.push(sk);
    }
  });

  var origAllArt = SL.core.state.getAllArtifacts;
  SL.core.state.getAllArtifacts = function() {
    return origAllArt.call(this).concat(SL.data.soloDungeonArtifacts || []);
  };

  // 2. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.repSolo.ensureFields(s);
    s.version = "0.7.1";
    return s;
  };

  // 3. СОЛО-ДОПУСК ВО ВРАТА ПО УРОВНЮ РЕПУТАЦИИ!
  if (SL.core.raid && SL.core.raid.getGateConfig) {
    var origGetCfg = SL.core.raid.getGateConfig;
    SL.core.raid.getGateConfig = function(rank) {
      var base = origGetCfg.call(this, rank);
      var copy = Object.assign({}, base);
      if (SL.core.repSolo.canEnterGateSolo(rank)) {
        copy.soloAllowed = true;
        copy.minTeam = 1;
      }
      return copy;
    };
  }

  // 4. Пассивные бонусы Репутации, Поглощённых душ и Растущего Кольца!
  var origPass = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass.call(this);
    var s = this.run;
    if (!s) return p;
    SL.core.repSolo.ensureFields(s);
    var rInfo = SL.core.repSolo.getRepLevelInfo();
    if (rInfo.cur.bonusGoldPct) p.goldPct += rInfo.cur.bonusGoldPct;

    if (s.soulsDevoured > 0) {
      p.atkPct += Math.min(60, Math.floor(s.soulsDevoured / 3));
      p.magicPct += Math.min(60, Math.floor(s.soulsDevoured / 3));
    }
    if (s.ringId === "sart_infinite_ring") {
      var lvBonus = Math.min(50, s.level || 1);
      p.atkPct += lvBonus;
      p.magicPct += lvBonus;
    }
    return p;
  };

  // 5. Ежедневная выдача нового Срочного задания Системы
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.repSolo.rollUrgentQuest(s, false);
    }
  };

  // Бонус: если игрок также закрывает обычные срочные/ежедневные квесты в quests.js — шанс 35% доп. Лут-бокса!
  if (SL.core.quests && SL.core.quests.claim) {
    var origClaimQ = SL.core.quests.claim;
    SL.core.quests.claim = function(qId) {
      origClaimQ.call(this, qId);
      var s = SL.core.state.run;
      if (s && Math.random() < 0.35) {
        SL.core.repSolo.ensureFields(s);
        s.systemLootboxes += 1;
        SL.core.state.addLog("sys", "🎁 Бонус Системы за контракт: +1 Лут-бокс Системы!");
        SL.ui.toast("🎁 Бонус: +1 Лут-бокс Системы!", "gold");
        SL.core.state.saveRun();
      }
    };
  }

  // 6. ИССЛЕДОВАНИЕ ЗАЛОВ СОЛО-ПОДЗЕМЕЛЬЯ (exploreGateRoom)
  var origExplore = SL.core.world.exploreGateRoom;
  SL.core.world.exploreGateRoom = function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!g || !g.isSoloInstance) return origExplore.call(this);

    if (g.room >= g.roomsTotal) {
      SL.core.combat.start(SL.core.repSolo.buildSoloEnemy(g, "boss"), true);
      return;
    }
    if (Array.isArray(g.minibossRooms) && g.minibossRooms.indexOf(g.room) !== -1) {
      SL.core.combat.start(SL.core.repSolo.buildSoloEnemy(g, "miniboss"), false);
      return;
    }
    var roll = Math.random();
    if (roll < 0.68) {
      SL.core.combat.start(SL.core.repSolo.buildSoloEnemy(g, "mob"), false);
    } else if (roll < 0.88 && SL.core.dungeonEvents) {
      SL.core.dungeonEvents.trigger();
    } else {
      var stFind = Math.max(2, Math.round(3 * (g.soloLootMult || 1)));
      var gFind = Math.round(45 * (g.soloLootMult || 1));
      g.lootStones += stFind; g.lootGold += gFind;
      g.roomText = g.soloThemeIco + " Тайный алтарь Соло-Подземелья! Найдено +" + gFind + " 🪙 и +" + stFind + " маг. камн.";
      g.room += 1;
      SL.core.state.saveRun(); SL.ui.render();
    }
  };

  // 7. БОЕВАЯ МЕХАНИКА 6 УНИКАЛЬНЫХ РАСТУЩИХ НАВЫКОВ + РЕЛИКВИЙ!
  var origPlayerAct = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;

    if (action === "skill" && s && c && e) {
      var sk = SL.core.state.findSkill(skillId);
      if (sk && sk.effect && sk.effect.evoSpecial) {
        if ((c.cooldowns[skillId] || 0) > 0) { SL.ui.toast("Навык на перезарядке!", "danger"); return; }
        if (s.mp < sk.mpCost) { SL.ui.toast("Мало маны!", "danger"); return; }

        s.mp -= sk.mpCost;
        c.guarding = false; c.shieldPct = 0;
        if (sk.cd > 0) c.cooldowns[skillId] = sk.cd + 1;
        var lv = SL.core.repSolo.getEvoLevel(skillId);
        var sp = sk.effect.evoSpecial;
        SL.core.repSolo.addEvoXp(skillId, 30);

        if (sp === "boss_echo") {
          var echoTurns = 3 + Math.floor(lv / 4);
          var refName = (s.bestBossEcho && s.bestBossEcho.name) ? s.bestBossEcho.name : "Фантом Древнего Стража";
          var baseAtk = Math.max(25, Math.round((SL.core.state.getPowerRating() * 0.16) * (1.0 + lv * 0.18)));
          c.bossEcho = { name: refName, turns: echoTurns, atk: baseAtk, guardPct: Math.min(0.45, 0.20 + lv * 0.025) };
          var initHit = Math.round(baseAtk * 1.4);
          e.hp -= initHit;
          SL.ui.playSlash("violet"); SL.ui.triggerShake(); SL.ui.spawnFloatText("👑 ЭХО -" + initHit, "#c084fc");
          this.addCLog("sys", "👑 [Эхо Побеждённых Ур." + lv + "] Призван Фантом «" + refName + "» на " + echoTurns + " х.! Первый удар -" + initHit + " HP!");
        } else if (sp === "mirror_twin") {
          var twinTurns = 3 + Math.floor(lv / 3);
          var ratio = Math.min(1.15, 0.45 + (lv - 1) * 0.078);
          c.mirrorTwin = { turns: twinTurns, ratio: ratio, saveUsed: false };
          SL.ui.spawnFloatText("🪞 ДВОЙНИК (" + Math.round(ratio * 100) + "%)", "#38bdf8");
          this.addCLog("sys", "🪞 [Зеркальный Двойник Ур." + lv + "] Создан твой клон на " + twinTurns + " х. (повторяет каждый удар на " + Math.round(ratio * 100) + "% силы + спасает от смерти)!");
        } else if (sp === "chrono_seal") {
          if (c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130) { this.damagePoise(e, 160 + lv * 15); } else { e.stunned = true; e.charging = false; }
          Object.keys(c.cooldowns).forEach(function(k) {
            if (k !== skillId && c.cooldowns[k] > 0) c.cooldowns[k] = Math.max(0, c.cooldowns[k] - 2);
          });
          c.chronoAmpMult = 1.40 + (lv - 1) * 0.09;
          var rewindHp = Math.max(15, Math.floor(s.maxHp * (0.18 + lv * 0.03)));
          s.hp = Math.min(s.maxHp, s.hp + rewindHp);
          SL.ui.spawnFloatText("⏳ ВРЕМЯ ЗАСТЫЛО!", "#fbbf24");
          this.addCLog("sys", "⏳ [Печать Хрономанта Ур." + lv + "] Враг ЗАМОРОЖЕН, КД сокращены, +" + rewindHp + " HP, след. удар ×" + c.chronoAmpMult.toFixed(2) + "!");
        } else if (sp === "soul_devour") {
          var multS = 2.6 + (lv - 1) * 0.25;
          var rS = this.calcDamage({ dmgMult: multS, stat: "str", ignoreArmor: true });
          e.hp -= rS.dmg;
          var lsPct = Math.min(0.85, 0.40 + (lv - 1) * 0.05);
          var healS = Math.max(10, Math.floor(rS.dmg * lsPct));
          s.hp = Math.min(s.maxHp, s.hp + healS);
          c.usedSoulDevour = true;
          SL.ui.playSlash("red"); SL.ui.spawnFloatText("🩸 -" + rS.dmg, "#f43f5e");
          this.addCLog("sys", "🩸 [Алтарь Поглощения Ур." + lv + "] -" + rS.dmg + " чистого урона, +" + healS + " HP! (Души поглощаются при победе)");
        } else if (sp === "thunder_domain") {
          var dTurns = 4 + Math.floor(lv / 4);
          c.thunderDomain = { turns: dTurns, lv: lv };
          var bolt = this.calcDamage({ dmgMult: 1.9 + lv * 0.20, stat: "int", ignoreArmor: true });
          var boltDmg = e.isHorde ? Math.floor(bolt.dmg * (2.2 + lv * 0.22)) : bolt.dmg;
          e.hp -= boltDmg;
          this.damagePoise(e, 35 + lv * 5);
          SL.ui.playSlash("blue"); SL.ui.triggerShake(); SL.ui.spawnFloatText("⚡ -" + boltDmg, "#38bdf8");
          this.addCLog("sys", "⚡ [Домен Громового Монарха Ур." + lv + "] Поле молний на " + dTurns + " х.! Первый разряд -" + boltDmg + " HP!");
        } else if (sp === "void_devourer") {
          var isLateV = !!(c.isBoss || c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130);
          var pctCut = isLateV ? Math.min(0.045, 0.02 + (lv - 1) * 0.0028) : Math.min(0.20, 0.10 + (lv - 1) * 0.011);
          var vDmg = Math.max(25, Math.floor(e.hp * pctCut));
          e.hp -= vDmg;
          c.shieldPct = Math.max(c.shieldPct || 0, Math.min(0.75, 0.58 + (lv - 1) * 0.018));
          c.voidReflectMult = Math.min(1.6, 0.9 + (lv - 1) * 0.08);
          SL.ui.playSlash("violet"); SL.ui.spawnFloatText("🌌 -" + vDmg, "#c084fc");
          this.addCLog("sys", "🌌 [Разлом Пожирателя Ур." + lv + "] Срезано -" + vDmg + " HP! Поглощение " + Math.round(c.shieldPct * 100) + "% след. удара и отражение ×" + c.voidReflectMult.toFixed(1) + "!");
        }

        if (e.isHorde) this.syncHordeState(e);
        if (e.hp <= 0) { this.onVictory(); return; }
        if (c.mode === "gate" && this.alliesTurn) {
          this.alliesTurn();
          if (e.hp <= 0) { this.onVictory(); return; }
        }
        this.enemyTurn(false);
        return;
      }
    }

    // Обычные действия (attack / heavy / skill): если активен Зеркальный Двойник — дублируем урон!
    var hpEnemyBefore = (e && e.hp) ? e.hp : 0;
    origPlayerAct.call(this, action, skillId);
    if (s && s.combat && s.combat.enemy && s.combat.enemy.hp > 0 && s.combat.mirrorTwin && s.combat.mirrorTwin.turns > 0) {
      var dealt = Math.max(0, hpEnemyBefore - s.combat.enemy.hp);
      if (dealt > 0 && (action === "attack" || action === "heavy" || action === "skill")) {
        var twinHit = Math.max(5, Math.floor(dealt * s.combat.mirrorTwin.ratio));
        s.combat.enemy.hp -= twinHit;
        if (s.combat.enemy.isHorde) this.syncHordeState(s.combat.enemy);
        SL.ui.spawnFloatText("🪞 -" + twinHit, "#38bdf8");
        this.addCLog("sys", "🪞 Зеркальный Двойник повторил удар: -" + twinHit + " HP!");
        if (s.combat.enemy.hp <= 0) this.onVictory();
      }
    }
  };

  // Усиление удара от Печати Хрономанта (chronoAmpMult)
  var origCalcEvo = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalcEvo.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.chronoAmpMult && c.chronoAmpMult > 1) {
      out.dmg = Math.floor(out.dmg * c.chronoAmpMult);
      c.chronoAmpMult = 1;
    }
    return out;
  };

  // Защита Эха Босса, Отражение Разлома Пожирателя и спасение от Зеркального Двойника!
  var origHitEvo = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var adjM = mult || 1.0;
    if (c && c.bossEcho && c.bossEcho.turns > 0) {
      adjM *= (1 - (c.bossEcho.guardPct || 0.25));
    }
    origHitEvo.call(this, e, adjM, extraCounter, pass, armor, clothes);

    if (!s || !c || !e) return;

    if (c.voidReflectMult && e.hp > 0) {
      var vRefl = Math.max(20, Math.floor((e.atk || 25) * (mult || 1.0) * c.voidReflectMult));
      c.voidReflectMult = 0;
      e.hp -= vRefl;
      if (e.isHorde) this.syncHordeState(e);
      SL.ui.spawnFloatText("🌌 ОТРАЖЕНИЕ -" + vRefl, "#c084fc");
      this.addCLog("sys", "🌌 Разлом Пожирателя выплюнул атаку обратно: -" + vRefl + " HP!");
    }

    if (s.hp <= 0 && c.mirrorTwin && c.mirrorTwin.turns > 0 && !c.mirrorTwin.saveUsed) {
      c.mirrorTwin.saveUsed = true;
      c.mirrorTwin.turns = 0;
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.35));
      SL.ui.spawnFloatText("🪞 КЛОН ПРИНЯЛ УДАР!", "#38bdf8");
      this.addCLog("sys", "🪞 Зеркальный Двойник рассыпался, приняв смертельный удар вместо тебя (35% HP)!");
    }
  };

  // Ежеходовые эффекты Эха Босса, Громового Домена, Двойника и Реликвий Соло-Данжа!
  var origEnTurnEvo = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    origEnTurnEvo.call(this, extraCounter);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || e.hp <= 0 || SL.core.state.screen !== "combat") return;

    if (c.bossEcho && c.bossEcho.turns > 0) {
      c.bossEcho.turns -= 1;
      e.hp -= c.bossEcho.atk;
      if (e.isHorde) this.syncHordeState(e);
      this.addCLog("sys", "👑 Фантом «" + c.bossEcho.name + "» атаковал: -" + c.bossEcho.atk + " HP (ост. " + c.bossEcho.turns + " х.)!");
    }
    if (c.thunderDomain && c.thunderDomain.turns > 0 && e.hp > 0) {
      c.thunderDomain.turns -= 1;
      var lvT = c.thunderDomain.lv || 1;
      var rawT = this.calcDamage({ dmgMult: 1.3 + lvT * 0.14, stat: "int", ignoreArmor: true });
      var dT = e.isHorde ? Math.floor(rawT.dmg * (2.0 + lvT * 0.18)) : rawT.dmg;
      e.hp -= dT;
      this.damagePoise(e, 22 + lvT * 3);
      if (Math.random() < (0.18 + lvT * 0.02)) { e.stunned = true; e.charging = false; }
      if (e.isHorde) this.syncHordeState(e);
      this.addCLog("sys", "⚡ Громовой Домен ударил молниями: -" + dT + " HP" + (e.stunned ? " (СТАН!)" : "") + "!");
    }
    if (c.mirrorTwin && c.mirrorTwin.turns > 0) c.mirrorTwin.turns -= 1;

    // Реликвия «Амулет Сердца Разлома»: +5% HP и +8% MP каждый ход
    if (s.amuletId === "sart_rift_heart" && s.hp > 0) {
      s.hp = Math.min(s.maxHp, s.hp + Math.max(5, Math.floor(s.maxHp * 0.05)));
      s.mp = Math.min(s.maxMp, s.mp + Math.max(4, Math.floor(s.maxMp * 0.08)));
    }
    // Реликвия «Перстень Повелителя Времени»: 25% сброс случайного КД
    if (s.ringId === "sart_chrono_signet" && Math.random() < 0.25) {
      var cds = Object.keys(c.cooldowns || {}).filter(function(k) { return c.cooldowns[k] > 0; });
      if (cds.length) {
        c.cooldowns[cds[Math.floor(Math.random() * cds.length)]] = 0;
        this.addCLog("sys", "⏳ Перстень Времени сбросил КД одного навыка!");
      }
    }

    if (e.hp <= 0) this.onVictory();
  };

  // Прогресс Срочного задания + Запись Эха Босса + Поглощение Душ + Дроп Соло-Подземелья при победе!
  var origPoiseEvo = SL.core.combat.damagePoise;
  SL.core.combat.damagePoise = function(e, amount) {
    var broke = origPoiseEvo.call(this, e, amount);
    if (broke) SL.core.repSolo.progressUrgent("poise", 1);
    return broke;
  };

  var origVicEvo = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null, g = s ? s.currentGate : null;
    var wasGate = !!(c && c.mode === "gate");
    var wasBoss = !!(wasGate && c.isBoss);
    var wasSoloBoss = !!(wasBoss && g && g.isSoloInstance);
    var soloGateCopy = wasSoloBoss ? Object.assign({}, g) : null;
    var wasArena = !!(c && (c.mode === "guild_arena" || c.mode === "guild_tourney"));
    var usedDevour = !!(c && c.usedSoulDevour);
    var killedEnemySnap = (e && wasBoss) ? { name: e.name, rank: e.rank || "E", atk: e.atk || 25, hp: e.maxHp || 200 } : null;

    origVicEvo.call(this);

    if (!s) return;
    SL.core.repSolo.ensureFields(s);

    if (wasGate) SL.core.repSolo.progressUrgent("monsters", 1);
    if (wasBoss) SL.core.repSolo.progressUrgent("gates", 1);
    if (wasArena) SL.core.repSolo.progressUrgent("arena", 1);

    // Бонус опыта от Ядра Архитектора
    if (wasGate && s.runeId === "sart_architect_core") {
      s.exp += 20;
    }

    // Поглощение душ Алтарём
    if (usedDevour) {
      s.soulsDevoured += (wasBoss ? 3 : 1);
      SL.core.state.recalcDerived(false);
    }

    // Запись сильнейшего побеждённого босса в Эхо Побеждённых
    if (killedEnemySnap) {
      if (!s.bestBossEcho || (killedEnemySnap.hp || 0) >= (s.bestBossEcho.hp || 0)) {
        s.bestBossEcho = killedEnemySnap;
      }
    }

    // Пассивный рост опыта экипированных мифических навыков за победу
    (s.equippedSkills || []).forEach(function(skId) {
      if (skId.indexOf("evo_") === 0) SL.core.repSolo.addEvoXp(skId, wasBoss ? 40 : 12);
    });

    if (wasSoloBoss) {
      SL.core.repSolo.grantSoloDungeonBossDrop(s, soloGateCopy);
    }
    SL.core.state.saveRun();
  };

  var origSellSt = SL.ui.sellAllStones;
  SL.ui.sellAllStones = function() {
    var s = SL.core.state.run;
    var cnt = s ? s.stones : 0;
    origSellSt.call(this);
    if (cnt > 0) SL.core.repSolo.progressUrgent("stones", cnt);
  };

  // 8. ДЕЛАЕМ «★ Реп.XXX» В ШАПКЕ КЛИКАБЕЛЬНОЙ! + КНОПКА СОЛО-ДАНЖЕЙ ВО ВКЛАДКЕ 🌀 ВРАТА И 🏙 СЕУЛ!
  var origRenderRep = SL.ui.render;
  SL.ui.render = function() {
    origRenderRep.call(this);
    var curBar = document.querySelector(".hud-currencies");
    if (curBar && !curBar.dataset.repClickable) {
      var spans = curBar.querySelectorAll("span");
      for (var i = 0; i < spans.length; i++) {
        if (spans[i].textContent && spans[i].textContent.indexOf("Реп.") !== -1) {
          spans[i].style.cursor = "pointer";
          spans[i].style.padding = "2px 7px";
          spans[i].style.borderRadius = "8px";
          spans[i].style.background = "rgba(56,189,248,0.16)";
          spans[i].style.border = "1px solid rgba(56,189,248,0.45)";
          spans[i].title = "Уровни Репутации и Соло-Допуск";
          spans[i].onclick = function() { SL.core.repSolo.openReputationModal(); };
          curBar.dataset.repClickable = "1";
          break;
        }
      }
    }
  };

  // Показываем кнопку «🗝 Соло-Подземелья & 🎁 Лут-боксы» в 🌀 Врата + индикатор Соло-Допуска!
  var origTabGatesRep = SL.ui.tabGates;
  SL.ui.tabGates = function() {
    var html = origTabGatesRep.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.repSolo.ensureFields(s);
    var rInfo = SL.core.repSolo.getRepLevelInfo();
    var uq = s.urgentSystemQuest;
    var uqReady = uq && !uq.claimed && uq.progress >= uq.goal;

    var soloBar =
      '<div class="action-tile-grid">' +
        '<button class="action-tile ' + (s.soloKeys.length > 0 || s.systemLootboxes > 0 || uqReady ? "tile-violet pulse-alert" : "tile-violet") + '" onclick="SL.core.repSolo.openSoloHubModal()">' +
          '<div class="action-tile-top"><span class="action-tile-ico">🗝</span><span class="action-tile-tag">Ключи: ' + s.soloKeys.length + ' • 🎁 ' + s.systemLootboxes + '</span></div>' +
          '<div class="action-tile-title">Соло-Данжи</div>' +
          '<div class="action-tile-sub">' + (uqReady ? '⚡ Забери Лут-бокс!' : 'Срочные и Ключи (1/1)') + '</div>' +
        '</button>' +
        '<button class="action-tile tile-blue" onclick="SL.core.repSolo.openReputationModal()">' +
          '<div class="action-tile-top"><span class="action-tile-ico">' + rInfo.cur.ico + '</span><span class="action-tile-tag">Ур.' + rInfo.cur.lvl + '/7</span></div>' +
          '<div class="action-tile-title">Соло-Допуск</div>' +
          '<div class="action-tile-sub">Соло до ' + rInfo.cur.soloMaxRank + '-ранга</div>' +
        '</button>' +
      '</div>';

    var anchor = '<button class="btn btn-violet" onclick="SL.core.dungeons.openBestiaryModal()">';
    if (html.indexOf(anchor) !== -1) {
      html = html.replace(anchor, soloBar + anchor);
    }
    return html;
  };

  // Подзаголовок Главного Меню v0.7.1
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.0 • ФИНАЛЬНЫЙ РЕЛИЗ (21/21) • Эпилоги, Карьера и Бесконечная Игра",
      "v0.7.1 • Уровни Репутации, Соло-Допуск, Лут-Боксы и Соло-Данжи"
    );
  };
})();
