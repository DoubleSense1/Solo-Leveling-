window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// РЕЛИЗНЫЙ ПАТЧ БАЛАНСА И БОЕВОЙ СУМКИ (v1.0.0):
// 1. 🎒 СУМКА БОЯ (прямо на первом экране боя без скролла!)
//    - Полное описание эффекта КАЖДОГО боевого предмета (гранаты, сыворотка берсерка,
//      камень возврата, зелья HP/MP) и мгновенное применение в бою!
// 2. 👥 20 НОВЫХ ПЕРСОНАЖЕЙ-ОДИНОЧЕК (ЧИСТО ДЛЯ БАНД И ДЛЯ БИЗНЕСА):
//    - 10 Тёмных одиночек для Банды (E..S ранг) + 10 Светлых/Нейтральных одиночек для Бизнеса (E..S ранг)
//    - НИКОГДА не состоят в гильдиях; честные растущие цены по рангу!
// 3. ⚖️ ЖЁСТКИЙ РЕБАЛАНС ВЕРБОВКИ И ЗАХВАТОВ:
//    - Глобальный фикс getRankIndex ("S+" = 6, "SS" = 7 — больше никаких S+ за 85к!)
//    - ЗАПРЕЩЕНО вербовать персонажей из гильдий и персонажей СИЛЬНЕЕ игрока!
//    - Авто-очистка сломанных наймов (вроде Томаса Андре у E-ранга) с возвратом Вон.
//    - За захват гильдии уровень Розыска МГНОВЕННО поднимается минимум до 2!
//    - Кулдаун 15 ДНЕЙ на захват района или гильдии!
// 4. 🛡️ ФИКС ДРУГИХ НАЙДЕННЫХ ЭКСПЛОЙТОВ:
//    - Убран инфинит-фарм статов в Тюрьме (22% шанс, макс +2 стата за одну отсидку)
//    - Убран абуз Колеса Фортуны за 25к ₩ в VIP-Казино (лимит 15 VIP-игр/день,
//      золото от ставки, Лут-бокс только от ставки ≥ 500к ₩!)
//    - Жёсткая проверка ≥ 2 районов при покупке контрабанды на Чёрном Складе.
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.0.0";
}

// ==========================================
// 1. 20 НОВЫХ ПЕРСОНАЖЕЙ-ОДИНОЧЕК (10 ДЛЯ БАНД + 10 ДЛЯ БИЗНЕСА)
// ==========================================
window.SL.data.loneWolves = {
  // 10 ТЁМНЫХ ОДИНОЧЕК — ЧИСТО ДЛЯ БАНД (ВНЕ ГИЛЬДИЙ!)
  gang: [
    { id: "lw_g01", rank: "E", name: "Чон «Кастет» Мин Су",    role: "Уличный боец",        roleKey: "fighter",  power: 120,   hp: 210,  atk: 26,  def: 12, karma: -22, cost: 160000,   incPct: 5,  desc: "Бывший вышибала из трущоб Ёндынпо. Не любит гильдии и работает за наличку." },
    { id: "lw_g02", rank: "E", name: "Пак «Шкет» До Хён",      role: "Взломщик / Кинжал",   roleKey: "assassin", power: 175,   hp: 190,  atk: 34,  def: 9,  karma: -34, cost: 210000,   incPct: 6,  desc: "Знает все чёрные ходы Хондэ. Молниеносно бьёт в спину на разборках." },
    { id: "lw_g03", rank: "D", name: "Кан «Бритва» Со Ён",     role: "Теневой ассасин",     roleKey: "assassin", power: 360,   hp: 360,  atk: 58,  def: 18, karma: -45, cost: 420000,   incPct: 7,  desc: "Одиночка с парными лезвиями. Ушла из отряда рейдеров после предательства." },
    { id: "lw_g04", rank: "D", name: "О «Кувалда» Гён Хо",     role: "Тяжёлый вышибала",    roleKey: "tank",     power: 510,   hp: 580,  atk: 52,  def: 36, karma: -38, cost: 540000,   incPct: 7,  desc: "Двухметровый громила-одиночка. Прикрывает банду на передовой." },
    { id: "lw_g05", rank: "C", name: "Юн «Дым» Тхэ Шик",       role: "Подрывник-снайпер",   roleKey: "ranger",   power: 1050,  hp: 820,  atk: 118, def: 44, karma: -52, cost: 1100000,  incPct: 9,  desc: "Специалист по засадам и дымовым шашкам. Никогда не подписывал контракт с гильдией." },
    { id: "lw_g06", rank: "C", name: "Ли «Кобра» Джи А",       role: "Мастер ядов",         roleKey: "mage",     power: 1480,  hp: 940,  atk: 145, def: 52, karma: -61, cost: 1450000,  incPct: 10, desc: "Подпольная алхимичка Инчхона. Отравляет вражеские патрули до начала боя." },
    { id: "lw_g07", rank: "B", name: "Хан «Шрам» Бён У",       role: "Ветеран-наёмник",     roleKey: "fighter",  power: 3100,  hp: 2200, atk: 245, def: 110,karma: -58, cost: 2900000,  incPct: 11, desc: "Охотник B-ранга без лицензии. Работает только на тех, кто сильнее него." },
    { id: "lw_g08", rank: "B", name: "Со «Призрак» Нам Гю",    role: "Ночной ликвидатор",   roleKey: "assassin", power: 4300,  hp: 2500, atk: 320, def: 115,karma: -74, cost: 3800000,  incPct: 12, desc: "Наводящий ужас одиночка-убийца из Пусана. Не признаёт законов Ассоциации." },
    { id: "lw_g09", rank: "A", name: "Чхве «Ворон» Сон Хун",   role: "Свободный A-киллер",  roleKey: "assassin", power: 8400,  hp: 5400, atk: 540, def: 230,karma: -79, cost: 7500000,  incPct: 14, desc: "Отказался от миллионов 5 топ-гильдий ради полной свободы в теневом мире." },
    { id: "lw_g10", rank: "S", name: "Куросава «Алый Ронин»",  role: "Изгнанник S-ранга",   roleKey: "fighter",  power: 15500, hp: 11500,atk: 980, def: 460,karma: -85, cost: 18000000, incPct: 18, desc: "Легендарный S-мечник без гильдии и родины. Признаёт только равного по силе босса!" }
  ],

  // 10 СВЕТЛЫХ / НЕЙТРАЛЬНЫХ ОДИНОЧЕК — ЧИСТО ДЛЯ БИЗНЕС-ИМПЕРИИ (ВНЕ ГИЛЬДИЙ!)
  business: [
    { id: "lw_b01", rank: "E", name: "Ким Джи Су",             role: "Бухгалтер-аналитик",  roleKey: "support",  power: 115,   hp: 190,  atk: 22,  def: 12, karma: 24,  cost: 150000,   bizPct: 6,  desc: "Наводит порядок в отчётности кафе и магазинов (+6% дохода бизнесов)." },
    { id: "lw_b02", rank: "E", name: "Пак Чон У",              role: "Ночной охранник",     roleKey: "tank",     power: 165,   hp: 260,  atk: 26,  def: 18, karma: 18,  cost: 185000,   bizPct: 6,  desc: "Отставной полицейский. Дежурит на объектах и дерётся с налётчиками." },
    { id: "lw_b03", rank: "D", name: "Сон Ми На",              role: "Логист мана-грузов",  roleKey: "ranger",   power: 350,   hp: 340,  atk: 48,  def: 20, karma: 30,  cost: 400000,   bizPct: 8,  desc: "Оптимизирует поставки осколков маны без откатов гильдиям (+8% дохода)." },
    { id: "lw_b04", rank: "D", name: "Чон Хён Су",             role: "Телохранитель СБ",    roleKey: "tank",     power: 490,   hp: 560,  atk: 54,  def: 38, karma: 22,  cost: 510000,   bizPct: 8,  desc: "Частный телохранитель-одиночка. Надёжный щит при защите твоих компаний." },
    { id: "lw_b05", rank: "C", name: "Ан Сэ Хун",              role: "Кризис-менеджер",     roleKey: "support",  power: 1000,  hp: 780,  atk: 96,  def: 46, karma: 35,  cost: 1050000,  bizPct: 10, desc: "Умеет выводить компании из скандалов и проверок (+10% дохода бизнесов)." },
    { id: "lw_b06", rank: "C", name: "Ю Хи Джин",              role: "Маг-оценщик камней",  roleKey: "mage",     power: 1420,  hp: 890,  atk: 138, def: 50, karma: 42,  cost: 1380000,  bizPct: 11, desc: "Находит скрытую ценность в каждом кристалле и поддерживает щитом в бою." },
    { id: "lw_b07", rank: "B", name: "Ли Ган Хо",              role: "Начальник СБ Каннама",roleKey: "tank",     power: 3000,  hp: 2450, atk: 215, def: 135,karma: 48,  cost: 2800000,  bizPct: 12, desc: "Вольный ветеран-защитник. Разгоняет уличные банды ещё на подходе." },
    { id: "lw_b08", rank: "B", name: "Чхве Ю Ри",              role: "Брокер артефактов",   roleKey: "mage",     power: 4100,  hp: 2350, atk: 295, def: 110,karma: 36,  cost: 3600000,  bizPct: 13, desc: "Независимый дилер Сеула. Поднимает выручку всех твоих предприятий на +13%." },
    { id: "lw_b09", rank: "A", name: "Пэк До Ён",              role: "Частный A-хранитель", roleKey: "fighter",  power: 8200,  hp: 5800, atk: 510, def: 260,karma: 58,  cost: 7200000,  bizPct: 15, desc: "Вольный мастер копья A-ранга. Защищает твою бизнес-империю лучше любой гильдии." },
    { id: "lw_b10", rank: "S", name: "Мастер Ли Сан Хёк",      role: "Советник-одиночка S", roleKey: "fighter",  power: 15000, hp: 11800,atk: 940, def: 490,karma: 72,  cost: 16500000, bizPct: 20, desc: "Мудрый S-ветеран вне политики гильдий. Поднимает доход корпорации на +20%!" }
  ]
};

