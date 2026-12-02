window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 19/21 (v0.6.8): ЛИЧНЫЕ АРКИ НАПАРНИКОВ,
// РОСТ РАНГОВ СОЮЗНИКОВ ВМЕСТЕ С ИГРОКОМ
// И КОНФЛИКТЫ / ПРИМИРЕНИЯ ХАРАКТЕРОВ В ОТРЯДЕ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.8";
}

(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_mentor_legends = {
    id: "t_mentor_legends",
    name: "Наставник Легенд",
    mods: { atkPct: 12, hpPct: 12, crit: 8, goldPct: 15 },
    desc: "Завершены личные арки ≥ 2 напарников (+12% урона, +12% HP, +8% крита, +15% Золота)."
  };
})();

// Именные 3-этапные арки для 8 легендарных спутников
window.SL.data.namedCompanionArcs = {
  kr_s_2: {
    title: "Запах Истинной Маны",
    ch1: {
      text: "После совместного рейда Ча Хэ Ин снимает перчатку и долго смотрит на клинок: «Я впервые иду рядом с охотником, от которого не хочется отвернуться. Но я всё ещё боюсь подвести людей, если придёт угроза сильнее Чеджу...»",
      choices: [
        { label: "«Ты не обязана нести Корею одна — прикроем друг друга» (+10 Отн., +5 Кармы)", rel: 10, karma: 5, xp: 60, msg: "Ча Хэ Ин едва заметно улыбнулась: «С тобой в строю клинок ощущается легче.»" },
        { label: "«Страх делает меч точнее — используй его в бою» (+7 Отн., +80 XP)", rel: 7, karma: 0, xp: 80, msg: "Ча Хэ Ин кивнула, переосмысливая стойку Танцовщицы Меча." }
      ]
    },
    ch2: {
      text: "В штабе гильдии всплывает закрытый вызов: старый соперник Ча Хэ Ин из японской школы фехтования обвиняет её в потере хватки и вызывает твой отряд на показательный поединок!",
      battle: { name: "Кэнсиро Такада [Мастер Иайдо • Арка Ча Хэ Ин]", rank: "A", hpMult: 1.15, atkMult: 1.10, tele: "Кэнсиро обнажает катану в молниеносном выпаде Иайдо!" },
      diplomacy: { label: "Убедить совет Ассоциации отменить провокацию (-45 000 ₩, +8 Отн.)", reqWon: 45000, rel: 8, xp: 110, msg: "Провокация замята, Ча Хэ Ин благодарна за холодную голову." }
    },
    ch3: {
      text: "Ночная тренировочная площадка Каннама. Клинок Ча Хэ Ин вспыхивает чистым белым светом — она преодолела свой предел и полностью доверяет тебе спину!",
      rewardMsg: "Ча Хэ Ин пробудила «Истинный Танец Света»! Её личная боевая мощь навсегда выросла на +25%!"
    }
  },
  kr_d_1: {
    title: "Тень Наследника Юджин",
    ch1: {
      text: "Ю Джин Хо мрачно крутит ключи от машины: «Отец снова сказал, что я всего лишь слабый D-ранг, который играет в охотника... Хён-ним, неужели я правда гожусь только на подноску щитов?»",
      choices: [
        { label: "«Ты держишь строй, когда бегут даже B-ранги — ты настоящий охотник» (+12 Отн., +6 Кармы)", rel: 12, karma: 6, xp: 70, msg: "Глаза Ю Джин Хо загорелись решимостью: «Я докажу отцу, чего стою!»" },
        { label: "«Меньше сомнений — завтра пойдём в рейд и закалим твой щит» (+8 Отн., +95 XP)", rel: 8, karma: 0, xp: 95, msg: "Ю Джин Хо крепко сжал рукоять щита и выпрямил спину." }
      ]
    },
    ch2: {
      text: "Старший брат Ю Джин Хо нанял наёмников-провокаторов, чтобы «по-тихому» выбить Джин Хо из охотничьего бизнеса прямо у выхода с парковки!",
      battle: { name: "Наёмный Громила Семьи Ю [Арка Ю Джин Хо]", rank: "C", hpMult: 1.05, atkMult: 1.02, tele: "Наёмник замахивается тяжёлой арматурой с маной!" },
      diplomacy: { label: "Подключить связи и зафиксировать шантаж на камеру (-30 000 ₩, +9 Отн.)", reqWon: 30000, rel: 9, xp: 100, msg: "Старший брат отступил, а Джин Хо впервые почувствовал себя свободным." }
    },
    ch3: {
      text: "Ю Джин Хо кладёт на стол подписанный отцом устав собственного подразделения и торжественно салютует тебе: «Хён-ним, я больше ничья тень. С тобой я пойду хоть на Монархов!»",
      rewardMsg: "Ю Джин Хо сломал свой потолок D-ранга и пробудил «Сердце Несгибаемого Наследника» (+25% мощи и Прорыв ранга)!"
    }
  },
  kr_e_1: {
    title: "Преодоление Страха Картенона",
    ch1: {
      text: "У Ли Джу Хи снова дрожат ладони, когда вы проходите мимо синего портала: «Я всё ещё слышу скрежет тех статуй... Кажется, я мешаю отряду своей паникой.»",
      choices: [
        { label: "«Ты спасла десятки жизней. Я не дам никому добраться до тыла» (+12 Отн., +6 Кармы)", rel: 12, karma: 6, xp: 65, msg: "Дрожь в руках Ли Джу Хи стихла — свет исцеления стал теплее и ровнее." },
        { label: "«Страх лечится только контролем — я научу тебя читать атаки» (+8 Отн., +90 XP)", rel: 8, karma: 2, xp: 90, msg: "Ли Джу Хи сосредоточенно кивнула и принялась тренировать быстрый каст." }
      ]
    },
    ch2: {
      text: "В тренировочном симуляторе Ассоциации Ли Джу Хи просит тебя пройти с ней испытание против каменного голема-фантома, чтобы раз и навсегда сломить кошмар Картенона!",
      battle: { name: "Каменный Фантом Страха [Арка Ли Джу Хи]", rank: "D", hpMult: 1.05, atkMult: 1.00, tele: "Статуя заносит каменный меч с оглушительным рёвом!" },
      diplomacy: { label: "Оплатить курс восстановления маны в клинике Каннама (-25 000 ₩, +10 Отн.)", reqWon: 25000, rel: 10, xp: 90, msg: "Спокойная терапия помогла Джу Хи вернуть уверенность в своём даре." }
    },
    ch3: {
      text: "Вокруг Ли Джу Хи раскрывается золотой ореол — её руки больше не дрожат. «Спасибо, командир. Теперь я не убегу даже из Красных Врат!»",
      rewardMsg: "Ли Джу Хи преодолела травму Картенона и пробудила «Безупречный Свет Целителя» (+25% мощи и Прорыв ранга)!"
    }
  },
  kr_s_4: {
    title: "Кровь Белого Тигра",
    ch1: {
      text: "Пэк Юн Хо сжимает кулаки, пока его глаза вспыхивают звериным янтарём: «После гибели товарищей на Чеджу я боюсь отпускать Зверя на полную. Вдруг однажды не смогу остановиться?»",
      choices: [
        { label: "«Если сорвёшься — я сам тебя остановлю. Не сдерживай мощь!» (+11 Отн., +80 XP)", rel: 11, karma: 2, xp: 80, msg: "Пэк Юн Хо громко рассмеялся: «Вот это слова настоящего командира!»" },
        { label: "«Истинный зверь — тот, кто подчинил ярость разуму» (+9 Отн., +5 Кармы)", rel: 9, karma: 5, xp: 70, msg: "Пэк Юн Хо уважительно кивнул, успокаивая дыхание." }
      ]
    },
    ch2: {
      text: "Пэк Юн Хо просит тебя о жёстком спарринге в полную силу Зверя в закрытом зале — ему нужен равный соперник, чтобы обуздать новую форму трансформации!",
      battle: { name: "Пэк Юн Хо [Ярость Белого Тигра • Спарринг]", rank: "A", hpMult: 1.18, atkMult: 1.15, tele: "Пэк Юн Хо бросается с когтями Белого Тигра!" },
      diplomacy: { label: "Пригласить мастера дыхания из Додзё Мапо (-50 000 ₩, +8 Отн.)", reqWon: 50000, rel: 8, xp: 110, msg: "Тренировки дыхания помогли Пэк Юн Хо стабилизировать звериную форму." }
    },
    ch3: {
      text: "Белая грива маны мягко окутывает Пэк Юн Хо без тени безумия. «Зверь больше не мой враг. Спасибо, брат — теперь мы порвём любого босса!»",
      rewardMsg: "Пэк Юн Хо овладел «Совершенной Формой Тигра» (+25% личной мощи навсегда)!"
    }
  },
  kr_s_3: {
    title: "Пламя Идеального Рейда",
    ch1: {
      text: "Чхве Джон Ин поправляет очки, глядя на дымящиеся расчёты: «Меня называют Абсолютным Оружием, но один неудачный расчёт — и гильдия сгорит. Ты действительно готов к масштабным Вратам?»",
      choices: [
        { label: "«Дай мне свою стратегию, а прорыв я возьму на себя» (+10 Отн., +75 XP)", rel: 10, karma: 2, xp: 75, msg: "Чхве Джон Ин усмехнулся: «Наконец-то командир, который понимает тактику.»" },
        { label: "«Огонь сжигает всё, если не бояться риска» (+8 Отн., +90 XP)", rel: 8, karma: 0, xp: 90, msg: "Пламя на пальцах Чхве Джон Ина вспыхнуло ярче обычного." }
      ]
    },
    ch2: {
      text: "Конкуренты подбросили фальшивый отчёт о прорыве, и ваш отряд попал в засаду огненных элементалей-наёмников на испытательном полигоне!",
      battle: { name: "Пиромант-Диверсант Синдиката [Арка Чхве Джон Ина]", rank: "A", hpMult: 1.14, atkMult: 1.12, tele: "Диверсант складывает печати Огненного Копья!" },
      diplomacy: { label: "Выкупить досье на диверсантов через информаторов (-50 000 ₩, +9 Отн.)", reqWon: 50000, rel: 9, xp: 105, msg: "Засада раскрыта заранее — Чхве Джон Ин впечатлён твоей разведкой." }
    },
    ch3: {
      text: "Чхве Джон Ин создаёт в ладони идеальную сферу белого пламени: «С тобой я вспомнил, зачем вообще стал охотником. Вперёд — к вершине!»",
      rewardMsg: "Чхве Джон Ин пробудил «Белое Пламя Абсолюта» (+25% личной мощи навсегда)!"
    }
  },
  kr_s_8: {
    title: "Клятва Ушедшего Целителя",
    ch1: {
      text: "Мин Бён Гу тихо смотрит на шрам на запястье: «Я уходил в отставку, потому что устал хоронить друзей... Но рядом с тобой я снова верю, что мы можем возвращаться из рейдов живыми.»",
      choices: [
        { label: "«Пока я в авангарде, ты будешь лечить живых, а не оплакивать павших» (+12 Отн., +6 Кармы)", rel: 12, karma: 6, xp: 70, msg: "Мин Бён Гу тепло улыбнулся — его аура исцеления стала вдвое ярче." },
        { label: "«Твой опыт бесценен — научи весь отряд выживать» (+8 Отн., +85 XP)", rel: 8, karma: 3, xp: 85, msg: "Мин Бён Гу взялся за тактическую подготовку команды." }
      ]
    },
    ch2: {
      text: "Ночью к клинике, где дежурит Мин Бён Гу, прорывается обезумевший охотник-мародёр с проклятым кинжалом, требуя редкие эликсиры!",
      battle: { name: "Обезумевший Мародёр Клиники [Арка Мин Бён Гу]", rank: "B", hpMult: 1.10, atkMult: 1.08, tele: "Мародёр бросается с отравленным клинком!" },
      diplomacy: { label: "Оплатить усиленную охрану клиники Ассоциацией (-40 000 ₩, +10 Отн.)", reqWon: 40000, rel: 10, xp: 95, msg: "Нападение пресечено без крови, Мин Бён Гу глубоко признателен." }
    },
    ch3: {
      text: "Мин Бён Гу вновь надевает свой белый плащ S-ранга: «Моя клятва снова жива. Пока я дышу — твой отряд не падёт!»",
      rewardMsg: "Мин Бён Гу вернул пиковую форму «Хранитель Жизни» (+25% личной мощи навсегда)!"
    }
  },
  kr_a_1: {
    title: "Грань Закона и Тени",
    ch1: {
      text: "У Джин Чхоль поправляет галстук и смотрит прямо в глаза: «По уставу я должен докладывать о каждом твоём нестандартном шаге. Скажи честно — я не пожалею, что пошёл за тобой?»",
      choices: [
        { label: "«Я ломаю только то, что мешает защищать людей» (+11 Отн., +6 Кармы)", rel: 11, karma: 6, xp: 70, msg: "У Джин Чхоль кивнул: «Тогда я прикрою твой фланг.»" },
        { label: "«Суди по результатам, инспектор — не по бумагам» (+8 Отн., +85 XP)", rel: 8, karma: 0, xp: 85, msg: "У Джин Чхоль оценил твою прямоту." }
      ]
    },
    ch2: {
      text: "Коррумпированная группа бывших агентов Надзора устроила У Джин Чхолю ловушку в порту Инчхона за его честность!",
      battle: { name: "Агент-Отступник Надзора [Арка У Джин Чхоля]", rank: "A", hpMult: 1.12, atkMult: 1.10, tele: "Отступник бьёт кастетами с разрядом подавления маны!" },
      diplomacy: { label: "Подключить личную охрану и передать дело Председателю (-40 000 ₩, +9 Отн.)", reqWon: 40000, rel: 9, xp: 100, msg: "Заговор раскрыт, позиции У Джин Чхоля укрепились." }
    },
    ch3: {
      text: "У Джин Чхоль сжимает кулаки — его аура пробивает потолок A-ранга! «Ты доказал, что истинная сила и честь совместимы.»",
      rewardMsg: "У Джин Чхоль прошёл личный прорыв «Железный Надзор» (+25% личной мощи и Прорыв ранга)!"
    }
  },
  kr_c_1: {
    title: "Последний Урок Ветерана",
    ch1: {
      text: "Однорукий ветеран Сон Чи Ёль усмехается, разминая пламя на ладони: «Думал, мой век охотника уже закончен. А рядом с тобой старая кровь снова закипает!»",
      choices: [
        { label: "«Твой опыт важнее любой молодости, учитель» (+12 Отн., +5 Кармы)", rel: 12, karma: 5, xp: 75, msg: "Сон Чи Ёль поклонился с уважением: «Покажу тебе приёмы старой гвардии!»" },
        { label: "«Докажем, что ветераны ещё зададут жару в Вратах!» (+9 Отн., +90 XP)", rel: 9, karma: 0, xp: 90, msg: "Пламя Сон Чи Ёля вспыхнуло жарче прежнего." }
      ]
    },
    ch2: {
      text: "Сон Чи Ёль зовёт тебя в закрытый зал кумдо: «Проверим твой клинок против старой школы огня — без скидок!»",
      battle: { name: "Сон Чи Ёль [Мастер Кумдо • Спарринг]", rank: "C", hpMult: 1.10, atkMult: 1.08, tele: "Ветеран выпускает веер огненных дуг!" },
      diplomacy: { label: "Подарить ветерану редкий рунный катализатор (-25 000 ₩, +10 Отн.)", reqWon: 25000, rel: 10, xp: 95, msg: "Катализатор компенсировал потерю руки — магия ветерана выросла в разы!" }
    },
    ch3: {
      text: "Сон Чи Ёль опускает клинок: «Мой лучший ученик и лучший командир. Теперь я спокоен за будущее Сеула.»",
      rewardMsg: "Сон Чи Ёль пробудил «Пламя Старого Мастера» (+25% личной мощи и Прорыв ранга)!"
    }
  }
};

