window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 2 • ЭТАП 2Б (v1.6.3): КОЛИЗЕЙ СЕУЛА 2.0 PRO (АПГРЕЙД СВЕРХУ)
// 1. Уникальные скины, ауры, пропорции и реплики для 12 именных S/S+ охотников
// 2. Шкала Стойки (POISE) с Пробитием (+40% урона и кружащиеся звёздочки стана!)
// 3. Слоу-мо Зум-камера на финальном K.O.-ударе (⚡ K.O. FINISH!)
// 4. Боевые реплики бойцов (Speech Bubbles на Canvas)
// 5. Доп. ставки: 🏆 Победитель | ⚡ Финиш Критом/Лимитом (×2.65) | 🔥 Долгая дуэль 12+ (×2.40)
// ==========================================
(function() {
  var A = SL.core.arenaDuel162;
  if (!A) return;

  // === 1. ИМЕННЫЕ СКИНЫ, АУРЫ И КАНОНИЧЕСКИЕ РЕПЛИКИ S / S+ ОХОТНИКОВ ===
  A.NAMED_SKINS_163 = {
    hw_thomas: {
      scale: 1.15, auraCol: "#facc15", auraStyle: "gravity",
      pal: { armor: "#78350f", armorHi: "#f59e0b", cloth: "#451a03", cape: "#b45309", trim: "#fef08a", hair: "#fde047", eye: "#fef08a", blade: "#facc15", edge: "#f59e0b", skin: "#e8b482" },
      quips: { start: "Я сам — живой закон!", lim: "Укрепление Голиафа! Чёрная Дыра!", sw: "Меня не сломать!", win: "Вот что значит Национальный уровень." }
    },
    hw_liu: {
      scale: 1.05, auraCol: "#34d399", auraStyle: "stars",
      pal: { armor: "#065f46", armorHi: "#10b981", cloth: "#022c22", cape: "#047857", trim: "#fde047", hair: "#1e293b", eye: "#6ee7b7", blade: "#ecfdf5", edge: "#34d399", skin: "#f3c79b" },
      quips: { start: "Покажи истинную силу.", lim: "Парные Клинки Семи Звёзд!", sw: "Теперь я сражаюсь всерьёз!", win: "Достойный поединок." }
    },
    hw_reed: {
      scale: 1.06, auraCol: "#f97316", auraStyle: "flame",
      pal: { armor: "#9a3412", armorHi: "#f97316", cloth: "#431407", cape: "#dc2626", trim: "#fde047", hair: "#fb923c", eye: "#fef08a", blade: "#fde047", edge: "#f97316", skin: "#f1c295" },
      quips: { start: "Обращу эту арену в пепел!", lim: "Духовное Воплощение Пламени!", sw: "Огонь не погасить!", win: "Никто не выдержит мой жар." }
    },
    hw_goto: {
      scale: 1.02, auraCol: "#e2e8f0", auraStyle: "slash",
      pal: { armor: "#0f172a", armorHi: "#334155", cloth: "#020617", cape: "#1e293b", trim: "#e2e8f0", hair: "#0f172a", eye: "#f8fafc", blade: "#ffffff", edge: "#38bdf8", skin: "#f5cfa0" },
      quips: { start: "Одного взмаха хватит.", lim: "Молниеносный Разрез Катаны!", sw: "Невозможно... я лучший в Азии!", win: "Япония выше всех." }
    },
    hw_orlov: {
      scale: 1.03, auraCol: "#22d3ee", auraStyle: "rune",
      pal: { armor: "#164e63", armorHi: "#0891b2", cloth: "#083344", cape: "#0e7490", trim: "#67e8f9", hair: "#e2e8f0", eye: "#22d3ee", blade: "#ecfeff", edge: "#22d3ee", skin: "#f5cfa0" },
      quips: { start: "Мои барьеры стоят миллионы!", lim: "Абсолютный Купол Сдерживания!", sw: "Барьер трещит?! Не бывать этому!", win: "Гонорар прошу наличными." }
    },
    kr_s_1: {
      scale: 1.06, auraCol: "#fde047", auraStyle: "light",
      pal: { armor: "#92400e", armorHi: "#d97706", cloth: "#451a03", cape: "#f8fafc", trim: "#fef08a", hair: "#e2e8f0", eye: "#fef08a", blade: "#fef08a", edge: "#f59e0b", skin: "#ecc399" },
      quips: { start: "Старая гвардия ещё в строю!", lim: "Гнев Сосуда Сияющего Света!", sw: "Сердце выдержит ещё один удар!", win: "Честь Ассоциации защищена." }
    },
    kr_s_2: {
      scale: 0.98, auraCol: "#fde047", auraStyle: "light",
      pal: { armor: "#991b1b", armorHi: "#ef4444", cloth: "#450a0a", cape: "#b91c1c", trim: "#fde047", hair: "#fde047", eye: "#facc15", blade: "#fef9c3", edge: "#facc15", skin: "#fce0c1" },
      quips: { start: "Не сдерживайся!", lim: "Танец Меча Света!", sw: "Я не отступлю!", win: "Клинок света не промахивается." }
    },
    kr_s_3: {
      scale: 1.02, auraCol: "#ef4444", auraStyle: "flame",
      pal: { armor: "#7f1d1d", armorHi: "#dc2626", cloth: "#450a0a", cape: "#991b1b", trim: "#fbbf24", hair: "#b91c1c", eye: "#fb923c", blade: "#fde047", edge: "#ef4444", skin: "#f5cfa0" },
      quips: { start: "Просчитаю каждый твой шаг.", lim: "Копьё Испепеляющего Пламени!", sw: "Расчёт меняется — жги дотла!", win: "Идеальная стратегия." }
    },
    kr_s_4: {
      scale: 1.08, auraCol: "#f8fafc", auraStyle: "beast",
      pal: { armor: "#334155", armorHi: "#94a3b8", cloth: "#1e293b", cape: "#f1f5f9", trim: "#38bdf8", hair: "#ffffff", eye: "#fde047", blade: "#ffffff", edge: "#38bdf8", skin: "#f0c294" },
      quips: { start: "Глаза Зверя видят твой предел!", lim: "Трансформация Белого Тигра!", sw: "РРРАААР! Зверь пробудился!", win: "Белый Тигр не проигрывает." }
    },
    kr_s_5: {
      scale: 1.08, auraCol: "#f43f5e", auraStyle: "gravity",
      pal: { armor: "#1f2937", armorHi: "#4b5563", cloth: "#111827", cape: "#7f1d1d", trim: "#f43f5e", hair: "#111827", eye: "#f43f5e", blade: "#e5e7eb", edge: "#f43f5e", skin: "#e8b482" },
      quips: { start: "Переломаю тебе все кости!", lim: "Сокрушитель Костей!", sw: "Ах ты тварь! Сдохни!", win: "Слабак." }
    },
    kr_s_6: {
      scale: 1.14, auraCol: "#fbbf24", auraStyle: "gravity",
      pal: { armor: "#475569", armorHi: "#94a3b8", cloth: "#1e293b", cape: "#334155", trim: "#fde047", hair: "#475569", eye: "#38bdf8", blade: "#cbd5e1", edge: "#fde047", skin: "#ecc399" },
      quips: { start: "Попробуй сдвинуть гору!", lim: "Гигантификация Титана!", sw: "Щит Славы не падёт!", win: "Твёрже гранита." }
    },
    kr_s_7: {
      scale: 1.0, auraCol: "#a855f7", auraStyle: "stars",
      pal: { armor: "#1e1b4b", armorHi: "#4338ca", cloth: "#0f172a", cape: "#312e81", trim: "#c084fc", hair: "#334155", eye: "#c084fc", blade: "#e9d5ff", edge: "#a855f7", skin: "#f5cfa0" },
      quips: { start: "Ты уже на мушке.", lim: "Шквал Магических Стрел!", sw: "Стреляю без промаха!", win: "Прямо в цель." }
    }
  };

  A.GENERIC_QUIPS_163 = {
    start: ["Покажи, на что способен!", "Арена рассудит нас!", "Начинаем дуэль!", "Не моргай!"],
    lim:   ["Мой коронный приём!", "На полную мощь!", "Почувствуй мою ауру!"],
    sw:    ["Ещё не конец!", "Второе дыхание!", "Я выстою!"],
    brk:   ["Стойка сломана!", "Чёрт, не устоял!"],
    win:   ["Победа за мной!", "Отличный бой!", "Арена покорена!"]
  };

  // Новые поля состояния Колизея 2.0 PRO
  A.st.betMode = "win";      // "win" | "finish" (×2.65) | "long" (×2.40)
  A.st.exchanges = 0;        // счётчик обменов ударами (для ставки «Долгая дуэль 12+»)
  A.st.lastKillSpecial = false;
  A.st.koSlowTimer = 0;      // слоу-мо зум на финальном K.O.
  A.st.zoom = 1.0;
  A.st.camX = 160;
  A.st.camY = 128;
  A.st.koFlash = 0;
  A.st.bubbles = [];         // [{ side, text, life }]

  A.getBetModeMult = function() {
    if (this.st.betMode === "finish") return 2.65;
    if (this.st.betMode === "long") return 2.40;
    return this.st.odds[this.st.pick] || 1.9;
  };

  A.setBetMode = function(mode) {
    if (this.st.running) return;
    this.st.betMode = mode;
    this.renderUI();
  };

  A.sayQuip = function(f, kind) {
    if (!f) return;
    var skin = this.NAMED_SKINS_163[f.id];
    var txt = (skin && skin.quips && skin.quips[kind]) ? skin.quips[kind] : null;
    if (!txt) {
      var arr = this.GENERIC_QUIPS_163[kind] || this.GENERIC_QUIPS_163.start;
      txt = arr[Math.floor(Math.random() * arr.length)];
    }
    this.st.bubbles = this.st.bubbles.filter(function(b) { return b.side !== f.side; });
    this.st.bubbles.push({ side: f.side, text: txt, life: 1.85 });
  };

  // Расширяем getFighterPalette и makeFighter (именные скины + шкала Стойки POISE!)
  var origPal162 = A.getFighterPalette;
  A.getFighterPalette = function(f, side) {
    var skin = f && this.NAMED_SKINS_163[f.id];
    if (skin && skin.pal) return Object.assign({}, skin.pal);
    return origPal162.call(this, f, side);
  };

  var origMake162 = A.makeFighter;
  A.makeFighter = function(h, side) {
    var f = origMake162.call(this, h, side);
    var skin = this.NAMED_SKINS_163[f.id];
    f.skinScale = (skin && skin.scale) ? skin.scale : 1.0;
    f.customAura = (skin && skin.auraCol) ? skin.auraCol : null;
    f.auraStyle = (skin && skin.auraStyle) ? skin.auraStyle : null;
    f.poise = 100;
    f.maxPoise = 100;
    f.broken = false;
    return f;
  };

  var origStart162 = A.startDuel;
  A.startDuel = function() {
    var ret = origStart162.call(this);
    if (this.st.running && this.st.fighters.length === 2) {
      this.st.exchanges = 0;
      this.st.lastKillSpecial = false;
      this.st.koSlowTimer = 0;
      this.st.zoom = 1.0;
      this.st.camX = 160;
      this.st.camY = 128;
      this.st.koFlash = 0;
      this.st.bubbles = [];
      this.st.fighters.forEach(function(f) {
        f.poise = 100; f.maxPoise = 100; f.broken = false;
      });
      var self = this;
      this.sayQuip(this.st.fighters[0], "start");
      this.addTimer(setTimeout(function() {
        if (self.st.running && self.st.fighters[1]) self.sayQuip(self.st.fighters[1], "start");
      }, 650));
      this.updateHudDOM();
    }
    return ret;
  };

  var origHud162 = A.updateHudDOM;
  A.updateHudDOM = function() {
    origHud162.call(this);
    for (var i = 0; i < 2; i++) {
      var f = this.st.fighters[i];
      if (!f) continue;
      var pb = document.getElementById("ad2-poise-" + i);
      if (pb) {
        pb.style.width = Math.max(0, Math.round(f.poise)) + "%";
        pb.style.background = f.broken ? "#fb7185" : "linear-gradient(90deg,#a855f7,#e879f9)";
      }
    }
    var exEl = document.getElementById("ad2-exch-pill");
    if (exEl) exEl.textContent = "⚔️ Обменов: " + this.st.exchanges + (this.st.betMode === "long" ? "/12" : "");
  };

  // Усовершенствованный ход с POISE-пробитием, репликами, слоу-мо K.O. и трекингом для доп. ставок!
  A.triggerTurn = function(attIdx) {
    var self = this, st = this.st;
    var defIdx = 1 - attIdx;
    var att = st.fighters[attIdx], def = st.fighters[defIdx];
    if (!att || !def || att.hp <= 0 || def.hp <= 0) return;

    st.actionBusy = true;
    att.atb = 0;
    var spd = st.speed || 1;
    var ms = function(v) { return Math.round(v / spd); };

    // Если боец был в сломе стойки — оправляется и пропускает 1 ход!
    if (att.broken) {
      att.broken = false;
      att.poise = 100;
      this.spawnPop(att.x, att.y - 76, "💫 ПРИШЁЛ В СЕБЯ", "#e9d5ff", false);
      this.setLog("💫 " + att.name + " восстановил стойку после оглушения!");
      this.updateHudDOM();
      this.addTimer(setTimeout(function() { st.actionBusy = false; }, ms(340)));
      return;
    }

    st.exchanges += 1;

    if (att.bleed > 0) {
      var bD = Math.max(10, Math.round(att.maxHp * 0.035));
      att.hp = Math.max(0, att.hp - bD);
      att.bleed -= 1;
      this.spawnSparks(att.x, att.y - 36, "#ef4444", 7, 45);
      this.spawnPop(att.x, att.y - 72, "🩸 -" + bD, "#fb7185", false);
      this.updateHudDOM();
      if (att.hp <= 0) { st.lastKillSpecial = false; this.finishMatch(defIdx); return; }
    }
    if (att.secondWindBuff > 0) att.secondWindBuff -= 1;

    var isLim = att.limit >= 100;
    if (isLim) {
      att.limit = 0;
      st.dimAlpha = 0.66;
      st.bannerTxt = "⚡ ЛИМИТ-БРЕЙК: " + att.name + " — «" + att.signature + "»!";
      st.bannerTimer = 1.4;
      att.auraBoost = 1.6;
      this.sayQuip(att, "lim");
      st.waves.push({ x: att.x, y: att.y - 34, r: 8, maxR: 78, col: att.customAura || "#fde047", life: 1.0 });
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    }

    if (isLim && att.roleKey === "healer") {
      var heal = Math.round(att.maxHp * 0.24);
      att.hp = Math.min(att.maxHp, att.hp + heal);
      this.spawnPop(att.x, att.y - 84, "💚 +" + heal.toLocaleString("ru-RU"), "#4ade80", true);
      this.spawnSparks(att.x, att.y - 36, "#4ade80", 14, 65);
    }
    if (isLim && att.roleKey === "tank") {
      var sh = Math.round(att.maxHp * 0.20);
      att.shield += sh;
      this.spawnPop(att.x, att.y - 84, "🛡 +" + sh.toLocaleString("ru-RU"), "#38bdf8", true);
      st.waves.push({ x: att.x, y: att.y - 34, r: 10, maxR: 54, col: "#38bdf8", life: 0.9 });
    }

    var dodgeCh = def.broken ? 0 : (def.roleKey === "assassin" ? 0.14 : (def.roleKey === "scout" ? 0.12 : 0.06));
    var dodged = !isLim && (Math.random() < dodgeCh);
    var parryCh = def.broken ? 0 : (def.roleKey === "tank" ? 0.17 : (def.roleKey === "fighter" ? 0.12 : 0.06));
    var parried = !isLim && !dodged && (Math.random() < parryCh);
    var hitsCount = isLim ? 3 : ((!dodged && !parried && att.roleKey === "assassin" && Math.random() < 0.38) ? 2 : 1);

    var strikeX = def.homeX - att.facing * 42;
    if (att.isRanged) {
      att.anim = "cast"; att.animT = 0; att.animDur = 0.55;
      var pCol = att.customAura || (att.roleKey === "healer" ? "#fde047" : (att.roleKey === "ranger" ? "#34d399" : att.pal.edge));
      this.addTimer(setTimeout(function() {
        var projCount = isLim ? 3 : 1;
        for (var pk = 0; pk < projCount; pk++) {
          (function(idxP) {
            self.addTimer(setTimeout(function() {
              st.projectiles.push({
                x: att.x + att.facing * 22, y: att.y - 42 + (idxP - (projCount - 1) / 2) * 10,
                tx: def.x, ty: def.y - 36, prog: 0, speed: 3.6, col: pCol, kind: att.roleKey, big: isLim
              });
            }, ms(idxP * 110)));
          })(pk);
        }
      }, ms(140)));
    } else {
      att.anim = "dash"; att.animT = 0; att.animDur = 0.24;
      att.dashFrom = att.x; att.dashTo = strikeX;
    }

    var impactDelay = att.isRanged ? 340 : 230;
    this.addTimer(setTimeout(function() {
      if (!st.running) return;
      if (dodged) {
        def.anim = "dodge"; def.animT = 0; def.animDur = 0.38;
        def.afterimages.push({ x: def.x, y: def.y, alpha: 0.7 });
        self.spawnPop(def.x, def.y - 76, "💨 УКЛОН!", "#bae6fd", false);
        self.setLog("💨 " + def.name + " отпрыгнул от атаки " + att.name + "!");
        if (SL.core.audio) SL.core.audio.playSfx("ui_click");
        self.endTurnReturn(att, ms(360));
        return;
      }

      var totalDealt = 0, anyCrit = false;
      var perMult = isLim ? 0.66 : (hitsCount === 2 ? 0.62 : 1.0);
      var wasBrokenBonus = def.broken ? 1.40 : 1.0;

      for (var h = 0; h < hitsCount; h++) {
        (function(hitIdx) {
          self.addTimer(setTimeout(function() {
            if (!st.running || def.hp <= 0) return;
            if (!att.isRanged) {
              att.anim = (hitIdx % 2 === 0) ? "strike" : "combo2";
              att.animT = 0; att.animDur = 0.26;
            }
            var raw = att.atk * perMult * (0.9 + Math.random() * 0.22) * (att.secondWindBuff > 0 ? 1.18 : 1.0) * wasBrokenBonus;
            var red = raw - def.def * (isLim || def.broken ? 0.30 : 0.58);
            var dmg = Math.max(Math.round(att.atk * 0.26 * perMult), Math.round(red));
            var isCrit = Math.random() * 100 < (att.crit + (isLim ? 22 : 0) + (att.secondWindBuff > 0 ? 15 : 0));
            if (isCrit) { dmg = Math.round(dmg * 1.52); anyCrit = true; }
            if (parried) dmg = Math.round(dmg * 0.38);

            var blocked = 0;
            if (def.shield > 0) { blocked = Math.min(def.shield, dmg); def.shield -= blocked; dmg -= blocked; }
            def.hp = Math.max(0, def.hp - dmg);
            totalDealt += dmg;

            // Урон по Стойке (POISE)!
            if (!parried && !def.broken) {
              var poiseHit = isLim ? 18 : (isCrit ? 26 : 18);
              def.poise = Math.max(0, def.poise - poiseHit);
              if (def.poise <= 0 && def.hp > 0) {
                def.broken = true;
                def.atb = 0;
                self.sayQuip(def, "brk");
                self.spawnPop(def.x, def.y - 98, "💥 СЛОМ СТОЙКИ (+40%)!", "#e879f9", true);
                st.waves.push({ x: def.x, y: def.y - 36, r: 8, maxR: 60, col: "#e879f9", life: 0.9 });
                st.shake = Math.max(st.shake, 7);
              }
            }

            if (parried) {
              def.anim = "parry"; def.animT = 0; def.animDur = 0.36;
              att.poise = Math.max(0, att.poise - 28);
              self.spawnSparks(def.x - def.facing * 14, def.y - 40, "#fde047", 16, 95);
              st.waves.push({ x: def.x - def.facing * 14, y: def.y - 40, r: 5, maxR: 38, col: "#fde047", life: 0.75 });
              self.spawnPop(def.x, def.y - 84, "🛡 ПАРИРОВАНИЕ! -" + dmg, "#fde047", true);
              st.shake = Math.max(st.shake, 5);
            } else {
              def.anim = "hit"; def.animT = 0; def.animDur = 0.28;
              def.hitFlash = 1.0;
              var slCol = isLim ? (att.customAura || "#fde047") : (isCrit ? "#fb923c" : att.pal.edge);
              self.spawnSlash(def.x, def.y - 38, att.facing, slCol, isLim || isCrit, (hitIdx - 1) * 0.45);
              self.spawnSparks(def.x, def.y - 38, slCol, isLim ? 16 : 9, isLim ? 110 : 75);
              if (isLim) st.waves.push({ x: def.x, y: def.y - 38, r: 6, maxR: 56, col: slCol, life: 0.85 });
              self.spawnPop(def.x + (hitIdx - (hitsCount - 1) / 2) * 14, def.y - 76 - hitIdx * 12, (isCrit ? "⚡-" : "-") + dmg.toLocaleString("ru-RU") + (blocked > 0 ? "🛡" : ""), isLim ? "#fde047" : (isCrit ? "#fb923c" : "#fda4af"), isLim || isCrit);
              st.shake = Math.max(st.shake, isLim ? 10 : (isCrit ? 7 : 3.5));
            }
            if (def.hp <= 0) {
              st.lastKillSpecial = !!(isLim || isCrit);
            }
            if (SL.core.audio) SL.core.audio.playSfx(isCrit || isLim ? "coin" : "ui_click");
            self.updateHudDOM();
          }, ms(hitIdx * 170)));
        })(h);
      }

      self.addTimer(setTimeout(function() {
        if (!st.running) return;
        att.limit = Math.min(100, att.limit + (isLim ? 0 : 25));
        def.limit = Math.min(100, def.limit + 34);

        if (def.hp <= 0) {
          self.finishMatch(attIdx);
          return;
        }

        if (att.roleKey === "assassin" && !parried && Math.random() < 0.30) {
          def.bleed = 2;
          self.spawnPop(def.x, def.y - 94, "🩸 КРОВОТОК!", "#f43f5e", false);
        }

        if (parried && def.hp > 0) {
          var ctrDmg = Math.max(15, Math.round(def.atk * 0.62 - att.def * 0.45));
          att.hp = Math.max(0, att.hp - ctrDmg);
          att.hitFlash = 0.9;
          def.anim = "strike"; def.animT = 0; def.animDur = 0.28;
          self.spawnSlash(att.x, att.y - 38, def.facing, "#fde047", false, 0.3);
          self.spawnSparks(att.x, att.y - 38, "#fde047", 10, 80);
          self.spawnPop(att.x, att.y - 80, "⚔️ КОНТРА -" + ctrDmg, "#38bdf8", true);
          self.setLog("🛡⚡ " + def.name + " спарировал и контратаковал (-" + ctrDmg + " ОЗ)!");
          self.updateHudDOM();
          if (att.hp <= 0) { st.lastKillSpecial = false; self.finishMatch(defIdx); return; }
        } else {
          var hitWord = hitsCount > 1 ? (" (Серия ×" + hitsCount + ")") : "";
          self.setLog((isLim ? "⚡ " : "⚔️ ") + att.name + hitWord + " → " + def.name + ": -" + totalDealt.toLocaleString("ru-RU") + " ОЗ" + (anyCrit ? " КРИТ!" : "!"));
        }

        if (!def.secondWindUsed && def.hp > 0 && def.hp <= def.maxHp * 0.28) {
          def.secondWindUsed = true;
          def.secondWindBuff = 3;
          var gritSh = Math.round(def.maxHp * 0.13);
          def.shield += gritSh;
          def.auraBoost = 1.7;
          self.sayQuip(def, "sw");
          st.waves.push({ x: def.x, y: def.y - 36, r: 8, maxR: 68, col: "#f97316", life: 1.0 });
          self.spawnPop(def.x, def.y - 96, "🔥 ВТОРОЕ ДЫХАНИЕ!", "#fb923c", true);
          self.setLog("🔥 " + def.name + " пробудил ВТОРОЕ ДЫХАНИЕ (+🛡" + gritSh + ")!");
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        }

        self.updateHudDOM();
        self.endTurnReturn(att, ms(240));
      }, ms(hitsCount * 170 + 80)));
    }, ms(impactDelay)));
  };

  // === СЛОУ-МО ЗУМ НА ФИНАЛЬНОМ K.O. И РАСЧЁТ 3 ВИДОВ СТАВОК! ===
  A.finishMatch = function(winIdx) {
    var s = SL.core.state.run, st = this.st;
    st.running = false;
    st.actionBusy = false;
    st.winner = winIdx;
    var winF = st.fighters[winIdx], loseF = st.fighters[1 - winIdx];
    winF.x = winF.homeX; winF.anim = "victory"; winF.animT = 0;
    loseF.anim = "ko"; loseF.animT = 0; loseF.hp = 0;

    // Включаем кинематографический Слоу-Мо Зум на проигравшем!
    st.koSlowTimer = 1.15;
    st.koFlash = 0.85;
    st.camX = loseF.x;
    st.camY = loseF.y - 36;
    st.bannerTxt = "⚡ K.O. FINISH! " + winF.name.toUpperCase() + (st.lastKillSpecial ? " (КРИТ / ЛИМИТ!)" : "");
    st.bannerTimer = 1.65;
    st.shake = 13;
    this.sayQuip(winF, "win");
    st.waves.push({ x: loseF.x, y: loseF.y - 30, r: 8, maxR: 98, col: "#fde047", life: 1.0 });
    this.spawnSparks(loseF.x, loseF.y - 34, "#fde047", 26, 130);
    this.updateHudDOM();

    var mult = this.getBetModeMult();
    var wonBet = false;
    if (st.betMode === "win") wonBet = (winIdx === st.pick);
    else if (st.betMode === "finish") wonBet = !!st.lastKillSpecial;
    else if (st.betMode === "long") wonBet = (st.exchanges >= 12);

    if (wonBet) {
      var payout = Math.round(st.bet * mult);
      s.won += payout;
      st.lastMsg = "🏆 СТАВКА ЗАШЛА (×" + mult + ")! " + winF.name + " победил за " + st.exchanges + " уд. → +₩" + payout.toLocaleString("ru-RU") + "!";
      if (SL.core.audio) SL.core.audio.playSfx(mult >= 2.4 ? "jackpot" : "victory");
      SL.ui.toast("⚔️ Колизей (×" + mult + "): +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.lastMsg = "💀 K.O. за " + st.exchanges + " уд.! Победил " + winF.name + (st.lastKillSpecial ? " (Крит/Лимит)" : " (обычный удар)") + ". Ставка не сыграла.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    st.history.unshift({ name: winF.name.split(" ")[0], won: wonBet, odd: mult });
    if (st.history.length > 6) st.history.pop();
    SL.core.state.saveRun();

    var self = this;
    this.addTimer(setTimeout(function() {
      self.renderUI();
      SL.ui.render();
    }, 1250));
  };

  // Шаг слоу-мо зума и пузырьков речи
  var origStep162 = A.stepScene;
  A.stepScene = function(dt) {
    var st = this.st;
    var effDt = dt;
    if (st.koSlowTimer > 0) {
      st.koSlowTimer = Math.max(0, st.koSlowTimer - dt);
      effDt = dt * 0.28;
      st.zoom += (1.32 - st.zoom) * Math.min(1, dt * 6);
    } else {
      st.zoom += (1.0 - st.zoom) * Math.min(1, dt * 4);
      st.camX += (160 - st.camX) * Math.min(1, dt * 4);
      st.camY += (128 - st.camY) * Math.min(1, dt * 4);
    }
    if (st.koFlash > 0) st.koFlash = Math.max(0, st.koFlash - dt * 2.2);

    for (var i = st.bubbles.length - 1; i >= 0; i--) {
      st.bubbles[i].life -= dt;
      if (st.bubbles[i].life <= 0) st.bubbles.splice(i, 1);
    }

    origStep162.call(this, effDt);
  };

  // Масштабирование именных гигантов (Томас Андре, Ма Дон Ук) + звёздочки стана над оглушённым!
  var origDrawF162 = A.drawSkeletalFighter;
  A.drawSkeletalFighter = function(ctx, f, alphaOverride) {
    var sc = f.skinScale || 1.0;
    ctx.save();
    if (sc !== 1.0) {
      ctx.translate(f.x, f.y);
      ctx.scale(sc, sc);
      ctx.translate(-f.x, -f.y);
    }
    // Именная аура для легендарных S/S+ охотников
    if (alphaOverride === undefined && f.customAura && f.anim !== "ko") {
      var t = this.st.t;
      ctx.strokeStyle = f.customAura;
      ctx.globalAlpha = 0.35 + Math.sin(t * 6) * 0.15;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - 34, 20 + Math.sin(t * 5) * 3, 36 + Math.cos(t * 4) * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    origDrawF162.call(this, ctx, f, alphaOverride);

    // Кружащиеся звёздочки оглушения при Сломе Стойки!
    if (alphaOverride === undefined && f.broken && f.anim !== "ko") {
      var tt = this.st.t * 5.5;
      for (var k = 0; k < 3; k++) {
        var sx = f.x + Math.cos(tt + k * 2.1) * 14;
        var sy = f.y - 76 + Math.sin(tt + k * 2.1) * 4;
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  };

  // Зум-камера на K.O. + белая вспышка + пузырьки речи (Speech Bubbles)!
  var origDrawS162 = A.drawScene;
  A.drawScene = function() {
    var cv = document.getElementById("ad2-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.st;

    ctx.save();
    if (st.zoom > 1.005) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(st.zoom, st.zoom);
      ctx.translate(-st.camX, -st.camY);
    }
    origDrawS162.call(this);
    ctx.restore();

    // Вспышка K.O.
    if (st.koFlash > 0) {
      ctx.fillStyle = "rgba(255,255,255," + (st.koFlash * 0.55).toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    // Комиксные пузырьки речи над головами бойцов!
    st.bubbles.forEach(function(b) {
      var f = st.fighters[b.side];
      if (!f) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 1.4);
      ctx.font = "800 9.5px sans-serif";
      var tw = Math.min(138, ctx.measureText(b.text).width + 14);
      var bx = Math.max(6, Math.min(W - tw - 6, f.x - tw / 2));
      var by = Math.max(36, f.y - 104);
      ctx.fillStyle = "rgba(15,23,42,0.92)";
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 20, 6); ctx.fill();
      ctx.strokeStyle = b.side === 0 ? "#38bdf8" : "#fb7185";
      ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(b.text.slice(0, 26), bx + tw / 2, by + 10);
      ctx.restore();
    });
  };

  // Расширенный UI с полоской POISE, счётчиком обменов и 3 видами ставок!
  A.renderUI = function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;
    if (st.fighters.length < 2) this.rollMatch();
    var f0 = st.fighters[0], f1 = st.fighters[1];
    var run = st.running;
    var mult = this.getBetModeMult();

    function hudCard(f, idx) {
      var hpPct = Math.max(0, Math.round((f.hp / Math.max(1, f.maxHp)) * 100));
      var isPick = (st.betMode === "win" && st.pick === idx);
      var isNamed = !!A.NAMED_SKINS_163[f.id];
      var borderC = st.winner === idx ? "#fde047" : (isPick ? "#38bdf8" : (isNamed ? "rgba(250,204,21,0.5)" : "rgba(148,163,184,0.28)"));
      return '<div style="padding:6px;border-radius:8px;cursor:pointer;border:1.5px solid ' + borderC + ';background:' + (isPick ? "rgba(56,189,248,0.14)" : "rgba(2,6,23,0.5)") + ';" onclick="SL.core.arenaDuel162.setPick(' + idx + ')">' +
        '<div class="row-between" style="font-size:10.5px;margin-bottom:2px;">' +
          '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:74%;">' + (isPick ? "🎯" : (isNamed ? "★" : "")) + '<span class="rank-badge rank-' + f.rank + '" style="font-size:8.5px;padding:1px 4px;">' + f.rank + '</span> <b>' + f.name + '</b></span>' +
          '<span class="txt-gold" style="font-weight:900;">×' + st.odds[idx] + '</span>' +
        '</div>' +
        '<div class="row-between" style="font-size:9px;color:#86efac;"><span>HP</span><b id="ad2-hptxt-' + idx + '">' + Math.max(0, f.hp).toLocaleString("ru-RU") + '</b></div>' +
        '<div class="ff-bar-bg" style="margin-bottom:3px;"><div id="ad2-hp-' + idx + '" class="ff-bar-hp" style="width:' + hpPct + '%;"></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;">' +
          '<div><div style="font-size:8px;color:#7dd3fc;">ATB</div><div class="ff-bar-bg" style="height:4px;"><div id="ad2-atb-' + idx + '" class="ff-bar-atb" style="width:' + Math.round(f.atb) + '%;"></div></div></div>' +
          '<div><div style="font-size:8px;color:#fde047;">LIMIT</div><div class="ff-bar-bg" style="height:4px;"><div id="ad2-lim-' + idx + '" class="ff-bar-lim" style="width:' + Math.round(f.limit) + '%;"></div></div></div>' +
          '<div><div style="font-size:8px;color:#e879f9;">POISE</div><div class="ff-bar-bg" style="height:4px;"><div id="ad2-poise-' + idx + '" style="height:100%;background:linear-gradient(90deg,#a855f7,#e879f9);width:' + Math.round(f.poise || 100) + '%;"></div></div></div>' +
        '</div>' +
      '</div>';
    }

    var leagues = '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' +
      [["ALL","Все"],["MID","D–B"],["A","A-Лига"],["TOP","S / S+"]].map(function(p) {
        return '<button class="chip ' + (st.league === p[0] ? "active" : "") + '" style="text-align:center;padding:4px 2px !important;font-size:10px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.setLeague(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var modes = '<div class="grid-3">' +
      [["win","🏆 Боец (×" + st.odds[st.pick] + ")"],["finish","⚡ Крит/Лимит (×2.65)"],["long","🔥 12+ уд. (×2.4)"]].map(function(m) {
        return '<button class="chip ' + (st.betMode === m[0] ? "active" : "") + '" style="text-align:center;font-size:9.5px;padding:5px 2px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.setBetMode(\'' + m[0] + '\')">' + m[1] + '</button>';
      }).join("") + '</div>';

    var bets = [25000, 100000, 500000, 2000000, 5000000];
    var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
      return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.setBet(' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';

    var pickF = st.fighters[st.pick];
    var btnTxt = st.betMode === "finish"
      ? ("⚡ СТАВКА: ФИНИШ КРИТОМ/ЛИМИТОМ (×2.65 • ₩" + st.bet.toLocaleString("ru-RU") + ")")
      : (st.betMode === "long"
        ? ("🔥 СТАВКА: ДОЛГАЯ ДУЭЛЬ 12+ УД. (×2.4 • ₩" + st.bet.toLocaleString("ru-RU") + ")")
        : ("⚔️ ПОСТАВИТЬ НА " + pickF.name.toUpperCase() + " (×" + st.odds[st.pick] + ")"));

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚔️ КОЛИЗЕЙ СЕУЛА 2.0 PRO • 1 НА 1 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span>' +
          '<span id="ad2-exch-pill" class="pill" style="font-size:10px;padding:1px 6px;">⚔️ Обменов: ' + st.exchanges + (st.betMode === "long" ? "/12" : "") + '</span>' +
          (run ? '<button id="ad2-spd-btn" class="chip active" style="padding:2px 8px !important;font-size:10px !important;" onclick="SL.core.arenaDuel162.toggleSpeed()">' + (st.speed === 2 ? "⏩ ×2" : "▶ ×1") + '</button>'
               : '<button class="btn btn-ghost" style="width:auto;padding:3px 7px;font-size:10px;" onclick="SL.core.arenaDuel162.reroll()">🔄 Пара</button>') +
        '</div>' +
        leagues +
        '<div class="cas-canvas-wrap"><canvas id="ad2-canvas" class="cas-canvas-el" width="320" height="204"></canvas></div>' +
        '<div class="ff-hud-box"><div class="grid-2" style="gap:6px;">' + hudCard(f0, 0) + hudCard(f1, 1) + '</div></div>' +
        '<div id="ad2-log" class="card" style="text-align:center;font-weight:800;font-size:11px;padding:5px 7px;">' + st.lastMsg + '</div>' +
        modes + betRow +
        '<button class="btn btn-gold" style="min-height:48px;font-size:13.5px;font-weight:900;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.startDuel()">' +
          (run ? "⚔️ ИДЁТ ДУЭЛЬ В КОЛИЗЕЕ..." : btnTxt) +
        '</button>' +
      '</div>'
    );
  };

  if (SL.core.casinoPlus && SL.core.casinoPlus.renderVipSectionHtml) {
    var origVip163 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      return origVip163.call(this).replace(
        "Скелетные 60fps модельки в Колизее • Парирования, Комбо, Второе дыхание и Лимиты!",
        "12 именных скинов S/S+ • Слом Стойки • Реплики • Slow-Mo K.O. • 3 вида ставок!"
      );
    };
  }

  // Версия v1.6.3 (Этап 2Б)
  if (SL.core && SL.core.state) {
    var origMig163 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig163.call(this, raw);
      if (s) s.version = "1.6.3";
      return s;
    };
    SL.core.state.VERSION = "1.6.3";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle163 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle163.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.3 (Этап 2Б) • Колизей 2.0 PRO: Именные Скины S/S+, Стойка, Реплики и Slow-Mo K.O."
      );
    };
  }
})();