// ==========================================
// 2. БОЕВАЯ СУМКА (SL.core.combatBag): ИСПОЛЬЗОВАНИЕ И ОПИСАНИЕ ВСЕХ ПРЕДМЕТОВ В БОЮ!
// ==========================================
SL.core.combatBag = {
  ITEMS: [
    {
      id: "g_flash", aliases: ["flash_grenade"], cat: "tact", ico: "⬜", name: "Ослепляющая граната",
      costTxt: "0 MP • не тратит ход",
      desc: "Ослепляет врага на 2 хода (45% шанс, что враг промахнётся!) и сбивает 35 Стойки!"
    },
    {
      id: "g_shred", aliases: ["armor_bomb", "shred_bomb"], cat: "tact", ico: "💣", name: "Бомба Разрыва Брони",
      costTxt: "0 MP • не тратит ход",
      desc: "Срезает броню врага на -55% (+35% твоего урона) на 3 хода и взрывает на 8% от maxHP врага!"
    },
    {
      id: "g_frost", aliases: ["frost_grenade"], cat: "tact", ico: "❄️", name: "Морозная граната",
      costTxt: "0 MP • не тратит ход",
      desc: "Замораживает врага на 2 хода (-25% урона врага) и наносит ледяной урон!"
    },
    {
      id: "g_smoke", aliases: ["smoke_bomb"], cat: "tact", ico: "💨", name: "Дымовая шашка",
      costTxt: "0 MP • не тратит ход",
      desc: "Даёт гарантированный Уворот от следующей атаки врага + 30% щита!"
    },
    {
      id: "p_berserk", aliases: ["berserk_serum", "s_berserk", "berserk"], cat: "tact", ico: "🩸", name: "Сыворотка Берсерка",
      costTxt: "0 MP • не тратит ход",
      desc: "+45% урона ВСЕХ твоих атак на 3 хода и +30% боевого Импульса!"
    },
    {
      id: "return_stone", aliases: ["p_return", "stone_return", "returnStone"], cat: "escape", ico: "🌀", name: "Камень Возврата",
      costTxt: "0 MP • мгновенный побег",
      desc: "Безопасный телепорт из ЛЮБЫХ Врат (включая Красные Врата и Соло-Данж) с сохранением добычи! Не работает на Арене и в Тюрьме."
    },
    {
      id: "p_hp_small", aliases: [], cat: "potion", ico: "🧪", name: "Малое зелье HP",
      costTxt: "0 MP • лечение",
      desc: "Мгновенно восстанавливает +35% от максимального HP героя прямо в бою!"
    },
    {
      id: "p_hp_big", aliases: [], cat: "potion", ico: "❤️‍🩹", name: "Большое зелье HP",
      costTxt: "0 MP • мощное лечение",
      desc: "Мгновенно восстанавливает +70% от максимального HP героя прямо в бою!"
    },
    {
      id: "p_mp_small", aliases: [], cat: "potion", ico: "💧", name: "Малое зелье MP",
      costTxt: "0 MP • мана",
      desc: "Мгновенно восстанавливает +45% от максимальной Маны (MP)!"
    },
    {
      id: "p_mp_big", aliases: [], cat: "potion", ico: "🔮", name: "Большое зелье MP",
      costTxt: "0 MP • много маны",
      desc: "Мгновенно восстанавливает +85% от максимальной Маны (MP)!"
    },
    {
      id: "p_elixir", aliases: ["p_full"], cat: "potion", ico: "✨", name: "Полный Эликсир",
      costTxt: "0 MP • полное восст.",
      desc: "Восстанавливает 100% HP и 100% MP и снимает кровотечение!"
    }
  ],

  getOwnedCount: function(s, itemDef) {
    if (!s || !s.inventory || !itemDef) return 0;
    var total = s.inventory[itemDef.id] || 0;
    (itemDef.aliases || []).forEach(function(al) {
      total += (s.inventory[al] || 0);
    });
    return total;
  },

  consumeOne: function(s, itemDef) {
    if (!s || !s.inventory || !itemDef) return false;
    if ((s.inventory[itemDef.id] || 0) > 0) {
      s.inventory[itemDef.id] -= 1;
      return true;
    }
    for (var i = 0; i < (itemDef.aliases || []).length; i++) {
      var al = itemDef.aliases[i];
      if ((s.inventory[al] || 0) > 0) {
        s.inventory[al] -= 1;
        return true;
      }
    }
    return false;
  },

  getTotalCombatItems: function(s) {
    var self = this, sum = 0;
    this.ITEMS.forEach(function(it) { sum += self.getOwnedCount(s, it); });
    return sum;
  },

  openModal: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.enemy) return;
    var usedThisTurn = (c._bagTurnUsed === c.turn) ? (c._bagUsesInTurn || 0) : 0;
    var self = this;

    // Сортируем: сначала те, что есть в наличии (>0), потом справочник (0 шт.)
    var sorted = this.ITEMS.slice().sort(function(a, b) {
      var ca = self.getOwnedCount(s, a) > 0 ? 1 : 0;
      var cb = self.getOwnedCount(s, b) > 0 ? 1 : 0;
      return cb - ca;
    });

    var cards = sorted.map(function(it) {
      var cnt = self.getOwnedCount(s, it);
      var catCls = it.cat === "tact" ? "bi-tact" : (it.cat === "escape" ? "bi-escape" : "bi-potion");
      var disEscape = (it.cat === "escape") && (c.mode === "guild_arena" || c.isTourneyMatch || c.isPrisonFight);
      var disLimit = (it.cat === "tact" && usedThisTurn >= 2);
      var disabled = (cnt <= 0) || disEscape || disLimit;

      return '<div class="bag-item-card ' + catCls + ' ' + (cnt <= 0 ? "bi-empty" : "") + '">' +
        '<div class="row-between">' +
          '<b>' + it.ico + ' ' + it.name + '</b>' +
          '<span class="pill ' + (cnt > 0 ? "pill-gold" : "") + '">' + (cnt > 0 ? ("×" + cnt + " шт.") : "0 шт.") + '</span>' +
        '</div>' +
        '<div style="font-size:11px;color:#7dd3fc;font-weight:800;">⚡ ' + it.costTxt + '</div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + it.desc + '</div>' +
        (cnt > 0
          ? '<button class="btn ' + (it.cat === "escape" ? "btn-violet" : (it.cat === "tact" ? "btn-gold" : "btn-success-ui")) + '" style="min-height:40px;padding:7px;font-size:12px;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.combatBag.useInCombat(\'' + it.id + '\')">' +
              (disEscape ? "🚫 Нельзя в этом бою" : (disLimit ? "⏳ Лимит 2 гранаты за ход" : ("⚡ Использовать (" + it.ico + ")"))) +
            '</button>'
          : '') +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎒 СУМКА БОЯ • ПРЕДМЕТЫ И ЭФФЕКТЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card txt-dim" style="font-size:11.5px;">Все гранаты, сыворотки и зелья тратят <b>0 MP</b> и применяются мгновенно! Лимит тактических гранат/сывороток: <b>' + usedThisTurn + '/2 за ход</b>.</div>' +
        '<div class="stack" style="gap:7px;">' + cards + '</div>' +
      '</div>'
    );
  },

  useInCombat: function(itemId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) { SL.ui.closeModal(); return; }
    var it = this.ITEMS.find(function(x) { return x.id === itemId; });
    if (!it) return;

    if (c._bagTurnUsed !== c.turn) {
      c._bagTurnUsed = c.turn;
      c._bagUsesInTurn = 0;
    }
    if (it.cat === "tact" && c._bagUsesInTurn >= 2) {
      SL.ui.toast("Лимит: максимум 2 гранаты/сыворотки за один ход!", "warn");
      return;
    }
    if (it.cat === "escape" && (c.mode === "guild_arena" || c.isTourneyMatch || c.isPrisonFight)) {
      SL.ui.toast("🌀 Камень Возврата не работает на Арене и в Тюрьме!", "danger");
      return;
    }
    if (!this.consumeOne(s, it)) {
      SL.ui.toast("Предмет закончился!", "danger");
      return;
    }

    SL.ui.closeModal();

    if (it.id === "return_stone") {
      // Безопасный побег из Врат (включая Красные Врата!) с сохранением лута
      var g = s.currentGate;
      if (g) {
        if (g.lootGold) s.gold += g.lootGold;
        if (g.lootStones) s.stones += g.lootStones;
      }
      s.combat = null;
      s.currentGate = null;
      SL.core.state.screen = "main";
      SL.core.state.tab = "gates";
      if (SL.core.audio) SL.core.audio.playSfx("transform");
      SL.core.state.addLog("good", "🌀 [КАМЕНЬ ВОЗВРАТА] Вспышка телепорта перенесла тебя из Врат обратно в Сеул с сохранённой добычей!");
      SL.ui.toast("🌀 Безопасный телепорт в Сеул!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    if (it.cat === "tact") c._bagUsesInTurn += 1;

    if (it.id === "g_flash") {
      c._bagFlashTurns = 2;
      e.poise = Math.max(0, (e.poise || 100) - 35);
      if (e.poise <= 0) { e.brokenTurns = Math.max(e.brokenTurns || 0, 1); e.stunned = true; }
      SL.core.combat.addCLog("sys", "⬜ [ОСЛЕПЛЯЮЩАЯ ГРАНАТА] " + e.name + " ослеплён на 2 хода (-45% точности) и потерял 35 Стойки!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("⬜ ОСЛЕПЛЁН (2х)!", "pop-crit", "zone-enemy", "-35 Стойки");
      if (SL.core.audio) SL.core.audio.playSfx("skill_aoe");
    } else if (it.id === "g_shred") {
      c._bagShredTurns = 3;
      var dmgS = Math.min(4500, Math.max(45, Math.round((e.maxHp || 300) * 0.08)));
      e.hp = Math.max(1, e.hp - dmgS); // Не перехватываем onVictory без хода, но снимаем до 1 HP (или добиваем!)
      if (e.isHorde && SL.core.combat.syncHordeState) SL.core.combat.syncHordeState(e);
      SL.core.combat.addCLog("sys", "💣 [БОМБА РАЗРЫВА БРОНИ] Взрыв -" + dmgS.toLocaleString("ru-RU") + " HP и броня " + e.name + " пробита (-55% защ. на 3 хода)!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("💣 -" + dmgS.toLocaleString("ru-RU"), "pop-crit", "zone-enemy", "Броня -55% (3х)!");
      if (SL.core.audio) SL.core.audio.playSfx("heavy_hit");
    } else if (it.id === "g_frost") {
      c._bagFrostTurns = 2;
      var dmgF = Math.min(3200, Math.max(35, Math.round((e.maxHp || 300) * 0.06)));
      e.hp = Math.max(1, e.hp - dmgF);
      SL.core.combat.addCLog("sys", "❄️ [МОРОЗНАЯ ГРАНАТА] -" + dmgF.toLocaleString("ru-RU") + " HP и заморозка (-25% урона врага на 2 хода)!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("❄️ -" + dmgF.toLocaleString("ru-RU"), "pop-player", "zone-enemy", "Заморозка -25% АТК");
      if (SL.core.audio) SL.core.audio.playSfx("skill_ice");
    } else if (it.id === "g_smoke") {
      c.dodgeNext = true;
      c.shieldPct = Math.max(c.shieldPct || 0, 0.30);
      SL.core.combat.addCLog("good", "💨 [ДЫМОВАЯ ШАШКА] Густой дым скрыл тебя: 100% уворот от следующей атаки + 30% щита!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("💨 УВОРОТ + ЩИТ!", "pop-dodge", "zone-hero");
      if (SL.core.audio) SL.core.audio.playSfx("dodge");
    } else if (it.id === "p_berserk") {
      c._bagBerserkTurns = 3;
      c.momentum = Math.min(100, (c.momentum || 0) + 30);
      SL.core.combat.addCLog("sys", "🩸 [СЫВОРОТКА БЕРСЕРКА] Ярость! +45% твоего урона на 3 хода и +30% Импульса!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("🩸 БЕРСЕРК +45%!", "pop-crit", "zone-hero", "3 хода • +30% Импульс");
      if (SL.core.audio) SL.core.audio.playSfx("transform");
    } else if (it.id === "p_hp_small" || it.id === "p_hp_big") {
      var hPct = it.id === "p_hp_big" ? 0.70 : 0.35;
      var heal = Math.max(25, Math.round(s.maxHp * hPct));
      s.hp = Math.min(s.maxHp, s.hp + heal);
      SL.core.combat.addCLog("good", it.ico + " [" + it.name.toUpperCase() + "] Восстановлено +" + heal + " HP!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("+" + heal + " HP", "pop-heal", "zone-hero");
      if (SL.core.audio) SL.core.audio.playSfx("heal");
    } else if (it.id === "p_mp_small" || it.id === "p_mp_big") {
      var mPct = it.id === "p_mp_big" ? 0.85 : 0.45;
      var mpG = Math.max(15, Math.round(s.maxMp * mPct));
      s.mp = Math.min(s.maxMp, s.mp + mpG);
      SL.core.combat.addCLog("good", it.ico + " [" + it.name.toUpperCase() + "] Восстановлено +" + mpG + " MP!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("+" + mpG + " MP", "pop-dodge", "zone-hero");
      if (SL.core.audio) SL.core.audio.playSfx("heal");
    } else if (it.id === "p_elixir") {
      s.hp = s.maxHp; s.mp = s.maxMp;
      SL.core.combat.addCLog("good", "✨ [ПОЛНЫЙ ЭЛИКСИР] 100% HP и 100% MP восстановлены!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) SL.core.combat3.spawnPop("✨ FULL HP/MP!", "pop-heal", "zone-hero");
      if (SL.core.audio) SL.core.audio.playSfx("heal");
    }

    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// 3. ЯДРО БАЛАНСА: ОДИНОЧКИ БАНДЫ/БИЗНЕСА, 15-ДНЕВНЫЙ КД ЗАХВАТА И РОЗЫСК УР.2
// ==========================================
SL.core.balance100 = {
  CAPTURE_COOLDOWN_DAYS: 15,
  MAX_BIZ_STAFF: 4,

  // Безопасный индекс ранга (E=0, D=1, C=2, B=3, A=4, S=5, S+=6, SS=7)
  rankIdxSafe: function(rankStr) {
    var map = { "E": 0, "D": 1, "C": 2, "B": 3, "A": 4, "S": 5, "S+": 6, "SS": 7 };
    var clean = String(rankStr || "E").trim().toUpperCase();
    return (typeof map[clean] === "number") ? map[clean] : 0;
  },

  // Реалистичная стоимость вербовки одиночки по рангу (никаких S+ за 85к!)
  calcFairRecruitCost: function(rankStr, power) {
    var idx = this.rankIdxSafe(rankStr);
    var table = [160000, 420000, 1100000, 2900000, 7500000, 18000000, 35000000, 50000000];
    var base = table[idx] || 160000;
    if (power && power > 0) {
      base = Math.max(base, Math.round((power * 1050) / 10000) * 10000);
    }
    return base;
  },

  // Проверка: состоит ли охотник в какой-либо гильдии (включая канонических лидеров/членов гильдий!)
  isInAnyGuild: function(h) {
    if (!h) return false;
    if (h.id && h.id.indexOf("lw_") === 0) return false; // Наши новые 20 одиночек всегда свободны!
    if (h.guildId || h.guild || h.guildName || h.isGuildMaster || h.isGuildLeader) return true;
    // Проверяем списки гильдий мира (SL.data.guilds / SL.data.worldGuilds)
    var guilds = [].concat(SL.data.guilds || [], SL.data.koreanGuilds || [], SL.data.worldGuilds || []);
    for (var i = 0; i < guilds.length; i++) {
      var g = guilds[i];
      if (!g) continue;
      if (g.leaderId === h.id || g.masterId === h.id || g.leader === h.name || g.master === h.name) return true;
      if (Array.isArray(g.members) && (g.members.indexOf(h.id) !== -1 || g.members.indexOf(h.name) !== -1)) return true;
      if (Array.isArray(g.roster) && g.roster.some(function(m) { return m === h.id || (m && (m.id === h.id || m.name === h.name)); })) return true;
    }
    // Канонические главы и топы мировых гильдий (Томас Андре, Кристофер Рид, Гото Рюдзи, Лю Чжиган, Ча Хэ Ин и др.)
    var nm = (h.name || "").toLowerCase();
    if (/андре|andre|рид|reed|рюдзи|ryuji|чжиган|zhigang|чхве чон|пэк юн|ча хэ|ма дон|лим тхэ|го гун|ву джин|бахчан|баччан|нирман|леннарт/i.test(nm)) {
      return true;
    }
    return false;
  },

  // Проверка: сильнее ли персонаж игрока!
  isStrongerThanPlayer: function(s, npc) {
    if (!s || !npc) return true;
    var myPower = SL.core.state.getPowerRating ? SL.core.state.getPowerRating() : 100;
    var myR = this.rankIdxSafe(s.rank || "E");
    var npcR = this.rankIdxSafe(npc.officialRank || npc.rank || "E");
    var npcP = npc.power || 0;
    if (npcR > myR) return true;
    if (npcP > Math.round(myPower * 1.05)) return true;
    return false;
  },

  // Поиск любого одиночки по id (среди наших 20 новых или свободных охотников)
  findLoneWolfById: function(id) {
    if (!id) return null;
    var all = [].concat(SL.data.loneWolves.gang || [], SL.data.loneWolves.business || []);
    return all.find(function(x) { return x.id === id; }) || null;
  },

  // === КУЛДАУН 15 ДНЕЙ НА ЗАХВАТ РАЙОНА ИЛИ ГИЛЬДИИ ===
  getCaptureCooldownLeft: function(s) {
    if (!s || !s.gangState) return 0;
    var last = (typeof s.gangState.lastMajorCaptureDay === "number") ? s.gangState.lastMajorCaptureDay : -99;
    return Math.max(0, this.CAPTURE_COOLDOWN_DAYS - (s.day - last));
  },

  markMajorCaptureNow: function(s) {
    if (!s || !s.gangState) return;
    s.gangState.lastMajorCaptureDay = s.day;
  },

  // === АВТО-ОЧИСТКА СЛОМАННЫХ НАЙМОВ ИЗ СТАРОГО СОХРАНЕНИЯ (вроде Томаса Андре у E-ранга!) ===
  auditExistingGangMembers: function(s) {
    if (!s || !s.gangState || !Array.isArray(s.gangState.namedMembers)) return;
    if (s.gangState._v100RecruitAudited) return;
    s.gangState._v100RecruitAudited = true;

    var kept = [];
    var kickedNames = [];
    var refund = 0;
    var self = this;

    s.gangState.namedMembers.forEach(function(hid) {
      var lw = self.findLoneWolfById(hid);
      if (lw) {
        if (!self.isStrongerThanPlayer(s, lw)) kept.push(hid);
        else { kickedNames.push(lw.name); refund += Math.round(lw.cost * 0.5); }
        return;
      }
      var raw = (SL.data.hunters || []).find(function(x) { return x.id === hid; });
      var h = raw ? (SL.core.world ? SL.core.world.getHunterSnapshot(raw) : raw) : null;
      if (!h) return;
      if (self.isInAnyGuild(h) || self.isStrongerThanPlayer(s, h)) {
        kickedNames.push(h.name);
        refund += 85000;
      } else {
        kept.push(hid);
      }
    });

    if (kickedNames.length > 0) {
      s.gangState.namedMembers = kept;
      s.won += refund;
      SL.core.state.addLog("warn", "⚖️ [РЕБАЛАНС v1.0.0] Из банды ушли члены гильдий / бойцы сильнее тебя (" + kickedNames.join(", ") + "). Возвращено +₩" + refund.toLocaleString("ru-RU") + ". Нанимай новых одиночек своего уровня!");
    }
  },

  // === НАЙМ ОДИНОЧЕК ЧИСТО ДЛЯ БИЗНЕСА (СВЕТЛАЯ СТОРОНА!) ===
  ensureBizStaff: function(s) {
    if (!s) return;
    if (!s.empire) return;
    if (!Array.isArray(s.empire.bizStaff)) s.empire.bizStaff = []; // [ lw_b01, ... ]
  },

  getTotalBizStaffPct: function(s) {
    if (!s || !s.empire || !Array.isArray(s.empire.bizStaff)) return 0;
    var sum = 0;
    s.empire.bizStaff.forEach(function(id) {
      var lw = SL.data.loneWolves.business.find(function(x) { return x.id === id; });
      if (lw) sum += (lw.bizPct || 6);
    });
    return sum;
  },

  openBizStaffModal: function() {
    var s = SL.core.state.run;
    if (!s || !s.empire) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Персонал бизнеса")) return;
    this.ensureBizStaff(s);
    var hired = s.empire.bizStaff;
    var myP = SL.core.state.getPowerRating ? SL.core.state.getPowerRating() : 100;
    var myR = s.rank || "E";
    var self = this;

    var hiredCards = hired.map(function(id) {
      var lw = SL.data.loneWolves.business.find(function(x) { return x.id === id; });
      if (!lw) return "";
      return '<div class="lw-card lw-light">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + lw.rank + '">' + lw.rank + '</span> <b>' + lw.name + '</b></div><span class="pill pill-gold">+' + lw.bizPct + '% доход</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + lw.role + ' • ⚡' + lw.power + ' • Защищает бизнесы от налётов</div>' +
        '<button class="btn btn-ghost" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.balance100.fireBizStaff(\'' + lw.id + '\')">Уволить сотрудника</button>' +
      '</div>';
    }).join("");

    var poolCards = SL.data.loneWolves.business.filter(function(lw) { return hired.indexOf(lw.id) === -1; }).map(function(lw) {
      var tooStrong = self.isStrongerThanPlayer(s, lw);
      var canAfford = s.won >= lw.cost;
      var atCap = hired.length >= self.MAX_BIZ_STAFF;
      var disabled = tooStrong || !canAfford || atCap;
      return '<div class="lw-card ' + (tooStrong ? "lw-locked" : "lw-light") + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + lw.rank + '">' + lw.rank + '</span> <b>' + lw.name + '</b></div><span class="pill pill-gold">+' + lw.bizPct + '% к бизнесам</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + lw.role + ' • ⚡' + lw.power + ' • Одиночка (вне гильдий)</div>' +
        '<div class="txt-dim" style="font-size:11px;">' + lw.desc + '</div>' +
        '<button class="btn ' + (disabled ? "btn-ghost" : "btn-success-ui") + '" style="min-height:40px;padding:7px;font-size:12px;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.balance100.hireBizStaff(\'' + lw.id + '\')">' +
          (tooStrong ? ("🔒 Сильнее тебя (нужен ранг " + lw.rank + " и ⚡≥" + lw.power + ")") : (atCap ? "Лимит штата (4/4)" : ("👔 Нанять в бизнес (-₩" + lw.cost.toLocaleString("ru-RU") + ")"))) +
        '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-success">[ 👔 ОДИНОЧКИ ДЛЯ БИЗНЕСА (' + hired.length + '/' + this.MAX_BIZ_STAFF + ') ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card txt-dim" style="font-size:11.5px;">Вольные специалисты и телохранители (вне гильдий). Поднимают доход <b>всех твоих бизнесов</b> (сейчас <b class="txt-gold">+' + this.getTotalBizStaffPct(s) + '%</b>) и выходят с тобой на защиту от банд! Нельзя нанять персонажа сильнее тебя (твоя мощь: <b>' + myR + ' • ⚡' + myP + '</b>).</div>' +
        (hiredCards ? ('<div class="sys-title"><span class="txt-gold">Твой штат</span></div><div class="stack" style="gap:6px;">' + hiredCards + '</div>') : '') +
        '<div class="sys-title"><span class="txt-accent">Свободные специалисты-одиночки (10)</span></div>' +
        '<div class="stack" style="gap:6px;">' + poolCards + '</div>' +
      '</div>'
    );
  },

  hireBizStaff: function(lwId) {
    var s = SL.core.state.run;
    if (!s || !s.empire) return;
    this.ensureBizStaff(s);
    var lw = SL.data.loneWolves.business.find(function(x) { return x.id === lwId; });
    if (!lw) return;
    if (s.empire.bizStaff.length >= this.MAX_BIZ_STAFF) { SL.ui.toast("Лимит персонала бизнеса: 4/4!", "warn"); return; }
    if (this.isStrongerThanPlayer(s, lw)) { SL.ui.toast("Нельзя нанять персонажа сильнее тебя!", "danger"); return; }
    if (s.won < lw.cost) { SL.ui.toast("Не хватает Вон (нужно ₩" + lw.cost.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= lw.cost;
    s.empire.bizStaff.push(lw.id);
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.addLog("good", "👔 БИЗНЕС-ШТАТ: нанят одиночка «" + lw.name + "» [" + lw.rank + "] (+" + lw.bizPct + "% к доходу бизнесов)!");
    SL.ui.toast("👔 Нанят: " + lw.name + " (+" + lw.bizPct + "% дохода)!", "gold");
    SL.core.state.saveRun();
    this.openBizStaffModal();
    SL.ui.render();
  },

  fireBizStaff: function(lwId) {
    var s = SL.core.state.run;
    if (!s || !s.empire || !Array.isArray(s.empire.bizStaff)) return;
    s.empire.bizStaff = s.empire.bizStaff.filter(function(id) { return id !== lwId; });
    SL.ui.toast("Сотрудник уволен.");
    SL.core.state.saveRun();
    this.openBizStaffModal();
    SL.ui.render();
  }
};

// ==========================================
// 4. ИНТЕГРАЦИЯ ВСЕХ ХУКОВ РЕЛИЗНОГО ПАТЧА v1.0.0
// ==========================================
(function() {
  // 1. ГЛОБАЛЬНЫЙ ФИКС getRankIndex ("S+" = 6, "SS" = 7 вместо 0!)
  if (SL.core.state && SL.core.state.getRankIndex) {
    var origGetRank100 = SL.core.state.getRankIndex;
    SL.core.state.getRankIndex = function(rankStr) {
      var clean = String(rankStr || "E").trim().toUpperCase();
      if (clean === "S+") return 6;
      if (clean === "SS") return 7;
      return origGetRank100.call(this, rankStr);
    };
  }

  // 2. Миграция + авто-очистка сломанных наймов (вроде Томаса Андре!)
  var origMig100 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig100.call(this, raw);
    SL.core.balance100.ensureBizStaff(s);
    SL.core.balance100.auditExistingGangMembers(s);
    s.version = "1.0.0";
    return s;
  };

  // 3. КНОПКА «🎒 Сумка (N)» В КОМПАКТНОМ БОЮ 3.5 (БЕЗ СКРОЛЛА!)
  if (SL.core.combatLayout35 && SL.core.combatLayout35.applyCombatLayout) {
    var origLay100 = SL.core.combatLayout35.applyCombatLayout;
    SL.core.combatLayout35.applyCombatLayout = function() {
      origLay100.call(this);
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (SL.core.state.screen !== "combat" || !s || !c || !c.enemy) return;
      var root = document.getElementById("screen-root");
      var drawerTabs = root ? root.querySelector(".c35-drawer-tabs") : null;
      if (!drawerTabs) return;

      drawerTabs.classList.add("has-bag-tab");
      var bagCnt = SL.core.combatBag.getTotalCombatItems(s);
      var bagBtn = drawerTabs.querySelector(".c35-bag-chip");
      if (!bagBtn) {
        bagBtn = document.createElement("button");
        bagBtn.className = "chip c35-bag-chip";
        bagBtn.setAttribute("onclick", "SL.core.combatBag.openModal()");
        drawerTabs.insertBefore(bagBtn, drawerTabs.firstChild);
      }
      bagBtn.textContent = "🎒 Сумка (" + bagCnt + ")";
    };
  }

  // Применяем боевые эффекты предметов из Сумки Боя в calcDamage и applyEnemyHitToPlayer!
  var origCalc100 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc100.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (out && c && out.dmg > 0) {
      if (c._bagShredTurns > 0) out.dmg = Math.round(out.dmg * 1.35);
      if (c._bagBerserkTurns > 0) out.dmg = Math.round(out.dmg * 1.45);
    }
    return out;
  };

  var origHit100 = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c._bagFlashTurns > 0 && Math.random() < 0.45) {
      this.addCLog("good", "⬜ [ОСЛЕПЛЕНИЕ ГРАНАТОЙ] " + (e ? e.name : "Враг") + " промахнулся (0 урона)!");
      return;
    }
    var mAdj = mult || 1;
    if (c && c._bagFrostTurns > 0) mAdj *= 0.75;
    var ret = origHit100.call(this, e, mAdj, extraCounter, pass, armor, clothes);
    // Уменьшаем счётчики эффектов сумки в конце хода врага
    if (c && c._bagLastTickTurn !== c.turn) {
      c._bagLastTickTurn = c.turn;
      if (c._bagFlashTurns > 0) c._bagFlashTurns -= 1;
      if (c._bagShredTurns > 0) c._bagShredTurns -= 1;
      if (c._bagFrostTurns > 0) c._bagFrostTurns -= 1;
      if (c._bagBerserkTurns > 0) c._bagBerserkTurns -= 1;
    }
    return ret;
  };

  // 4. ЖЁСТКАЯ ПЕРЕРАБОТКА ВЕРБОВКИ В БАНДУ (SL.core.gangsV2):
  //    - 10 НОВЫХ ТЁМНЫХ ОДИНОЧЕК + СВОБОДНЫЕ ОХОТНИКИ БЕЗ ГИЛЬДИЙ
  //    - ЗАПРЕТ НА ГИЛЬДЕЙСКИХ И НА БОЙЦОВ СИЛЬНЕЕ ИГРОКА!
  //    - РЕАЛИСТИЧНЫЕ ЦЕНЫ!
  if (SL.core.gangsV2) {
    SL.core.gangsV2.openNpcRecruitModal = function() {
      var s = SL.core.state.run;
      if (!s) return;
      this.ensureFields(s);
      SL.core.balance100.auditExistingGangMembers(s);
      var g = s.gangState;
      var cfg = this.getLevelCfg(g.level);
      var myP = SL.core.state.getPowerRating ? SL.core.state.getPowerRating() : 100;
      var myR = s.rank || "E";
      var self = this;

      g.namedMembers = g.namedMembers.filter(function(hid) {
        return !(Array.isArray(s.deadHunters) && s.deadHunters.indexOf(hid) !== -1);
      });

      // Текущий состав банды
      var currentCards = g.namedMembers.map(function(hid) {
        var lw = SL.core.balance100.findLoneWolfById(hid);
        var h = lw;
        if (!h) {
          var raw = (SL.data.hunters || []).find(function(x) { return x.id === hid; });
          h = raw ? (SL.core.world ? SL.core.world.getHunterSnapshot(raw) : raw) : null;
        }
        if (!h) return "";
        var rk = h.officialRank || h.rank || "E";
        var bonusPct = h.incPct || 8;
        return '<div class="lw-card lw-dark">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + rk + '">' + rk + '</span> <b>' + h.name + '</b></div><span class="pill pill-gold">+' + bonusPct + '% доход</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + (h.role || "Боец") + ' • ⚡' + (h.power || 100) + ' • Сражается с тобой в войнах банд</div>' +
          '<button class="btn btn-ghost" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.gangsV2.kickGangNpc(\'' + h.id + '\')">Выгнать из банды</button>' +
        '</div>';
      }).join("");

      // 10 новых тёмных одиночек (всегда свободны, вне гильдий!)
      var lwPool = SL.data.loneWolves.gang.filter(function(lw) { return g.namedMembers.indexOf(lw.id) === -1; });

      // Свободные охотники мира (строго БЕЗ гильдии и с кармой <= 0!)
      var freeHunters = (SL.data.hunters || []).map(function(h) {
        return SL.core.world ? SL.core.world.getHunterSnapshot(h) : h;
      }).filter(function(h) {
        if (!h || h.isDead || h.id === "sung_jinwoo") return false;
        if (g.namedMembers.indexOf(h.id) !== -1) return false;
        if (SL.core.balance100.isInAnyGuild(h)) return false;
        return self.getNpcKarma(h) <= 0;
      });

      var tabMode = this._npcFilter === "free" ? "free" : "lone";
      var poolList = (tabMode === "lone") ? lwPool : freeHunters;

      var poolCards = poolList.map(function(h) {
        var rk = h.officialRank || h.rank || "E";
        var nk = (typeof h.karma === "number") ? h.karma : self.getNpcKarma(h);
        var cost = h.cost || SL.core.balance100.calcFairRecruitCost(rk, h.power || 0);
        var tooStrong = SL.core.balance100.isStrongerThanPlayer(s, h);
        var atCap = g.namedMembers.length >= cfg.maxNamed;
        var canAfford = s.won >= cost;
        var disabled = tooStrong || atCap || !canAfford;

        return '<div class="lw-card ' + (tooStrong ? "lw-locked" : "lw-dark") + '">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + rk + '">' + rk + '</span> <b>' + h.name + '</b></div>' + self.getNpcKarmaBadge(nk) + '</div>' +
          '<div class="txt-dim" style="font-size:11px;">' + (h.role || "Наёмник") + ' • ⚡' + (h.power || 100) + ' • Одиночка (вне гильдий) • +' + (h.incPct || 8) + '% доход</div>' +
          (h.desc ? '<div class="txt-dim" style="font-size:11px;">' + h.desc + '</div>' : '') +
          '<button class="btn ' + (disabled ? "btn-ghost" : "btn-danger") + '" style="min-height:40px;padding:7px;font-size:12px;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.gangsV2.recruitGangNpc(\'' + h.id + '\',' + cost + ')">' +
            (tooStrong
              ? ('🔒 Сильнее тебя (нужен ранг ' + rk + ' и ⚡≥' + (h.power || 100) + ')')
              : (atCap ? ('Лимит Ур.' + g.level + ' (' + g.namedMembers.length + '/' + cfg.maxNamed + ')') : ('☠️ Принять в банду (-₩' + cost.toLocaleString("ru-RU") + ')'))) +
          '</button>' +
        '</div>';
      }).join("");

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-danger">[ 👥 ВЕРБОВКА ОДИНОЧЕК В БАНДУ (' + g.namedMembers.length + '/' + cfg.maxNamed + ') ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card txt-dim" style="font-size:11.5px;">В банду идут только <b>одиночки вне гильдий</b> с тёмной/нейтральной кармой и <b>не сильнее тебя</b> (твоя мощь: <b>' + myR + ' • ⚡' + myP + '</b>)! Персонажей из гильдий нанять нельзя!</div>' +
          (currentCards ? ('<div class="sys-title"><span class="txt-gold">Именные бойцы банды</span></div><div class="stack" style="gap:6px;">' + currentCards + '</div>') : '') +
          '<div class="grid-2">' +
            '<button class="chip ' + (tabMode === "lone" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangsV2._npcFilter=\'lone\';SL.core.gangsV2.openNpcRecruitModal()">☠️ Одиночки банды (10)</button>' +
            '<button class="chip ' + (tabMode === "free" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangsV2._npcFilter=\'free\';SL.core.gangsV2.openNpcRecruitModal()">🕵️ Свободные (' + freeHunters.length + ')</button>' +
          '</div>' +
          (poolCards ? ('<div class="stack" style="gap:6px;">' + poolCards + '</div>') : '<div class="card txt-dim" style="text-align:center;">Нет доступных свободных охотников без гильдии.</div>') +
        '</div>'
      );
    };

    SL.core.gangsV2.recruitGangNpc = function(hunterId, clientCost) {
      var s = SL.core.state.run;
      if (!s) return;
      this.ensureFields(s);
      var g = s.gangState, cfg = this.getLevelCfg(g.level);
      var h = SL.core.balance100.findLoneWolfById(hunterId);
      if (!h) {
        var rawH = (SL.data.hunters || []).find(function(x) { return x.id === hunterId; });
        h = rawH ? (SL.core.world ? SL.core.world.getHunterSnapshot(rawH) : rawH) : null;
      }
      if (!h) return;

      if (SL.core.balance100.isInAnyGuild(h)) {
        SL.ui.toast("🚫 " + h.name + " состоит в гильдии — в банду его нанять нельзя!", "danger");
        return;
      }
      if (SL.core.balance100.isStrongerThanPlayer(s, h)) {
        SL.ui.toast("🔒 " + h.name + " сильнее тебя! Сначала прокачай свой ранг и силу.", "danger");
        return;
      }
      var nk = (typeof h.karma === "number") ? h.karma : this.getNpcKarma(h);
      if (nk > 0) {
        SL.ui.toast("✨ " + h.name + " имеет светлую карму и отказывается идти в банду!", "danger");
        return;
      }
      if (g.namedMembers.length >= cfg.maxNamed) {
        SL.ui.toast("Лимит именных NPC банды Ур." + g.level + ": " + cfg.maxNamed + "! Прокачай уровень банды!", "warn");
        return;
      }
      var rk = h.officialRank || h.rank || "E";
      var cost = h.cost || SL.core.balance100.calcFairRecruitCost(rk, h.power || 0);
      if (s.won < cost) {
        SL.ui.toast("Нужно ₩" + cost.toLocaleString("ru-RU") + "!", "danger");
        return;
      }

      s.won -= cost;
      g.namedMembers.push(h.id);
      g.fear = Math.min(100, (g.fear || 0) + 5);
      if (SL.core.audio) SL.core.audio.playSfx("coin");
      SL.core.state.addLog("sys", "☠️ ВЕРБОВКА В БАНДУ: одиночка " + h.name + " [" + rk + "] вступил в «" + g.name + "» за ₩" + cost.toLocaleString("ru-RU") + "!");
      SL.ui.toast("☠️ " + h.name + " теперь в твоей банде!", "gold");
      SL.core.state.saveRun();
      this.openNpcRecruitModal();
      SL.ui.render();
    };
  }

  // Подключаем наших новых тёмных одиночек в отряд банды (buildGangBattleSquad) и расчёт дохода!
  if (SL.core.gangs && SL.core.gangs.buildGangBattleSquad) {
    var origSquad100 = SL.core.gangs.buildGangBattleSquad;
    SL.core.gangs.buildGangBattleSquad = function(s) {
      var squad = origSquad100.call(this, s);
      if (!s || !s.gangState || !Array.isArray(s.gangState.namedMembers)) return squad;
      s.gangState.namedMembers.forEach(function(hid) {
        if (squad.length >= 6) return;
        if (squad.some(function(m) { return m.id === hid; })) return;
        var lw = SL.core.balance100.findLoneWolfById(hid);
        if (lw) {
          squad.push({
            id: lw.id, name: "☠️ " + lw.name, rank: lw.rank, role: lw.role, roleKey: lw.roleKey || "fighter",
            hp: lw.hp, maxHp: lw.hp, atk: lw.atk, def: lw.def, crit: 18, lootShare: 0, isRandom: false, alive: true, fled: false
          });
        }
      });
      return squad;
    };
  }

  // Подключаем одиночек бизнеса к доходу бизнесов и в экран Светлой стороны (Бизнес-Империи)!
  if (SL.core.empire) {
    if (SL.core.empire.calcBizDailyIncome) {
      var origBizInc100 = SL.core.empire.calcBizDailyIncome;
      SL.core.empire.calcBizDailyIncome = function(s, biz) {
        var res = origBizInc100.call(this, s, biz);
        var pct = SL.core.balance100.getTotalBizStaffPct(s);
        if (pct > 0 && res) {
          if (typeof res === "number") return Math.round(res * (1 + pct / 100));
          if (typeof res.won === "number") res.won = Math.round(res.won * (1 + pct / 100));
        }
        return res;
      };
    }

    if (SL.core.empire.renderEmpireTab) {
      var origRenderEmp100 = SL.core.empire.renderEmpireTab;
      SL.core.empire.renderEmpireTab = function() {
        var html = origRenderEmp100.call(this);
        var s = SL.core.state.run;
        if (s && s.empire && this._view === "light") {
          SL.core.balance100.ensureBizStaff(s);
          var stCnt = s.empire.bizStaff.length;
          var pct = SL.core.balance100.getTotalBizStaffPct(s);
          var staffBtn = '<button class="btn btn-success-ui" style="min-height:44px;padding:9px;font-size:12.5px;" onclick="SL.core.balance100.openBizStaffModal()">👔 Персонал и Охрана Бизнеса — Одиночки (' + stCnt + '/4' + (pct > 0 ? (' • +' + pct + '% дохода') : '') + ') ▸</button>';
          var hubPos = html.indexOf('<div class="hub-back-bar');
          if (hubPos !== -1) {
            var tEndB = html.indexOf('</div>', hubPos);
            var oEndB = tEndB !== -1 ? html.indexOf('</div>', tEndB + 6) : -1;
            var endBack = (oEndB !== -1 && html.slice(hubPos, tEndB).indexOf('hub-back-title') !== -1) ? oEndB : tEndB;
            if (endBack !== -1) html = html.slice(0, endBack + 6) + staffBtn + html.slice(endBack + 6);
          } else {
            html = staffBtn + html;
          }
        }
        return html;
      };
    }
  }

  // Добавляем одиночек бизнеса в защиту бизнеса от налёта банд!
  var origEnterCombat100 = SL.ui.render;
  var _bizStaffAddedId = null;
  SL.ui.render = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, g = s ? s.currentGate : null;
    if (SL.core.state.screen === "combat" && c && c.isBizDefense && g && Array.isArray(g.raidSquad) && _bizStaffAddedId !== g.id) {
      _bizStaffAddedId = g.id;
      SL.core.balance100.ensureBizStaff(s);
      (s.empire.bizStaff || []).forEach(function(id) {
        if (g.raidSquad.length >= 5) return;
        if (g.raidSquad.some(function(m) { return m.id === id; })) return;
        var lw = SL.data.loneWolves.business.find(function(x) { return x.id === id; });
        if (lw) {
          g.raidSquad.push({
            id: lw.id, name: "👔 " + lw.name, rank: lw.rank, role: lw.role, roleKey: lw.roleKey || "tank",
            hp: lw.hp, maxHp: lw.hp, atk: lw.atk, def: lw.def, crit: 15, lootShare: 0, isRandom: false, alive: true, fled: false
          });
        }
      });
    }
    return origEnterCombat100.call(this);
  };

  // 5. ЗАХВАТ ГИЛЬДИИ = РОЗЫСК СРАЗУ ДО 2 + 15-ДНЕВНЫЙ КУЛДАУН НА ЗАХВАТ РАЙОНА ИЛИ ГИЛЬДИИ!
  if (SL.core.gangs) {
    // Жёсткая проверка ≥ 2 районов при покупке контрабанды на Складе + пояснение про Сумку боя!
    if (SL.core.gangs.buySmuggleItem) {
      var origSmug100 = SL.core.gangs.buySmuggleItem;
      SL.core.gangs.buySmuggleItem = function(itemId, price) {
        var s = SL.core.state.run;
        if (s && SL.core.gangsV2 && SL.core.gangsV2.getOwnedDistrictCount(s) < 2) {
          SL.ui.toast("🔒 Тайный склад открывается только при контроле ≥ 2 районов!", "danger");
          return;
        }
        return origSmug100.call(this, itemId, price);
      };
    }

    // 15-дневный КД при попытке начать захват нового района!
    if (SL.core.gangs.doDistrictStage1) {
      var origDs1_100 = SL.core.gangs.doDistrictStage1;
      SL.core.gangs.doDistrictStage1 = function(distId) {
        var s = SL.core.state.run;
        var cd = SL.core.balance100.getCaptureCooldownLeft(s);
        var dSt = (s && s.gangState && s.gangState.districts) ? s.gangState.districts[distId] : null;
        if (cd > 0 && !(dSt && dSt.owned)) {
          SL.ui.toast("⏳ Захватывать район или гильдию можно 1 раз в 15 дней! Осталось: " + cd + " дн.", "danger");
          return;
        }
        return origDs1_100.call(this, distId);
      };
    }

    if (SL.core.gangs.startDistrictBattle) {
      var origDsB_100 = SL.core.gangs.startDistrictBattle;
      SL.core.gangs.startDistrictBattle = function(distId, stageNum) {
        var s = SL.core.state.run;
        var cd = SL.core.balance100.getCaptureCooldownLeft(s);
        var dSt = (s && s.gangState && s.gangState.districts) ? s.gangState.districts[distId] : null;
        // Оборону своего района не блокируем! Блокируем только захват чужого района на КД
        if (cd > 0 && !(dSt && dSt.owned)) {
          SL.ui.toast("⏳ Захватывать район или гильдию можно 1 раз в 15 дней! Осталось: " + cd + " дн.", "danger");
          return;
        }
        return origDsB_100.call(this, distId, stageNum);
      };
    }

    // Фиксируем день захвата района при успешном взятии!
    if (SL.core.gangs.decideBossFate) {
      var origFate100 = SL.core.gangs.decideBossFate;
      SL.core.gangs.decideBossFate = function(distId, choice) {
        var s = SL.core.state.run;
        var ret = origFate100.call(this, distId, choice);
        if (s && s.gangState && s.gangState.districts && s.gangState.districts[distId] && s.gangState.districts[distId].owned) {
          SL.core.balance100.markMajorCaptureNow(s);
          SL.core.state.saveRun();
        }
        return ret;
      };
    }

    // Показываем статус 15-дневного КД захвата + подсказку на Складе про кнопку 🎒 Сумка в бою!
    if (SL.core.gangs.renderDarkSideScreen) {
      var origDark100 = SL.core.gangs.renderDarkSideScreen;
      SL.core.gangs.renderDarkSideScreen = function() {
        var html = origDark100.call(this);
        var s = SL.core.state.run;
        if (!s || !s.gangState || !s.gangState.created) return html;
        var cd = SL.core.balance100.getCaptureCooldownLeft(s);
        var strip = '<div class="cd-capture-strip ' + (cd === 0 ? "cd-ready" : "") + '">' +
          '<span>🏴 Захват района / гильдии (1 раз в 15 дн.):</span>' +
          '<b>' + (cd === 0 ? "✔ ДОСТУПНО" : ("⏳ через " + cd + " дн.")) + '</b>' +
        '</div>';
        var tPos = html.indexOf('<div class="gw-subtab-grid">');
        if (tPos !== -1) html = html.slice(0, tPos) + strip + html.slice(tPos);

        if (this._activeSubTab === "smuggle") {
          var bagHint = '<div class="card" style="border-color:#fde047;font-size:11.5px;">💡 <b>Как применять в бою:</b> все купленные гранаты, Сыворотка Берсерка и Камень Возврата доступны прямо в бою через кнопку <b class="txt-gold">🎒 Сумка</b> (0 MP, не тратят ход)!</div>';
          var endTabs = html.indexOf('</div>', html.indexOf('gw-subtab-grid'));
          if (endTabs !== -1) html = html.slice(0, endTabs + 6) + bagHint + html.slice(endTabs + 6);
        }
        return html;
      };
    }
  }

  // 15-дневный КД на захват/штурм гильдии + СРАЗУ РОЗЫСК УР. 2 при захвате гильдии!
  if (SL.core.guildWars) {
    if (SL.core.guildWars.launchGuildWarBattle) {
      var origLaunchGw100 = SL.core.guildWars.launchGuildWarBattle;
      SL.core.guildWars.launchGuildWarBattle = function() {
        var s = SL.core.state.run;
        var cd = SL.core.balance100.getCaptureCooldownLeft(s);
        // Проверяем, не продолжается ли уже начатая 2-я/3-я волна того же штурма
        var inWave = !!(s && s.guildWarState && s.guildWarState.activeSiege && s.guildWarState.activeSiege.wave > 1);
        if (cd > 0 && !inWave) {
          SL.ui.toast("⏳ Захват района или гильдии доступен раз в 15 дней! Осталось: " + cd + " дн.", "danger");
          return;
        }
        return origLaunchGw100.apply(this, arguments);
      };
    }

    if (SL.core.guildWars.onGuildSiegeVictory) {
      var origGwVic100 = SL.core.guildWars.onGuildSiegeVictory;
      SL.core.guildWars.onGuildSiegeVictory = function() {
        var s = SL.core.state.run;
        var ret = origGwVic100.call(this);
        // Проверяем: если штурм завершён (гильдия захвачена/уничтожена) — СРАЗУ Розыск Ур. 2 + 15-дневный КД!
        var siegeFinished = !(s && s.guildWarState && s.guildWarState.activeSiege);
        if (s && siegeFinished) {
          SL.core.balance100.markMajorCaptureNow(s);
          if (SL.core.assoc) {
            SL.core.assoc.ensureFields(s);
            var org = SL.core.assoc.getActiveOrg(s);
            if (org) {
              var prevW = s.assocState.wantedLevel || 0;
              s.assocState.wantedLevel = (prevW >= 2) ? 3 : 2; // СРАЗУ минимум 2-й уровень Розыска!
              s.assocState.lastCrimeDay = s.day;
              SL.core.state.addLog("bad", "🚨 [ЗАХВАТ ГИЛЬДИИ] Уровень Розыска Ассоциации МГНОВЕННО поднят до Ур." + s.assocState.wantedLevel + "! Следующий захват района/гильдии возможен через 15 дней.");
              if (SL.core.notify) {
                SL.core.notify.push({
                  tag: "РОЗЫСК УР." + s.assocState.wantedLevel + "!", ico: "🚨", tone: "danger",
                  title: "Захват гильдии поднял тревогу!",
                  text: "Уровень Розыска сразу повышен до " + s.assocState.wantedLevel + " — Ассоциация выслала охотников!",
                  action: "association"
                });
              }
            }
          }
          SL.core.state.saveRun();
        }
        return ret;
      };
    }
  }

  // 6. ФИКС ЭКСПЛОЙТА №1: БЕСКОНЕЧНЫЙ ФАРМ СТАТОВ В ТЮРЬМЕ (prison_system_v095.js)
  if (SL.core.prison && SL.core.prison.doCellAction) {
    SL.core.prison.doCellAction = function(actId) {
      var s = SL.core.state.run;
      if (!s || !this.isInPrison(s)) return;
      var p = s.prisonState;
      if (p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия за день — нажми «🌙 Отбой»!", "warn"); return; }
      if (typeof p.statGainsThisTerm !== "number") p.statGainsThisTerm = 0;

      p.actionsToday += 1;
      var canGainStat = p.statGainsThisTerm < 2; // Максимум +2 постоянных стата за одну отсидку!
      var gotStat = canGainStat && (Math.random() < 0.22);

      if (actId === "pushups") {
        s.fatigue = Math.min(100, s.fatigue + 18); p.respect = Math.min(100, p.respect + 6);
        this.markMech(s, 21);
        if (gotStat) { s.stats.str += 1; p.statGainsThisTerm += 1; SL.ui.toast("💪 Прорыв на турниках: +1 STR навсегда (" + p.statGainsThisTerm + "/2 за срок), +6 Авторитета!", "gold"); }
        else SL.ui.toast("💪 Отжимания в кандалах: +6 Авторитета (шанс +1 STR — 22%, лимит 2 за срок).");
      } else if (actId === "shadowbox") {
        s.fatigue = Math.min(100, s.fatigue + 16); p.respect = Math.min(100, p.respect + 5);
        this.markMech(s, 22);
        if (gotStat) { s.stats.agi += 1; p.statGainsThisTerm += 1; SL.ui.toast("💨 Прорыв в бою с тенью: +1 AGI навсегда (" + p.statGainsThisTerm + "/2 за срок)!", "gold"); }
        else SL.ui.toast("💨 Бой с тенью во дворе: +5 Авторитета (шанс +1 AGI — 22%).");
      } else if (actId === "meditate") {
        s.mp = s.maxMp; p.behavior = Math.min(100, p.behavior + 10);
        this.markMech(s, 23);
        if (gotStat) { s.stats.int += 1; p.statGainsThisTerm += 1; SL.ui.toast("🧘 Просветление: +1 INT навсегда (" + p.statGainsThisTerm + "/2 за срок), +10 УДО!", "gold"); }
        else SL.ui.toast("🧘 Медитация: 100% MP и +10 УДО (шанс +1 INT — 22%).");
      } else if (actId === "canteen") {
        s.hunger = 100; s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.35));
        this.markMech(s, 27); SL.ui.toast("🍲 Тюремная пайка: 100% сытости и +35% HP!", "gold");
      }
      SL.core.state.recalcDerived(false);
      SL.core.state.saveRun();
      SL.ui.render();
    };

    var origImp100 = SL.core.prison.imprisonPlayer;
    SL.core.prison.imprisonPlayer = function(s, reason) {
      var ret = origImp100.call(this, s, reason);
      if (s && s.prisonState) s.prisonState.statGainsThisTerm = 0;
      return ret;
    };
  }

  // 7. ФИКС ЭКСПЛОЙТА №2: ДНЕВНОЙ ЛИМИТ 15 VIP-ИГР КАЗИНО + БАЛАНС КОЛЕСА ФОРТУНЫ (qol_casino_v099.js)
  if (SL.core.casinoPlus) {
    var cp = SL.core.casinoPlus;
    function consumeVipPlayLimit(s) {
      if (!s) return false;
      if (!s.mgState) s.mgState = {};
      if (s.mgState.vipDay !== s.day) { s.mgState.vipDay = s.day; s.mgState.vipPlaysToday = 0; }
      if ((s.mgState.vipPlaysToday || 0) >= 15) {
        SL.ui.toast("🎰 Дневной лимит VIP-зала исчерпан (15/15 игр сегодня) — приходи завтра!", "warn");
        return false;
      }
      s.mgState.vipPlaysToday = (s.mgState.vipPlaysToday || 0) + 1;
      return true;
    }

    ["startCrash", "startMines", "dealBaccarat"].forEach(function(fn) {
      if (typeof cp[fn] === "function") {
        var origFn = cp[fn];
        cp[fn] = function() {
          var s = SL.core.state.run;
          if (!consumeVipPlayLimit(s)) return;
          return origFn.apply(this, arguments);
        };
      }
    });

    // Балансируем Колесо Фортуны: золото строго от ставки, Лут-бокс только от ставки ≥ 500к ₩!
    if (typeof cp.spinWheel === "function") {
      var origSpin100 = cp.spinWheel;
      cp.spinWheel = function() {
        var s = SL.core.state.run;
        if (!consumeVipPlayLimit(s)) return;
        var b = this.wheel.bet || 100000;
        var scaledGold = b >= 2000000 ? 180 : (b >= 500000 ? 90 : (b >= 100000 ? 35 : 12));
        this.wheel.sectors[5].bonusGold = scaledGold;
        this.wheel.sectors[5].lbl = "🪙 +" + scaledGold + "🪙";
        this.wheel.sectors[0].bonusBox = (b >= 500000);
        this.wheel.sectors[0].lbl = (b >= 500000) ? "👑 ×10+🎁" : "👑 ×10";
        return origSpin100.apply(this, arguments);
      };
    }
  }

  // 8. Версия v1.0.0 на Титульном экране
  var origViewTitle100 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle100.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.0.0 • Сумка Боя, 20 Одиночек (Банда/Бизнес) и Глобальный Ребаланс"
    );
  };
})();
