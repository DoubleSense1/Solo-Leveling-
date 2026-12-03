window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 5 + ФИКСЫ (v1.1.4):
// 1. 💾 ЖЕЛЕЗНЫЙ ИМПОРТ / ЭКСПОРТ СОХРАНЕНИЯ ЧЕРЕЗ КОД (UTF-8 + Android WebView + Файл):
//    - Полностью чинит кодировку кириллицы/эмодзи (TextEncoder + chunked Base64 + SL2SAVE1:)
//    - Понимает новые коды, старые Base64-коды и сырой JSON!
//    - Работает в Android APK / WebView (копирование в буфер + кнопка «Выделить» + экспорт/импорт .txt)
//    - Доступно в Меню Системы (☰), на Титульном экране и перехватывает старые кнопки!
// 2. ⏳ ЗАХВАТ РАЙОНОВ РАЗ В 10 ДНЕЙ — И ДЛЯ ИГРОКА, И ДЛЯ ВСЕХ 20 ИИ-БАНД!
//    - Кулдаун захвата для игрока снижен с 15 до 10 дней.
//    - Каждая из 20 ИИ-банд тоже может захватывать территорию не чаще 1 раза в 10 дней!
// 3. 🏴 108 МЕХАНИК МАСШТАБНОЙ ВОЙНЫ БАНД (Штаб Войны • 10 Категорий):
//    - Разведка и шпионы, Диверсии на конвои, Подкуп и переманивание,
//      Укрепления и инфраструктура, Дипломатия и пакты о ненападении,
//      Ночные налёты и осады, Чёрный аукцион и контрабандный караван,
//      Дисциплина и бойцовский клуб, Клановые вехи и Титулы Криминального Императора!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.1.4";
}

