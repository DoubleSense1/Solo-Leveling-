window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// АУДИО-ДВИЖОК SOLO LEVELING (v0.8.8):
// 100% ОФФЛАЙН WEB AUDIO API СИНТЕЗАТОР (ТЁПЛЫЕ ПЭДЫ, АРПЕДЖИО, БАС, УДАРНЫЕ, ЭХО)
// - 14 уникальных музыкальных тем (BGM) для КАЖДОЙ вкладки, Врат, Красных Врат,
//   Светлого Бизнеса, Тёмного Синдиката, Казино, Арены, Боя, PvP и Боссов/Монархов!
// - 35 музыкальных звуковых эффектов (SFX) на все действия: клики Системы, удары,
//   криты, магия, вампиризм, пробой стойки, трансформация, ульта Стенда, лут-боксы,
//   мифический дроп, блэкджек, слоты, сейф, огранка, тревога налётов, рассвет и фанфары!
// - Микшер громкости + Музыкальный Автомат (Jukebox) в шапке и Меню Системы!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.8";
}

SL.core.audio = {
  STORE_KEY: "sl_audio_settings_v1",
  ctx: null,
  masterComp: null,
  bgmBus: null,
  bgmFilter: null,
  bgmDelay: null,
  sfxBus: null,
  sfxDelay: null,
  noiseBuf: null,

  settings: {
    musicOn: true,
    sfxOn: true,
    musicVol: 0.42,
    sfxVol: 0.68
  },

  _unlocked: false,
  _currentTrack: null,
  _desiredTrack: "title",
  _manualTrack: null,
  _stepTimer: null,
  _stepIdx: 0,
  _lastSfxTs: 0,
  _lastSpecificSfxTs: 0,
  _lastLevelSeen: null,

  // MIDI -> Hz
  m2f: function(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  },

  loadSettings: function() {
    try {
      var raw = localStorage.getItem(this.STORE_KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        if (typeof obj.musicOn === "boolean") this.settings.musicOn = obj.musicOn;
        if (typeof obj.sfxOn === "boolean") this.settings.sfxOn = obj.sfxOn;
        if (typeof obj.musicVol === "number") this.settings.musicVol = Math.max(0, Math.min(1, obj.musicVol));
        if (typeof obj.sfxVol === "number") this.settings.sfxVol = Math.max(0, Math.min(1, obj.sfxVol));
      }
    } catch (e) {}
  },

  saveSettings: function() {
    try { localStorage.setItem(this.STORE_KEY, JSON.stringify(this.settings)); } catch (e) {}
  },

  // Инициализация Web Audio графа (вызывается при первом касании экрана!)
  initContext: function() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        try { this.ctx.resume(); } catch (e) {}
      }
      return true;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      var ctx = new AC();
      this.ctx = ctx;

      // Мастер-компрессор для чистого плотного звучания на телефоне без хрипов
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      comp.connect(ctx.destination);
      this.masterComp = comp;

      // Шина музыки (тёплый lowpass + атмосферный стерео-дилэй)
      var bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = "lowpass";
      bgmFilter.frequency.value = 3200;
      bgmFilter.Q.value = 0.7;

      var bgmBus = ctx.createGain();
      bgmBus.gain.value = this.settings.musicOn ? this.settings.musicVol : 0.0001;
      bgmFilter.connect(bgmBus);
      bgmBus.connect(comp);

      // Мягкое музыкальное эхо (атмосфера подземелий и арпеджио)
      var dNode = ctx.createDelay(1.0);
      dNode.delayTime.value = 0.31;
      var dFb = ctx.createGain();
      dFb.gain.value = 0.26;
      var dTone = ctx.createBiquadFilter();
      dTone.type = "lowpass";
      dTone.frequency.value = 1750;
      var dWet = ctx.createGain();
      dWet.gain.value = 0.24;

      dNode.connect(dTone);
      dTone.connect(dFb);
      dFb.connect(dNode);
      dTone.connect(dWet);
      dWet.connect(bgmBus);

      this.bgmFilter = bgmFilter;
      this.bgmBus = bgmBus;
      this.bgmDelay = dNode;

      // Шина SFX + короткое эхо для звонов и магии
      var sfxBus = ctx.createGain();
      sfxBus.gain.value = this.settings.sfxOn ? this.settings.sfxVol : 0.0001;
      sfxBus.connect(comp);

      var sDel = ctx.createDelay(0.6);
      sDel.delayTime.value = 0.14;
      var sWet = ctx.createGain();
      sWet.gain.value = 0.18;
      var sTone = ctx.createBiquadFilter();
      sTone.type = "lowpass";
      sTone.frequency.value = 2600;
      sDel.connect(sTone);
      sTone.connect(sWet);
      sWet.connect(sfxBus);

      this.sfxBus = sfxBus;
      this.sfxDelay = sDel;

      // Предгенерируем 1 сек белого шума для ударных, взрывов и взмахов клинка
      var len = Math.floor(ctx.sampleRate * 1.0);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;

      if (ctx.state === "suspended") ctx.resume();
      this._unlocked = true;
      return true;
    } catch (e) {
      return false;
    }
  },

  applyVolumes: function() {
    if (!this.ctx) return;
    var now = this.ctx.currentTime;
    if (this.bgmBus) {
      var mv = this.settings.musicOn ? Math.max(0.0001, this.settings.musicVol * 0.55) : 0.0001;
      this.bgmBus.gain.cancelScheduledValues(now);
      this.bgmBus.gain.setTargetAtTime(mv, now, 0.08);
    }
    if (this.sfxBus) {
      var sv = this.settings.sfxOn ? Math.max(0.0001, this.settings.sfxVol * 0.80) : 0.0001;
      this.sfxBus.gain.cancelScheduledValues(now);
      this.sfxBus.gain.setTargetAtTime(sv, now, 0.03);
    }
  },

  // ==========================================
  // СИНТЕЗАТОР ИНСТРУМЕНТОВ (ПЭДЫ, АРПЕДЖИО, БАС, ЛИД, УДАРНЫЕ)
  // ==========================================
  synthPad: function(midi, dur, vol, wave, t0) {
    if (!this.ctx || !this.bgmFilter) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var freq = this.m2f(midi);
    [-4, 4].forEach(function(det) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = wave || "triangle";
      o.frequency.setValueAtTime(freq, t);
      o.detune.setValueAtTime(det, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * 0.5, t + Math.min(0.22, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(SL.core.audio.bgmFilter);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  },

  synthPluck: function(midi, dur, vol, wave, withEcho, t0, toSfx) {
    if (!this.ctx) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var dest = toSfx ? this.sfxBus : this.bgmFilter;
    var echoDest = toSfx ? this.sfxDelay : this.bgmDelay;
    if (!dest) return;

    var o = ctx.createOscillator();
    var f = ctx.createBiquadFilter();
    var g = ctx.createGain();
    o.type = wave || "triangle";
    o.frequency.setValueAtTime(this.m2f(midi), t);

    f.type = "lowpass";
    f.frequency.setValueAtTime(3400, t);
    f.frequency.exponentialRampToValueAtTime(620, t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.connect(f);
    f.connect(g);
    g.connect(dest);
    if (withEcho && echoDest) g.connect(echoDest);
    o.start(t);
    o.stop(t + dur + 0.05);
  },

  synthBass: function(midi, dur, vol, gritty, t0) {
    if (!this.ctx || !this.bgmFilter) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var o = ctx.createOscillator();
    var f = ctx.createBiquadFilter();
    var g = ctx.createGain();
    o.type = gritty ? "sawtooth" : "triangle";
    o.frequency.setValueAtTime(this.m2f(midi), t);

    f.type = "lowpass";
    f.frequency.setValueAtTime(gritty ? 920 : 520, t);
    f.frequency.exponentialRampToValueAtTime(160, t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.connect(f);
    f.connect(g);
    g.connect(this.bgmFilter);
    o.start(t);
    o.stop(t + dur + 0.04);
  },

  synthKick: function(vol, t0, toSfx) {
    if (!this.ctx) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var dest = toSfx ? this.sfxBus : this.bgmBus;
    if (!dest) return;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(145, t);
    o.frequency.exponentialRampToValueAtTime(36, t + 0.13);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + 0.20);
  },

  synthSnare: function(vol, t0, toSfx) {
    if (!this.ctx || !this.noiseBuf) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var dest = toSfx ? this.sfxBus : this.bgmBus;
    if (!dest) return;
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1800;
    f.Q.value = 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t); src.stop(t + 0.14);
  },

  synthHat: function(vol, open, t0) {
    if (!this.ctx || !this.noiseBuf || !this.bgmBus) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 7400;
    var g = ctx.createGain();
    var d = open ? 0.11 : 0.04;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f); f.connect(g); g.connect(this.bgmBus);
    src.start(t); src.stop(t + d + 0.02);
  },

  synthNoiseSweep: function(fStart, fEnd, dur, vol, q, t0) {
    if (!this.ctx || !this.noiseBuf || !this.sfxBus) return;
    var ctx = this.ctx, t = t0 || ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = q || 1.4;
    f.frequency.setValueAtTime(fStart, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(60, fEnd), t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.sfxBus);
    src.start(t); src.stop(t + dur + 0.03);
  },

  // ==========================================
  // 14 УНИКАЛЬНЫХ МУЗЫКАЛЬНЫХ ТЕМ (BGM) ПО ВКЛАДКАМ, ВРАТАМ И БОЯМ
  // ==========================================
  TRACKS: {
    title: {
      ico: "🌌", name: "Пробуждение Системы (Титул)", bpm: 78, filterHz: 2600,
      chords: [[53,60,65,68], [49,56,61,65], [56,63,68,72], [51,58,63,67]], // Fm Db Ab Eb
      bass: [41, 37, 44, 39],
      arp: [72, 75, 80, 77, 72, 75, 84, 80],
      wavePad: "triangle", waveArp: "sine", grittyBass: false, drums: "ambient"
    },
    city: {
      ico: "🏙️", name: "Огни Ночного Сеула (Сеул)", bpm: 92, filterHz: 2500,
      chords: [[57,60,64,67], [53,57,60,64], [50,53,57,60], [52,55,59,64]], // Am7 Fmaj7 Dm7 Em7
      bass: [45, 41, 38, 40],
      arp: [72, 0, 76, 79, 0, 76, 72, 71],
      wavePad: "sine", waveArp: "triangle", grittyBass: false, drums: "lofi"
    },
    jobs: {
      ico: "💼", name: "Пульс Охотника (Дела)", bpm: 104, filterHz: 2900,
      chords: [[50,57,62,65], [53,60,65,69], [55,62,67,70], [57,61,64,69]], // Dm F Gm A
      bass: [38, 41, 43, 45],
      arp: [69, 74, 77, 74, 72, 76, 79, 76],
      wavePad: "triangle", waveArp: "triangle", grittyBass: false, drums: "pulse"
    },
    gates_tab: {
      ico: "🌀", name: "Зов Разлома (Вкладка Врат)", bpm: 84, filterHz: 2200,
      chords: [[48,55,60,63], [56,60,63,67], [53,56,60,65], [55,59,62,67]], // Cm Ab Fm G
      bass: [36, 44, 41, 43],
      arp: [72, 75, 0, 79, 75, 0, 74, 72],
      wavePad: "sawtooth", waveArp: "sine", grittyBass: false, drums: "ambient"
    },
    empire_light: {
      ico: "🏛️", name: "Золотой Каннам (Бизнес / Свет)", bpm: 100, filterHz: 3400,
      chords: [[60,64,67,71], [57,60,64,67], [53,57,60,64], [55,59,62,67]], // Cmaj7 Am7 Fmaj7 G6
      bass: [48, 45, 41, 43],
      arp: [76, 79, 83, 79, 76, 79, 84, 79],
      wavePad: "sine", waveArp: "triangle", grittyBass: false, drums: "lofi"
    },
    empire_dark: {
      ico: "☠️", name: "Король Ночи (Банды / Тень)", bpm: 96, filterHz: 1950,
      chords: [[54,57,61,66], [52,56,59,64], [50,54,57,62], [49,53,56,61]], // F#m E D C#
      bass: [42, 40, 38, 37],
      arp: [73, 0, 74, 73, 0, 69, 68, 0],
      wavePad: "sawtooth", waveArp: "triangle", grittyBass: true, drums: "trap"
    },
    skills: {
      ico: "⚡", name: "Архив Системы (Навыки и Стенды)", bpm: 98, filterHz: 3300,
      chords: [[52,59,64,67], [48,55,60,64], [50,57,62,66], [59,63,66,71]], // Em C D B
      bass: [40, 36, 38, 47],
      arp: [76, 79, 83, 86, 83, 79, 78, 76],
      wavePad: "triangle", waveArp: "sine", grittyBass: false, drums: "pulse"
    },
    shop: {
      ico: "🛒", name: "Базар Охотников (Рынок)", bpm: 108, filterHz: 3100,
      chords: [[55,58,62,67], [51,55,58,63], [53,57,60,65], [50,54,57,62]], // Gm Eb F D
      bass: [43, 39, 41, 38],
      arp: [74, 79, 77, 74, 75, 79, 74, 70],
      wavePad: "triangle", waveArp: "triangle", grittyBass: false, drums: "lofi"
    },
    world: {
      ico: "🌍", name: "Хроника Мира (Гильдии и Мир)", bpm: 86, filterHz: 2700,
      chords: [[50,57,62,65], [58,62,65,70], [53,57,60,65], [48,55,60,64]], // Dm Bb F C
      bass: [38, 46, 41, 36],
      arp: [74, 0, 77, 81, 79, 0, 77, 76],
      wavePad: "sawtooth", waveArp: "sine", grittyBass: false, drums: "ambient"
    },
    arena: {
      ico: "🏟️", name: "Колизей Сеула (Арена / Турнир)", bpm: 122, filterHz: 3200,
      chords: [[57,64,69,72], [53,60,65,69], [55,62,67,71], [52,59,64,68]], // Am F G E
      bass: [45, 41, 43, 40],
      arp: [81, 76, 81, 84, 79, 76, 79, 83],
      wavePad: "sawtooth", waveArp: "square", grittyBass: true, drums: "battle"
    },
    casino: {
      ico: "🎰", name: "Неоновый Блеф (Казино и Клуб)", bpm: 106, filterHz: 2800,
      chords: [[55,58,62,65], [48,52,55,58], [53,57,60,63], [50,54,57,60]], // Gm7 C7 Fm7 D7
      bass: [43, 36, 41, 38],
      arp: [74, 0, 77, 79, 0, 76, 74, 70],
      wavePad: "sine", waveArp: "triangle", grittyBass: false, drums: "jazz"
    },
    gate_inside: {
      ico: "🚪", name: "Глубины Врат (Внутри Данжа)", bpm: 78, filterHz: 1850,
      chords: [[49,56,61,64], [50,57,61,64], [49,56,61,64], [47,54,59,63]], // C#m Dmaj7#11 C#m B
      bass: [37, 38, 37, 35],
      arp: [73, 0, 0, 76, 0, 74, 0, 73],
      wavePad: "sawtooth", waveArp: "sine", grittyBass: true, drums: "dungeon"
    },
    combat: {
      ico: "⚔️", name: "Клинок Охотника (Бой / PvP)", bpm: 132, filterHz: 3300,
      chords: [[50,57,62,65], [58,62,65,70], [48,55,60,64], [57,61,64,69]], // Dm Bb C A
      bass: [38, 46, 36, 45],
      arp: [74, 77, 81, 77, 74, 81, 82, 81],
      wavePad: "sawtooth", waveArp: "square", grittyBass: true, drums: "battle"
    },
    boss: {
      ico: "👑", name: "Ярость Монарха (Босс / Штурм)", bpm: 144, filterHz: 3600,
      chords: [[52,59,64,67], [53,60,65,69], [50,57,62,67], [59,63,66,71]], // Em F Dm B (Phrygian epic!)
      bass: [40, 41, 38, 47],
      arp: [76, 79, 83, 84, 83, 79, 83, 88],
      wavePad: "sawtooth", waveArp: "sawtooth", grittyBass: true, drums: "boss"
    }
  },

  // ==========================================
  // ДВИЖОК СЕКВЕНСОРА BGM (ПЛАВНЫЙ, ЖИВОЙ, 64 ШАГА)
  // ==========================================
  stopMusicLoop: function() {
    if (this._stepTimer) {
      clearInterval(this._stepTimer);
      this._stepTimer = null;
    }
  },

  playTrack: function(trackId, forceRestart) {
    var tr = this.TRACKS[trackId] || this.TRACKS.city;
    this._desiredTrack = trackId;
    if (!this.settings.musicOn) {
      this.stopMusicLoop();
      this._currentTrack = null;
      return;
    }
    if (!this._unlocked || !this.ctx) return;
    if (this._currentTrack === trackId && this._stepTimer && !forceRestart) return;

    this.stopMusicLoop();
    this._currentTrack = trackId;
    this._stepIdx = 0;

    if (this.bgmFilter) {
      this.bgmFilter.frequency.setTargetAtTime(tr.filterHz || 2800, this.ctx.currentTime, 0.25);
    }
    this.applyVolumes();

    // Ускоряем данж-музыку в Красных Вратах!
    var bpm = tr.bpm;
    var s = SL.core.state.run;
    if (trackId === "gate_inside" && s && s.currentGate && s.currentGate.isRed) {
      bpm = 96;
    }

    var stepMs = Math.round((60000 / bpm) / 2); // восьмые ноты (8 шагов на такт, 4 такта = 32 шага)
    var self = this;

    function tickStep() {
      if (!self.ctx || !self.settings.musicOn || document.hidden) return;
      if (self.ctx.state === "suspended") return;

      var t = self.ctx.currentTime + 0.02;
      var step = self._stepIdx % 32;
      var bar = Math.floor(step / 8); // 0..3
      var beat = step % 8;            // 0..7
      var chord = tr.chords[bar % tr.chords.length];
      var bRoot = tr.bass[bar % tr.bass.length];
      var durSec = (stepMs / 1000);

      // 1. Атмосферный аккорд-пад в начале каждого такта
      if (beat === 0) {
        for (var i = 0; i < chord.length; i++) {
          self.synthPad(chord[i], durSec * 7.8, 0.085, tr.wavePad, t);
        }
      }

      // 2. Басовая линия
      if (tr.drums === "battle" || tr.drums === "boss") {
        if (beat % 2 === 0 || beat === 7) {
          var bNote = (beat === 6 || beat === 7) ? (bRoot + 12) : bRoot;
          self.synthBass(bNote, durSec * 1.3, 0.24, tr.grittyBass, t);
        }
      } else if (tr.drums === "trap") {
        if (beat === 0 || beat === 3 || beat === 6) {
          self.synthBass(bRoot, durSec * 2.2, 0.28, true, t);
        }
      } else if (tr.drums === "jazz") {
        if (beat % 2 === 0) {
          var walk = [0, 3, 5, 7][Math.floor(beat / 2)] || 0;
          self.synthBass(bRoot + walk, durSec * 1.6, 0.20, false, t);
        }
      } else if (beat === 0 || beat === 4) {
        self.synthBass(bRoot, durSec * 3.2, 0.19, tr.grittyBass, t);
      }

      // 3. Арпеджио / мелодия
      var arpNote = tr.arp[beat % tr.arp.length];
      if (arpNote && arpNote > 0) {
        // Небольшая мелодическая вариация на 3-м и 4-м такте
        var shift = (bar === 2 && beat === 6) ? 2 : (bar === 3 && beat === 7 ? -2 : 0);
        var volA = (tr.drums === "boss" || tr.drums === "battle") ? 0.14 : 0.11;
        self.synthPluck(arpNote + shift, durSec * 1.9, volA, tr.waveArp, true, t, false);
      }

      // 4. Ударные и перкуссия по жанру темы
      if (tr.drums === "boss") {
        if (beat === 0 || beat === 2 || beat === 4 || beat === 5 || beat === 6) self.synthKick(0.36, t, false);
        if (beat === 2 || beat === 6) self.synthSnare(0.24, t, false);
        self.synthHat(beat % 2 === 0 ? 0.08 : 0.05, beat === 7, t);
      } else if (tr.drums === "battle") {
        if (beat === 0 || beat === 3 || beat === 4) self.synthKick(0.32, t, false);
        if (beat === 2 || beat === 6) self.synthSnare(0.20, t, false);
        self.synthHat(0.06, beat === 7, t);
      } else if (tr.drums === "trap") {
        if (beat === 0 || beat === 5) self.synthKick(0.34, t, false);
        if (beat === 4) self.synthSnare(0.22, t, false);
        self.synthHat(beat === 3 || beat === 7 ? 0.09 : 0.04, beat === 7, t);
      } else if (tr.drums === "lofi" || tr.drums === "pulse") {
        if (beat === 0 || beat === 5) self.synthKick(0.22, t, false);
        if (beat === 4) self.synthSnare(0.11, t, false);
        if (beat % 2 === 1) self.synthHat(0.045, false, t);
      } else if (tr.drums === "jazz") {
        if (beat === 0 || beat === 4) self.synthKick(0.16, t, false);
        if (beat === 2 || beat === 6) self.synthHat(0.075, true, t);
        else if (beat % 2 === 1) self.synthHat(0.035, false, t);
      } else if (tr.drums === "dungeon") {
        // Сердцебиение и глубокий гул подземелья
        if (beat === 0) self.synthKick(0.24, t, false);
        if (beat === 1) self.synthKick(0.14, t, false);
        if (beat === 5 && bar % 2 === 1) self.synthPluck(chord[3] + 12, durSec * 4.0, 0.08, "sine", true, t, false);
      } else if (tr.drums === "ambient") {
        if (beat === 0 && bar % 2 === 0) self.synthKick(0.14, t, false);
      }

      self._stepIdx += 1;
    }

    tickStep();
    this._stepTimer = setInterval(tickStep, stepMs);
  },

  // Автоматический выбор музыки по текущей вкладке / экрану / бою / модалке!
  resolveContextTrack: function() {
    if (this._manualTrack) return this._manualTrack;
    var st = SL.core.state;
    if (!st) return "title";
    var scr = st.screen, s = st.run;

    if (scr === "title" || scr === "create" || scr === "saves" || scr === "loads") return "title";
    if (scr === "defeat" || scr === "exited") return null;
    if (scr === "profile") return "skills";

    if (scr === "combat" && s && s.combat) {
      var c = s.combat;
      if (c.isBoss || c.isMonarch || c.isGuildSiege) return "boss";
      return "combat";
    }
    if (scr === "gate") return "gate_inside";

    // Если открыто модальное окно Казино / Мини-игр
    var mb = document.getElementById("modal-box");
    var mo = document.getElementById("modal-overlay");
    if (mb && mo && !mo.classList.contains("hidden")) {
      var txt = mb.textContent || "";
      if (/КАЗИНО|БЛЭКДЖЕК|РУЛЕТКА|СЛОТ|КЛУБ И МИНИ-ИГРЫ|VIP-ОБМЕННИК/i.test(txt)) return "casino";
      if (/СЕТКА 32 ГИЛЬДИЙ|ПРОТОКОЛ МАТЧА/i.test(txt)) return "arena";
      if (/ШТАБ И ИЕРАРХИЯ|ПРЕСТУПНУЮ БАНДУ/i.test(txt)) return "empire_dark";
    }

    var tab = st.tab || "city";
    if (tab === "city") return "city";
    if (tab === "jobs") return "jobs";
    if (tab === "gates") return "gates_tab";
    if (tab === "skills") return "skills";
    if (tab === "shop") return "shop";
    if (tab === "world") {
      if (SL.ui && SL.ui.worldTab === "arena") return "arena";
      return "world";
    }
    if (tab === "empire") {
      if (SL.core.empire && SL.core.empire._view === "dark_preview") return "empire_dark";
      if (s && s.karma < 0 && (!s.empire || !s.empire.businesses.length)) return "empire_dark";
      return "empire_light";
    }
    return "city";
  },

  syncMusic: function() {
    var tr = this.resolveContextTrack();
    if (!tr) {
      this.stopMusicLoop();
      this._currentTrack = null;
      return;
    }
    this.playTrack(tr, false);
  },

  // ==========================================
  // 35 МУЗЫКАЛЬНЫХ ЗВУКОВЫХ ЭФФЕКТОВ (SFX)
  // ==========================================
  playSfx: function(name, isGenericClick) {
    if (!this.settings.sfxOn) return;
    if (!this.initContext() || !this.ctx || !this.sfxBus) return;
    var nowMs = Date.now();
    // Если только что прозвучал конкретный боевой/игровой звук, не перебиваем его обычным кликом!
    if (isGenericClick && (nowMs - this._lastSpecificSfxTs) < 110) return;
    if (!isGenericClick) this._lastSpecificSfxTs = nowMs;
    if (nowMs - this._lastSfxTs < 28) return;
    this._lastSfxTs = nowMs;

    var ctx = this.ctx, t = ctx.currentTime + 0.005;
    var p = this.synthPluck.bind(this);

    switch (name) {
      // --- ИНТЕРФЕЙС И СИСТЕМА ---
      case "ui_click":
        p(76, 0.07, 0.22, "sine", false, t, true);
        p(83, 0.06, 0.14, "triangle", false, t + 0.025, true);
        break;
      case "ui_tab":
        p(69, 0.09, 0.18, "triangle", true, t, true);
        p(76, 0.12, 0.20, "sine", true, t + 0.04, true);
        break;
      case "ui_modal":
        p(64, 0.14, 0.16, "sine", true, t, true);
        p(71, 0.16, 0.18, "sine", true, t + 0.045, true);
        p(76, 0.22, 0.20, "triangle", true, t + 0.09, true);
        break;
      case "ui_close":
        p(74, 0.09, 0.16, "sine", false, t, true);
        p(67, 0.12, 0.16, "sine", false, t + 0.04, true);
        break;
      case "ui_notify":
        p(76, 0.18, 0.22, "sine", true, t, true);
        p(81, 0.18, 0.24, "sine", true, t + 0.08, true);
        p(88, 0.34, 0.26, "triangle", true, t + 0.16, true);
        break;
      case "ui_error":
        p(52, 0.14, 0.24, "sawtooth", false, t, true);
        p(49, 0.20, 0.24, "sawtooth", false, t + 0.09, true);
        break;
      case "new_day":
        [60, 64, 67, 72, 76].forEach(function(n, i) { p(n, 0.45, 0.18, "triangle", true, t + i * 0.07, true); });
        break;
      case "level_up":
        [60, 64, 67, 72, 76, 79, 84].forEach(function(n, i) { p(n, 0.42, 0.26, "triangle", true, t + i * 0.065, true); });
        this.synthKick(0.35, t + 0.39, true);
        break;

      // --- ЭКОНОМИКА, ЛУТ-БОКСЫ, КАЗИНО И МИНИ-ИГРЫ ---
      case "coin":
        p(83, 0.12, 0.22, "sine", true, t, true);
        p(88, 0.24, 0.26, "triangle", true, t + 0.06, true);
        break;
      case "lootbox_open":
        [62, 65, 69, 74, 77, 81].forEach(function(n, i) { p(n, 0.18, 0.20, "triangle", true, t + i * 0.055, true); });
        this.synthNoiseSweep(400, 3200, 0.32, 0.22, 1.8, t + 0.26);
        this.synthKick(0.40, t + 0.34, true);
        break;
      case "mythic_drop":
        [60, 67, 72, 76, 79, 84, 88, 91].forEach(function(n, i) { p(n, 0.65, 0.28, "triangle", true, t + i * 0.06, true); });
        this.synthKick(0.45, t, true);
        this.synthKick(0.45, t + 0.42, true);
        break;
      case "card_deal":
        this.synthNoiseSweep(3200, 1200, 0.07, 0.22, 1.5, t);
        p(74, 0.05, 0.12, "triangle", false, t + 0.02, true);
        break;
      case "slot_spin":
        [67, 71, 74, 79, 74, 71, 76].forEach(function(n, i) { p(n, 0.07, 0.18, "square", false, t + i * 0.05, true); });
        break;
      case "jackpot":
        [72, 76, 79, 84, 79, 84, 88, 91, 96].forEach(function(n, i) { p(n, 0.36, 0.26, "triangle", true, t + i * 0.065, true); });
        break;
      case "safe_beep":
        p(79, 0.09, 0.20, "sine", true, t, true);
        break;
      case "safe_unlock":
        [65, 69, 72, 77, 81].forEach(function(n, i) { p(n, 0.26, 0.22, "triangle", true, t + i * 0.06, true); });
        break;
      case "gem_polish":
        p(86, 0.20, 0.22, "sine", true, t, true);
        p(91, 0.32, 0.25, "sine", true, t + 0.07, true);
        break;
      case "gem_crack":
        this.synthNoiseSweep(4800, 320, 0.24, 0.34, 0.9, t);
        p(46, 0.18, 0.26, "sawtooth", false, t + 0.02, true);
        break;
      case "react_hit":
        p(79, 0.14, 0.24, "triangle", true, t, true);
        p(84, 0.18, 0.24, "sine", true, t + 0.04, true);
        break;
      case "react_crit":
        p(84, 0.18, 0.28, "triangle", true, t, true);
        p(91, 0.28, 0.30, "sine", true, t + 0.05, true);
        break;

      // --- ВРАТА И ТРЕВОГИ ---
      case "gate_enter":
        this.synthNoiseSweep(180, 1600, 0.55, 0.30, 2.2, t);
        p(48, 0.65, 0.28, "sawtooth", true, t, true);
        p(55, 0.65, 0.24, "triangle", true, t + 0.12, true);
        break;
      case "gate_step":
        this.synthKick(0.28, t, true);
        p(52, 0.16, 0.14, "sine", true, t + 0.03, true);
        break;
      case "alarm_raid":
        [69, 64, 69, 64].forEach(function(n, i) { p(n, 0.16, 0.28, "sawtooth", true, t + i * 0.14, true); });
        break;

      // --- БОЁВКА 3.0, НАВЫКИ, ТРАНСФОРМАЦИИ И СТЕНДЫ ---
      case "atk_slash":
        this.synthNoiseSweep(2800, 480, 0.14, 0.30, 1.2, t);
        this.synthKick(0.32, t + 0.02, true);
        p(62, 0.09, 0.20, "sawtooth", false, t + 0.02, true);
        break;
      case "atk_heavy":
        this.synthNoiseSweep(1600, 160, 0.24, 0.36, 0.9, t);
        this.synthKick(0.48, t + 0.03, true);
        p(50, 0.22, 0.28, "sawtooth", false, t + 0.03, true);
        break;
      case "atk_crit":
        this.synthKick(0.50, t, true);
        this.synthNoiseSweep(4200, 900, 0.18, 0.32, 1.4, t);
        p(76, 0.18, 0.28, "triangle", true, t + 0.02, true);
        p(88, 0.30, 0.32, "sine", true, t + 0.06, true);
        break;
      case "skill_cast":
        this.synthNoiseSweep(600, 3400, 0.26, 0.22, 2.0, t);
        [64, 69, 76, 81].forEach(function(n, i) { p(n, 0.22, 0.22, "triangle", true, t + i * 0.04, true); });
        break;
      case "heal_chime":
        [67, 71, 74, 79, 83].forEach(function(n, i) { p(n, 0.28, 0.20, "sine", true, t + i * 0.05, true); });
        break;
      case "shield_block":
        p(69, 0.20, 0.26, "triangle", true, t, true);
        p(76, 0.26, 0.24, "sine", true, t + 0.03, true);
        break;
      case "dodge_whoosh":
        this.synthNoiseSweep(700, 3600, 0.16, 0.24, 2.4, t);
        p(79, 0.10, 0.14, "sine", false, t + 0.03, true);
        break;
      case "squad_volley":
        this.synthKick(0.32, t, true);
        this.synthKick(0.30, t + 0.09, true);
        p(69, 0.14, 0.22, "sawtooth", false, t, true);
        p(74, 0.16, 0.24, "sawtooth", false, t + 0.09, true);
        p(79, 0.22, 0.26, "triangle", true, t + 0.17, true);
        break;
      case "enemy_hit":
        this.synthKick(0.50, t, true);
        this.synthSnare(0.30, t + 0.02, true);
        p(45, 0.22, 0.32, "sawtooth", false, t, true);
        break;
      case "poise_break":
        this.synthNoiseSweep(3600, 260, 0.28, 0.36, 1.0, t);
        p(72, 0.20, 0.28, "square", true, t, true);
        p(60, 0.30, 0.30, "sawtooth", true, t + 0.06, true);
        break;
      case "transform":
        this.synthNoiseSweep(240, 4200, 0.55, 0.30, 2.0, t);
        [52, 59, 64, 71, 76, 83].forEach(function(n, i) { p(n, 0.45, 0.26, "sawtooth", true, t + i * 0.06, true); });
        this.synthKick(0.50, t + 0.36, true);
        break;
      case "stand_ult":
        // Фирменный басовый «Тайм-Стоп / Ульта Стенда» дроп!
        if (this.ctx) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = "sawtooth";
          o.frequency.setValueAtTime(220, t);
          o.frequency.exponentialRampToValueAtTime(34, t + 0.58);
          g.gain.setValueAtTime(0.45, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
          o.connect(g); g.connect(this.sfxBus);
          o.start(t); o.stop(t + 0.68);
        }
        [76, 83, 88].forEach(function(n, i) { p(n, 0.45, 0.24, "triangle", true, t + 0.05 + i * 0.05, true); });
        break;
      case "victory":
        [60, 64, 67, 72, 76, 79].forEach(function(n, i) {
          var delay = i < 3 ? i * 0.08 : 0.28 + (i - 3) * 0.09;
          p(n, 0.42, 0.26, "triangle", true, t + delay, true);
        });
        this.synthKick(0.38, t + 0.28, true);
        break;
      case "defeat":
        [60, 58, 56, 53, 48].forEach(function(n, i) { p(n, 0.55, 0.24, "sawtooth", true, t + i * 0.16, true); });
        break;
    }
  },

  // ==========================================
  // УПРАВЛЕНИЕ ЗВУКОМ, МИКШЕР И МУЗЫКАЛЬНЫЙ АВТОМАТ (JUKEBOX)
  // ==========================================
  toggleMuteAll: function() {
    this.initContext();
    var anyOn = this.settings.musicOn || this.settings.sfxOn;
    this.settings.musicOn = !anyOn;
    this.settings.sfxOn = !anyOn;
    this.saveSettings();
    this.applyVolumes();
    if (this.settings.musicOn) {
      this.syncMusic();
      this.playSfx("ui_notify");
    } else {
      this.stopMusicLoop();
      this._currentTrack = null;
    }
    SL.ui.toast(this.settings.musicOn ? "🔊 Звук и Музыка ВКЛЮЧЕНЫ!" : "🔇 Звук выключен.", this.settings.musicOn ? "gold" : "");
    SL.ui.render();
  },

  toggleMusic: function() {
    this.initContext();
    this.settings.musicOn = !this.settings.musicOn;
    this.saveSettings();
    this.applyVolumes();
    if (this.settings.musicOn) this.syncMusic();
    else { this.stopMusicLoop(); this._currentTrack = null; }
    this.openAudioMixerModal();
    SL.ui.render();
  },

  toggleSfx: function() {
    this.initContext();
    this.settings.sfxOn = !this.settings.sfxOn;
    this.saveSettings();
    this.applyVolumes();
    if (this.settings.sfxOn) this.playSfx("ui_notify");
    this.openAudioMixerModal();
    SL.ui.render();
  },

  setMusicVol: function(v) {
    this.initContext();
    this.settings.musicVol = Math.max(0, Math.min(1, parseFloat(v) || 0));
    if (this.settings.musicVol > 0 && !this.settings.musicOn) this.settings.musicOn = true;
    this.saveSettings();
    this.applyVolumes();
    var lbl = document.getElementById("audio-mvol-lbl");
    if (lbl) lbl.textContent = Math.round(this.settings.musicVol * 100) + "%";
  },

  setSfxVol: function(v) {
    this.initContext();
    this.settings.sfxVol = Math.max(0, Math.min(1, parseFloat(v) || 0));
    if (this.settings.sfxVol > 0 && !this.settings.sfxOn) this.settings.sfxOn = true;
    this.saveSettings();
    this.applyVolumes();
    var lbl = document.getElementById("audio-svol-lbl");
    if (lbl) lbl.textContent = Math.round(this.settings.sfxVol * 100) + "%";
  },

  previewTrack: function(trackId) {
    this.initContext();
    this._manualTrack = trackId || null;
    if (!this.settings.musicOn) {
      this.settings.musicOn = true;
      this.saveSettings();
    }
    this.playTrack(trackId || this.resolveContextTrack(), true);
    this.openAudioMixerModal();
  },

  openAudioMixerModal: function() {
    this.initContext();
    var st = this.settings;
    var curId = this._currentTrack || this.resolveContextTrack() || "city";
    var curTr = this.TRACKS[curId] || this.TRACKS.city;
    var self = this;

    var trackBtns = Object.keys(this.TRACKS).map(function(id) {
      var t = self.TRACKS[id];
      var act = (curId === id);
      return '<button class="jukebox-btn ' + (act ? "jb-active" : "") + '" onclick="SL.core.audio.previewTrack(\'' + id + '\')">' +
        '<span>' + t.ico + '</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + t.name.split(" (")[0] + '</span>' +
      '</button>';
    }).join("");

    var sfxDemos = [
      { id: "atk_crit", lbl: "💥 Крит" },
      { id: "skill_cast", lbl: "⚡ Магия" },
      { id: "heal_chime", lbl: "✚ Хил" },
      { id: "transform", lbl: "🐺 Форма" },
      { id: "stand_ult", lbl: "⏳ Стенд" },
      { id: "mythic_drop", lbl: "🎁 Мифик" },
      { id: "gate_enter", lbl: "🌀 Врата" },
      { id: "alarm_raid", lbl: "🚨 Налёт" },
      { id: "victory", lbl: "🏆 Победа" }
    ].map(function(d) {
      return '<button class="sfx-pad-btn" onclick="SL.core.audio.playSfx(\'' + d.id + '\')">' + d.lbl + '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ 🎵 АУДИО-МИКШЕР И САУНДТРЕК СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="audio-now-playing">' +
          '<span>🎵 Сейчас: <b class="txt-gold">' + curTr.ico + ' ' + curTr.name + '</b></span>' +
          (this._manualTrack ? '<button class="btn btn-ghost" style="width:auto;min-height:30px;padding:3px 7px;font-size:10.5px;" onclick="SL.core.audio.previewTrack(null)">Авто</button>' : '<span class="pill">АВТО</span>') +
        '</div>' +

        '<div class="grid-2">' +
          '<button class="btn ' + (st.musicOn ? "btn-success-ui" : "btn-ghost") + '" onclick="SL.core.audio.toggleMusic()">🎵 Музыка: ' + (st.musicOn ? "ВКЛ" : "ВЫКЛ") + '</button>' +
          '<button class="btn ' + (st.sfxOn ? "btn-primary" : "btn-ghost") + '" onclick="SL.core.audio.toggleSfx()">🔊 Звуки: ' + (st.sfxOn ? "ВКЛ" : "ВЫКЛ") + '</button>' +
        '</div>' +

        '<div class="audio-slider-row">' +
          '<div class="row-between" style="font-size:12px;"><b>🎵 Громкость музыки</b><b id="audio-mvol-lbl" class="txt-accent">' + Math.round(st.musicVol * 100) + '%</b></div>' +
          '<input class="audio-range" type="range" min="0" max="1" step="0.05" value="' + st.musicVol + '" oninput="SL.core.audio.setMusicVol(this.value)" />' +
        '</div>' +

        '<div class="audio-slider-row">' +
          '<div class="row-between" style="font-size:12px;"><b>🔊 Громкость звуков (SFX)</b><b id="audio-svol-lbl" class="txt-gold">' + Math.round(st.sfxVol * 100) + '%</b></div>' +
          '<input class="audio-range" type="range" min="0" max="1" step="0.05" value="' + st.sfxVol + '" oninput="SL.core.audio.setSfxVol(this.value)" />' +
        '</div>' +

        '<div class="sys-title"><span>🎧 Музыкальный Автомат (14 тем игры)</span></div>' +
        '<div class="jukebox-grid">' + trackBtns + '</div>' +

        '<div class="sys-title"><span>✨ Тест Звуковых Эффектов (35 SFX)</span></div>' +
        '<div class="sfx-pad-grid">' + sfxDemos + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// ПОДКЛЮЧЕНИЕ АУДИО КО ВСЕМ ЭКРАНАМ, ВКЛАДКАМ, ВРАТАМ, БОЯМ И СОБЫТИЯМ!
// ==========================================
(function() {
  var A = SL.core.audio;
  A.loadSettings();

  // 1. Авто-разблокировка аудио на первом касании / клике (обязательно для Android WebView / TrebEdit!)
  function unlockAndStart() {
    if (!A._unlocked) {
      if (A.initContext()) {
        A.syncMusic();
      }
    } else if (A.ctx && A.ctx.state === "suspended") {
      try { A.ctx.resume(); } catch (e) {}
    }
  }
  document.addEventListener("pointerdown", unlockAndStart, { passive: true });
  document.addEventListener("touchstart", unlockAndStart, { passive: true });

  // Пауза при сворачивании приложения на телефоне и возобновление при возврате
  document.addEventListener("visibilitychange", function() {
    if (!A.ctx) return;
    if (document.hidden) {
      try { A.ctx.suspend(); } catch (e) {}
    } else {
      try { A.ctx.resume(); } catch (e) {}
    }
  });

  // 2. Умные автоматические звуки нажатий на кнопки UI!
  document.addEventListener("click", function(ev) {
    unlockAndStart();
    var target = ev.target && ev.target.closest ? ev.target.closest("button, .card[onclick], .skill-slot, .tb-match-card, .tb-tree-node, .rune-slot-box") : null;
    if (!target || target.disabled) return;
    if (target.classList.contains("sfx-pad-btn") || target.classList.contains("jukebox-btn")) return;
    if (target.classList.contains("nav-btn")) A.playSfx("ui_tab", true);
    else A.playSfx("ui_click", true);
  }, true);

  // 3. Миграция версии + отслеживание повышения уровня (Level Up фанфара!)
  var origMig88 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig88.call(this, raw);
    s.version = "0.8.8";
    A._lastLevelSeen = s.level || 1;
    return s;
  };

  // 4. Синхронизация музыки при каждом рендере + кнопка 🎵 в шапке HUD!
  var origRender88 = SL.ui.render;
  SL.ui.render = function() {
    origRender88.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;

    var s = SL.core.state.run;
    if (s) {
      if (A._lastLevelSeen !== null && s.level > A._lastLevelSeen) {
        A.playSfx("level_up");
      }
      A._lastLevelSeen = s.level;

      // Кнопка 🔊/🔇 в верхней шапке HUD (слева от ⚡)
      var hudRow1 = document.querySelector(".top-hud .hud-row-1");
      if (hudRow1 && !hudRow1.querySelector(".hud-audio-btn")) {
        var anchor = hudRow1.querySelector(".hud-dock-btn") || hudRow1.querySelector(".hud-bell-btn") || hudRow1.querySelector(".hud-menu-btn");
        if (anchor && anchor.parentNode) {
          var ab = document.createElement("button");
          var anyOn = A.settings.musicOn || A.settings.sfxOn;
          ab.className = "hud-audio-btn " + (anyOn ? "is-playing" : "is-muted");
          ab.title = "Музыка и Звуки (Микшер)";
          ab.textContent = anyOn ? "🎵" : "🔇";
          ab.onclick = function() { A.openAudioMixerModal(); };
          anchor.parentNode.insertBefore(ab, anchor);
        }
      }
    }

    A.syncMusic();
  };

  // Кнопка «🎵 Аудио-Микшер и Саундтрек» в Меню Системы (☰)
  if (SL.ui.openPauseMenu) {
    var origPause88 = SL.ui.openPauseMenu;
    SL.ui.openPauseMenu = function() {
      origPause88.call(this);
      var box = document.getElementById("modal-box");
      if (!box) return;
      var anyOn = A.settings.musicOn || A.settings.sfxOn;
      var btn = '<button class="btn btn-violet" onclick="SL.core.audio.openAudioMixerModal()">🎵 Аудио-Микшер и 14 Тем Саундтрека (' + (anyOn ? "ВКЛ" : "ВЫКЛ") + ') ▸</button>';
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + btn + box.innerHTML.slice(idx);
    };
  }

  // 5. Модалки, Тосты и Уведомления
  var origOpenM88 = SL.ui.openModal;
  SL.ui.openModal = function(html) {
    origOpenM88.call(this, html);
    A.playSfx("ui_modal", true);
    setTimeout(function() { A.syncMusic(); }, 40);
  };

  var origCloseM88 = SL.ui.closeModal;
  SL.ui.closeModal = function() {
    origCloseM88.call(this);
    A.playSfx("ui_close", true);
    setTimeout(function() { A.syncMusic(); }, 40);
  };

  var origToast88 = SL.ui.toast;
  SL.ui.toast = function(msg, tone) {
    origToast88.call(this, msg, tone);
    if (tone === "danger") A.playSfx("ui_error");
    else if (tone === "gold" && /₩|🪙|Продано|Выигрыш|Куплен/i.test(msg || "")) A.playSfx("coin");
  };

  if (SL.core.notify && SL.core.notify.push) {
    var origNotif88 = SL.core.notify.push;
    SL.core.notify.push = function(opts) {
      if (opts && opts.tone === "danger") A.playSfx("alarm_raid");
      else A.playSfx("ui_notify");
      return origNotif88.call(this, opts);
    };
  }

  // 6. Новый день
  var origNewDay88 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay88.call(this);
    A.playSfx("new_day");
  };

  // 7. Врата и Подземелья
  if (SL.core.raid) {
    if (SL.core.raid.enterGate) {
      var origEnterG88 = SL.core.raid.enterGate;
      SL.core.raid.enterGate = function() {
        A.playSfx("gate_enter");
        return origEnterG88.apply(this, arguments);
      };
    }
    if (SL.core.raid.stepRoom) {
      var origStep88 = SL.core.raid.stepRoom;
      SL.core.raid.stepRoom = function() {
        A.playSfx("gate_step");
        return origStep88.apply(this, arguments);
      };
    }
  }

  // 8. Боёвка 3.0 — точная озвучка каждого действия, фазы боя, крита, вампиризма, ульты!
  if (SL.core.combat3 && SL.core.combat3.spawnPopup) {
    var origPop88 = SL.core.combat3.spawnPopup;
    SL.core.combat3.spawnPopup = function(text, subText, cls, zone) {
      if (cls === "pop-crit") A.playSfx("atk_crit");
      else if (cls === "pop-player") A.playSfx("atk_slash");
      else if (cls === "pop-heal") A.playSfx("heal_chime");
      else if (cls === "pop-squad") A.playSfx("squad_volley");
      else if (cls === "pop-enemy") A.playSfx("enemy_hit");
      else if (cls === "pop-dodge") A.playSfx("dodge_whoosh");
      return origPop88.call(this, text, subText, cls, zone);
    };
  }

  var origAct88 = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    if (action === "heavy") A.playSfx("atk_heavy");
    else if (action === "guard") A.playSfx("shield_block");
    else if (action === "skill") A.playSfx("skill_cast");
    else if (action === "heal" || action === "potion") A.playSfx("heal_chime");
    return origAct88.call(this, action, skillId);
  };

  if (SL.core.combat.damagePoise) {
    var origPoise88 = SL.core.combat.damagePoise;
    SL.core.combat.damagePoise = function(e, amt) {
      var wasUp = e && e.poise > 0;
      var ret = origPoise88.call(this, e, amt);
      if (wasUp && e && e.poise <= 0) A.playSfx("poise_break");
      return ret;
    };
  }

  // Трансформации, Клоны и Ульты Стендов!
  if (SL.core.standsForms) {
    var origCastMyth88 = SL.core.standsForms.castMythicSkill;
    SL.core.standsForms.castMythicSkill = function(s, c, sk) {
      A.playSfx("transform");
      return origCastMyth88.call(this, s, c, sk);
    };
    var origCastSt88 = SL.core.standsForms.castStandUlt;
    SL.core.standsForms.castStandUlt = function() {
      A.playSfx("stand_ult");
      return origCastSt88.call(this);
    };
  }

  // Победа и Поражение (с учётом отложенных хуков Боёвки 3.0 и защитой от двойного оборачивания!)
  var origVic88 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var isCap = !!(SL.core.combat3 && SL.core.combat3._capturing);
    var ret = origVic88.call(this);
    if (isCap && SL.core.combat3 && typeof SL.core.combat3._pendingVictory === "function" && !SL.core.combat3._pendingVictory._v88AudioWrapped) {
      var prevV = SL.core.combat3._pendingVictory;
      var wrappedV = function() {
        A.playSfx("victory");
        prevV();
      };
      wrappedV._v88AudioWrapped = true;
      SL.core.combat3._pendingVictory = wrappedV;
    } else if (!isCap) {
      A.playSfx("victory");
    }
    return ret;
  };

  var origDef88 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var isCap = !!(SL.core.combat3 && SL.core.combat3._capturing);
    var ret = origDef88.call(this, cause, repPenalty);
    if (isCap && SL.core.combat3 && SL.core.combat3._pendingDefeat && typeof SL.core.combat3._pendingDefeat.exec === "function" && !SL.core.combat3._pendingDefeat.exec._v88AudioWrapped) {
      var prevD = SL.core.combat3._pendingDefeat.exec;
      var wrappedD = function() {
        A.playSfx("defeat");
        prevD();
      };
      wrappedD._v88AudioWrapped = true;
      SL.core.combat3._pendingDefeat.exec = wrappedD;
    } else if (!isCap) {
      A.playSfx("defeat");
    }
    return ret;
  };

  // Вход в Соло-Данж, Монархи, Штурмы районов и Гильдий
  if (SL.core.repSolo && SL.core.repSolo.enterSoloDungeon) {
    var origSolo88 = SL.core.repSolo.enterSoloDungeon;
    SL.core.repSolo.enterSoloDungeon = function() { A.playSfx("gate_enter"); return origSolo88.apply(this, arguments); };
  }
  if (SL.core.monarchs && SL.core.monarchs.startMonarchBattle) {
    var origMon88 = SL.core.monarchs.startMonarchBattle;
    SL.core.monarchs.startMonarchBattle = function() { A.playSfx("transform"); return origMon88.apply(this, arguments); };
  }
  if (SL.core.gangs && SL.core.gangs.createGang) {
    var origCrG88 = SL.core.gangs.createGang;
    SL.core.gangs.createGang = function() { A.playSfx("transform"); return origCrG88.apply(this, arguments); };
  }
  if (SL.core.guildWars && SL.core.guildWars.launchGuildWarBattle) {
    var origGwB88 = SL.core.guildWars.launchGuildWarBattle;
    SL.core.guildWars.launchGuildWarBattle = function() { A.playSfx("alarm_raid"); return origGwB88.apply(this, arguments); };
  }

  // 9. Лут-боксы Системы и Мифический дроп!
  if (SL.core.repSolo && SL.core.repSolo.openLootbox) {
    var origBox88 = SL.core.repSolo.openLootbox;
    SL.core.repSolo.openLootbox = function() {
      var s = SL.core.state.run;
      var prevKeys = (s && s.soloKeys) ? s.soloKeys.length : 0;
      var prevStands = (s && s.ownedStands) ? s.ownedStands.length : 0;
      var prevSkills = (s && s.ownedSkills) ? s.ownedSkills.length : 0;
      A.playSfx("lootbox_open");
      var ret = origBox88.call(this);
      if (s && (s.soloKeys.length > prevKeys || (s.ownedStands && s.ownedStands.length > prevStands) || s.ownedSkills.length > prevSkills)) {
        setTimeout(function() { A.playSfx("mythic_drop"); }, 340);
      }
      return ret;
    };
  }

  // 10. Казино и Мини-Игры Сеула!
  if (SL.core.minigames) {
    var mg = SL.core.minigames;
    ["bjDeal", "bjHit", "bjDouble"].forEach(function(fn) {
      if (mg[fn]) {
        var orig = mg[fn];
        mg[fn] = function() { A.playSfx("card_deal"); return orig.apply(this, arguments); };
      }
    });
    if (mg.spinSlots) {
      var origSp = mg.spinSlots;
      mg.spinSlots = function() {
        A.playSfx("slot_spin");
        var r = origSp.apply(this, arguments);
        if (/ДЖЕКПОТ|3×🗝|3×🎁|ТРОЙНОЕ/.test(mg._slotMsg || "")) setTimeout(function() { A.playSfx("jackpot"); }, 320);
        return r;
      };
    }
    if (mg.spinRoulette) {
      var origRl = mg.spinRoulette;
      mg.spinRoulette = function() {
        A.playSfx("slot_spin");
        var r = origRl.apply(this, arguments);
        if (/ПОБЕДА/.test(mg._roulMsg || "")) setTimeout(function() { A.playSfx("coin"); }, 320);
        return r;
      };
    }
    if (mg.safeAdd) {
      var origSa = mg.safeAdd;
      mg.safeAdd = function() { A.playSfx("safe_beep"); return origSa.apply(this, arguments); };
    }
    if (mg.safeSubmit) {
      var origSs = mg.safeSubmit;
      mg.safeSubmit = function() {
        var r = origSs.apply(this, arguments);
        if (mg._safeState && mg._safeState.won) A.playSfx("safe_unlock");
        else if (mg._safeState && mg._safeState.done) A.playSfx("ui_error");
        return r;
      };
    }
    if (mg.gemPolish) {
      var origGp = mg.gemPolish;
      mg.gemPolish = function() {
        var prevSt = mg._gemState ? mg._gemState.stage : -1;
        var r = origGp.apply(this, arguments);
        if (mg._gemState && mg._gemState.stage > prevSt) A.playSfx("gem_polish");
        else if (!mg._gemState) A.playSfx("gem_crack");
        return r;
      };
    }
    if (mg.tapReaction) {
      var origTr = mg.tapReaction;
      mg.tapReaction = function() {
        var prevH = mg._reactState ? mg._reactState.hits : 0;
        var prevC = mg._reactState ? mg._reactState.crits : 0;
        var r = origTr.apply(this, arguments);
        if (mg._reactState) {
          if (mg._reactState.crits > prevC) A.playSfx("react_crit");
          else if (mg._reactState.hits > prevH) A.playSfx("react_hit");
          else A.playSfx("ui_error");
        }
        return r;
      };
    }
  }

  // 11. Обновление версии на Титульном экране до v0.8.8!
  var origViewTitle88 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle88.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.8 • Саундтрек Системы (14 тем вкладок/Врат/Боёв + 35 SFX)"
    );
  };
})();
