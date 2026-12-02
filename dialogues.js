window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 4/15 (v0.5.3): ОБЩЕНИЕ С NPC И МНОГОВАРИАНТНЫЕ ДИАЛОГИ
// Многошаговые ветвящиеся диалоги (2–3 шага) с реальными последствиями:
// наводки на богатые Врата, персональные скидки, спарринги (+1 стат),
// секреты гильдий, примирение с Чёрным списком и 10 именных веток!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.3";
}

SL.core.dialogue = {
  active: null, // { hunterId, nodeId, tree }

  ensureFields: function(s) {
    if (!s) return;
    if (!s.npcTalkDays || typeof s.npcTalkDays !== "object") s.npcTalkDays = {};
    if (!s.npcDiscounts || typeof s.npcDiscounts !== "object") s.npcDiscounts = {}; // { hunterId: 0.80 }
    if (!s.dialogueFlags || typeof s.dialogueFlags !== "object") s.dialogueFlags = {};
  },

  canTalkToday: function(hunterId) {
    var s = SL.core.state.run;
    if (!s) return false;
    this.ensureFields(s);
    return s.npcTalkDays[hunterId] !== s.day;
  },

  // Спавн особых богатых Врат по наводке NPC (бесплатная лицензия + бонус лута!)
  spawnRichGate: function(sourceName) {
    var s = SL.core.state.run;
    if (!s) return null;
    var rank = s.rank || "E";
    var cfg = SL.core.raid.getGateConfig(rank);
    var dists = SL.core.world.DISTRICTS || ["Каннам", "Мапо", "Сонпа"];
    var dist = dists[Math.floor(Math.random() * dists.length)];
    var gate = {
      id: "rich_g_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      rank: rank,
      district: "★ НАВОДКА (" + dist + ")",
      daysLeft: 4,
      roomsTotal: cfg.rooms,
      entryFee: 0,
      minTeam: cfg.minTeam,
      maxTeam: 8,
      minibossRooms: cfg.minibossRooms.slice(),
      isRed: false,
      isRichGate: true,
      tipSource: sourceName
    };
    s.activeGates.unshift(gate);
    SL.core.state.addLog("sys", "🗺 НАВОДКА ОТ " + sourceName.toUpperCase() + ": Открыты богатые Врата [" + rank + "-ранг, без лицензии, +45% лута]!");
    return gate;
  },

  grantPersonalDiscount: function(hunterId, hunterName) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    s.npcDiscounts[hunterId] = 0.80;
    SL.core.state.addLog("good", "🤝 ДОГОВОРЁННОСТЬ: " + hunterName + " дал тебе личную скидку -20% на найм и ежедневную зарплату!");
  },

  runSparring: function(h) {
    var s = SL.core.state.run;
    var roleStat = { tank: "vit", fighter: "str", assassin: "agi", ranger: "agi", mage: "int", healer: "int", scout: "per" };
    var statLabels = { str: "Сила", agi: "Ловкость", vit: "Живучесть", int: "Интеллект", per: "Восприятие" };
    var key = roleStat[h.roleKey || "fighter"] || "str";
    s.fatigue = Math.min(100, s.fatigue + 14);
    var chance = Math.max(0.28, 0.62 - s.stats[key] * 0.012);
    if (Math.random() < chance) {
      s.stats[key] += 1;
      SL.core.state.recalcDerived(false);
      SL.ui.spawnFloatText(statLabels[key] + " +1", "#38bdf8");
      return "Спарринг с " + h.name + " прошёл блестяще! Ты перенял приём: " + statLabels[key] + " +1! (+14% уст.)";
    }
    return "Вы с " + h.name + " провели жёсткий учебный бой (+14% уст.). Прорыва стата не случилось, но уважение выросло.";
  },

  // === СБОРКА МНОГОШАГОВОГО ДЕРЕВА ДИАЛОГА ===
  buildTree: function(h) {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var rel = SL.core.relations.getRel(h.id);
    var bl = SL.core.relations.getBlacklistInfo(h.id);
    var inParty = Array.isArray(s.party) && s.party.indexOf(h.id) !== -1;
    var hasDisc = !!(s.npcDiscounts && s.npcDiscounts[h.id]);
    var gid = SL.core.guilds ? SL.core.guilds.findGuildIdForHunter(h) : null;
    var gObj = gid ? SL.core.guilds.getGuildById(gid) : null;

    // 0. ОСОБАЯ ВЕТКА ПРИМИРЕНИЯ, ЕСЛИ ОХОТНИК В ЧЁРНОМ СПИСКЕ!
    if (bl) {
      return {
        title: "Напряжённый разговор: " + h.name + " [ЧС]",
        start: "bl_1",
        nodes: {
          bl_1: {
            text: h.name + " хмуро скрещивает руки и даже не садится за столик: «Я уже всё сказал, когда уходил (" + bl.reason + "). Зачем ты пришёл?»",
            choices: [
              { label: "Признать свою ошибку прямо и без оправданий", next: "bl_apology" },
              { label: "Положить на стол 40 000 ₩: «Компенсация за прошлый бардак»", reqWon: 40000, next: "bl_bribe" },
              { label: "Напомнить, что в Сеуле слабым не выжить, а со мной выгодно", next: "bl_cold" }
            ]
          },
          bl_apology: {
            text: function() {
              if (h.traitKey === "loyal" || h.traitKey === "brave" || h.traitKey === "coward") {
                return h.name + " долго молчит, затем выдыхает: «Хоть смелости хватило признать... Но словами доверие не вернёшь. Докажи делом.»";
              }
              return h.name + " скептически щурится: «Красивые извинения, но мне нужны гарантии, а не речи.»";
            },
            choices: [
              {
                label: "Пообещать честный делёж и беречь отряд (+Карма, +Отн.)",
                finish: function() {
                  var gain = (h.traitKey === "loyal" || h.traitKey === "brave") ? 14 : 9;
                  var nr = SL.core.relations.addRel(h.id, gain);
                  SL.core.state.addKarma(4);
                  return { type: "good", msg: "Искренний разговор смягчил " + h.name + " (Отн. +" + gain + " → " + nr + ", +4 Кармы)." };
                }
              },
              {
                label: "Отступить и дать время остыть (+6 Отн.)",
                finish: function() {
                  var nr = SL.core.relations.addRel(h.id, 6);
                  return { type: "neutral", msg: "Ты не стал давить на " + h.name + " (Отн. +6 → " + nr + ")." };
                }
              }
            ]
          },
          bl_bribe: {
            text: "Ты двигаешь конверт с деньгами. " + h.name + " смотрит на купюры...",
            choices: [
              {
                label: "Завершить передачу (-40 000 ₩)",
                finish: function() {
                  s.won -= 40000;
                  if (h.traitKey === "greedy" || h.traitKey === "tactical") {
                    var nr = SL.core.relations.addRel(h.id, 16);
                    return { type: "good", msg: h.name + " пересчитал купюры и усмехнулся: «Вот это деловой разговор!» (Отн. +16 → " + nr + ")." };
                  }
                  var nr2 = SL.core.relations.addRel(h.id, 7);
                  return { type: "warn", msg: h.name + " недовольно хмыкнул: «Думаешь, всё решается деньгами?» — но конверт забрал (Отн. +7 → " + nr2 + ")." };
                }
              }
            ]
          },
          bl_cold: {
            text: h.name + " холодно усмехается: «Ты ничуть не изменился. Всё такой же эгоист.»",
            choices: [
              {
                label: "Уйти, не тратя время",
                finish: function() {
                  var delta = (h.traitKey === "psycho" || h.traitKey === "tactical") ? 4 : -8;
                  var nr = SL.core.relations.addRel(h.id, delta);
                  return { type: delta > 0 ? "neutral" : "bad", msg: delta > 0 ? h.name + " неожиданно уважает твою жёсткость (Отн. +4 → " + nr + ")." : "Разговор лишь усугубил вражду с " + h.name + " (Отн. -8 → " + nr + ")." };
                }
              }
            ]
          }
        }
      };
    }

    // 1. ИМЕННЫЕ МНОГОШАГОВЫЕ ДИАЛОГИ ДЛЯ КЛЮЧЕВЫХ ПЕРСОНАЖЕЙ!
    var named = this.getNamedTree(h, rel, inParty, hasDisc, gObj, gid);
    if (named) return named;

    // 2. УНИВЕРСАЛЬНЫЕ МНОГОШАГОВЫЕ ВЕТКИ ПО ХАРАКТЕРУ И СТАТУСУ (ДЛЯ ВСЕХ 154 NPC!)
    return this.getGenericTree(h, rel, inParty, hasDisc, gObj, gid);
  },

  getNamedTree: function(h, rel, inParty, hasDisc, gObj, gid) {
    var s = SL.core.state.run;

    if (h.id === "kr_jinwoo") {
      return {
        title: "Тайная встреча: Сон Джин-Ву",
        start: "n1",
        nodes: {
          n1: {
            text: "Сон Джин-Ву стоит в тени многоэтажки. Его глаза на секунду вспыхивают холодным синим светом: «Чувствую от тебя знакомый отголосок Системы. О чём ты хочешь поговорить?»",
            choices: [
              { label: "Обсудить скрытые механики Системы и рост силы", next: "n_sys" },
              { label: "Спросить, не видел ли он аномальных Врат без охраны", next: "n_gate" },
              { label: "Предложить короткий спарринг без смертельных техник", next: "n_spar" }
            ]
          },
          n_sys: {
            text: "«Система не просто раздаёт награды — она готовит нас к чему-то огромному. Я видел Храм Картенона изнутри. Не доверяй её подсказкам вслепую.»",
            choices: [
              {
                label: "«Тогда будем прикрывать друг другу спины» (+10 Отн., +5 Кармы)",
                finish: function() {
                  var nr = SL.core.relations.addRel(h.id, 10);
                  SL.core.state.addKarma(5);
                  return { type: "good", msg: "Сон Джин-Ву кивнул: «Договорились. Если будет жарко — зови.» (Отн. +10 → " + nr + ", +5 Кармы)." };
                }
              },
              {
                label: "«Каждый Игрок сам за себя — я заберу вершину первым» (+80 🪙, -6 Отн.)",
                finish: function() {
                  var nr = SL.core.relations.addRel(h.id, -6);
                  s.gold += 80;
                  SL.core.state.addKarma(-5);
                  return { type: "warn", msg: "Джин-Ву усмехнулся: «Посмотрим, кто дойдёт до конца.» Всплеск соперничества Системы дал +80 🪙 (Отн. -6 → " + nr + ")." };
                }
              }
            ]
          },
          n_gate: {
            text: "«В промзоне фонит странный разлом — Ассоциация его проглядела. Мне он уже мелковат, но тебе подойдёт.»",
            choices: [
              {
                label: "Забрать координаты богатых Врат (+Наводка, +6 Отн.)",
                finish: function() {
                  SL.core.dialogue.spawnRichGate(h.name);
                  var nr = SL.core.relations.addRel(h.id, 6);
                  return { type: "sys", msg: "Сон Джин-Ву скинул координаты скрытого разлома — во вкладке 🌀 Врата появилась «★ НАВОДКА» (бесплатно, +45% лута)! Отн. " + nr + "." };
                }
              }
            ]
          },
          n_spar: {
            text: "Джин-Ву крутит кинжал на пальце: «Пять минут на скорости. Попробуй не моргать.»",
            choices: [
              {
                label: "Начать спарринг (шанс +1 стата, +8 Отн.)",
                finish: function() {
                  var rTxt = SL.core.dialogue.runSparring(h);
                  var nr = SL.core.relations.addRel(h.id, 8);
                  return { type: "good", msg: rTxt + " Отношения с Джин-Ву: " + nr + "." };
                }
              }
            ]
          }
        }
      };
    }

    if (h.id === "kr_s_2") { // Ча Хэ Ин
      return {
        title: "Разговор с Ча Хэ Ин [S]",
        start: "n1",
        nodes: {
          n1: {
            text: "Ча Хэ Ин слегка морщится, держа платок у лица, но вдруг удивлённо опускает его: «Странно... От других охотников пахнет гнилой маной, а от тебя — иначе. Как ты это делаешь?»",
            choices: [
              { label: "Отшутиться и попросить оценить твою стойку мечника", next: "n_blade" },
              { label: "Спросить о делах в гильдии «Охотники»", next: "n_guild" },
              { label: "Признаться, что твоя сила не подчиняется обычным законам", next: "n_secret" }
            ]
          },
          n_blade: {
            text: "«У тебя есть потенциал, но замах слишком широкий. Встань вот так — я покажу шаг Танцовщицы Меча.»",
            choices: [
              {
                label: "Повторить связку с Ча Хэ Ин (Спарринг, +9 Отн.)",
                finish: function() {
                  var rTxt = SL.core.dialogue.runSparring(h);
                  var nr = SL.core.relations.addRel(h.id, 9);
                  return { type: "good", msg: rTxt + " Ча Хэ Ин довольна твоей реакцией (Отн. " + nr + ")." };
                }
              }
            ]
          },
          n_guild: {
            text: "«Чхве Джон Ин сейчас перегружен бумагами и переговорами с Ассоциацией. Если хочешь укрепить статус перед нашей гильдией — сейчас удачный момент.»",
            choices: [
              {
                label: "Попросить замолвить за тебя слово перед Чхве Джон Ином (+10 Отн. с «Охотниками»)",
                finish: function() {
                  var nr = SL.core.relations.addRel(h.id, 6);
                  if (SL.core.guilds) SL.core.guilds.changeRelation("kg_hunters", 10);
                  SL.core.state.addReputation(6);
                  return { type: "good", msg: "Ча Хэ Ин передала рекомендацию в штаб «Охотников» (+10 Отн. с гильдией, +6 Реп., Отн. с Ча Хэ Ин " + nr + ")!" };
                }
              }
            ]
          },
          n_secret: {
            text: s.karma < -15
              ? "Глаза Ча Хэ Ин становятся ледяными: «Значит, в этой силе есть привкус крови. Не переходи черту, иначе мы встретимся уже с клинками.»"
              : "Ча Хэ Ин внимательно смотрит тебе в глаза: «Похоже, в Сеуле действительно меняется эпоха. Надеюсь, ты будешь на стороне людей.»",
            choices: [
              {
                label: "Завершить разговор",
                finish: function() {
                  var d = s.karma < -15 ? -8 : 11;
                  var nr = SL.core.relations.addRel(h.id, d);
                  if (d > 0) SL.core.state.addKarma(4);
                  return { type: d > 0 ? "good" : "bad", msg: d > 0 ? "Ча Хэ Ин прониклась к тебе уважением (Отн. +11 → " + nr + ", +4 Кармы)." : "Твоя тёмная Карма оттолкнула Ча Хэ Ин (Отн. -8 → " + nr + ")." };
                }
              }
            ]
          }
        }
      };
    }

    if (h.id === "kr_s_1") { // Го Гун Хи
      return {
        title: "Аудиенция: Председатель Го Гун Хи",
        start: "n1",
        nodes: {
          n1: {
            text: "Седовласый Председатель Ассоциации откладывает документы и устало улыбается: «Молодой охотник, чья аура не похожа на других. Что привело тебя в мой кабинет?»",
            choices: [
              { label: "Попросить экстренную лицензию на нераспределённые Врата", next: "n_gate" },
              { label: "Обсудить политику Ассоциации и произвол гильдий", next: "n_pol" }
            ]
          },
          n_gate: {
            text: "«Гильдии всё чаще бросают сложные разломы без выгоды. Если ты готов зачистить один такой — я выпишу бесплатный пропуск.»",
            choices: [
              {
                label: "Взять спецпропуск Ассоциации (+Богатые Врата, +8 Реп.)",
                finish: function() {
                  SL.core.dialogue.spawnRichGate(h.name);
                  SL.core.state.addReputation(8);
                  var nr = SL.core.relations.addRel(h.id, 8);
                  return { type: "sys", msg: "Го Гун Хи лично подписал пропуск: во вкладке 🌀 Врата открылась «★ НАВОДКА» (+8 Реп., Отн. " + nr + ")!" };
                }
              }
            ]
          },
          n_pol: {
            text: "«Запомни: Ассоциация держится не на силе одного человека, а на доверии граждан. Не продавай совесть за воны.»",
            choices: [
              {
                label: "Поддержать идеалы Председателя (+10 Реп., +6 Кармы, +10 Отн.)",
                finish: function() {
                  SL.core.state.addReputation(10);
                  SL.core.state.addKarma(6);
                  var nr = SL.core.relations.addRel(h.id, 10);
                  return { type: "good", msg: "Го Гун Хи тепло сжал твоё плечо (+10 Реп., +6 Кармы, Отн. " + nr + ")." };
                }
              },
              {
                label: "Ответить, что выживает лишь тот, кто берёт власть силой (-8 Отн., -6 Кармы)",
                finish: function() {
                  SL.core.state.addKarma(-6);
                  var nr = SL.core.relations.addRel(h.id, -8);
                  return { type: "warn", msg: "Председатель тяжело вздохнул: «Жаль слышать это от столь сильного бойца.» (Отн. -8 → " + nr + ")." };
                }
              }
            ]
          }
        }
      };
    }

    if (h.id === "kr_d_1") { // Ю Джин Хо
      return {
        title: "Беседа с Ю Джин Хо [Наследник Юджин]",
        start: "n1",
        nodes: {
          n1: {
            text: "Ю Джин Хо в дорогом костюме радостно машет тебе рукой: «Хён-ним! Рад встрече! У отца в «Юджин Констракшн» куча новостей про рынок кристаллов и рейды!»",
            choices: [
              { label: "Попросить инвестицию на экипировку под честное слово", next: "n_money" },
              { label: "Узнать, какие Врата сейчас выкупили «Юджин»", next: "n_gate" },
              { label: "Договориться о дружеской скидке для отряда", next: "n_disc" }
            ]
          },
          n_money: {
            text: "«Для тебя, хён-ним? Без проблем! Правда, отец следит за счетами, так что могу выделить только из личного фонда.»",
            choices: [
              {
                label: "Принять помощь (+65 000 ₩, +6 Отн.)",
                finish: function() {
                  s.won += 65000;
                  var nr = SL.core.relations.addRel(h.id, 6);
                  return { type: "good", msg: "Ю Джин Хо перевёл +65 000 ₩ на нужды отряда! (Отн. " + nr + ")." };
                }
              },
              {
                label: "Благородно отказаться: «Справлюсь сам, цени дружбу» (+14 Отн., +5 Кармы)",
                finish: function() {
                  SL.core.state.addKarma(5);
                  var nr = SL.core.relations.addRel(h.id, 14);
                  return { type: "good", msg: "Ю Джин Хо чуть не прослезился от уважения: «Настоящий брат!» (Отн. +14 → " + nr + ", +5 Кармы)." };
                }
              }
            ]
          },
          n_gate: {
            text: "«Мы перекупили один жирный разлом, но наёмники сорвались. Забирай пропуск бесплатно!»",
            choices: [
              {
                label: "Забрать пропуск (+Богатые Врата, +8 Отн.)",
                finish: function() {
                  SL.core.dialogue.spawnRichGate(h.name);
                  var nr = SL.core.relations.addRel(h.id, 8);
                  return { type: "sys", msg: "Во вкладке 🌀 Врата появились богатые Врата от «Юджин» (Отн. " + nr + ")!" };
                }
              }
            ]
          },
          n_disc: {
            text: "«Да я и так готов помогать тебе за символическую плату, хён-ним!»",
            choices: [
              {
                label: "Закрепить скидку -20% на найм и ЗП (+8 Отн.)",
                finish: function() {
                  SL.core.dialogue.grantPersonalDiscount(h.id, h.name);
                  var nr = SL.core.relations.addRel(h.id, 8);
                  return { type: "good", msg: "Личная скидка -20% с Ю Джин Хо оформлена! (Отн. " + nr + ")." };
                }
              }
            ]
          }
        }
      };
    }

    if (h.id === "kr_s_4" || h.id === "kr_s_3" || h.id === "hw_thomas") { // Топ-главы гильдий
      return {
        title: "Переговоры с " + h.name + " [" + h.rank + "]",
        start: "n1",
        nodes: {
          n1: {
            text: h.name + " оценивающе смотрит на тебя: «Слышал твоё имя в сводках Сеула. Говори коротко — моё время стоит миллионы вон.»",
            choices: [
              { label: "Предложить обмен разведданными по Вратам", next: "n_intel" },
              { label: "Показать боевой дух и попросить короткий спарринг", next: "n_spar" },
              { label: "Попробовать сбить цену контракта (-20% скидка)", next: "n_deal" }
            ]
          },
          n_intel: {
            text: "«Дельное предложение. Мои разведчики засекли аномальную жилу, до которой у основных отрядов не доходят руки.»",
            choices: [
              {
                label: "Получить наводку на Врата (+Богатые Врата, +7 Отн.)",
                finish: function() {
                  SL.core.dialogue.spawnRichGate(h.name);
                  if (gid && SL.core.guilds) SL.core.guilds.changeRelation(gid, 6);
                  var nr = SL.core.relations.addRel(h.id, 7);
                  return { type: "sys", msg: h.name + " передал координаты богатых Врат (+6 Отн. с гильдией, Отн. с лидером " + nr + ")!" };
                }
              }
            ]
          },
          n_spar: {
            text: "«Смело. Посмотрим, на что ты способен без скидок на ранг!»",
            choices: [
              {
                label: "Выйти на спарринг (шанс +1 стата, +9 Отн.)",
                finish: function() {
                  var rTxt = SL.core.dialogue.runSparring(h);
                  var nr = SL.core.relations.addRel(h.id, 9);
                  return { type: "good", msg: rTxt + " " + h.name + " оценил твой напор (Отн. " + nr + ")." };
                }
              }
            ]
          },
          n_deal: {
            text: rel >= 15 || SL.core.state.getStyleScore() >= 35
              ? "«Хм... Хватка у тебя есть. Хорошо, ради интереса скину 20% со своих ставок.»"
              : "«Торговаться со мной без репутации и стиля? Слишком рано, новичок.»",
            choices: [
              {
                label: "Принять ответ",
                finish: function() {
                  if (rel >= 15 || SL.core.state.getStyleScore() >= 35) {
                    SL.core.dialogue.grantPersonalDiscount(h.id, h.name);
                    var nr = SL.core.relations.addRel(h.id, 6);
                    return { type: "good", msg: "Ты добился личной скидки -20% от " + h.name + "! (Отн. " + nr + ")." };
                  }
                  var nr2 = SL.core.relations.addRel(h.id, -4);
                  return { type: "warn", msg: h.name + " отклонил торг (нужны Отн. ≥ 15 или Стиль ≥ 35). Отн. -4 → " + nr2 + "." };
                }
              }
            ]
          }
        }
      };
    }

    if (h.id === "kr_b_1" || h.id === "kr_c_2") { // Тёмные персонажи: Кан Тхэ Шик / Хван Дон Сок
      return {
        title: "Теневой разговор: " + h.name,
        start: "n1",
        nodes: {
          n1: {
            text: h.name + " криво ухмыляется в полумраке бара Хондэ: «Что, чистенький герой заблудился? Или ищешь настоящую прибыль без налогов Ассоциации?»",
            choices: [
              { label: "Купить теневую наводку на нелегальный разлом (-25 000 ₩)", reqWon: 25000, next: "n_dark_gate" },
              { label: "Поговорить о грязных секретах гильдий Сеула", next: "n_secret" },
              { label: "Осадить его: «Не забывай, перед кем сидишь»", next: "n_threat" }
            ]
          },
          n_dark_gate: {
            text: "«Люблю деловых людей. Разлом в промзоне, патрулей там нет. Забирай всё до последнего камня.»",
            choices: [
              {
                label: "Оплатить (-25 000 ₩, -5 Кармы → Богатые Врата)",
                finish: function() {
                  s.won -= 25000;
                  SL.core.state.addKarma(-5);
                  SL.core.dialogue.spawnRichGate(h.name);
                  var nr = SL.core.relations.addRel(h.id, 10);
                  return { type: "warn", msg: "Сделка закрыта: во вкладке 🌀 Врата появились нелегальные богатые Врата (-5 Кармы, Отн. " + nr + ")!" };
                }
              }
            ]
          },
          n_secret: {
            text: "«Знаешь, кто из шишек Ассоциации скупает проклятые камни? Эту папку можно дорого продать скупщикам... или передать Надзору.»",
            choices: [
              {
                label: "Продать компромат на Чёрном Рынке (+110 000 ₩, -10 Кармы, +8 Отн.)",
                finish: function() {
                  s.won += 110000;
                  SL.core.state.addKarma(-10);
                  var nr = SL.core.relations.addRel(h.id, 8);
                  return { type: "warn", msg: "Сделка с компроматом принесла +110 000 ₩ (-10 Кармы, Отн. с " + h.name + ": " + nr + ")." };
                }
              },
              {
                label: "Слить данные в Ассоциацию (+14 Реп., +8 Кармы, -14 Отн.)",
                finish: function() {
                  SL.core.state.addReputation(14);
                  SL.core.state.addKarma(8);
                  var nr = SL.core.relations.addRel(h.id, -14);
                  return { type: "good", msg: "Ассоциация наградила тебя за сигнал (+14 Реп., +8 Кармы), но " + h.name + " в бешенстве (Отн. -14 → " + nr + ")!" };
                }
              }
            ]
          },
          n_threat: {
            text: h.name + " медленно кладёт ладонь на рукоять клинка, оценивая твою ауру...",
            choices: [
              {
                label: "Удержать взгляд (Сила/Уровень)",
                finish: function() {
                  if (SL.core.state.getPowerRating() >= h.power * 0.85) {
                    var nr = SL.core.relations.addRel(h.id, 9);
                    SL.core.dialogue.grantPersonalDiscount(h.id, h.name);
                    return { type: "sys", msg: h.name + " хрипло рассмеялся и убрал руку: «Уважаю хищников.» (+9 Отн., личная скидка -20%!)." };
                  }
                  var nr2 = SL.core.relations.addRel(h.id, -10);
                  return { type: "bad", msg: h.name + " рассмеялся тебе в лицо: «Слабоват ещё для таких угроз.» (Отн. -10 → " + nr2 + ")." };
                }
              }
            ]
          }
        }
      };
    }

    return null;
  },

  getGenericTree: function(h, rel, inParty, hasDisc, gObj, gid) {
    var s = SL.core.state.run;
    var tk = h.traitKey || "brave";
    var greetings = {
      brave:    h.name + " поправляет снаряжение и бодро кивает: «Скучно сидеть в городе! Когда идём на крупную дичь?»",
      loyal:    h.name + " сдержанно кланяется: «Рад видеть, командир. Если нужен совет или плечо в рейде — я слушаю.»",
      tactical: h.name + " отрывается от карты разломов: «У меня пять минут. Обсудим тактику, цены или свежие данные по Вратам?»",
      greedy:   h.name + " потирает пальцы, прищурившись: «Просто так трепаться не люблю. Есть выгодное дельце или разговор о деньгах?»",
      coward:   h.name + " нервно оглядывается по сторонам: «Т-ты слышал про последние Красные Врата? Надеюсь, мы в такое не полезем...»",
      psycho:   h.name + " улыбается слишком широко, крутя лезвие: «Ха! Люблю, когда перед боем пахнет адреналином. Чего хотел?»"
    };

    var greetText = greetings[tk] || (h.name + " оборачивается к тебе: «О чём поговорим?»");
    if (inParty) greetText = "[В твоём отряде] " + greetText;

    var rootChoices = [
      { label: "💬 Поговорить по душам (узнать характер и укрепить связь)", next: "g_heart" },
      { label: "🗺 Расспросить о незамеченных Вратах и слухах Сеула", next: "g_rumor" },
      { label: "⚔ Провести спарринг / разбор техники (шанс +1 стата)", next: "g_spar" }
    ];
    if (!hasDisc) {
      rootChoices.push({ label: "🤝 Договориться о личной скидке -20% на найм и ЗП", next: "g_bargain" });
    } else if (gObj) {
      rootChoices.push({ label: "🏛 Расспросить о ситуации в «" + gObj.name + "»", next: "g_guild" });
    }

    return {
      title: "Беседа: " + h.name + " [" + (h.officialRank || h.rank) + "]",
      start: "g_root",
      nodes: {
        g_root: {
          text: greetText,
          choices: rootChoices
        },
        g_heart: {
          text: (tk === "greedy")
            ? "«Доверие? Лучшее доверие — это звон монет и честный делёж без жадных гильдий сверху.»"
            : ((tk === "coward")
              ? "«Честно? Я пошёл в охотники только ради долгов семьи. Мне страшно каждый раз, когда захожу в портал...»"
              : ((tk === "psycho")
                ? "«Скучные люди боятся монстров. А я чувствую себя живым только тогда, когда лезвие в сантиметре от шеи!»"
                : "«В этом городе каждый сам за себя, но в подземелье без надёжной спины долго не протянешь.»")),
          choices: [
            {
              label: "Поддержать его взгляды и проявить уважение",
              finish: function() {
                var goodMatch = (tk !== "psycho");
                var delta = goodMatch ? 9 : 6;
                var nr = SL.core.relations.addRel(h.id, delta);
                if (tk === "coward" || tk === "loyal") SL.core.state.addKarma(3);
                return { type: "good", msg: "Тёплый разговор сблизил вас с " + h.name + " (Отн. +" + delta + " → " + nr + ")." };
              }
            },
            {
              label: "Жёстко отчитать за слабость / безрассудство",
              finish: function() {
                if (tk === "brave" || tk === "tactical" || tk === "psycho") {
                  var nr = SL.core.relations.addRel(h.id, 7);
                  return { type: "neutral", msg: h.name + " неожиданно оценил твою прямоту и жёсткость (Отн. +7 → " + nr + ")." };
                }
                var nr2 = SL.core.relations.addRel(h.id, -9);
                return { type: "bad", msg: h.name + " замкнулся в себе и обиделся на твои слова (Отн. -9 → " + nr2 + ")." };
              }
            },
            {
              label: "Угостить ужином и выпивкой (-15 000 ₩, +11 Отн.)",
              reqWon: 15000,
              finish: function() {
                s.won -= 15000;
                var nr = SL.core.relations.addRel(h.id, 11);
                return { type: "good", msg: "Отличный вечер в закусочной Сеула! " + h.name + " отлично провёл время (-15 000 ₩, Отн. +11 → " + nr + ")." };
              }
            }
          ]
        },
        g_rumor: {
          text: (rel >= 15 || h.roleKey === "scout")
            ? "«По секрету: вчера я видел свежий разлом твоего ранга с густым фоном кристаллов. Могу отдать тебе координаты!»"
            : "«Хорошая информация на дороге не валяется. За простое спасибо никто наводку на жирные Врата не отдаст.»",
          choices: [
            {
              label: (rel >= 15 || h.roleKey === "scout") ? "Забрать координаты богатых Врат (Бесплатно!)" : "Выкупить наводку на Врата (-22 000 ₩)",
              reqWon: (rel >= 15 || h.roleKey === "scout") ? 0 : 22000,
              finish: function() {
                var free = (rel >= 15 || h.roleKey === "scout");
                if (!free) s.won -= 22000;
                SL.core.dialogue.spawnRichGate(h.name);
                var nr = SL.core.relations.addRel(h.id, 5);
                return { type: "sys", msg: "Во вкладке 🌀 Врата открыта «★ НАВОДКА» от " + h.name + " (без лицензии, +45% лута)! Отн. " + nr + "." };
              }
            },
            {
              label: "Ограничиться общими слухами о рынке камней (+3 Отн.)",
              finish: function() {
                var nr = SL.core.relations.addRel(h.id, 3);
                return { type: "neutral", msg: h.name + " поделился слухами о курсе кристаллов (" + s.stonePrice.toLocaleString("ru-RU") + " ₩). Отн. +3 → " + nr + "." };
              }
            }
          ]
        },
        g_spar: {
          text: h.name + " оценивает твою стойку (" + h.role + "): «Готов поработать в паре полчаса? Без травм, но в полную скорость.»",
          choices: [
            {
              label: "Начать спарринг (шанс +1 стата, +14% уст., +7 Отн.)",
              finish: function() {
                var rTxt = SL.core.dialogue.runSparring(h);
                var nr = SL.core.relations.addRel(h.id, 7);
                SL.core.time.advancePhase(1, 10);
                return { type: "good", msg: rTxt + " Отношения: " + nr + "." };
              }
            },
            {
              label: "Только разобрать тактику на словах (+5 Отн., без усталости)",
              finish: function() {
                var nr = SL.core.relations.addRel(h.id, 5);
                return { type: "good", msg: "Вы с " + h.name + " обсудили слабые места монстров (Отн. +5 → " + nr + ")." };
              }
            }
          ]
        },
        g_bargain: {
          text: "«Хочешь постоянную скидку -20% на мои услуги? Тогда убеди меня, что работать с тобой выгоднее и надёжнее, чем с другими.»",
          choices: [
            {
              label: "Убедить авторитетом (нужны Отн. ≥ 15 или Стиль ≥ 25 или Реп. ≥ 40)",
              finish: function() {
                if (rel >= 15 || SL.core.state.getStyleScore() >= 25 || s.reputation >= 40) {
                  SL.core.dialogue.grantPersonalDiscount(h.id, h.name);
                  var nr = SL.core.relations.addRel(h.id, 5);
                  return { type: "good", msg: "Переговоры удались! " + h.name + " закрепил за тобой личную скидку -20% на найм и ЗП! (Отн. " + nr + ")." };
                }
                var nr2 = SL.core.relations.addRel(h.id, -5);
                return { type: "warn", msg: h.name + " покачал головой: «Сначала заработай имя или доверие.» (Отн. -5 → " + nr2 + ")." };
              }
            },
            {
              label: "Сыграть на его характере (Риск: успех → скидка, провал → -8 Отн.)",
              finish: function() {
                var roll = Math.random() + (s.stats.per * 0.015);
                if (roll >= 0.55) {
                  SL.core.dialogue.grantPersonalDiscount(h.id, h.name);
                  var nr = SL.core.relations.addRel(h.id, 6);
                  return { type: "good", msg: "Ты идеально попал в тон! " + h.name + " согласился на личную скидку -20%! (Отн. " + nr + ")." };
                }
                var nr2 = SL.core.relations.addRel(h.id, -8);
                return { type: "bad", msg: "Блеф провалился — " + h.name + " раздражённо оборвал торг (Отн. -8 → " + nr2 + ")." };
              }
            }
          ]
        },
        g_guild: {
          text: "«В «" + (gObj ? gObj.name : h.guild) + "» сейчас всё кипит — руководство ищет надёжных партнёров на стороне.»",
          choices: [
            {
              label: "Попросить порекомендовать тебя руководству гильдии (+8 Отн. с гильдией)",
              finish: function() {
                if (gid && SL.core.guilds) SL.core.guilds.changeRelation(gid, 8);
                var nr = SL.core.relations.addRel(h.id, 5);
                return { type: "good", msg: h.name + " передал хороший отзыв о тебе в штаб «" + (gObj ? gObj.name : h.guild) + "» (+8 Отн. с гильдией, Отн. с NPC " + nr + ")!" };
              }
            }
          ]
        }
      }
    };
  },

  start: function(hunterId) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h) return;
    if (h.isDead) { SL.ui.toast("Этот охотник мёртв!", "danger"); return; }
    this.ensureFields(s);
    if (!this.canTalkToday(hunterId)) {
      SL.ui.toast("Ты уже говорил с " + h.name + " сегодня! Приходи завтра.", "warn");
      return;
    }
    var tree = this.buildTree(h);
    this.active = { hunterId: hunterId, hunter: h, tree: tree, nodeId: tree.start };
    this.renderNode();
  },

  renderNode: function() {
    var act = this.active, s = SL.core.state.run;
    if (!act || !s) return;
    var node = act.tree.nodes[act.nodeId];
    if (!node) { SL.ui.closeModal(); return; }
    var text = (typeof node.text === "function") ? node.text() : node.text;
    var h = act.hunter;
    var rel = SL.core.relations.getRel(h.id);
    var tier = SL.core.relations.getTier(rel);

    var btns = node.choices.map(function(ch, idx) {
      var noWon = ch.reqWon && s.won < ch.reqWon;
      return '<button class="btn ' + (idx === 0 ? "btn-primary" : "") + '" style="text-align:left;justify-content:flex-start;padding:9px 11px;font-size:12px;" ' + (noWon ? "disabled" : "") + ' onclick="SL.core.dialogue.pick(' + idx + ')">' + ch.label + '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ 💬 ' + act.tree.title.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>' + h.flag + ' <b>' + h.name + '</b> • ' + h.role + ' (' + h.trait + ')</span><span class="pill ' + tier.pill + '">' + tier.label + ' (' + rel + ')</span></div>' +
        '<div class="card" style="font-size:12.5px;color:#e2e8f0;line-height:1.48;">' + text + '</div>' +
        '<div class="sys-divider"></div>' +
        '<div class="stack" style="gap:6px;">' + btns + '</div>' +
      '</div>'
    );
  },

  pick: function(idx) {
    var act = this.active, s = SL.core.state.run;
    if (!act || !s) return;
    var node = act.tree.nodes[act.nodeId];
    if (!node || !node.choices[idx]) return;
    var ch = node.choices[idx];
    if (ch.reqWon && s.won < ch.reqWon) {
      SL.ui.toast("Не хватает Вон!", "danger");
      return;
    }

    if (ch.next) {
      act.nodeId = ch.next;
      this.renderNode();
      return;
    }

    if (typeof ch.finish === "function") {
      this.ensureFields(s);
      s.npcTalkDays[act.hunterId] = s.day;
      var res = ch.finish() || { type: "neutral", msg: "Беседа завершена." };
      SL.core.state.addLog(res.type || "neutral", "[ДИАЛОГ] " + res.msg);
      SL.core.state.saveRun();
      var hid = act.hunterId;
      this.active = null;
      if (SL.core.state.screen === "defeat") { SL.ui.closeModal(); SL.ui.render(); return; }
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span>[ ИТОГ РАЗГОВОРА ]</span></div>' +
          '<div class="card" style="font-size:12.5px;">' + res.msg + '</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Готово</button>' +
            '<button class="btn btn-ghost" onclick="SL.ui.showHunterDossier(\'' + hid + '\')">К досье NPC</button>' +
          '</div>' +
        '</div>'
      );
      SL.ui.render();
    }
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ДИАЛОГОВ И НАВОДОК В ДВИЖОК (v0.5.3)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.dialogue.ensureFields(s);
    s.version = "0.5.3";
    return s;
  };

  // 2. Учёт личной скидки -20% (npcDiscounts) в зарплате и при найме
  var origWage = SL.core.world.getCompanionWage;
  SL.core.world.getCompanionWage = function(h) {
    var w = origWage.call(this, h);
    var s = SL.core.state.run;
    if (s && h && s.npcDiscounts && s.npcDiscounts[h.id]) {
      w = Math.max(4000, Math.round((w * s.npcDiscounts[h.id]) / 1000) * 1000);
    }
    return w;
  };

  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var s = SL.core.state.run;
    if (s && s.npcDiscounts && s.npcDiscounts[hunterId]) {
      var rawH = SL.data.hunters.find(function(x) { return x.id === hunterId; });
      if (rawH && rawH.hireFee) {
        var origFee = rawH.hireFee;
        rawH.hireFee = Math.max(5000, Math.round((origFee * s.npcDiscounts[hunterId]) / 1000) * 1000);
        try { origHire.call(this, hunterId); } finally { rawH.hireFee = origFee; }
        return;
      }
    }
    return origHire.call(this, hunterId);
  };

  // 3. Перенос флага isRichGate при запуске Врат + бонусный лут (+45%) на победе над боссом!
  var origLaunch = SL.core.raid.launchGate;
  SL.core.raid.launchGate = function() {
    var s = SL.core.state.run;
    var lbId = this.lobby ? this.lobby.gateId : null;
    var gRef = (s && lbId) ? s.activeGates.find(function(x) { return x.id === lbId; }) : null;
    origLaunch.call(this);
    if (gRef && gRef.isRichGate && s.currentGate && s.currentGate.id === gRef.id) {
      s.currentGate.isRichGate = true;
      s.currentGate.tipSource = gRef.tipSource || "разведка";
      s.currentGate.roomText = "★ ВРАТА ПО НАВОДКЕ (" + s.currentGate.tipSource + ")! Стены усеяны крупными кристаллами (+45% к финальной добыче)!";
      SL.core.state.saveRun();
      SL.ui.render();
    }
  };

  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var isRichBoss = !!(c && c.mode === "gate" && c.isBoss && s.currentGate && s.currentGate.isRichGate);
    var prevG = s ? s.gold : 0, prevSt = s ? s.stones : 0;
    origVic.call(this);
    if (isRichBoss && s) {
      var extraG = Math.max(25, Math.round((s.gold - prevG) * 0.45));
      var extraSt = Math.max(4, Math.round((s.stones - prevSt) * 0.45));
      s.gold += extraG;
      s.stones += extraSt;
      SL.core.state.addLog("sys", "★ БОНУС НАВОДКИ (+45%): Найдена скрытая жила — дополнительно +" + extraG + " 🪙 и +" + extraSt + " камн.!");
      SL.ui.toast("БОНУС НАВОДКИ: +" + extraG + " 🪙, +" + extraSt + " камн.!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
    }
  };

  // 4. Кнопка 💬 Поговорить в Досье каждого живого NPC!
  var origShowDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origShowDossier.call(this, hunterId);
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead) return;
    SL.core.dialogue.ensureFields(s);
    var box = document.getElementById("modal-box");
    if (!box) return;
    var canTalk = SL.core.dialogue.canTalkToday(hunterId);
    var isBL = SL.core.relations.isBlacklisted(hunterId);
    var hasDisc = !!(s.npcDiscounts && s.npcDiscounts[hunterId]);
    var talkBtn = '<button class="btn btn-violet" ' + (canTalk ? '' : 'disabled ') + 'onclick="SL.core.dialogue.start(\'' + hunterId + '\')">' +
      (canTalk ? (isBL ? '💬 Поговорить (попытка примирения)' : '💬 Поговорить с ' + h.name + ' (1/день)') : '✔ Беседа уже состоялась сегодня') +
    '</button>';
    var discTag = hasDisc ? '<div class="txt-success" style="font-size:11px;margin-top:3px;">✦ Личная договорённость: скидка -20% на найм и ЗП!</div>' : '';

    var html = box.innerHTML;
    if (discTag) {
      html = html.replace('<div class="card card-violet"', discTag + '<div class="card card-violet"');
    }
    var marker = '<div class="stack"><button class="btn';
    var idx = html.lastIndexOf('<div class="stack">');
    if (idx !== -1) {
      html = html.slice(0, idx + '<div class="stack">'.length) + talkBtn + html.slice(idx + '<div class="stack">'.length);
    }
    box.innerHTML = html;
  };

  // 5. Кнопка 💬 Беседа прямо на карточках отряда во вкладке 👥 Отряд!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld.call(this);
    if (this.worldTab === "my_party") {
      var s = SL.core.state.run;
      SL.core.dialogue.ensureFields(s);
      html = html.replace(
        /onclick="SL\.core\.world\.giftCompanion\('([^']+)'\)">.*?<\/button><button class="btn btn-danger" style="padding:5px;font-size:11px;" onclick="SL\.core\.world\.dismissCompanion\('([^']+)'\)">.*?<\/button><\/div>/g,
        function(match, id1) {
          var canT = SL.core.dialogue.canTalkToday(id1);
          return match + '<button class="btn btn-violet" style="padding:5px;font-size:11px;" ' + (canT ? '' : 'disabled ') + 'onclick="SL.core.dialogue.start(\'' + id1 + '\')">' + (canT ? '💬 Поговорить с напарником (1/д)' : '✔ Беседа сегодня была') + '</button>';
        }
      );
    }
    return html;
  };

  // 6. Подзаголовок Главного Меню v0.5.3
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.2 (Этап 3/15) • Отношения NPC, Боевая Синергия и Чёрный список",
      "v0.5.3 (Этап 4/15) • Общение с NPC и Многовариантные Диалоги"
    );
  };
})();