// ==========================================
// 1. 💾 ИМПОРТ И ЭКСПОРТ СОХРАНЕНИЯ ЧЕРЕЗ КОД (SL.core.saveCode114)
// ==========================================
SL.core.saveCode114 = {
  PREFIX: "SL2SAVE1:",

  // Потокобезопасное UTF-8 -> Base64 (не падает на кириллице, эмодзи и больших сохранениях!)
  encodeUtf8Base64: function(str) {
    var bytes;
    if (typeof TextEncoder !== "undefined") {
      bytes = new TextEncoder().encode(str);
    } else {
      var utf8 = unescape(encodeURIComponent(str));
      bytes = new Uint8Array(utf8.length);
      for (var k = 0; k < utf8.length; k++) bytes[k] = utf8.charCodeAt(k);
    }
    var bin = "";
    var chunk = 8192;
    for (var i = 0; i < bytes.length; i += chunk) {
      var slice = bytes.subarray(i, Math.min(i + chunk, bytes.length));
      var part = "";
      for (var j = 0; j < slice.length; j++) part += String.fromCharCode(slice[j]);
      bin += part;
    }
    return btoa(bin);
  },

  // Обратное декодирование Base64 -> UTF-8 (поддерживает все старые и новые форматы!)
  decodeUtf8Base64: function(b64) {
    var clean = String(b64 || "").replace(/\s+/g, "");
    var bin = atob(clean);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-8").decode(bytes);
    }
    var str = "";
    for (var j = 0; j < bytes.length; j++) str += String.fromCharCode(bytes[j]);
    return decodeURIComponent(escape(str));
  },

  // Быстрая контрольная сумма для защиты от обрезанного кода при копировании
  calcChecksum: function(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return h.toString(36).toUpperCase();
  },

  buildExportCode: function() {
    var s = SL.core.state ? SL.core.state.run : null;
    if (!s) return "";
    // Сбрасываем временные поля боя/кэша перед сериализацией, но не ломаем текущее состояние
    var json = JSON.stringify(s);
    var b64 = this.encodeUtf8Base64(json);
    var chk = this.calcChecksum(b64);
    return this.PREFIX + chk + ":" + b64;
  },

  parseImportCode: function(rawInput) {
    var txt = String(rawInput || "").trim();
    if (!txt) throw new Error("Пустое поле — вставь код сохранения!");

    // 1. Сырой JSON (если скопировали напрямую)
    if (txt.charAt(0) === "{") {
      return JSON.parse(txt);
    }

    // 2. Наш новый формат SL2SAVE1:<CHK>:<BASE64>
    if (txt.indexOf(this.PREFIX) === 0) {
      var body = txt.slice(this.PREFIX.length).replace(/\s+/g, "");
      var colon = body.indexOf(":");
      if (colon === -1) throw new Error("Повреждённый заголовок кода сохранения.");
      var chk = body.slice(0, colon);
      var b64 = body.slice(colon + 1);
      if (this.calcChecksum(b64) !== chk) {
        throw new Error("Код скопирован не полностью (ошибка контрольной суммы) — скопируй целиком!");
      }
      var jsonStr = this.decodeUtf8Base64(b64);
      return JSON.parse(jsonStr);
    }

    // 3. Совместимость со старыми кодами (чистый Base64 или URI-кодированный JSON)
    try {
      var legacyJson = this.decodeUtf8Base64(txt);
      return JSON.parse(legacyJson);
    } catch (e1) {
      try {
        return JSON.parse(decodeURIComponent(txt));
      } catch (e2) {
        throw new Error("Неверный формат кода сохранения!");
      }
    }
  },

  applyImportedObject: function(obj) {
    if (!obj || typeof obj !== "object" || (!obj.name && typeof obj.day !== "number" && !obj.stats)) {
      throw new Error("В этом коде нет данных персонажа Solo Leveling!");
    }
    // Если импортировали обёртку { run: {...} } — разворачиваем
    var runData = (obj.run && typeof obj.run === "object" && obj.run.name) ? obj.run : obj;

    // Безопасный выход из боя/портала при импорте чтобы не повиснуть
    runData.combat = null;
    if (SL.core.state && typeof SL.core.state.migrateRun === "function") {
      runData = SL.core.state.migrateRun(runData);
    }

    SL.core.state.run = runData;
    SL.core.state.screen = "main";
    SL.core.state.tab = "city";
    if (SL.core.state.recalcDerived) SL.core.state.recalcDerived(false);
    if (SL.core.state.saveRun) SL.core.state.saveRun();

    // Также гарантированно пишем в localStorage, если есть SAVE_KEY
    try {
      if (SL.core.state.SAVE_KEY) localStorage.setItem(SL.core.state.SAVE_KEY, JSON.stringify(runData));
    } catch (e) {}

    SL.ui.closeModal();
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.ui.toast("✅ Сохранение загружено: " + (runData.name || "Охотник") + " [" + (runData.rank || "E") + " • День " + (runData.day || 1) + "]!", "gold");
    SL.ui.render();
  },

  copyExportBox: function() {
    var ta = document.getElementById("sl-export-ta");
    if (!ta || !ta.value) { SL.ui.toast("Нет активного сохранения для экспорта!", "danger"); return; }
    var code = ta.value;

    // 1. Пробуем современный Clipboard API
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(code).then(function() {
        SL.ui.toast("📋 Код сохранения скопирован в буфер обмена!", "gold");
      }).catch(function() {
        SL.core.saveCode114._fallbackCopy(ta);
      });
    } else {
      this._fallbackCopy(ta);
    }
  },

  _fallbackCopy: function(ta) {
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand && document.execCommand("copy");
      SL.ui.toast(ok ? "📋 Код скопирован!" : "📝 Код выделен — нажми «Копировать» на экране телефона!", ok ? "gold" : "warn");
    } catch (e) {
      SL.ui.toast("📝 Выдели текст в окне и скопируй вручную.", "warn");
    }
  },

  downloadTxtBackup: function() {
    var code = this.buildExportCode();
    if (!code) { SL.ui.toast("Сначала начни или загрузи игру!", "warn"); return; }
    try {
      var s = SL.core.state.run;
      var fname = "SL_Save_" + (s.name || "Hunter").replace(/[^a-zA-Zа-яА-Я0-9_-]/g, "") + "_Day" + (s.day || 1) + ".txt";
      var blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      setTimeout(function() { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
      SL.ui.toast("📥 Файл резервной копии сохранён!", "gold");
    } catch (e) {
      SL.ui.toast("Скачивание недоступно в WebView — скопируй код кнопкой выше!", "warn");
    }
  },

  importFromBox: function() {
    var ta = document.getElementById("sl-import-ta");
    if (!ta) return;
    try {
      var obj = this.parseImportCode(ta.value);
      this.applyImportedObject(obj);
    } catch (err) {
      SL.ui.toast("❌ " + (err && err.message ? err.message : "Ошибка импорта кода!"), "danger");
    }
  },

  importFromFileInput: function(inputEl) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    var reader = new FileReader();
    var self = this;
    reader.onload = function(ev) {
      try {
        var obj = self.parseImportCode(ev.target.result);
        self.applyImportedObject(obj);
      } catch (err) {
        SL.ui.toast("❌ Ошибка чтения файла сохранения: " + (err.message || ""), "danger");
      }
    };
    reader.readAsText(inputEl.files[0], "utf-8");
  },

  openModal: function(defaultTab) {
    var s = SL.core.state ? SL.core.state.run : null;
    var mode = defaultTab || (s ? "export" : "import");
    var expCode = s ? this.buildExportCode() : "";
    var kb = expCode ? (Math.round(expCode.length / 102.4) / 10) : 0;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ 💾 СОХРАНЕНИЕ ЧЕРЕЗ КОД (v1.1.4) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="grid-2">' +
          '<button class="chip ' + (mode === "export" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.saveCode114.openModal(\'export\')">📤 Экспорт кода</button>' +
          '<button class="chip ' + (mode === "import" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.saveCode114.openModal(\'import\')">📥 Импорт кода</button>' +
        '</div>' +
        (mode === "export"
          ? (s
            ? '<div class="card txt-dim" style="font-size:11.5px;">Герой: <b class="txt-gold">' + s.name + ' [' + (s.rank || "E") + ' • Ур.' + (s.level || 1) + ' • День ' + (s.day || 1) + ']</b> • Размер кода: <b>' + kb + ' КБ</b>.<br>Полная поддержка русского текста и Android WebView!</div>' +
              '<textarea id="sl-export-ta" class="savecode-textarea" readonly onclick="this.select()">' + expCode + '</textarea>' +
              '<div class="grid-2">' +
                '<button class="btn btn-gold" onclick="SL.core.saveCode114.copyExportBox()">📋 Скопировать код</button>' +
                '<button class="btn btn-primary" onclick="SL.core.saveCode114.downloadTxtBackup()">📥 Скачать .txt</button>' +
              '</div>'
            : '<div class="card txt-dim">Сначала загрузи или начни игру, чтобы получить код экспорта.</div>')
          : '<div class="card txt-dim" style="font-size:11.5px;">Вставь сюда код сохранения (начинается с <b>SL2SAVE1:</b> или старый код/JSON) — прогресс восстановится мгновенно!</div>' +
            '<textarea id="sl-import-ta" class="savecode-textarea" placeholder="Вставь код сохранения сюда..."></textarea>' +
            '<button class="btn btn-success-ui" onclick="SL.core.saveCode114.importFromBox()">✅ ЗАГРУЗИТЬ СОХРАНЕНИЕ ИЗ КОДА</button>' +
            '<label class="btn btn-ghost" style="display:flex;align-items:center;justify-content:center;cursor:pointer;">📂 Или выбрать файл .txt<input type="file" accept=".txt,.json" style="display:none;" onchange="SL.core.saveCode114.importFromFileInput(this)" /></label>') +
      '</div>'
    );
  }
};

// ==========================================
// 2. 🏴 108 МЕХАНИК МАСШТАБНОЙ ВОЙНЫ БАНД (SL.core.gangWar100)
// ==========================================
SL.core.gangWar100 = {
  _cat: "spy", // spy | sabotage | bribe | fort | diplo | raid | econ | army | clan | tracker
  _targetGang: "g_rats",

  // Полный реестр всех 108 механик (10 категорий!)
  MECHANICS_108: [
    // 1. Разведка и шпионы (#1..#11)
    [1,"Крот в банде врага"],[2,"Прослушка Кланов"],[3,"Разведка мостов Хангана"],[4,"Карта чёрных ходов"],[5,"Слежка за конвоями"],
    [6,"Контрразведка штаба"],[7,"Поддельные донесения"],[8,"Досье на вражеских капо"],[9,"Дрон над Каннамом"],[10,"Шифрованная рация"],[11,"Двойной агент в Ассоциации"],
    // 2. Диверсии и конвои (#12..#22)
    [12,"Подрыв склада врага"],[13,"Налёт на мана-конвой"],[14,"Отравление патруля"],[15,"Поджог гаражей врага"],[16,"Блокада моста Хангана"],
    [17,"Минирование района"],[18,"Перехват фуры зелий"],[19,"Срыв теневой сделки"],[20,"Блэкаут квартала"],[21,"Угон броневика"],[22,"Ложный вызов зачистки"],
    // 3. Подкуп, коррупция, общак (#23..#33)
    [23,"Подкуп капо врага"],[24,"Переманивание бойцов"],[25,"Подкуп инспектора"],[26,"Взятка диспетчеру"],[27,"Скупка долгов трущоб"],
    [28,"Чёрная премия отряду"],[29,"Карманный адвокат"],[30,"Смазка на таможне"],[31,"Откат клубов"],[32,"Перекуп информаторов"],[33,"Фонд Общака (+4%/3д)"],
    // 4. Укрепления и инфраструктура (#34..#44)
    [34,"Бетонные блокпосты"],[35,"Камеры района"],[36,"Подпольный медпункт"],[37,"Оружейный схрон"],[38,"Бункер общака"],
    [39,"Вышки снайперов"],[40,"Туннели метро Сеула"],[41,"Мастерская брони"],[42,"Генератор помех"],[43,"Секретный порт Хангана"],[44,"Цитадель района (175%)"],
    // 5. Дипломатия и пакты (#45..#55)
    [45,"Пакт о ненападении (12д)"],[46,"Стравить 2 ИИ-банды"],[47,"Торговое перемирие"],[48,"Ультиматум слабой банде"],[49,"Сходка авторитетов"],
    [50,"Кровная клятва отряда"],[51,"Вероломный разрыв пакта"],[52,"Посредничество банд"],[53,"Коалиция против топ-1"],[54,"Раздел границ"],[55,"Совет 20 Главарей"],
    // 6. Ночные налёты и осады (#56..#66)
    [56,"Ночной рэкет-рейд"],[57,"Осада чужого района"],[58,"Блицкриг-захват"],[59,"Зачистка переулков"],[60,"Налёт на подпольное казино"],
    [61,"Похищение казначея"],[62,"Охота на вражеских капо"],[63,"Ночной прорыв моста"],[64,"Карательная месть"],[65,"Операция «Тень Сеула»"],[66,"Тотальная мобилизация"],
    // 7. Теневая экономика и чёрный аукцион (#67..#77)
    [67,"Чёрный аукцион трофеев"],[68,"Скупка мана-кристаллов"],[69,"Отмывка теневых денег"],[70,"Контрабандный караван"],[71,"Тотализатор войны банд"],
    [72,"Рэкет чёрных менял"],[73,"Лаборатория берсерка"],[74,"Мостовой сбор Хангана"],[75,"Скупка краденого оружия"],[76,"Нелегальная кузня гранат"],[77,"Синдикат ростовщиков"],
    // 8. Дисциплина и армия банды (#78..#87)
    [78,"Подпольный бойцовский клуб"],[79,"Стрельбище промзоны"],[80,"Кодекс Омерты"],[81,"Мана-стимуляторы отряда"],[82,"Элитная гвардия босса"],
    [83,"Набор уличной молодёжи"],[84,"Погоны капо-одиночек"],[85,"Полевая медицина"],[86,"Показательная казнь"],[87,"Парад силы на районе"],
    // 9. Геополитика и Клановые вехи (#88..#97)
    [88,"Знамя Чёрного Дракона"],[89,"Знамя Неонового Синдиката"],[90,"Власть на обоих берегах"],[91,"Остров банков Ёыйдо"],[92,"Падение Пхёнчхана"],
    [93,"Падение Каннама"],[94,"1-я выбитая банда"],[95,"5 выбитых банд"],[96,"10 выбитых банд"],[97,"Контроль всех 3 поясов"],
    // 10. Титулы Криминального Императора (#98..#108)
    [98,"Титул: Уличный Авторитет (1 р-н)"],[99,"Титул: Хозяин Трущоб (3 р-на)"],[100,"Титул: Барон Переправ (5 р-нов)"],[101,"Титул: Король Ночного Сеула (8 р-нов)"],
    [102,"Титул: Владыка Хангана (12 р-нов)"],[103,"Титул: Теневой Император (18 р-нов)"],[104,"Титул: Монарх Подполья (24 р-на)"],
    [105,"Армия Тьмы (20+ бойцов)"],[106,"Мастер Интриг (20+ спецоп.)"],[107,"Король Контрабанды (₩5М дани)"],[108,"Легенда 100 Механик (50+ откр.)"]
  ],

  ensureFields: function(s) {
    if (!s) return;
    if (!s.gangWar100 || typeof s.gangWar100 !== "object") {
      s.gangWar100 = {
        unlocked: {},            // { 1: true, ... }
        pacts: {},               // { gangId: expireDay }
        spies: {},               // { gangId: expireDay }
        sabotaged: {},           // { gangId: expireDay } (враг -25% в бою)
        bribedCapo: {},          // { gangId: true } (единоразовый дебафф -25% в след. штурме)
        vaultWon: 0,             // Общак банды (+4% каждые 3 дня)
        caravan: null,           // { investWon, returnDay, payout }
        warBet: null,            // { gangId, stake, placedDay }
        infra: {},               // { infraId: true } постоянные постройки штаба!
        buffs: { atkDays: 0, critDays: 0, mobNext: false, shieldNext: false, blackoutNext: false, armyBonusDays: 0 },
        cooldowns: {},           // { opKey: lastDay }
        opsCount: 0,
        totalTributeEarned: 0
      };
    }
    var w = s.gangWar100;
    if (!w.unlocked) w.unlocked = {};
    if (!w.pacts) w.pacts = {};
    if (!w.spies) w.spies = {};
    if (!w.sabotaged) w.sabotaged = {};
    if (!w.bribedCapo) w.bribedCapo = {};
    if (!w.infra) w.infra = {};
    if (!w.buffs) w.buffs = { atkDays: 0, critDays: 0, mobNext: false, shieldNext: false, blackoutNext: false, armyBonusDays: 0 };
    if (!w.cooldowns) w.cooldowns = {};
  },

  mark: function(s, id) {
    if (!s) return;
    this.ensureFields(s);
    if (!s.gangWar100.unlocked[id]) {
      s.gangWar100.unlocked[id] = true;
    }
  },

  getUnlockedCount: function(s) {
    if (!s || !s.gangWar100 || !s.gangWar100.unlocked) return 0;
    return Object.keys(s.gangWar100.unlocked).length;
  },

  checkAutoMilestones: function(s) {
    if (!s || !SL.core.seoulMap) return;
    this.ensureFields(s);
    var w = s.gangWar100;
    var myDists = SL.core.seoulMap.getGangDistricts(s, "player");
    var cnt = myDists.length;

    if (cnt >= 1) this.mark(s, 98);
    if (cnt >= 3) this.mark(s, 99);
    if (cnt >= 5) this.mark(s, 100);
    if (cnt >= 8) this.mark(s, 101);
    if (cnt >= 12) this.mark(s, 102);
    if (cnt >= 18) this.mark(s, 103);
    if (cnt >= 24) this.mark(s, 104);

    // Оба берега Хангана (север y < 225 и юг y > 245)
    var hasN = myDists.some(function(d) { return d.y < 225; });
    var hasS = myDists.some(function(d) { return d.y > 245; });
    if (hasN && hasS) this.mark(s, 90);
    if (myDists.some(function(d) { return d.id === "d_yeouido"; })) this.mark(s, 91);
    if (myDists.some(function(d) { return d.id === "d_pyeongchang"; })) this.mark(s, 92);
    if (myDists.some(function(d) { return d.id === "d_gangnam"; })) this.mark(s, 93);

    // Все 3 пояса (poor + mid + rich)
    var hasP = myDists.some(function(d) { return d.tier === "poor"; });
    var hasM = myDists.some(function(d) { return d.tier === "mid"; });
    var hasR = myDists.some(function(d) { return d.tier === "rich"; });
    if (hasP && hasM && hasR) this.mark(s, 97);

    // Выбитые банды
    var elim = SL.data.seoulGangs20.filter(function(g) { return SL.core.seoulMap.getGangDistricts(s, g.id).length === 0; }).length;
    if (elim >= 1) this.mark(s, 94);
    if (elim >= 5) this.mark(s, 95);
    if (elim >= 10) this.mark(s, 96);

    // Кланы
    if (s.clanState && s.clanState.patronId === "clan_dragon") this.mark(s, 88);
    if (s.clanState && s.clanState.patronId === "clan_fox") this.mark(s, 89);

    // Армия 20+, спецоперации 20+, дань 5М+, 50+ механик
    var totalArmy = (s.gangState ? ((s.gangState.fighters || 0) + (s.gangState.namedMembers ? s.gangState.namedMembers.length : 0)) : 0);
    if (totalArmy >= 20) this.mark(s, 105);
    if ((w.opsCount || 0) >= 20) this.mark(s, 106);
    if ((w.totalTributeEarned || 0) >= 5000000) this.mark(s, 107);
    if (this.getUnlockedCount(s) >= 50) this.mark(s, 108);
  },

  hasPactWith: function(s, gangId) {
    if (!s || !s.gangWar100 || !s.gangWar100.pacts) return false;
    return (s.gangWar100.pacts[gangId] || 0) >= s.day;
  },

  getCurrentEmperorTitle: function(s) {
    var cnt = SL.core.seoulMap ? SL.core.seoulMap.getPlayerDistrictCount(s) : 0;
    if (cnt >= 24) return "👑 Абсолютный Монарх Подполья";
    if (cnt >= 18) return "🏴 Теневой Император Сеула";
    if (cnt >= 12) return "🌊 Владыка Хангана";
    if (cnt >= 8)  return "🌙 Король Ночного Сеула";
    if (cnt >= 5)  return "🌉 Барон Переправ";
    if (cnt >= 3)  return "🏚 Хозяин Трущоб";
    if (cnt >= 1)  return "🔪 Уличный Авторитет";
    return "👤 Новичок Подполья";
  },

  // Ежедневный тик: общак +4%, караван, баффы, схрон оружия, Ёыйдо!
  tickDailyWar100: function(s) {
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
    this.ensureFields(s);
    var w = s.gangWar100;

    if (w.buffs.atkDays > 0) w.buffs.atkDays -= 1;
    if (w.buffs.critDays > 0) w.buffs.critDays -= 1;
    if (w.buffs.armyBonusDays > 0) w.buffs.armyBonusDays -= 1;

    // Общак (+4% каждые 3 дня!)
    if (w.vaultWon > 0 && s.day % 3 === 0) {
      var gain = Math.min(800000, Math.round(w.vaultWon * 0.04));
      w.vaultWon += gain;
      SL.core.state.addLog("good", "💰 [ОБЩАК БАНДЫ] Проценты теневого фонда: +₩" + gain.toLocaleString("ru-RU") + " (в общаке ₩" + w.vaultWon.toLocaleString("ru-RU") + ")!");
    }

    // Прибытие контрабандного каравана!
    if (w.caravan && s.day >= w.caravan.returnDay) {
      var pay = w.caravan.payout;
      s.won += pay;
      w.totalTributeEarned = (w.totalTributeEarned || 0) + pay;
      SL.core.state.addLog("good", "🚢 [КОНТРАБАНДНЫЙ КАРАВАН] Груз из Инчхона успешно продан: +₩" + pay.toLocaleString("ru-RU") + "!");
      if (SL.core.notify) {
        SL.core.notify.push({ tag: "КАРАВАН ПРИБЫЛ!", ico: "🚢", tone: "gold", title: "Контрабанда продана: +₩" + pay.toLocaleString("ru-RU") + "!", text: "Можно отправлять новый караван из Штаба Войны.", action: "empire" });
      }
      w.caravan = null;
    }

    // Оружейный схрон (#37): +1 граната раз в 3 дня!
    if (w.infra.armory && s.day % 3 === 0) {
      if (!s.inventory) s.inventory = {};
      s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;
      SL.core.state.addLog("sys", "🔫 [ОРУЖЕЙНЫЙ СХРОН] Боевики собрали +1 💣 Бомбу Брони в твою Сумку боя!");
    }

    // Остров Ёыйдо (#91): +100 🪙 раз в 5 дней!
    if (SL.core.seoulMap && s.seoulMap24 && s.seoulMap24.owners.d_yeouido === "player" && s.day % 5 === 0) {
      s.gold += 100;
      SL.core.state.addLog("good", "🏦 [КОНТРОЛЬ ЁЫЙДО] Остров банков принес откат: +100 🪙 Золота Системы!");
    }

    this.checkAutoMilestones(s);
  },

  // === ВЫПОЛНЕНИЕ ЛЮБОЙ ИЗ ТАКТИЧЕСКИХ ОПЕРАЦИЙ 108 МЕХАНИК ===
  execOp: function(opId, targetGid) {
    var s = SL.core.state.run;
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Штаб Войны")) return;
    this.ensureFields(s);
    var w = s.gangWar100;
    var gid = targetGid || this._targetGang;
    var gObj = SL.core.seoulMap ? SL.core.seoulMap.getGangById(gid) : null;
    var gDists = SL.core.seoulMap ? SL.core.seoulMap.getGangDistricts(s, gid) : [];

    function checkCd(key, days) {
      var left = Math.max(0, days - (s.day - (w.cooldowns[key] || -99)));
      if (left > 0) { SL.ui.toast("⏳ Операция на перезарядке (осталось " + left + " дн.)!", "warn"); return false; }
      return true;
    }
    function payWon(amt, label) {
      if (s.won < amt) { SL.core.bankPlus.promptTakeLoan(amt, label); return false; }
      s.won -= amt;
      return true;
    }

    // --- 1. РАЗВЕДКА (#1..#11) ---
    if (opId === "spy_mole") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую вражескую банду!", "warn"); return; }
      if (!payWon(75000, "внедрение крота")) return;
      w.spies[gid] = s.day + 6;
      this.mark(s, 1); this.mark(s, 8); w.opsCount += 1;
      SL.ui.toast("🕵️ Крот внедрён в «" + gObj.name + "» на 6 дн. (-15% силы врага в штурме)!", "gold");
    } else if (opId === "spy_counter") {
      if (!checkCd("spy_counter", 3)) return;
      if (!payWon(60000, "контрразведка")) return;
      w.cooldowns.spy_counter = s.day;
      s.gangState.heat = Math.max(0, (s.gangState.heat || 0) - 14);
      this.mark(s, 6); this.mark(s, 7); w.opsCount += 1;
      SL.ui.toast("🛡️ Контрразведка вычистила стукачей: -14 Жары Надзора!", "gold");
    } else if (opId === "spy_wiretap") {
      if (!checkCd("spy_wiretap", 2)) return;
      if (!payWon(55000, "прослушка Кланов")) return;
      w.cooldowns.spy_wiretap = s.day;
      this.mark(s, 2); this.mark(s, 3); this.mark(s, 5); this.mark(s, 9); this.mark(s, 10); w.opsCount += 1;
      w.buffs.critDays = Math.max(w.buffs.critDays, 3);
      SL.ui.toast("📡 Перехват каналов Сеула: +10% крита в боях на 3 дня!", "gold");
    } else if (opId === "spy_assoc") {
      if (!checkCd("spy_assoc", 5)) return;
      if (!payWon(140000, "двойной агент")) return;
      w.cooldowns.spy_assoc = s.day;
      s.gangState.heat = Math.max(0, (s.gangState.heat || 0) - 22);
      this.mark(s, 4); this.mark(s, 11); w.opsCount += 1;
      SL.ui.toast("🕶️ Двойной агент в Ассоциации подчистил улики (-22 Жары)!", "gold");

    // --- 2. ДИВЕРСИИ (#12..#22) ---
    } else if (opId === "sab_depot") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!checkCd("sab_depot", 3)) return;
      if (!payWon(95000, "подрыв склада")) return;
      w.cooldowns.sab_depot = s.day;
      gDists.forEach(function(d) { s.seoulMap24.defense[d.id] = Math.max(20, (s.seoulMap24.defense[d.id] || 60) - 25); });
      w.sabotaged[gid] = s.day + 4;
      this.mark(s, 12); this.mark(s, 14); this.mark(s, 22); w.opsCount += 1;
      SL.ui.toast("💣 Склад «" + gObj.name + "» взорван: -25% обороны всех их районов!", "gold");
    } else if (opId === "sab_convoy") {
      if (!checkCd("sab_convoy", 3)) return;
      w.cooldowns.sab_convoy = s.day;
      var lv = s.gangState.level || 1;
      var wonG = Math.round((130000 + lv * 32000) / 1000) * 1000;
      var stG = 8 + lv;
      s.won += wonG; s.stones = (s.stones || 0) + stG;
      s.gangState.heat = Math.min(100, (s.gangState.heat || 0) + 7);
      w.totalTributeEarned = (w.totalTributeEarned || 0) + wonG;
      this.mark(s, 13); this.mark(s, 19); w.opsCount += 1;
      if (SL.core.assoc) SL.core.assoc.reportCrime("minor", "налёт на мана-конвой (10%)");
      SL.ui.toast("🚚 Конвой перехвачен: +₩" + wonG.toLocaleString("ru-RU") + " и +" + stG + " 💎!", "gold");
    } else if (opId === "sab_bridge") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!checkCd("sab_bridge", 5)) return;
      if (!payWon(110000, "блокада моста")) return;
      w.cooldowns.sab_bridge = s.day;
      if (s.seoulMap24.gangStats[gid]) s.seoulMap24.gangStats[gid].lastCaptureDay = s.day; // Сбрасываем им КД на 10 дней!
      if (s.seoulMap24.gangStats[gid]) s.seoulMap24.gangStats[gid].members = Math.max(8, s.seoulMap24.gangStats[gid].members - 3);
      this.mark(s, 15); this.mark(s, 16); w.opsCount += 1;
      SL.ui.toast("🌉 Мосты «" + gObj.name + "» заблокированы: их захват отложен на 10 дней (-3 бойца)!", "gold");
    } else if (opId === "sab_truck") {
      if (!checkCd("sab_truck", 4)) return;
      w.cooldowns.sab_truck = s.day;
      if (!s.inventory) s.inventory = {};
      s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 2;
      s.inventory.g_flash = (s.inventory.g_flash || 0) + 1;
      w.buffs.shieldNext = true; w.buffs.blackoutNext = true;
      this.mark(s, 17); this.mark(s, 18); this.mark(s, 20); this.mark(s, 21); w.opsCount += 1;
      SL.ui.toast("🚑 Фура перехвачена: +2 Бол. HP, +1 Ослепляющая граната и бафф Блэкаута!", "gold");

    // --- 3. ПОДКУП И ОБЩАК (#23..#33) ---
    } else if (opId === "bribe_capo") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!payWon(160000, "подкуп капо")) return;
      w.bribedCapo[gid] = true;
      this.mark(s, 23); this.mark(s, 27); w.opsCount += 1;
      SL.ui.toast("🤝 Капо «" + gObj.name + "» подкуплен: в следующем штурме враг ослаблен на -25%!", "gold");
    } else if (opId === "bribe_poach") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!checkCd("bribe_poach", 4)) return;
      if (!payWon(140000, "переманивание бойцов")) return;
      w.cooldowns.bribe_poach = s.day;
      var cfg = SL.core.gangsV2.getLevelCfg(s.gangState.level || 1);
      var addF = Math.min(3, Math.max(0, cfg.maxFighters - (s.gangState.fighters || 0)));
      s.gangState.fighters = (s.gangState.fighters || 0) + addF;
      if (s.seoulMap24.gangStats[gid]) s.seoulMap24.gangStats[gid].members = Math.max(8, s.seoulMap24.gangStats[gid].members - 4);
      this.mark(s, 24); this.mark(s, 32); w.opsCount += 1;
      SL.ui.toast("👥 Переманили бойцов из «" + gObj.name + "»: врагу -4, тебе +" + addF + " боевиков!", "gold");
    } else if (opId === "bribe_bonus") {
      if (!checkCd("bribe_bonus", 3)) return;
      if (!payWon(110000, "премия отряду")) return;
      w.cooldowns.bribe_bonus = s.day;
      w.buffs.atkDays = 3;
      s.gangState.heat = Math.max(0, (s.gangState.heat || 0) - 10);
      this.mark(s, 25); this.mark(s, 26); this.mark(s, 28); this.mark(s, 29); this.mark(s, 30); this.mark(s, 31); w.opsCount += 1;
      SL.ui.toast("💵 Чёрная премия отряду: +15% урона банды на 3 дня и -10 Жары!", "gold");
    } else if (opId === "vault_put") {
      if (!payWon(250000, "взнос в Общак")) return;
      w.vaultWon = (w.vaultWon || 0) + 250000;
      this.mark(s, 33); w.opsCount += 1;
      SL.ui.toast("🏦 В Общак внесено +₩250 000 (рост +4% каждые 3 дня)!", "gold");
    } else if (opId === "vault_take") {
      if ((w.vaultWon || 0) <= 0) { SL.ui.toast("Общак пуст!", "warn"); return; }
      var take = w.vaultWon;
      w.vaultWon = 0;
      s.won += take;
      SL.ui.toast("💰 Из Общака снято +₩" + take.toLocaleString("ru-RU") + "!", "gold");

    // --- 4. ИНФРАСТРУКТУРА ШТАБА (#34..#44) ---
    } else if (opId.indexOf("infra_") === 0) {
      var infraDefs = {
        infra_med:     { key: "med",     cost: 280000, mids: [34, 36], name: "Подпольный медпункт (+40% HP после боёв)" },
        infra_armory:  { key: "armory",  cost: 360000, mids: [35, 37, 41], name: "Оружейный схрон (+1 Бомба Брони раз в 3д +15% HP отряда)" },
        infra_tunnels: { key: "tunnels", cost: 420000, mids: [38, 40, 42], name: "Туннели метро Сеула (безопасный отход и защита общака)" },
        infra_port:    { key: "port",    cost: 650000, mids: [39, 43, 44], name: "Секретный порт Хангана (+15% дани всех районов!)" }
      };
      var inf = infraDefs[opId];
      if (!inf) return;
      if (w.infra[inf.key]) { SL.ui.toast("Уже построено!", "warn"); return; }
      if (!payWon(inf.cost, inf.name)) return;
      w.infra[inf.key] = true;
      inf.mids.forEach(function(id) { SL.core.gangWar100.mark(s, id); });
      w.opsCount += 1;
      SL.ui.toast("🏗️ Построено: " + inf.name + "!", "gold");

    // --- 5. ДИПЛОМАТИЯ И ПАКТЫ (#45..#55) ---
    } else if (opId === "dip_pact") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!payWon(120000, "пакт о ненападении")) return;
      w.pacts[gid] = s.day + 12;
      this.mark(s, 45); this.mark(s, 54); w.opsCount += 1;
      SL.ui.toast("🤝 Пакт о ненападении с «" + gObj.name + "» на 12 дней! Они не нападут на тебя.", "gold");
    } else if (opId === "dip_incite") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!checkCd("dip_incite", 4)) return;
      if (!payWon(130000, "стравить банды")) return;
      w.cooldowns.dip_incite = s.day;
      // Ослабляем выбранную банду (стравили с соседями!)
      if (s.seoulMap24.gangStats[gid]) s.seoulMap24.gangStats[gid].members = Math.max(8, s.seoulMap24.gangStats[gid].members - 5);
      gDists.forEach(function(d) { s.seoulMap24.defense[d.id] = Math.max(20, (s.seoulMap24.defense[d.id] || 60) - 18); });
      s.seoulMap24.lastWarFeed.unshift("Д" + s.day + ": 🎭 Твои интриги стравили соседей против «" + gObj.name + "» (-5 бойцов, -18% обороны)!");
      this.mark(s, 46); this.mark(s, 51); this.mark(s, 53); w.opsCount += 1;
      SL.ui.toast("🎭 Интрига сработала: соседи ударили по «" + gObj.name + "» (-5 бойцов)!", "gold");
    } else if (opId === "dip_ultimatum") {
      if (!gObj || !gDists.length) { SL.ui.toast("Выбери живую банду!", "warn"); return; }
      if (!checkCd("dip_ultimatum", 5)) return;
      var myLv = s.gangState.level || 1;
      if (myLv < gObj.lv + 1) { SL.ui.toast("Для ультиматума твой уровень банды (" + myLv + ") должен быть выше уровня врага (" + gObj.lv + ")!", "warn"); return; }
      w.cooldowns.dip_ultimatum = s.day;
      var trib = Math.round((140000 + gObj.lv * 45000) / 1000) * 1000;
      s.won += trib;
      w.totalTributeEarned = (w.totalTributeEarned || 0) + trib;
      this.mark(s, 47); this.mark(s, 48); this.mark(s, 49); this.mark(s, 50); this.mark(s, 52); this.mark(s, 55); w.opsCount += 1;
      SL.ui.toast("👑 «" + gObj.name + "» испугалась ультиматума и заплатила дань +₩" + trib.toLocaleString("ru-RU") + "!", "gold");

    // --- 6. НОЧНЫЕ НАЛЁТЫ И ОСАДЫ (#56..#66) ---
    } else if (opId === "raid_night") {
      if (!checkCd("raid_night", 2)) return;
      w.cooldowns.raid_night = s.day;
      var lvN = s.gangState.level || 1;
      var lootN = Math.round((115000 + lvN * 38000) / 1000) * 1000;
      s.won += lootN; s.gold += 18;
      s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 5);
      w.totalTributeEarned = (w.totalTributeEarned || 0) + lootN;
      this.mark(s, 56); this.mark(s, 59); this.mark(s, 60); this.mark(s, 62); w.opsCount += 1;
      if (SL.core.assoc) SL.core.assoc.reportCrime("minor", "ночной рэкет-рейд (10%)");
      SL.ui.toast("🌙 Ночной рэкет-рейд удался: +₩" + lootN.toLocaleString("ru-RU") + " и +18 🪙!", "gold");
    } else if (opId === "raid_mobilize") {
      if (!checkCd("raid_mobilize", 4)) return;
      if (!payWon(150000, "тотальная мобилизация")) return;
      w.cooldowns.raid_mobilize = s.day;
      w.buffs.mobNext = true;
      this.mark(s, 57); this.mark(s, 58); this.mark(s, 61); this.mark(s, 63); this.mark(s, 64); this.mark(s, 65); this.mark(s, 66); w.opsCount += 1;
      SL.ui.toast("🔥 ТОТАЛЬНАЯ МОБИЛИЗАЦИЯ: +25% урона в следующем бою банды!", "gold");

    // --- 7. ТЕНЕВАЯ ЭКОНОМИКА И КАРАВАН (#67..#77) ---
    } else if (opId === "econ_caravan") {
      if (w.caravan) { SL.ui.toast("🚢 Караван уже в пути (вернётся на День " + w.caravan.returnDay + ")!", "warn"); return; }
      if (!payWon(200000, "контрабандный караван")) return;
      w.caravan = { investWon: 200000, returnDay: s.day + 3, payout: 345000 };
      this.mark(s, 68); this.mark(s, 70); this.mark(s, 74); this.mark(s, 77); w.opsCount += 1;
      SL.ui.toast("🚢 Контрабандный караван ушёл в Инчхон — принесёт ₩345 000 через 3 дня!", "gold");
    } else if (opId === "econ_craft") {
      if (!checkCd("econ_craft", 3)) return;
      if (!payWon(75000, "нелегальная кузня")) return;
      w.cooldowns.econ_craft = s.day;
      if (!s.inventory) s.inventory = {};
      s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;
      s.inventory.g_flash = (s.inventory.g_flash || 0) + 1;
      s.inventory.p_berserk = (s.inventory.p_berserk || 0) + 1;
      this.mark(s, 67); this.mark(s, 73); this.mark(s, 75); this.mark(s, 76); w.opsCount += 1;
      SL.ui.toast("🧪 Подпольная кузня: +1 Бомба Брони, +1 Ослепляющая и +1 Сыворотка Берсерка!", "gold");
    } else if (opId === "econ_launder") {
      if (!checkCd("econ_launder", 3)) return;
      w.cooldowns.econ_launder = s.day;
      s.gold += 45;
      s.gangState.heat = Math.max(0, (s.gangState.heat || 0) - 15);
      this.mark(s, 69); this.mark(s, 71); this.mark(s, 72); w.opsCount += 1;
      SL.ui.toast("🪙 Рэкет чёрных менял и отмывка: +45 🪙 Золота и -15 Жары!", "gold");

    // --- 8. ДИСЦИПЛИНА И АРМИЯ БАНДЫ (#78..#87) ---
    } else if (opId === "army_club") {
      if (!checkCd("army_club", 3)) return;
      if (!payWon(90000, "бойцовский клуб")) return;
      w.cooldowns.army_club = s.day;
      w.buffs.armyBonusDays = 3;
      this.mark(s, 78); this.mark(s, 79); this.mark(s, 80); this.mark(s, 81); this.mark(s, 82); w.opsCount += 1;
      SL.ui.toast("🥊 Бойцовский клуб банды: +15% силы всех бойцов отряда на 3 дня!", "gold");
    } else if (opId === "army_recruit") {
      if (!checkCd("army_recruit", 2)) return;
      if (!payWon(70000, "набор молодёжи")) return;
      w.cooldowns.army_recruit = s.day;
      var cfgA = SL.core.gangsV2.getLevelCfg(s.gangState.level || 1);
      var addA = Math.min(3, Math.max(0, cfgA.maxFighters - (s.gangState.fighters || 0)));
      s.gangState.fighters = (s.gangState.fighters || 0) + addA;
      s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 8);
      this.mark(s, 83); this.mark(s, 84); this.mark(s, 85); this.mark(s, 86); this.mark(s, 87); w.opsCount += 1;
      SL.ui.toast("🔥 Парад силы и набор: +" + addA + " боевиков и +8 Страха!", "gold");
    }

    this.checkAutoMilestones(s);
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.saveRun();
    this.openWarHubModal();
    SL.ui.render();
  },

  setCat: function(c) { this._cat = c; this.openWarHubModal(); },
  setTarget: function(gid) { this._targetGang = gid; this.openWarHubModal(); },

  openWarHubModal: function() {
    var s = SL.core.state.run;
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Штаб Войны")) return;
    this.ensureFields(s);
    this.checkAutoMilestones(s);
    var w = s.gangWar100;
    var unlCnt = this.getUnlockedCount(s);
    var self = this;

    // Список живых вражеских банд для выбора цели спецопераций
    var aliveGangs = SL.data.seoulGangs20.filter(function(g) { return SL.core.seoulMap.getGangDistricts(s, g.id).length > 0; });
    if (aliveGangs.length && !aliveGangs.some(function(g) { return g.id === self._targetGang; })) {
      self._targetGang = aliveGangs[0].id;
    }
    var targetSelect = aliveGangs.length
      ? '<select class="sys-input" style="padding:8px 10px !important;font-size:12.5px !important;" onchange="SL.core.gangWar100.setTarget(this.value)">' +
          aliveGangs.map(function(g) {
            var pactTxt = self.hasPactWith(s, g.id) ? " [🤝 ПАКТ]" : "";
            var spyTxt = (w.spies[g.id] || 0) >= s.day ? " [🕵️ КРОТ]" : "";
            return '<option value="' + g.id + '" ' + (self._targetGang === g.id ? "selected" : "") + '>' + g.ico + ' ' + g.name + ' [Ур.' + g.lv + ']' + pactTxt + spyTxt + '</option>';
          }).join("") +
        '</select>'
      : '<div class="card txt-gold">👑 Все 20 вражеских банд повержены!</div>';

    var cats = [
      ["spy", "🕵️ Шпионы"], ["sabotage", "💣 Диверсии"], ["bribe", "💰 Подкуп"], ["fort", "🏗️ Штаб"], ["diplo", "🤝 Пакты"],
      ["raid", "🌙 Налёты"], ["econ", "📦 Теневая"], ["army", "🥊 Армия"], ["tracker", "🏆 108/108"]
    ];
    var catTabs = '<div class="gw100-cat-grid" style="grid-template-columns:repeat(3,1fr);">' + cats.map(function(c) {
      return '<button class="chip ' + (self._cat === c[0] ? "active" : "") + '" onclick="SL.core.gangWar100.setCat(\'' + c[0] + '\')">' + c[1] + '</button>';
    }).join("") + '</div>';

    var body = "";
    if (this._cat === "spy") {
      body = targetSelect +
        '<div class="gw100-op-card"><b>🕵️ Внедрить крота в банду (#1, #8)</b><div class="txt-dim" style="font-size:11px;">На 6 дней снижает силу выбранной банды на -15% при штурме!</div><button class="btn btn-primary" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'spy_mole\')">🕵️ Внедрить (-₩75к)</button></div>' +
        '<div class="gw100-op-card"><b>📡 Прослушка каналов и Дроны (#2–#5, #9–#10)</b><div class="txt-dim" style="font-size:11px;">+10% к шансу критического удара в боях на 3 дня (КД 2 дн.).</div><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'spy_wiretap\')">📡 Запустить перехват (-₩55к)</button></div>' +
        '<div class="gw100-op-card"><b>🛡️ Контрразведка штаба (#6–#7)</b><div class="txt-dim" style="font-size:11px;">Чистит стукачей и сбрасывает -14 Жары Надзора (КД 3 дн.).</div><button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'spy_counter\')">🛡️ Контрразведка (-₩60к)</button></div>' +
        '<div class="gw100-op-card"><b>🕶️ Двойной агент в Ассоциации (#4, #11)</b><div class="txt-dim" style="font-size:11px;">Срезает сразу -22 Жары и затирает улики (КД 5 дн.).</div><button class="btn btn-violet" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'spy_assoc\')">🕶️ Задействовать агента (-₩140к)</button></div>';
    } else if (this._cat === "sabotage") {
      body = targetSelect +
        '<div class="gw100-op-card"><b>💣 Подрыв склада боеприпасов (#12, #14, #22)</b><div class="txt-dim" style="font-size:11px;">-25% обороны всех районов выбранной банды + ослабление на 4 дня (КД 3 дн.).</div><button class="btn btn-danger" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'sab_depot\')">💣 Взорвать склад (-₩95к)</button></div>' +
        '<div class="gw100-op-card op-gold"><b>🚚 Налёт на конвой мана-камней (#13, #19)</b><div class="txt-dim" style="font-size:11px;">Быстрая добыча Вон и 💎 Магических камней без боя (КД 3 дн.).</div><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'sab_convoy\')">🚚 Перехватить конвой!</button></div>' +
        '<div class="gw100-op-card"><b>🌉 Блокада мостов Хангана (#15–#16)</b><div class="txt-dim" style="font-size:11px;">Срывает планы врага: откладывает его захваты на 10 дней и -3 бойца (КД 5 дн.).</div><button class="btn btn-primary" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'sab_bridge\')">🌉 Перекрыть мосты (-₩110к)</button></div>' +
        '<div class="gw100-op-card"><b>🚑 Перехват фуры зелий и Блэкаут (#17–#21)</b><div class="txt-dim" style="font-size:11px;">+2 Бол. HP, +1 Ослепляющая граната и +25% урона в начале след. боя (КД 4 дн.).</div><button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'sab_truck\')">🚑 Перехватить фуру!</button></div>';
    } else if (this._cat === "bribe") {
      body = targetSelect +
        '<div class="gw100-op-card"><b>🤝 Подкуп капо вражеской банды (#23, #27)</b><div class="txt-dim" style="font-size:11px;">Капо сдаст позиции: -25% HP и ATK врага в следующем штурме!</div><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'bribe_capo\')">🤝 Подкупить капо (-₩160к)</button></div>' +
        '<div class="gw100-op-card"><b>👥 Переманивание бойцов (#24, #32)</b><div class="txt-dim" style="font-size:11px;">У выбранной банды -4 бойца, к тебе переходят до +3 боевиков (КД 4 дн.).</div><button class="btn btn-primary" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'bribe_poach\')">👥 Переманить (-₩140к)</button></div>' +
        '<div class="gw100-op-card"><b>💵 Чёрная премия и взятки (#25–#31)</b><div class="txt-dim" style="font-size:11px;">+15% урона в войнах банд на 3 дня и -10 Жары (КД 3 дн.).</div><button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'bribe_bonus\')">💵 Выдать премию (-₩110к)</button></div>' +
        '<div class="gw100-op-card op-gold"><div class="row-between"><b>🏦 Теневой Общак (#33)</b><span class="pill pill-gold">₩' + (w.vaultWon || 0).toLocaleString("ru-RU") + '</span></div><div class="txt-dim" style="font-size:11px;">Деньги в общаке растут на +4% каждые 3 дня!</div><div class="grid-2"><button class="btn btn-gold" style="min-height:36px;padding:5px;font-size:11.5px;" onclick="SL.core.gangWar100.execOp(\'vault_put\')">+ Внести ₩250к</button><button class="btn btn-ghost" style="min-height:36px;padding:5px;font-size:11.5px;" onclick="SL.core.gangWar100.execOp(\'vault_take\')">Забрать всё</button></div></div>';
    } else if (this._cat === "fort") {
      body =
        '<div class="gw100-op-card ' + (w.infra.med ? "op-done" : "") + '"><b>🏥 Подпольный медпункт (#34, #36)</b><div class="txt-dim" style="font-size:11px;">Навсегда: после побед на карте Сеула восстанавливает +40% HP!</div><button class="btn ' + (w.infra.med ? "btn-ghost" : "btn-success-ui") + '" style="min-height:38px;padding:6px;font-size:12px;" ' + (w.infra.med ? "disabled" : "") + ' onclick="SL.core.gangWar100.execOp(\'infra_med\')">' + (w.infra.med ? "✔ Построено" : "🏗️ Построить (-₩280к)") + '</button></div>' +
        '<div class="gw100-op-card ' + (w.infra.armory ? "op-done" : "") + '"><b>🔫 Оружейный схрон и броня (#35, #37, #41)</b><div class="txt-dim" style="font-size:11px;">Навсегда: +1 💣 Бомба Брони раз в 3 дня + +15% HP боевиков отряда!</div><button class="btn ' + (w.infra.armory ? "btn-ghost" : "btn-gold") + '" style="min-height:38px;padding:6px;font-size:12px;" ' + (w.infra.armory ? "disabled" : "") + ' onclick="SL.core.gangWar100.execOp(\'infra_armory\')">' + (w.infra.armory ? "✔ Построено" : "🏗️ Построить (-₩360к)") + '</button></div>' +
        '<div class="gw100-op-card ' + (w.infra.tunnels ? "op-done" : "") + '"><b>🚇 Туннели метро Сеула (#38, #40, #42)</b><div class="txt-dim" style="font-size:11px;">Навсегда: при поражении в войне ты не теряешь боевиков!</div><button class="btn ' + (w.infra.tunnels ? "btn-ghost" : "btn-primary") + '" style="min-height:38px;padding:6px;font-size:12px;" ' + (w.infra.tunnels ? "disabled" : "") + ' onclick="SL.core.gangWar100.execOp(\'infra_tunnels\')">' + (w.infra.tunnels ? "✔ Построено" : "🏗️ Построить (-₩420к)") + '</button></div>' +
        '<div class="gw100-op-card ' + (w.infra.port ? "op-done" : "") + '"><b>⚓ Секретный порт и Цитадель (#39, #43–#44)</b><div class="txt-dim" style="font-size:11px;">Навсегда: +15% к дани ВСЕХ твоих районов Сеула!</div><button class="btn ' + (w.infra.port ? "btn-ghost" : "btn-violet") + '" style="min-height:38px;padding:6px;font-size:12px;" ' + (w.infra.port ? "disabled" : "") + ' onclick="SL.core.gangWar100.execOp(\'infra_port\')">' + (w.infra.port ? "✔ Построено" : "🏗️ Построить (-₩650к)") + '</button></div>';
    } else if (this._cat === "diplo") {
      body = targetSelect +
        '<div class="gw100-op-card"><b>🤝 Пакт о ненападении на 12 дней (#45, #54)</b><div class="txt-dim" style="font-size:11px;">Выбранная банда гарантированно НЕ пойдёт на твои районы 12 дней!</div><button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'dip_pact\')">🤝 Заключить Пакт (-₩120к)</button></div>' +
        '<div class="gw100-op-card"><b>🎭 Стравить соседей на банду (#46, #51, #53)</b><div class="txt-dim" style="font-size:11px;">Враг теряет -5 бойцов и -18% обороны всех своих районов (КД 4 дн.).</div><button class="btn btn-danger" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'dip_incite\')">🎭 Запустить интригу (-₩130к)</button></div>' +
        '<div class="gw100-op-card op-gold"><b>👑 Ультиматум слабой банде (#47–#50, #52, #55)</b><div class="txt-dim" style="font-size:11px;">Если уровень твоей банды выше цели — вытрясает дань +₩185к–450к (КД 5 дн.)!</div><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'dip_ultimatum\')">👑 Предъявить ультиматум!</button></div>';
    } else if (this._cat === "raid") {
      body =
        '<div class="gw100-op-card op-gold"><b>🌙 Ночной рэкет-рейд (#56, #59–#60, #62)</b><div class="txt-dim" style="font-size:11px;">Быстрый налёт без захвата территории: +₩150к–500к, +18 🪙 и +5 Страха (КД 2 дн.).</div><button class="btn btn-gold" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'raid_night\')">🌙 Выйти в ночной рейд!</button></div>' +
        '<div class="gw100-op-card"><b>🔥 Тотальная мобилизация и Осада (#57–#58, #61, #63–#66)</b><div class="txt-dim" style="font-size:11px;">+25% твоего урона в следующем штурме/обороне района (КД 4 дн.)!</div><button class="btn btn-danger" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'raid_mobilize\')">🔥 Объявить мобилизацию (-₩150к)</button></div>';
    } else if (this._cat === "econ") {
      body =
        '<div class="gw100-op-card op-gold"><b>🚢 Контрабандный караван (#68, #70, #74, #77)</b><div class="txt-dim" style="font-size:11px;">' + (w.caravan ? ('В пути! Прибытие на День <b>' + w.caravan.returnDay + '</b> (+₩345 000).') : 'Вложи ₩200к → через 3 дня караван из Инчхона принесёт ₩345 000!') + '</div><button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" ' + (w.caravan ? "disabled" : "") + ' onclick="SL.core.gangWar100.execOp(\'econ_caravan\')">' + (w.caravan ? "🚢 Караван в пути..." : "🚢 Отправить караван (-₩200к)") + '</button></div>' +
        '<div class="gw100-op-card"><b>🧪 Нелегальная кузня гранат и сывороток (#67, #73, #75–#76)</b><div class="txt-dim" style="font-size:11px;">Даёт сразу +1 Бомбу Брони, +1 Ослепляющую и +1 Сыворотку Берсерка в Сумку (КД 3 дн.)!</div><button class="btn btn-violet" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'econ_craft\')">🧪 Изготовить набор (-₩75к)</button></div>' +
        '<div class="gw100-op-card"><b>🪙 Рэкет чёрных менял и отмывка (#69, #71–#72)</b><div class="txt-dim" style="font-size:11px;">+45 🪙 Золота Системы и -15 Жары Надзора (КД 3 дн.)!</div><button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'econ_launder\')">🪙 Забрать откат (+45 🪙)</button></div>';
    } else if (this._cat === "army") {
      body =
        '<div class="gw100-op-card"><b>🥊 Подпольный бойцовский клуб и Омерта (#78–#82)</b><div class="txt-dim" style="font-size:11px;">+15% силы всех бойцов отряда в войнах банд на 3 дня (КД 3 дн.)!</div><button class="btn btn-danger" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'army_club\')">🥊 Провести спарринги (-₩90к)</button></div>' +
        '<div class="gw100-op-card"><b>🔥 Парад силы и набор молодёжи (#83–#87)</b><div class="txt-dim" style="font-size:11px;">Дешёвый набор +3 боевиков и +8 Страха банды (КД 2 дн.)!</div><button class="btn btn-gold" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.gangWar100.execOp(\'army_recruit\')">🔥 Провести набор (-₩70к)</button></div>';
    } else {
      // Трекер всех 108 механик!
      body =
        '<div class="card" style="font-size:11.5px;">Открыто механик: <b class="txt-gold">' + unlCnt + ' / 108</b> • Текущий титул: <b class="txt-accent">' + this.getCurrentEmperorTitle(s) + '</b><div class="txt-dim" style="margin-top:3px;">Открой ≥ 50 механик, чтобы получить вечный бонус «👑 Легенда 100 Механик» (+15% к урону и доходу всех районов)!</div></div>' +
        '<div class="card" style="padding:8px !important;">' +
          this.MECHANICS_108.map(function(m) {
            var ok = !!w.unlocked[m[0]];
            return '<span class="gw100-chip ' + (ok ? "unlocked" : "") + '">' + (ok ? "✔ " : "") + '#' + m[0] + ' ' + m[1] + '</span>';
          }).join("") +
        '</div>';
    }

    var buffPills = [];
    if (w.buffs.atkDays > 0) buffPills.push("💵 Премия +15% (" + w.buffs.atkDays + "д)");
    if (w.buffs.critDays > 0) buffPills.push("📡 Перехват +10% крит (" + w.buffs.critDays + "д)");
    if (w.buffs.mobNext) buffPills.push("🔥 Мобилизация +25%");
    if (w.buffs.armyBonusDays > 0) buffPills.push("🥊 Клуб +15% (" + w.buffs.armyBonusDays + "д)");
    if (unlCnt >= 50) buffPills.push("👑 Легенда 100 (+15%)");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🏴 ШТАБ ВОЙНЫ БАНД • ' + unlCnt + '/108 МЕХАНИК ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Титул: <b class="txt-gold">' + this.getCurrentEmperorTitle(s) + '</b></span><span>Баланс: <b class="txt-success">₩' + (s.won || 0).toLocaleString("ru-RU") + '</b></span></div>' +
        (buffPills.length ? '<div class="gw100-buff-strip">' + buffPills.map(function(b) { return '<span class="gw100-buff-pill">' + b + '</span>'; }).join("") + '</div>' : '') +
        catTabs +
        '<div class="stack" style="gap:7px;">' + body + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ВСЕХ ХУКОВ v1.1.4 (10-ДНЕВНЫЙ КД ДЛЯ ВСЕХ + ИМПОРТ/ЭКСПОРТ + 108 МЕХАНИК)
// ==========================================
(function() {
  // === 1. КУЛДАУН ЗАХВАТА = 10 ДНЕЙ ДЛЯ ИГРОКА И ДЛЯ ВСЕХ 20 ИИ-БАНД! ===
  if (SL.core.balance100) {
    SL.core.balance100.CAPTURE_COOLDOWN_DAYS = 10;
  }

  // Заменяем в тостах и интерфейсе старые упоминания «15 дней / 15 дн.» на «10 дней / 10 дн.»!
  if (SL.ui && SL.ui.toast) {
    var origToast114 = SL.ui.toast;
    SL.ui.toast = function(msg, tone) {
      if (typeof msg === "string" && /захват/i.test(msg)) {
        msg = msg.replace(/15 дней/g, "10 дней").replace(/15 дн\./g, "10 дн.");
      }
      return origToast114.call(this, msg, tone);
    };
  }

  // Переопределяем tickDailyAI: теперь КАЖДАЯ из 20 ИИ-банд тоже может захватывать территорию не чаще 1 раза в 10 дней!
  if (SL.core.turfAI) {
    SL.core.turfAI.tickDailyAI = function(s) {
      if (!s || !SL.core.seoulMap) return;
      this.ensureFields(s);
      SL.core.gangWar100.ensureFields(s);
      var m = s.seoulMap24;
      var self = this;

      // Инициализируем staggered lastCaptureDay для каждой ИИ-банды (-9..0), чтобы война шла живо, но каждая банда — строго раз в 10 дней!
      SL.data.seoulGangs20.forEach(function(g, idx) {
        var st = m.gangStats[g.id];
        if (st && typeof st.lastCaptureDay !== "number") {
          st.lastCaptureDay = (s.day || 1) - 10 + (idx % 9);
        }
      });

      // 1. Проверяем просроченное нападение ИИ-банды на район игрока
      if (m.pendingDefense && s.day > m.pendingDefense.dueDay) {
        var pd = m.pendingDefense;
        var tDist = SL.core.seoulMap.getDistrictById(pd.targetDistId);
        var atkG = this.getLiveGangData(s, pd.attackerId);
        if (m.owners[pd.targetDistId] === "player") {
          m.owners[pd.targetDistId] = pd.attackerId;
          m.defense[pd.targetDistId] = 55 + (atkG ? atkG.lv * 8 : 20);
          if (m.gangStats[pd.attackerId]) m.gangStats[pd.attackerId].lastCaptureDay = s.day;
          m.lastWarFeed.unshift("Д" + s.day + ": ☠️ «" + (atkG ? atkG.name : "Банда") + "» отобрала у тебя " + (tDist ? tDist.name : "район") + " без боя!");
          SL.core.state.addLog("bad", "☠️ [ПОТЕРЯ РАЙОНА] Ты не вышел на оборону «" + (tDist ? tDist.name : "района") + "»!");
          if (SL.core.notify) {
            SL.core.notify.push({ tag: "РАЙОН ПОТЕРЯН!", ico: "☠️", tone: "danger", title: "Банда отобрала «" + (tDist ? tDist.name : "район") + "»!", text: "Пропущена оборона.", action: "empire" });
          }
        }
        m.pendingDefense = null;
      }

      // 2. Чистим старые анимации (держим 2 дня)
      m.activeMoves = m.activeMoves.filter(function(mv) { return (s.day - mv.day) <= 1; });

      // 3. Все живые ИИ-банды (с ≥ 1 районом), у которых прошёл 10-дневный КД захвата!
      var readyIds = SL.data.seoulGangs20
        .map(function(g) { return g.id; })
        .filter(function(gid) {
          if (SL.core.seoulMap.getGangDistricts(s, gid).length <= 0) return false;
          var st = m.gangStats[gid];
          return !st || (s.day - (st.lastCaptureDay || -99)) >= 10;
        });

      var shuffled = readyIds.slice().sort(function() { return Math.random() - 0.5; });
      var movesBudget = Math.min(shuffled.length, 2 + (s.day % 2));
      var capturedTodayList = [];

      for (var i = 0; i < shuffled.length && i < movesBudget; i++) {
        var gid = shuffled[i];
        var gang = this.getLiveGangData(s, gid);
        if (!gang) continue;
        var myDists = SL.core.seoulMap.getGangDistricts(s, gid);
        if (!myDists.length) continue;

        var stObj = m.gangStats[gid];
        var maxCap = Math.min(48, 14 + gang.lv * 3 + myDists.length * 2);
        if (stObj && stObj.members < maxCap) stObj.members = Math.min(maxCap, stObj.members + 2);

        var candidates = [];
        myDists.forEach(function(fromD) {
          (fromD.adj || []).forEach(function(nbId) {
            var defOwner = m.owners[nbId];
            if (!defOwner || defOwner === gid || defOwner === "player") return;
            var defG = self.getLiveGangData(s, defOwner);
            if (!defG) return;
            if (gang.clan && defG.clan && gang.clan === defG.clan) return;
            var lvDiff = gang.lv - defG.lv;
            if (lvDiff < -3) return;
            var nbD = SL.core.seoulMap.getDistrictById(nbId);
            var score = 20 + lvDiff * 14 + (nbD && nbD.tier === "rich" ? 18 : 8) + (gang.clan && defG.clan && gang.clan !== defG.clan ? 24 : 0);
            candidates.push({ fromD: fromD, toD: nbD, defId: defOwner, defG: defG, score: score });
          });
        });

        if (!candidates.length) continue;
        candidates.sort(function(a, b) { return b.score - a.score; });
        var pick = candidates[Math.floor(Math.random() * Math.min(2, candidates.length))];

        var atkPower = gang.lv * 16 + gang.members * 1.15 + Math.random() * 28;
        var defPower = pick.defG.lv * 16 + pick.defG.members * 1.15 + ((m.defense[pick.toD.id] || 60) * 0.22) + Math.random() * 26;
        var won = atkPower > defPower;
        var defSt = m.gangStats[pick.defId];
        var feedLine = "";

        // Фиксируем 10-дневный КД захвата этой ИИ-банды!
        if (stObj) stObj.lastCaptureDay = s.day;

        if (won) {
          m.owners[pick.toD.id] = gid;
          m.defense[pick.toD.id] = 48 + gang.lv * 8;
          if (stObj) {
            stObj.wins = (stObj.wins || 0) + 1;
            if (stObj.wins % 3 === 0 && stObj.level < 10) {
              stObj.level += 1;
              m.lastWarFeed.unshift("Д" + s.day + ": 🔥 «" + gang.name + "» усилилась до Ур." + stObj.level + "!");
            }
          }
          if (defSt) {
            defSt.losses = (defSt.losses || 0) + 1;
            defSt.members = Math.max(8, defSt.members - 3);
          }
          var defLeft = SL.core.seoulMap.getGangDistricts(s, pick.defId).length;
          feedLine = "Д" + s.day + ": " + gang.ico + " «" + gang.name + "» захватила " + pick.toD.name + " у «" + pick.defG.name + "»" + (defLeft === 0 ? " (☠️ БАНДА ВЫБИТА!)" : "!");
          capturedTodayList.push({ gA: gang, tD: pick.toD, isWipe: defLeft === 0 });
        } else {
          m.defense[pick.toD.id] = Math.max(25, (m.defense[pick.toD.id] || 60) - 12);
          if (stObj) stObj.members = Math.max(8, stObj.members - 2);
          feedLine = "Д" + s.day + ": 🛡️ «" + pick.defG.name + "» отбила штурм «" + gang.name + "» на " + pick.toD.name + "!";
        }

        m.activeMoves.push({
          id: "mv_" + s.day + "_" + i + "_" + Math.floor(Math.random() * 999),
          day: s.day, fromId: pick.fromD.id, toId: pick.toD.id,
          atkId: gid, defId: pick.defId, color: gang.color, ico: gang.ico,
          outcome: won ? "captured" : "repelled", msg: feedLine
        });
        m.lastWarFeed.unshift(feedLine);
      }

      if (m.lastWarFeed.length > 14) m.lastWarFeed.length = 14;
      if (m.activeMoves.length > 7) m.activeMoves = m.activeMoves.slice(-7);

      // 🔔 Уведомление о войнах банд!
      if (SL.core.notify && capturedTodayList.length > 0 && s.gangState && s.gangState.created && !(SL.core.prison && SL.core.prison.isInPrison(s))) {
        var hl = capturedTodayList[0];
        SL.core.notify.push({
          tag: hl.isWipe ? "БАНДА УНИЧТОЖЕНА!" : "ВОЙНА БАНД В СЕУЛЕ",
          ico: hl.isWipe ? "☠️" : hl.gA.ico,
          tone: hl.isWipe ? "danger" : "violet",
          title: hl.gA.name + " захватила " + hl.tD.name + "!",
          text: "Новое движение на карте (КД захватов ИИ: 10 дн.). Открой Карту Сеула!",
          action: "empire"
        });
      }

      // 4. Нападение ИИ-банды на район игрока (ТОЖЕ строго раз в 10 дней + уважение Пактов и Покровительства Клана!)
      var inPrison = !!(SL.core.prison && SL.core.prison.isInPrison(s));
      var myPlayerDists = SL.core.seoulMap.getGangDistricts(s, "player");
      var patId = (s.clanState && s.clanState.patronId) ? s.clanState.patronId : null;
      if (!inPrison && s.gangState && s.gangState.created && myPlayerDists.length > 0 && !m.pendingDefense && (s.day - (m.lastPlayerAttackedDay || -99)) >= 10) {
        var borderThreats = [];
        myPlayerDists.forEach(function(pd) {
          (pd.adj || []).forEach(function(nbId) {
            var ow = m.owners[nbId];
            if (!ow || ow === "player") return;
            if (SL.core.gangWar100.hasPactWith(s, ow)) return; // Пакт о ненападении!
            var eg = self.getLiveGangData(s, ow);
            if (!eg) return;
            if (patId && eg.clan === patId) return; // Союзник по Клану!
            var eSt = m.gangStats[ow];
            if (eSt && (s.day - (eSt.lastCaptureDay || -99)) < 10) return; // У этой банды КД 10 дней!
            borderThreats.push({ fromId: nbId, targetId: pd.id, enemyId: ow, enemy: eg });
          });
        });

        if (borderThreats.length > 0 && Math.random() < 0.35) {
          var tr = borderThreats[Math.floor(Math.random() * borderThreats.length)];
          var tD = SL.core.seoulMap.getDistrictById(tr.targetId);
          var fD = SL.core.seoulMap.getDistrictById(tr.fromId);
          m.pendingDefense = {
            fromDistId: tr.fromId, targetDistId: tr.targetId,
            attackerId: tr.enemyId, attackerLv: tr.enemy.lv,
            startDay: s.day, dueDay: s.day + 2
          };
          m.lastPlayerAttackedDay = s.day;
          if (m.gangStats[tr.enemyId]) m.gangStats[tr.enemyId].lastCaptureDay = s.day;
          var alertMsg = "Д" + s.day + ": 🚨 «" + tr.enemy.name + "» [Ур." + tr.enemy.lv + "] штурмует твой район " + (tD ? tD.name : "") + "!";
          m.lastWarFeed.unshift(alertMsg);
          SL.core.state.addLog("bad", "🚨 [ТРЕВОГА!] " + alertMsg);
          if (SL.core.notify) {
            SL.core.notify.push({
              tag: "ШТУРМ ТВОЕГО РАЙОНА!", ico: "🚨", tone: "danger",
              title: "«" + tr.enemy.name + "» атакует " + (tD ? tD.name : "район") + "!",
              text: "Открой Карту Сеула и отбей атаку до Дня " + (s.day + 2) + "!",
              action: "empire"
            });
          }
        }
      }
    };
  }

  // === 2. ПОДКЛЮЧЕНИЕ ЭФФЕКТОВ 108 МЕХАНИК (ШТАБ ВОЙНЫ, ШПИОНЫ, ПОДКУП, БОЙ, ДОХОД) ===
  var origMig114 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig114.call(this, raw);
    SL.core.gangWar100.ensureFields(s);
    s.version = "1.1.4";
    return s;
  };

  var origNewDay114 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay114.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.gangWar100.tickDailyWar100(s);
    }
  };

  // Применяем баффы 108 механик в бою (Мобилизация +25%, Премия +15%, Легенда 100 +15%, Крот/Подкуп Капо)!
  var origCalc114 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc114.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (out && out.dmg > 0 && s && s.gangWar100) {
      var w = s.gangWar100;
      var mult = 1.0;
      if (SL.core.gangWar100.getUnlockedCount(s) >= 50) mult += 0.15;
      if (c && (c.isSeoulMapWar || c.isSeoulDefenseWar || c.isGangWar || c.isClanMission)) {
        if (w.buffs.atkDays > 0) mult += 0.15;
        if (w.buffs.mobNext) mult += 0.25;
        if (w.buffs.blackoutNext && c.turn === 1) mult += 0.25;
      }
      if (mult > 1.0) out.dmg = Math.round(out.dmg * mult);
    }
    return out;
  };

  // Применяем ослабление врага от Крота (-15%), Диверсии (-15%) и Подкупленного Капо (-25%) при старте штурма района!
  if (SL.core.seoulMap && SL.core.seoulMap.attackDistrict) {
    var origAtkD114 = SL.core.seoulMap.attackDistrict;
    SL.core.seoulMap.attackDistrict = function(distId) {
      var ret = origAtkD114.call(this, distId);
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (s && c && c.isSeoulMapWar && c.enemy) {
        SL.core.gangWar100.ensureFields(s);
        var w = s.gangWar100;
        var prevG = c.mapPrevOwner;
        var debuff = 1.0;
        var notes = [];
        if ((w.spies[prevG] || 0) >= s.day) { debuff -= 0.15; notes.push("🕵️ Крот -15%"); }
        if ((w.sabotaged[prevG] || 0) >= s.day) { debuff -= 0.15; notes.push("💣 Диверсия -15%"); }
        if (w.bribedCapo[prevG]) { debuff -= 0.25; delete w.bribedCapo[prevG]; notes.push("🤝 Подкуп Капо -25%"); }
        debuff = Math.max(0.55, debuff);
        if (debuff < 1.0) {
          c.enemy.hp = Math.round(c.enemy.hp * debuff);
          c.enemy.maxHp = c.enemy.hp;
          c.enemy.atk = Math.round(c.enemy.atk * debuff);
          c.log.push({ type: "good", text: "🏴 [ШТАБ ВОЙНЫ] Враг ослаблен операциями: " + notes.join(", ") + "!" });
        }
        if (w.buffs.shieldNext) { c.shieldPct = Math.max(c.shieldPct || 0, 0.20); w.buffs.shieldNext = false; }
      }
      return ret;
    };
  }

  // После победы на карте Сеула: сбрасываем одноразовые баффы + лечим +40% HP если построен Медпункт!
  if (SL.core.seoulMap && SL.core.seoulMap.onMapWarVictory) {
    var origVicM114 = SL.core.seoulMap.onMapWarVictory;
    SL.core.seoulMap.onMapWarVictory = function() {
      var s = SL.core.state.run;
      var ret = origVicM114.call(this);
      if (s && s.gangWar100) {
        s.gangWar100.buffs.mobNext = false;
        s.gangWar100.buffs.blackoutNext = false;
        if (s.gangWar100.infra && s.gangWar100.infra.med) {
          s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.40));
        }
        SL.core.gangWar100.checkAutoMilestones(s);
        SL.core.state.saveRun();
      }
      return ret;
    };
  }

  // Туннели метро Сеула (#40): при поражении на карте не теряем боевиков!
  if (SL.core.seoulMap && SL.core.seoulMap.onMapWarLoss) {
    var origLossM114 = SL.core.seoulMap.onMapWarLoss;
    SL.core.seoulMap.onMapWarLoss = function() {
      var s = SL.core.state.run;
      var fPre = (s && s.gangState) ? s.gangState.fighters : 0;
      var ret = origLossM114.call(this);
      if (s && s.gangWar100 && s.gangWar100.infra && s.gangWar100.infra.tunnels && s.gangState) {
        s.gangState.fighters = fPre;
        SL.ui.toast("🚇 Туннели метро спасли всех боевиков от потерь!", "gold");
      }
      return ret;
    };
  }

  // Секретный порт (+15%) + Легенда 100 Механик (+15%) к ежедневному доходу карты Сеула!
  if (SL.core.seoulMap && SL.core.seoulMap.calcDailyMapIncome) {
    var origInc114 = SL.core.seoulMap.calcDailyMapIncome;
    SL.core.seoulMap.calcDailyMapIncome = function(s) {
      var val = origInc114.call(this, s);
      if (val > 0 && s && s.gangWar100) {
        var mult = 1.0;
        if (s.gangWar100.infra && s.gangWar100.infra.port) mult += 0.15;
        if (SL.core.gangWar100.getUnlockedCount(s) >= 50) mult += 0.15;
        val = Math.round(val * mult);
      }
      return val;
    };
  }

  // Кнопка «🏴 Штаб Войны (X/108 Механик)» прямо в панели банды + текст «10 дн.» вместо «15 дн.»!
  if (SL.core.gangsV2 && SL.core.gangsV2.renderGangLevelAndOpsCard) {
    var origOps114 = SL.core.gangsV2.renderGangLevelAndOpsCard;
    SL.core.gangsV2.renderGangLevelAndOpsCard = function(s) {
      var html = origOps114.call(this, s);
      SL.core.gangWar100.ensureFields(s);
      var cnt108 = SL.core.gangWar100.getUnlockedCount(s);
      var hubBtn = '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.gangWar100.openWarHubModal()">🏴 Штаб Войны Банд — 108 Механик (' + cnt108 + '/108) ▸</button>';
      var lastDiv = html.lastIndexOf('</div>');
      if (lastDiv !== -1) html = html.slice(0, lastDiv) + hubBtn + html.slice(lastDiv);
      return html;
    };
  }

  if (SL.core.gangs && SL.core.gangs.renderDarkSideScreen) {
    var origDark114 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      var html = origDark114.call(this);
      return html.replace(/1 раз в 15 дн\./g, "1 раз в 10 дн.");
    };
  }

  // === 3. ПОДКЛЮЧЕНИЕ ЖЕЛЕЗНОГО ИМПОРТА/ЭКСПОРТА КОДА ВЕЗДЕ! ===
  if (SL.core.state) {
    SL.core.state.exportSave = function() { return SL.core.saveCode114.buildExportCode(); };
    SL.core.state.importSave = function(code) {
      var obj = SL.core.saveCode114.parseImportCode(code);
      SL.core.saveCode114.applyImportedObject(obj);
      return true;
    };
  }
  SL.ui.openExportModal = function() { SL.core.saveCode114.openModal("export"); };
  SL.ui.openImportModal = function() { SL.core.saveCode114.openModal("import"); };
  SL.ui.openSaveTransferModal = function(tab) { SL.core.saveCode114.openModal(tab); };

  // В Меню Системы (☰) добавляем/гарантируем рабочую кнопку «💾 Экспорт / Импорт Кода»!
  if (SL.ui.openPauseMenu) {
    var origPause114 = SL.ui.openPauseMenu;
    SL.ui.openPauseMenu = function() {
      origPause114.call(this);
      var box = document.getElementById("modal-box");
      if (!box || box.querySelector(".sl-savecode-btn")) return;
      var btn = '<button class="btn btn-primary sl-savecode-btn" onclick="SL.core.saveCode114.openModal(\'export\')">💾 Экспорт / Импорт Сохранения (Код)</button>';
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + btn + box.innerHTML.slice(idx);
    };
  }

  // Перехват любых старых кнопок «Экспорт» / «Импорт» в модалке и на Титульном экране!
  document.addEventListener("click", function(ev) {
    var btn = ev.target ? ev.target.closest("button") : null;
    if (!btn) return;
    var oc = btn.getAttribute("onclick") || "";
    if (oc.indexOf("saveCode114") !== -1) return;
    var txt = (btn.textContent || "").trim();
    if (/экспорт.*код|импорт.*код|код сохранения|экспорт сохранения|импорт сохранения|перенос сохранения/i.test(txt) || /exportSave|importSave|openExport|openImport|openSaveCode/i.test(oc)) {
      ev.preventDefault();
      ev.stopPropagation();
      SL.core.saveCode114.openModal(/импорт/i.test(txt) ? "import" : "export");
    }
  }, true);

  // Добавляем кнопку «📥 Импорт кода сохранения» на Титульный экран + обновляем версию v1.1.4!
  var origViewTitle114 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    var html = origViewTitle114.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.1.4 • 108 Механик Войны Банд, КД 10 дн. и Рабочий Код Сохранения"
    );
    if (html.indexOf("saveCode114") === -1) {
      var impBtn = '<button class="btn btn-ghost" style="min-height:42px;margin-top:4px;" onclick="SL.core.saveCode114.openModal(\'import\')">💾 Импорт / Экспорт Сохранения через код</button>';
      var lastClose = html.lastIndexOf('</div>');
      if (lastClose !== -1) html = html.slice(0, lastClose) + impBtn + html.slice(lastClose);
    }
    return html;
  };
})();