SL.core.compArcs = {
  RANK_NEXT: { E: "D", D: "C", C: "B", B: "A", A: "S" },
  RANK_UP_XP: { E: 120, D: 240, C: 420, B: 680, A: 1050 },
  RANK_UP_POWER_BONUS: { E: 125, D: 280, C: 640, B: 1320, A: 3600 },
  RANK_UP_FEE: { E: 45000, D: 110000, C: 260000, B: 620000, A: 1600000 },

  ensureFields: function(s) {
    if (!s) return;
    if (!s.companionProgress || typeof s.companionProgress !== "object") {
      s.companionProgress = {}; // { id: { xp, raids, arcStage(0..3), awakened(bool), rankUps(0..) } }
    }
    if (!Array.isArray(s.reconciledPairs)) s.reconciledPairs = []; // ["id1|id2", ...]
    if (typeof s.lastConflictDay !== "number") s.lastConflictDay = 0;
    if (typeof s.pendingConflict === "undefined") s.pendingConflict = null; // { idA, idB, kind, title, desc }
  },

  getProg: function(s, id) {
    this.ensureFields(s);
    if (!s.companionProgress[id]) {
      s.companionProgress[id] = { xp: 0, raids: 0, arcStage: 0, awakened: false, rankUps: 0 };
    }
    return s.companionProgress[id];
  },

  pairKey: function(idA, idB) {
    return idA < idB ? (idA + "|" + idB) : (idB + "|" + idA);
  },

  isPairReconciled: function(s, idA, idB) {
    if (!s || !Array.isArray(s.reconciledPairs)) return false;
    return s.reconciledPairs.indexOf(this.pairKey(idA, idB)) !== -1;
  },

  // === УНИВЕРСАЛЬНАЯ АРКА ПО ХАРАКТЕРУ (ДЛЯ ВСЕХ 550+ ОСТАЛЬНЫХ NPC) ===
  getArcDefinition: function(h) {
    if (SL.data.namedCompanionArcs[h.id]) return SL.data.namedCompanionArcs[h.id];
    var tk = h.traitKey || "brave";
    var templates = {
      coward: {
        title: "Шаг через Страх (" + h.name + ")",
        ch1: {
          text: h.name + " сжимает рукоять оружия, опустив взгляд: «Каждый раз перед порталом у меня темнеет в глазах... Но я не хочу больше убегать, командир.»",
          choices: [
            { label: "«Держись за мной — я научу тебя смотреть страху в лицо» (+11 Отн., +5 Кармы)", rel: 11, karma: 5, xp: 65, msg: h.name + " глубоко выдохнул и впервые уверенно кивнул." },
            { label: "«Твоя осторожность спасает жизни — преврати её в тактику» (+8 Отн., +85 XP)", rel: 8, karma: 2, xp: 85, msg: h.name + " перестал стыдиться своей осмотрительности." }
          ]
        },
        ch2: {
          text: h.name + " просит прикрыть его в дуэли с бывшим рейд-лидером, который когда-то публично унизил его и бросил в подземелье!",
          battle: { name: "Бывший Рейд-Лидер «Ящеров» [Арка " + h.name + "]", rank: h.officialRank || h.rank, hpMult: 1.05, atkMult: 1.02, tele: "Обидчик наносит грязный удар с разбега!" },
          diplomacy: { label: "Заставить обидчика публично извиниться через Ассоциацию (-30 000 ₩, +9 Отн.)", reqWon: 30000, rel: 9, xp: 95, msg: "Старый позор стёрт — " + h.name + " обрёл твёрдость духа." }
        },
        ch3: {
          text: h.name + " спокойно смотрит на врата: «Больше никакой паники. Я прошёл через ад с тобой — и готов к любому боссу!»",
          rewardMsg: h.name + " преодолел страх и пробудил свой истинный потенциал (+25% личной мощи и Прорыв ранга)!"
        }
      },
      greedy: {
        title: "Цена Настоящего Доверия (" + h.name + ")",
        ch1: {
          text: h.name + " вертит в пальцах магический кристалл: «Раньше я верил только вонам. Но в твоём отряде впервые вижу, что верность стоит дороже быстрой наживы...»",
          choices: [
            { label: "«С крепкой командой мы заработаем в десять раз больше» (+11 Отн., +75 XP)", rel: 11, karma: 0, xp: 75, msg: h.name + " ухмыльнулся: «Вот это правильная математика, шеф!»" },
            { label: "«Деньги приходят и уходят, а жизнь в данже одна» (+9 Отн., +5 Кармы)", rel: 9, karma: 5, xp: 65, msg: h.name + " задумчиво убрал кристалл в карман." }
          ]
        },
        ch2: {
          text: "Старые ростовщики Хондэ предъявили " + h.name + " сфабрикованный долг и прислали вышибал прямо к штабу!",
          battle: { name: "Старший Вышибала Хондэ [Арка " + h.name + "]", rank: h.officialRank || h.rank, hpMult: 1.08, atkMult: 1.06, tele: "Вышибала бьёт тяжёлым кастетом с маной!" },
          diplomacy: { label: "Выкупить и сжечь долговую расписку (-35 000 ₩, +11 Отн.)", reqWon: 35000, rel: 11, xp: 95, msg: h.name + " ошеломлён твоей щедростью и поклялся в вечной верности!" }
        },
        ch3: {
          text: h.name + " жмёт тебе руку: «Я закрыл все старые счета. Теперь я в твоём отряде не ради грошей, а ради общей легенды!»",
          rewardMsg: h.name + " стал преданным соратником и пробудил истинный потенциал (+25% мощи и Прорыв ранга)!"
        }
      },
      psycho: {
        title: "Укрощение Жажды Крови (" + h.name + ")",
        ch1: {
          text: h.name + " хищно улыбается, вытирая клинок: «Все боятся моей манеры боя, командир. А ты даже не моргнул. Не боишься, что однажды я сорвусь?»",
          choices: [
            { label: "«Направь эту ярость на монстров — и нам не будет равных» (+11 Отн., +80 XP)", rel: 11, karma: -2, xp: 80, msg: h.name + " довольно рассмеялся: «Договорились, босс!»" },
            { label: "«Сорвёшься на своих — лично уложу на лопатки» (+9 Отн., +90 XP)", rel: 9, karma: 2, xp: 90, msg: h.name + " с уважением прищурился: «Обожаю жёстких лидеров.»" }
          ]
        },
        ch2: {
          text: h.name + " требует честной проверки силы один на один в закрытом зале: «Покажи, что достоин держать такого зверя на поводке!»",
          battle: { name: h.name + " [Проверка Лидера • Спарринг]", rank: h.officialRank || h.rank, hpMult: 1.12, atkMult: 1.10, tele: h.name + " смеётся и бросается в безумную серию ударов!" },
          diplomacy: { label: "Оплатить пропуск на закрытую боевую арену для выпуска пара (-35 000 ₩, +8 Отн.)", reqWon: 35000, rel: 8, xp: 100, msg: h.name + " выпустил пар и стал гораздо дисциплинированнее." }
        },
        ch3: {
          text: h.name + " склоняет голову с холодной усмешкой: «Признаю твоё превосходство, командир. Мой клинок — твой до последнего вздоха.»",
          rewardMsg: h.name + " укротил свою ярость и пробудил «Контролируемое Безумие» (+25% мощи и Прорыв ранга)!"
        }
      }
    };
    if (templates[tk]) return templates[tk];
    return {
      title: "Путь Мастерства (" + h.name + ")",
      ch1: {
        text: h.name + " после боя внимательно осматривает твоё оружие: «Работать с тобой в одном строю — лучший опыт за всё время. Я чувствую, что готов шагнуть выше своего ранга!»",
        choices: [
          { label: "«Мы вырастем вместе — я помогу тебе пробить потолок» (+11 Отн., +75 XP)", rel: 11, karma: 3, xp: 75, msg: h.name + " воодушевлённо кивнул, заряженный боевым духом." },
          { label: "«Тогда не жалей себя в следующем рейде» (+8 Отн., +95 XP)", rel: 8, karma: 0, xp: 95, msg: h.name + " удвоил интенсивность тренировок." }
        ]
      },
      ch2: {
        text: "Для прорыва потенциала " + h.name + " просит тебя помочь сокрушить опасного стража тренировочного разлома в совместном испытании!",
        battle: { name: "Страж Испытания Прорыва [Арка " + h.name + "]", rank: h.officialRank || h.rank, hpMult: 1.10, atkMult: 1.06, tele: "Страж накапливает сокрушительный импульс маны!" },
        diplomacy: { label: "Закупить редкие руны концентрации для прорыва (-35 000 ₩, +9 Отн.)", reqWon: 35000, rel: 9, xp: 100, msg: "Руны ускорили настройку ядра маны " + h.name + "." }
      },
      ch3: {
        text: "Вокруг " + h.name + " вспыхивает плотный поток маны — старые ограничения сломаны! «Спасибо за веру в меня, командир. Теперь я достоин идти в самые глубокие Врата!»",
        rewardMsg: h.name + " завершил путь мастерства и пробудил скрытый потенциал (+25% мощи и Прорыв ранга)!"
      }
    };
  },

  // === ПОВЫШЕНИЕ РАНГА НАПАРНИКА (ПРОРЫВ) ===
  canPromote: function(s, h) {
    if (!s || !h || h.isDead || h.id === "kr_jinwoo") return { ok: false, reason: "Недоступно" };
    var curRk = h.officialRank || h.rank;
    var nextRk = this.RANK_NEXT[curRk];
    if (!nextRk) return { ok: false, reason: "Максимальный ранг (" + curRk + ")" };

    var myIdx = SL.core.state.getRankIndex(s.rank || "E");
    var nextIdx = SL.core.state.getRankIndex(nextRk);
    var rel = SL.core.relations ? SL.core.relations.getRel(h.id) : 0;
    if (nextIdx > myIdx && rel < 75) {
      return { ok: false, reason: "Выше твоего ранга (" + s.rank + ") — нужны Отн. ≥ 75" };
    }
    var prog = this.getProg(s, h.id);
    var reqXp = this.RANK_UP_XP[curRk] || 200;
    var fee = this.RANK_UP_FEE[curRk] || 50000;
    if (prog.xp < reqXp) return { ok: false, reason: "Нужно XP отряда: " + prog.xp + "/" + reqXp };
    if (s.won < fee) return { ok: false, reason: "Пошлина переоценки: " + fee.toLocaleString("ru-RU") + " ₩" };
    return { ok: true, nextRk: nextRk, reqXp: reqXp, fee: fee };
  },

  promoteCompanion: function(hunterId, freeFromArc) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead) return false;
    var curRk = h.officialRank || h.rank;
    var nextRk = this.RANK_NEXT[curRk];
    if (!nextRk) return false;

    var prog = this.getProg(s, hunterId);
    if (!freeFromArc) {
      var chk = this.canPromote(s, h);
      if (!chk.ok) { SL.ui.toast(chk.reason, "danger"); return false; }
      s.won -= chk.fee;
      prog.xp = Math.max(0, prog.xp - chk.reqXp);
    }

    var st = SL.core.rankings ? SL.core.rankings.getStateFor(s, hunterId) : null;
    if (st) {
      st.rankOverride = nextRk;
      st.powerDelta = (st.powerDelta || 0) + (this.RANK_UP_POWER_BONUS[curRk] || 150);
    }
    prog.rankUps = (prog.rankUps || 0) + 1;

    var msg = "🏆 ПРОРЫВ НАПАРНИКА: " + h.name + " поднялся из " + curRk + " в " + nextRk + "-ранг под началом " + s.name + "!";
    SL.core.state.addLog("sys", msg);
    s.news.unshift({ day: s.day, tag: "ПРОРЫВ", kind: "personal", headline: msg });
    if (s.news.length > 80) s.news.pop();
    SL.ui.toast("🏆 " + h.name + " стал " + nextRk + "-рангом!", "gold");
    SL.core.state.saveRun();
    return true;
  },

  // === ОТКРЫТИЕ МОДАЛКИ ЛИЧНОЙ АРКИ И ПРОГРЕССА НАПАРНИКА ===
  openArcModal: function(hunterId) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead || hunterId === "kr_jinwoo") return;
    this.ensureFields(s);
    var prog = this.getProg(s, hunterId);
    var rel = SL.core.relations ? SL.core.relations.getRel(hunterId) : 0;
    var arc = this.getArcDefinition(h);
    var curRk = h.officialRank || h.rank;
    var nextRk = this.RANK_NEXT[curRk];
    var reqXp = this.RANK_UP_XP[curRk] || 200;
    var xpPct = Math.min(100, Math.round((prog.xp / Math.max(1, reqXp)) * 100));
    var promoChk = this.canPromote(s, h);

    var promoHtml = nextRk
      ? '<div class="card stack" style="border-color:var(--accent);font-size:11px;">' +
          '<div class="row-between"><b>⬆ Рост ранга напарника: ' + curRk + ' → ' + nextRk + '</b><span class="txt-mono txt-accent">' + prog.xp + '/' + reqXp + ' XP</span></div>' +
          '<div class="bar-wrap" style="height:5px;"><div class="bar-fill bar-exp" style="width:' + xpPct + '%"></div></div>' +
          '<div class="txt-dim" style="font-size:10px;">Совместных рейдов: <b>' + prog.raids + '</b> • Повышений ранга: <b>' + (prog.rankUps || 0) + '</b></div>' +
          (promoChk.ok
            ? '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11px;" onclick="SL.core.compArcs.promoteCompanion(\'' + hunterId + '\',false);SL.core.compArcs.openArcModal(\'' + hunterId + '\');SL.ui.render()">🏆 Провести Прорыв в ' + nextRk + '-ранг (-' + Math.round(promoChk.fee / 1000) + 'к ₩)</button>'
            : '<div class="txt-dim" style="font-size:10.5px;">🔒 ' + promoChk.reason + '</div>') +
        '</div>'
      : '<div class="card" style="font-size:11px;border-color:var(--gold);">👑 <b>' + h.name + '</b> уже достиг элитного ранга (' + curRk + ') • Совместных рейдов: <b>' + prog.raids + '</b></div>';

    var stagesHtml = [
      { n: 1, reqRel: 25, reqRaids: 0, title: "Глава I: Откровение",    desc: "Личный разговор и выбор поддержки (+Отн., +XP напарника)." },
      { n: 2, reqRel: 55, reqRaids: 2, title: "Глава II: Испытание",    desc: "Боевое или дипломатическое испытание прошлого напарника (+Мощь, +Отн.)." },
      { n: 3, reqRel: 85, reqRaids: 4, title: "Глава III: Пробуждение", desc: "Кульминация арки: +25% личной мощи навсегда + бесплатный Прорыв ранга!" }
    ].map(function(st) {
      var done = prog.arcStage >= st.n;
      var isNext = prog.arcStage === st.n - 1;
      var unlocked = isNext && rel >= st.reqRel && prog.raids >= st.reqRaids;
      return '<div class="card stack" style="' + (done ? "opacity:0.6;border-color:var(--success);" : (unlocked ? "border-color:var(--gold);background:rgba(251,191,36,0.10);" : "opacity:0.75;")) + '">' +
        '<div class="row-between"><b>' + (done ? "✔ " : (unlocked ? "✦ " : "🔒 ")) + st.title + '</b><span class="pill ' + (unlocked ? "pill-gold" : "") + '">' + (done ? "Пройдена" : "Отн." + st.reqRel + (st.reqRaids ? " • Рейд " + st.reqRaids : "")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:10.5px;">' + st.desc + '</div>' +
        (unlocked ? '<button class="btn btn-violet pulse-alert" style="padding:6px;font-size:11px;" onclick="SL.core.compArcs.startArcStage(\'' + hunterId + '\',' + st.n + ')">📖 Начать Главу ' + st.n + '</button>' : '') +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 📖 ЛИЧНАЯ АРКА: ' + arc.title.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span><b>' + h.flag + ' ' + h.name + '</b> [' + curRk + ', ' + h.role + ']' + (prog.awakened ? ' <span class="pill pill-gold">★ ПРОБУЖДЁН</span>' : '') + '</span><span class="txt-gold">Отн. ' + rel + '</span></div>' +
        promoHtml +
        '<div class="stack">' + stagesHtml + '</div>' +
      '</div>'
    );
  },

  startArcStage: function(hunterId, stageNum) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h) return;
    var arc = this.getArcDefinition(h);

    if (stageNum === 1) {
      var c1 = arc.ch1;
      var btns = c1.choices.map(function(ch, idx) {
        return '<button class="btn ' + (idx === 0 ? "btn-primary" : "") + '" style="text-align:left;justify-content:flex-start;padding:8px 10px;font-size:11.5px;" onclick="SL.core.compArcs.resolveCh1(\'' + hunterId + '\',' + idx + ')">' + ch.label + '</button>';
      }).join("");
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-violet">[ 📖 ' + arc.title + ' • ГЛАВА I ]</span></div>' +
          '<div class="card" style="font-size:12.5px;line-height:1.48;">' + c1.text + '</div>' +
          '<div class="stack">' + btns + '</div>' +
        '</div>'
      );
      return;
    }

    if (stageNum === 2) {
      var c2 = arc.ch2;
      var dipNoWon = c2.diplomacy && c2.diplomacy.reqWon && s.won < c2.diplomacy.reqWon;
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-violet">[ 📖 ' + arc.title + ' • ГЛАВА II ]</span></div>' +
          '<div class="card" style="font-size:12.5px;line-height:1.48;">' + c2.text + '</div>' +
          '<button class="btn btn-danger" onclick="SL.core.compArcs.startCh2Battle(\'' + hunterId + '\')">⚔ Принять бой: ' + c2.battle.name + ' (+14 Отн., +150 XP, +300 🪙)</button>' +
          (c2.diplomacy ? '<button class="btn btn-gold" ' + (dipNoWon ? "disabled" : "") + ' onclick="SL.core.compArcs.resolveCh2Diplomacy(\'' + hunterId + '\')">' + c2.diplomacy.label + '</button>' : '') +
          '<button class="btn btn-ghost" onclick="SL.core.compArcs.openArcModal(\'' + hunterId + '\')">↩ Позже</button>' +
        '</div>'
      );
      return;
    }

    if (stageNum === 3) {
      var c3 = arc.ch3;
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ ★ ' + arc.title + ' • КУЛЬМИНАЦИЯ ]</span></div>' +
          '<div class="card card-violet" style="font-size:12.5px;line-height:1.48;">' + c3.text + '</div>' +
          '<button class="btn btn-gold pulse-alert" onclick="SL.core.compArcs.completeCh3(\'' + hunterId + '\')">✦ ПРОБУДИТЬ ПОТЕНЦИАЛ НАПАРНИКА!</button>' +
        '</div>'
      );
    }
  },

  resolveCh1: function(hunterId, idx) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h) return;
    var arc = this.getArcDefinition(h), ch = arc.ch1.choices[idx];
    if (!ch) return;
    var prog = this.getProg(s, hunterId);
    prog.arcStage = Math.max(prog.arcStage, 1);
    prog.xp += (ch.xp || 70);
    s.gold += 120;
    if (ch.karma) SL.core.state.addKarma(ch.karma);
    SL.core.relations.addRel(hunterId, ch.rel || 10);
    SL.core.state.addLog("sys", "📖 [АРКА " + h.name + " • Глава I] " + ch.msg + " (+120 🪙, +" + (ch.xp || 70) + " XP напарнику).");
    SL.core.state.saveRun();
    this.openArcModal(hunterId);
    SL.ui.render();
  },

  resolveCh2Diplomacy: function(hunterId) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h) return;
    var dip = this.getArcDefinition(h).ch2.diplomacy;
    if (!dip || (dip.reqWon && s.won < dip.reqWon)) return;
    if (dip.reqWon) s.won -= dip.reqWon;
    var prog = this.getProg(s, hunterId);
    prog.arcStage = Math.max(prog.arcStage, 2);
    prog.xp += (dip.xp || 100);
    SL.core.relations.addRel(hunterId, dip.rel || 9);
    if (SL.core.rankings) {
      var st = SL.core.rankings.getStateFor(s, hunterId);
      st.powerDelta = (st.powerDelta || 0) + Math.max(25, Math.round((h.power || 100) * 0.12));
    }
    SL.core.state.addLog("sys", "📖 [АРКА " + h.name + " • Глава II] " + dip.msg + " (Мощь напарника +12%!).");
    SL.core.state.saveRun();
    this.openArcModal(hunterId);
    SL.ui.render();
  },

  startCh2Battle: function(hunterId) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h) return;
    var b = this.getArcDefinition(h).ch2.battle;
    var myP = SL.core.state.getPowerRating();
    var hp = Math.max(140, Math.round(Math.max(s.maxHp * 1.45, (h.hp || 120) * 1.15) * (b.hpMult || 1.1)));
    var atk = Math.max(18, Math.round(Math.max(myP * 0.14, (h.atk || 20) * 0.95) * (b.atkMult || 1.05)));
    var def = Math.max(5, Math.round((h.def || 10) * 0.9));

    SL.ui.closeModal();
    s.combat = {
      mode: "companion_arc_battle",
      arcHunterId: hunterId,
      arcHunterName: h.name,
      enemy: {
        id: "arc_enemy_" + hunterId,
        name: b.name,
        rank: b.rank || h.officialRank || h.rank,
        hp: hp, maxHp: hp, atk: atk, def: def, crit: 18,
        gold: 300, won: 85000, exp: 0, stones: 0,
        isHorde: false, count: 1, maxCount: 1,
        poise: 150, maxPoise: 150, brokenTurns: 0,
        telegraph: b.tele, specialMult: 1.9, injuryChance: 0, bleedChance: 25,
        charging: false, stunned: false, bleedTurns: 0
      },
      isBoss: true, turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: "vanguard", order: "balanced", markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "📖 БОЙ ЛИЧНОЙ АРКИ (" + h.name + "): " + b.name + "!" }]
    };
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  completeCh3: function(hunterId) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h) return;
    var arc = this.getArcDefinition(h);
    var prog = this.getProg(s, hunterId);
    if (prog.arcStage >= 3) return;

    prog.arcStage = 3;
    prog.awakened = true;
    prog.xp += 200;

    // +25% постоянной личной мощи напарнику!
    if (SL.core.rankings) {
      var st = SL.core.rankings.getStateFor(s, hunterId);
      st.powerDelta = (st.powerDelta || 0) + Math.max(40, Math.round((h.power || 100) * 0.25));
    }
    // Бесплатный Прорыв ранга (+1 ранг, если ниже S)!
    var curRk = h.officialRank || h.rank;
    if (this.RANK_NEXT[curRk]) {
      this.promoteCompanion(hunterId, true);
    }

    SL.core.relations.addRel(hunterId, 15);
    SL.core.state.addReputation(15);
    s.gold += 600;
    SL.core.state.addLog("sys", "★ [АРКА ЗАВЕРШЕНА • " + h.name + "] " + arc.ch3.rewardMsg + " (+600 🪙, +15 Реп.!).");
    SL.ui.spawnFloatText("★ ПРОБУЖДЕНИЕ!", "#fbbf24");

    // Проверяем титул «Наставник Легенд» (за ≥ 2 завершённые арки)
    var doneArcs = Object.keys(s.companionProgress).filter(function(k) { return s.companionProgress[k].arcStage >= 3; }).length;
    if (doneArcs >= 2 && SL.core.endgame) {
      SL.core.endgame.awardTitle("t_mentor_legends");
    }

    SL.core.state.saveRun();
    this.openArcModal(hunterId);
    SL.ui.render();
  },

  // === КОНФЛИКТЫ И ПРИМИРЕНИЯ ХАРАКТЕРОВ ВНУТРИ ОТРЯДА ===
  findConflictPair: function(s) {
    var members = SL.core.world.getPartyMembers();
    if (members.length < 2) return null;
    var clashRules = [
      { a: "psycho",   b: "loyal",    title: "Ссора о методах боя",     desc: "обвиняет в безумной жестокости и риске ради азарта." },
      { a: "greedy",   b: "tactical", title: "Спор о дележе добычи",    desc: "спорит из-за долей и дисциплины при сборе камней." },
      { a: "brave",    b: "coward",   title: "Конфликт в авангарде",    desc: "упрекает в трусости и нерешительности у портала." }
    ];
    for (var r = 0; r < clashRules.length; r++) {
      var rule = clashRules[r];
      var mA = members.find(function(m) { return m.traitKey === rule.a; });
      var mB = members.find(function(m) { return m.traitKey === rule.b; });
      if (mA && mB && mA.id !== mB.id && !this.isPairReconciled(s, mA.id, mB.id)) {
        return { idA: mA.id, nameA: mA.name, idB: mB.id, nameB: mB.name, title: rule.title, desc: mB.name + " и " + mA.name + " сцепились на базе: " + mB.name + " " + rule.desc };
      }
    }
    return null;
  },

  tickDailyConflict: function() {
    var s = SL.core.state.run;
    if (!s || s.currentGate) return;
    this.ensureFields(s);
    if (s.pendingConflict) return;
    if (s.day - s.lastConflictDay < 5) return;
    var pair = this.findConflictPair(s);
    if (pair && Math.random() < 0.45) {
      s.pendingConflict = pair;
      s.lastConflictDay = s.day;
      SL.core.state.addLog("warn", "⚡ КОНФЛИКТ В ОТРЯДЕ: " + pair.nameA + " и " + pair.nameB + " поссорились! Разбери ситуацию во вкладке 👥 Отряд.");
    }
  },

  openConflictModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var cf = s.pendingConflict || this.findConflictPair(s);
    if (!cf) { SL.ui.toast("В твоём отряде сейчас царит согласие!", "gold"); return; }
    s.pendingConflict = cf;

    var freeAuth = (s.reputation >= 80 || SL.core.state.getStyleScore() >= 30);
    var cost = freeAuth ? 0 : 35000;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ⚡ КОНФЛИКТ ХАРАКТЕРОВ В ОТРЯДЕ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div style="font-size:14px;font-weight:900;">' + cf.title + '</div>' +
        '<div class="card card-danger" style="font-size:12px;">' + cf.desc + '</div>' +
        '<button class="btn btn-gold" ' + (s.won < cost ? "disabled" : "") + ' onclick="SL.core.compArcs.resolveConflict(\'reconcile\')">🤝 Помирить обоих навсегда ' + (freeAuth ? '(Авторитет — Бесплатно!)' : '(-35 000 ₩, общий ужин)') + ' → +6% Синергии!</button>' +
        '<button class="btn btn-primary" onclick="SL.core.compArcs.resolveConflict(\'sideA\')">Поддержать ' + cf.nameA + ' (+10 Отн. с ним, -12 с ' + cf.nameB + ')</button>' +
        '<button class="btn" onclick="SL.core.compArcs.resolveConflict(\'sideB\')">Поддержать ' + cf.nameB + ' (+10 Отн. с ним, -12 с ' + cf.nameA + ')</button>' +
      '</div>'
    );
  },

  resolveConflict: function(choice) {
    var s = SL.core.state.run;
    if (!s || !s.pendingConflict) return;
    var cf = s.pendingConflict;
    if (choice === "reconcile") {
      var freeAuth = (s.reputation >= 80 || SL.core.state.getStyleScore() >= 30);
      var cost = freeAuth ? 0 : 35000;
      if (s.won < cost) { SL.ui.toast("Нужно 35 000 ₩ на командный ужин!", "danger"); return; }
      s.won -= cost;
      var pk = this.pairKey(cf.idA, cf.idB);
      if (s.reconciledPairs.indexOf(pk) === -1) s.reconciledPairs.push(pk);
      SL.core.relations.addRel(cf.idA, 8);
      SL.core.relations.addRel(cf.idB, 8);
      SL.core.state.addLog("good", "🤝 ПРИМИРЕНИЕ В ОТРЯДЕ: " + cf.nameA + " и " + cf.nameB + " пожали руки! Штраф конфликта снят, открыта связка +6% Синергии!");
      SL.ui.toast("Напарники помирились! +6% Синергии!", "gold");
    } else if (choice === "sideA") {
      SL.core.relations.addRel(cf.idA, 10);
      SL.core.relations.addRel(cf.idB, -12, "несправедливое решение командира в конфликте");
      SL.core.state.addLog("warn", "В споре ты поддержал " + cf.nameA + " (+10 Отн.), обидев " + cf.nameB + " (-12 Отн.).");
    } else {
      SL.core.relations.addRel(cf.idB, 10);
      SL.core.relations.addRel(cf.idA, -12, "несправедливое решение командира в конфликте");
      SL.core.state.addLog("warn", "В споре ты поддержал " + cf.nameB + " (+10 Отн.), обидев " + cf.nameA + " (-12 Отн.).");
    }
    s.pendingConflict = null;
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЛИЧНЫХ АРОК, РОСТА XP НАПАРНИКОВ И ПРИМИРЕНИЙ (v0.6.8)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.compArcs.ensureFields(s);
    s.version = "0.6.8";
    return s;
  };

  // 2. Ежедневная проверка конфликтов в отряде
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.compArcs.tickDailyConflict();
    }
  };

  // 3. Примирённые пары в Синергии отряда (убирают конфликт и дают +6% Синергии!)
  if (SL.core.relations && SL.core.relations.getSquadSynergy) {
    var origSyn = SL.core.relations.getSquadSynergy;
    SL.core.relations.getSquadSynergy = function(membersOverride) {
      var res = origSyn.call(this, membersOverride);
      var s = SL.core.state.run;
      var members = membersOverride || SL.core.world.getActiveSquadMembers();
      if (!s || !members || members.length < 2) return res;
      SL.core.compArcs.ensureFields(s);
      var recCount = 0;
      for (var i = 0; i < members.length; i++) {
        for (var j = i + 1; j < members.length; j++) {
          if (SL.core.compArcs.isPairReconciled(s, members[i].id, members[j].id)) {
            recCount += 1;
          }
        }
      }
      if (recCount > 0) {
        // Снимаем старые штрафы конфликтов, если конфликтующие помирены!
        if (res.conflicts && res.conflicts.length > 0) {
          res.pct += 8;
          res.conflicts = [];
        }
        res.pct = Math.min(48, res.pct + Math.min(12, recCount * 6));
        res.combos.push("🤝 Примирённая связка (+" + Math.min(12, recCount * 6) + "%)");
        res.dmgMult = Math.max(0.75, 1 + res.pct / 100);
      }
      return res;
    };
  }

  // 4. Победа в бою:
  // - Начисление XP отряда и счётчика рейдов всем выжившим постоянным напарникам после Босса Врат!
  // - Обработка победы в боевом испытании Главы II личной арки!
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;

    if (c && c.mode === "companion_arc_battle") {
      var hid = c.arcHunterId;
      var prog = SL.core.compArcs.getProg(s, hid);
      prog.arcStage = Math.max(prog.arcStage, 2);
      prog.xp += 150;
      s.gold += 300; s.won += 85000;
      SL.core.relations.addRel(hid, 14);
      var h = SL.core.world.getHunterById(hid);
      if (h && SL.core.rankings) {
        var st = SL.core.rankings.getStateFor(s, hid);
        st.powerDelta = (st.powerDelta || 0) + Math.max(30, Math.round((h.power || 100) * 0.14));
      }
      SL.core.state.addLog("sys", "📖 [АРКА " + c.arcHunterName + " • Глава II] Боевое испытание пройдено! (+14 Отн., +150 XP напарнику, Мощь +14%, +300 🪙, +85 000 ₩).");
      SL.ui.toast("Глава II арки " + c.arcHunterName + " пройдена!", "gold");
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 12);
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    var wasBoss = !!(c && c.mode === "gate" && c.isBoss && s.currentGate);
    var gRank = wasBoss ? s.currentGate.rank : null;
    var diffId = wasBoss ? s.currentGate.diffId : null;
    var survivors = wasBoss ? (s.currentGate.raidSquad || []).filter(function(m) { return !m.isRandom && m.alive !== false && !m.fled; }).map(function(m) { return m.id; }) : [];

    origVic.call(this);

    if (wasBoss && survivors.length > 0 && s) {
      var xpMap = { E: 45, D: 75, C: 115, B: 165, A: 230, S: 320, SS: 450 };
      var diffMult = diffId === "super_hard" ? 1.8 : (diffId === "deadly" ? 1.45 : (diffId === "hard" ? 1.2 : 1.0));
      var xpGain = Math.round((xpMap[gRank] || 45) * diffMult);
      survivors.forEach(function(id) {
        var pr = SL.core.compArcs.getProg(s, id);
        pr.xp += xpGain;
        pr.raids += 1;
      });
      SL.core.state.addLog("good", "📈 ОПЫТ ОТРЯДА: Все выжившие напарники получили +" + xpGain + " XP к прорыву ранга!");
      SL.core.state.saveRun();
    }
  };

  // Нелетальное поражение в боевом испытании личной арки
  var origDefeat = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.mode === "companion_arc_battle") {
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.25));
      s.fatigue = Math.min(100, s.fatigue + 18);
      SL.core.state.addLog("warn", "Испытание арки " + c.arcHunterName + " пока не поддалось — подготовься и попробуй снова!");
      SL.ui.toast("Испытание не пройдено — попробуй позже.", "warn");
      s.combat = null; this.screen = "main";
      SL.core.time.advancePhase(1, 10);
      this.saveRun(); SL.ui.render();
      return;
    }
    return origDefeat.call(this, cause, repPenalty);
  };

  // 5. Кнопки «📖 Личная арка / Прорыв» и баннер «⚡ Конфликт в отряде» во вкладке 👥 Отряд и в Досье!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld.call(this);
    if (this.worldTab === "my_party") {
      var s = SL.core.state.run;
      SL.core.compArcs.ensureFields(s);
      var cf = s.pendingConflict || SL.core.compArcs.findConflictPair(s);
      if (cf) {
        var cfBtn = '<button class="btn btn-danger pulse-alert" style="padding:7px;font-size:11.5px;" onclick="SL.core.compArcs.openConflictModal()">⚡ ' + (s.pendingConflict ? 'РЕШИТЬ КОНФЛИКТ: ' : 'ПОМИРИТЬ КОНФЛИКТ: ') + cf.nameA + ' и ' + cf.nameB + ' ▸</button>';
        html = html.replace('<button class="btn btn-gold" style="padding:7px;font-size:11.5px;" onclick="SL.core.compPerks.openSquadPerksModal()">', cfBtn + '<button class="btn btn-gold" style="padding:7px;font-size:11.5px;" onclick="SL.core.compPerks.openSquadPerksModal()">');
      }

      // На каждую карточку напарника добавляем кнопку 📖 Личная арка & Прорыв ранга!
      html = html.replace(
        /onclick="SL\.core\.dialogue\.start\('([^']+)'\)">.*?<\/button>/g,
        function(match, hid) {
          var pr = SL.core.compArcs.getProg(s, hid);
          var h = SL.core.world.getHunterById(hid);
          var promoOk = h && SL.core.compArcs.canPromote(s, h).ok;
          var rel = SL.core.relations ? SL.core.relations.getRel(hid) : 0;
          var nextArcReady = (pr.arcStage === 0 && rel >= 25) || (pr.arcStage === 1 && rel >= 55 && pr.raids >= 2) || (pr.arcStage === 2 && rel >= 85 && pr.raids >= 4);
          var btnCls = (promoOk || nextArcReady) ? "btn-gold" : "btn-primary";
          var lbl = promoOk ? "🏆 ПРОРЫВ РАНГА / Арка (" + pr.arcStage + "/3)" : (nextArcReady ? "✦ АРКА ДОСТУПНА (" + pr.arcStage + "/3)" : "📖 Арка (" + pr.arcStage + "/3) • " + pr.xp + " XP");
          return match + '<button class="btn ' + btnCls + '" style="padding:5px;font-size:11px;" onclick="SL.core.compArcs.openArcModal(\'' + hid + '\')">' + lbl + '</button>';
        }
      );
    }
    return html;
  };

  var origShowDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origShowDossier.call(this, hunterId);
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead || hunterId === "kr_jinwoo") return;
    var box = document.getElementById("modal-box");
    if (!box) return;
    var pr = SL.core.compArcs.getProg(s, hunterId);
    var arcBtn = '<button class="btn btn-primary" onclick="SL.core.compArcs.openArcModal(\'' + hunterId + '\')">📖 Личная арка (' + pr.arcStage + '/3) и Рост ранга (' + pr.xp + ' XP)</button>';
    var html = box.innerHTML;
    var idx = html.lastIndexOf('<div class="stack">');
    if (idx !== -1) {
      box.innerHTML = html.slice(0, idx + '<div class="stack">'.length) + arcBtn + html.slice(idx + '<div class="stack">'.length);
    }
  };

  // Подзаголовок Главного Меню v0.6.8
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.7 (Этап 18/21) • 7 Классовых Разделов Навыков и 14 Новых SS-Навыков",
      "v0.6.8 (Этап 19/21) • Личные Арки Напарников, Рост Рангов и Примирения"
    );
  };
})();
