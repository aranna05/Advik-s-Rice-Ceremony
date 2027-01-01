/**
 * আদভিক সাহার শুভ অন্নপ্রাশন — Interactive Script
 * Modular, CONFIG-driven, accessible, 60fps motion with WebGL fallback.
 */

const CONFIG = {
  babyName: 'আদভিক সাহা',
  fatherName: 'অমিত সাহা',
  motherName: 'নূপুর বসাক',
  venue: 'যশো-মাধব বাড়ি, ধামরাই',
  hosts: ['দাদু জয়দেব সাহা', 'ঠাম্মি অপর্ণা সাহা', 'কাকাই অরণ্য সাহা'],
  date: '2027-01-20',
  dateDisplay: '২০ জানুয়ারি ২০২৭ (৫ মাঘ ১৪৩৩)',
  time: 'সকাল ১০:৩০ ঘটিকা',
  departureTime: 'দুপুর ১:০০ ঘটিকা',
  phone: '+8801873918105',
  photo: 'image/IMG_6191.PNG',
  shankhaSrc: 'music/শঙ্খ ধ্বনি UJJWAL 5.0.mp3',
  audioSrc: 'music/Karpur Gauram Karunavataram New Karpur Aarti - full song Rahul Vaidya.mp3',
  googleSheetWebhookUrl: 'https://script.google.com/macros/s/AKfycbwoiMtpmuOtv4z8RdVRToHAodvzw3KQwr3rj9QClfAwXE-IXFlSPtUyCUUbbgp7cUN-/exec', // Paste deployed Google Apps Script Web App URL here
  emptyText: 'শীঘ্রই জানানো হবে',
  storageKey: 'advik_annaprashan_blessings'
};

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBanglaDigits(value) {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/* ==========================================================================
   1. CONFIG-Driven Hydration (Photo, Event Details, Countdown, Calendar, Audio)
   ========================================================================== */
function hydrateConfigContent() {
  const dateEl = document.getElementById('event-date');
  const timeEl = document.getElementById('event-time');
  const depEl = document.getElementById('event-departure');
  const venueEl = document.getElementById('event-venue');
  const phoneEl = document.getElementById('event-phone');
  const calendarBtn = document.getElementById('calendar-btn');
  const mapsBtn = document.getElementById('maps-btn');

  if (dateEl) dateEl.textContent = CONFIG.dateDisplay || (CONFIG.date ? toBanglaDigits(CONFIG.date) : CONFIG.emptyText);
  if (timeEl) timeEl.textContent = CONFIG.time || CONFIG.emptyText;
  if (depEl) depEl.textContent = CONFIG.departureTime || CONFIG.emptyText;
  if (venueEl) venueEl.textContent = CONFIG.venue;
  if (phoneEl) {
    if (CONFIG.phone) {
      const telLink = document.createElement('a');
      telLink.href = `tel:${CONFIG.phone}`;
      telLink.textContent = toBanglaDigits(CONFIG.phone);
      telLink.style.color = 'inherit';
      telLink.style.textDecoration = 'none';
      phoneEl.replaceChildren(telLink);
    } else {
      phoneEl.textContent = CONFIG.emptyText;
    }
  }
  if (mapsBtn) {
    mapsBtn.href = `https://maps.google.com/?q=${encodeURIComponent(CONFIG.venue)}`;
  }

  // Photo frame (lazy-loaded when CONFIG.photo is provided)
  const photoFrame = document.getElementById('baby-photo-frame');
  if (photoFrame) {
    if (CONFIG.photo) {
      const img = document.createElement('img');
      img.src = CONFIG.photo;
      img.alt = `${CONFIG.babyName} ও পিতা-মাতার স্নেহময় মুহূর্ত`;
      img.loading = 'lazy';
      photoFrame.replaceChildren(img);
    } else {
      const statusEl = photoFrame.querySelector('[data-config="photo-status"]');
      if (statusEl) statusEl.textContent = CONFIG.emptyText;
    }
  }

  // Countdown & Add-to-Calendar (active when CONFIG.date is set)
  const emptyCountdown = document.getElementById('countdown-empty');
  const timerGrid = document.getElementById('countdown-timer');
  if (CONFIG.date) {
    if (emptyCountdown) emptyCountdown.hidden = true;
    if (timerGrid) timerGrid.hidden = false;
    if (calendarBtn) {
      calendarBtn.hidden = false;
      calendarBtn.addEventListener('click', downloadCalendarEvent);
    }
    startCountdown(CONFIG.date);
  } else {
    if (emptyCountdown) emptyCountdown.textContent = CONFIG.emptyText;
    if (timerGrid) timerGrid.hidden = true;
    if (calendarBtn) calendarBtn.hidden = true;
  }
}

function startCountdown(dateString) {
  const target = new Date(dateString).getTime();
  if (Number.isNaN(target)) return;

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  function tick() {
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    if (daysEl) daysEl.textContent = toBanglaDigits(String(d).padStart(2, '0'));
    if (hoursEl) hoursEl.textContent = toBanglaDigits(String(h).padStart(2, '0'));
    if (minsEl) minsEl.textContent = toBanglaDigits(String(m).padStart(2, '0'));
    if (secsEl) secsEl.textContent = toBanglaDigits(String(s).padStart(2, '0'));
  }

  tick();
  setInterval(tick, 1000);
}

function downloadCalendarEvent() {
  if (!CONFIG.date) return;
  const cleanDate = CONFIG.date.replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Advik Annaprashan//BN',
    'BEGIN:VEVENT',
    `SUMMARY:${CONFIG.babyName}-র শুভ অন্নপ্রাশন`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    `LOCATION:${CONFIG.venue}`,
    `DESCRIPTION:পিতা: ${CONFIG.fatherName}, মাতা: ${CONFIG.motherName}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'annaprashan-advik-saha.ics';
  link.click();
  URL.revokeObjectURL(url);
}

function initOptionalAudioToggle(src) {
  const slot = document.getElementById('audio-control-slot');
  if (!slot) return;

  const audio = new Audio(src);
  audio.loop = true;
  let playing = false;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn-outline-gold btn-sm';
  btn.setAttribute('aria-pressed', 'false');
  btn.textContent = 'শাঁখ ও সুর: বন্ধ';

  btn.addEventListener('click', () => {
    if (playing) {
      audio.pause();
      playing = false;
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = 'শাঁখ ও সুর: বন্ধ';
    } else {
      audio.play().catch(() => {});
      playing = true;
      btn.setAttribute('aria-pressed', 'true');
      btn.textContent = 'শাঁখ ও সুর: চালু';
    }
  });

  slot.appendChild(btn);
}

/* ==========================================================================
   2. Procedural Ceremonial Audio ("Karpur Gauram" Melody + Tanpura & Bell)
   ========================================================================== */
const SacredAudio = {
  ctx: null,
  masterGain: null,
  shankhaEl: null,
  audioEl: null,
  enabled: false,      // Starts OFF; user taps button to turn ON
  mode: 'shankha',     // 'shankha' on front door -> 'karpur' after door opens
  isPlaying: false,
  pausedByBackground: false,
  melodyTimer: null,
  noteIndex: 0,

  // Traditional Karpur Gauram Karunavataram devotional melody (Hz, duration in sec)
  karpurGauramNotes: [
    // Karpura gauram karunavataram
    [329.63, 0.45], [329.63, 0.45], [349.23, 0.45], [392.0, 0.7], [329.63, 0.55],
    [293.66, 0.4], [329.63, 0.4], [349.23, 0.45], [329.63, 0.45], [293.66, 0.45], [261.63, 0.85],
    // Samsara saram bhujagendra haram
    [329.63, 0.45], [329.63, 0.45], [349.23, 0.45], [392.0, 0.55], [440.0, 0.55], [392.0, 0.75],
    [349.23, 0.4], [329.63, 0.4], [293.66, 0.45], [329.63, 0.45], [293.66, 0.45], [261.63, 0.9],
    // Sada vasantam hridayaravinde
    [392.0, 0.45], [392.0, 0.45], [440.0, 0.5], [392.0, 0.5], [349.23, 0.5], [329.63, 0.75],
    [293.66, 0.4], [329.63, 0.4], [349.23, 0.45], [392.0, 0.45], [329.63, 0.5], [293.66, 0.85],
    // Bhavam bhavani sahitam namami
    [329.63, 0.45], [349.23, 0.45], [392.0, 0.45], [440.0, 0.55], [392.0, 0.45], [349.23, 0.45], [329.63, 0.65],
    [293.66, 0.4], [329.63, 0.4], [349.23, 0.45], [329.63, 0.45], [293.66, 0.45], [261.63, 1.1]
  ],

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);
  },

  playBell(freq = 660, duration = 2.4) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    [1, 2.02, 3.01].forEach((mult, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * mult, now);
      gain.gain.setValueAtTime(0.07 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration / (idx + 1));
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration);
    });
  },

  playFluteNote(freq, dur) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.95);

    osc.connect(gain);
    harm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    harm.start(now);
    osc.stop(now + dur);
    harm.stop(now + dur);
  },

  scheduleNextNote() {
    if (!this.isPlaying) return;
    const [freq, dur] = this.karpurGauramNotes[this.noteIndex];
    if (this.noteIndex === 0) {
      this.playBell(659.25, 2.2);
    }
    this.playFluteNote(freq, dur);
    this.noteIndex = (this.noteIndex + 1) % this.karpurGauramNotes.length;
    this.melodyTimer = setTimeout(() => this.scheduleNextNote(), dur * 1000);
  },

  getShankhaEl() {
    if (!this.shankhaEl) {
      this.shankhaEl = document.getElementById('shankha-music');
      if (!this.shankhaEl && CONFIG.shankhaSrc) {
        this.shankhaEl = new Audio(CONFIG.shankhaSrc);
        this.shankhaEl.loop = true;
        this.shankhaEl.preload = 'auto';
      }
    }
    return this.shankhaEl;
  },

  bindShankhaUnlock() {
    if (this._unlockBound) return;
    this._unlockBound = true;
    const events = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'];
    const unlock = () => {
      if (this.mode !== 'shankha' || !this.enabled || document.hidden) return;
      const el = this.getShankhaEl();
      if (!el) return;
      el.volume = 0.5;
      el.play().then(() => {
        this.isPlaying = true;
        this.syncButtons();
        this.unbindShankhaUnlock();
      }).catch(() => {});
    };
    this._unlockHandler = unlock;
    this._unlockEvents = events;
    events.forEach((evt) => {
      window.addEventListener(evt, unlock, { capture: true, passive: true });
    });
  },

  unbindShankhaUnlock() {
    if (!this._unlockBound || !this._unlockHandler || !this._unlockEvents) return;
    this._unlockEvents.forEach((evt) => {
      window.removeEventListener(evt, this._unlockHandler, { capture: true });
    });
    this._unlockBound = false;
    this._unlockHandler = null;
    this._unlockEvents = null;
  },

  tryAutoplayOnLoad() {
    if (this.mode !== 'shankha' || document.hidden) {
      this.enabled = false;
      this.isPlaying = false;
      this.syncButtons();
      return;
    }
    const el = this.getShankhaEl();
    if (!el) {
      this.enabled = false;
      this.syncButtons();
      return;
    }
    el.volume = 0.5;
    const attempt = el.play();
    if (attempt && typeof attempt.then === 'function') {
      attempt.then(() => {
        this.enabled = true;
        this.isPlaying = true;
        this.syncButtons();
      }).catch(() => {
        this.enabled = false;
        this.isPlaying = false;
        this.syncButtons();
      });
    } else if (!el.paused) {
      this.enabled = true;
      this.isPlaying = true;
      this.syncButtons();
    } else {
      this.enabled = false;
      this.isPlaying = false;
      this.syncButtons();
    }
  },

  startShankhaLoop() {
    if (!this.enabled || this.mode !== 'shankha' || document.hidden) return;
    const el = this.getShankhaEl();
    if (!el) return;
    el.volume = 0.5;
    if (!el.paused) {
      this.isPlaying = true;
      this.syncButtons();
      this.unbindShankhaUnlock();
      return;
    }

    const attempt = el.play();
    if (attempt && typeof attempt.then === 'function') {
      attempt.then(() => {
        this.isPlaying = true;
        this.syncButtons();
        this.unbindShankhaUnlock();
      }).catch(() => {
        if (!this._canplayBound) {
          this._canplayBound = true;
          const retryPlay = () => {
            if (this.mode === 'shankha' && this.enabled && !document.hidden && el.paused) {
              el.play().then(() => {
                this.isPlaying = true;
                this.syncButtons();
                this.unbindShankhaUnlock();
              }).catch(() => {});
            }
          };
          el.addEventListener('canplay', retryPlay, { once: true });
          window.addEventListener('load', retryPlay, { once: true });
        }
        this.bindShankhaUnlock();
      });
    }
  },

  pauseForBackground() {
    this.pausedByBackground = true;
    this.isPlaying = false;
    const shankha = this.getShankhaEl();
    if (shankha && !shankha.paused) {
      shankha.pause();
    }
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    if (this.melodyTimer) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  },

  resumeFromBackground() {
    if (document.hidden || !this.enabled) return;
    this.pausedByBackground = false;
    if (this.mode === 'shankha') {
      this.startShankhaLoop();
    } else {
      this.startDrone();
    }
  },

  bindVisibilityHandlers() {
    if (this._visibilityBound) return;
    this._visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseForBackground();
      } else {
        this.resumeFromBackground();
      }
    });
    window.addEventListener('pagehide', () => this.pauseForBackground());
    window.addEventListener('pageshow', () => {
      if (!document.hidden) this.resumeFromBackground();
    });
  },

  stopShankha() {
    const el = this.getShankhaEl();
    if (el && !el.paused) {
      el.pause();
      el.currentTime = 0;
    }
  },

  switchToKarpurGauram() {
    this.mode = 'karpur';
    this.enabled = true;
    this.unbindShankhaUnlock();
    this.stopShankha();
    this.isPlaying = false;
    if (!document.hidden) {
      this.startDrone();
    }
    this.syncButtons();
  },

  startDrone() {
    if (document.hidden) return;
    const domAudio = document.getElementById('bg-music');
    if (domAudio) {
      this.audioEl = domAudio;
    } else if (CONFIG.audioSrc && !this.audioEl) {
      this.audioEl = new Audio(CONFIG.audioSrc);
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
    }

    if (this.audioEl) {
      this.audioEl.volume = 0.5;
      if (this.isPlaying && !this.audioEl.paused) return;
      this.isPlaying = true;
      const playPromise = this.audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          console.warn('Audio play blocked or failed:', err);
          this.startSynthFallback();
        });
      }
      return;
    }
    this.startSynthFallback();
  },

  startSynthFallback() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    if (!this.droneStarted) {
      this.droneStarted = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      filter.connect(this.masterGain);

      // Warm Sa-Pa-Sa tanpura drone (C3, G3, C4)
      [130.81, 196.0, 261.63].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx === 1 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        g.gain.value = idx === 2 ? 0.03 : 0.045;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });
    }

    this.isPlaying = true;
    this.noteIndex = 0;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.5);
    this.scheduleNextNote();
  },

  stop() {
    this.isPlaying = false;
    this.stopShankha();
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.melodyTimer) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stop();
    } else if (this.mode === 'shankha') {
      this.startShankhaLoop();
    } else {
      this.startDrone();
    }
    this.syncButtons();
  },

  syncButtons() {
    const curtainBtn = document.getElementById('curtain-sound-btn');
    const navBtn = document.getElementById('bg-sound-toggle');
    if (curtainBtn) {
      curtainBtn.setAttribute('aria-pressed', String(this.enabled));
      curtainBtn.textContent = this.enabled ? 'মঙ্গল ধ্বনি: চালু' : 'মঙ্গল ধ্বনি: বন্ধ';
    }
    if (navBtn) {
      navBtn.setAttribute('aria-pressed', String(this.enabled));
      navBtn.textContent = this.enabled ? 'সুর: চালু' : 'সুর: বন্ধ';
    }
  }
};

function initAudioControls() {
  const curtainBtn = document.getElementById('curtain-sound-btn');
  const navBtn = document.getElementById('bg-sound-toggle');
  if (curtainBtn) curtainBtn.addEventListener('click', () => SacredAudio.toggle());
  if (navBtn) navBtn.addEventListener('click', () => SacredAudio.toggle());
  SacredAudio.bindVisibilityHandlers();
  SacredAudio.syncButtons();
  SacredAudio.tryAutoplayOnLoad();
}

/* ==========================================================================
   3. 3D Laddu Bowl & Blessing Overlay on Front Page Ganesha Picture
   ========================================================================== */
function initCurtain3DGanesha() {
  const canvas = document.getElementById('curtain-3d-canvas');
  const wrap = document.getElementById('curtain-3d-wrap');
  const statusEl = document.getElementById('ganesha-status');
  if (!canvas || !wrap) return;

  if (typeof window.THREE === 'undefined') {
    canvas.hidden = true;
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.hidden = true;
    return;
  }

  if (!renderer || !renderer.getContext()) {
    canvas.hidden = true;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight, false);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, wrap.clientWidth / wrap.clientHeight, 0.1, 30);
  camera.position.set(0, 0.9, 4.8);
  camera.lookAt(0, 0.25, 0);

  scene.add(new THREE.AmbientLight(0xffe6b3, 1.0));
  const key = new THREE.DirectionalLight(0xffd073, 1.45);
  key.position.set(3, 5, 4);
  scene.add(key);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c560, metalness: 0.8, roughness: 0.22 });
  const ladduMat = new THREE.MeshStandardMaterial({ color: 0xff9900, roughness: 0.42 });

  // Flying Laddu Bowl
  const ladduBowl = new THREE.Group();
  const bowlMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.16, 22), goldMat);
  ladduBowl.add(bowlMesh);

  const laddus = [];
  const ladduCoords = [
    [0, 0.11, 0],
    [-0.11, 0.09, 0.07],
    [0.11, 0.09, 0.07],
    [0, 0.09, -0.11]
  ];
  ladduCoords.forEach(([lx, ly, lz]) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), ladduMat);
    l.position.set(lx, ly, lz);
    ladduBowl.add(l);
    laddus.push(l);
  });

  ladduBowl.position.set(2.4, 1.5, 0.3);
  scene.add(ladduBowl);

  // Floating Golden Blessing Sparkles around Ganesha's raised hand
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffdf7e, transparent: true, opacity: 0.0 });
  const sparkles = Array.from({ length: 10 }, (_, i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), sparkleMat);
    const a = (i / 10) * Math.PI * 2;
    s.userData = { angle: a, radius: 0.22 + (i % 3) * 0.1 };
    scene.add(s);
    return s;
  });

  const startTime = performance.now();

  function animate(now) {
    if (document.getElementById('mandap-curtain')?.classList.contains('is-opened')) return;
    requestAnimationFrame(animate);

    const t = REDUCED_MOTION ? 6.0 : ((now - startTime) / 1000) % 8.0;

    if (t < 1.5) {
      // Phase 1: Ganesha portrait arrives
      ladduBowl.position.set(2.5, 1.5, 0.3);
      laddus[0].visible = true;
      laddus[0].position.set(0, 0.11, 0);
      sparkleMat.opacity = 0;
    } else if (t < 3.4) {
      // Phase 2: Laddu bowl flies in near Ganesha's hand
      const p = Math.min(1, (t - 1.5) / 1.7);
      const ease = 1 - Math.pow(1 - p, 3);
      ladduBowl.position.x = 2.5 - 1.75 * ease;
      ladduBowl.position.y = 1.5 - 1.85 * ease + Math.sin(p * Math.PI) * 0.45;
      ladduBowl.position.z = 0.35;
      ladduBowl.rotation.y = p * 1.2;
    } else if (t < 5.0) {
      // Phase 3: Laddu floats up toward Ganesha
      ladduBowl.position.set(0.75, -0.35, 0.35);
      const p = (t - 3.4) / 1.6;
      if (p < 0.78) {
        laddus[0].visible = true;
        laddus[0].position.set(-0.75 * p, 0.11 + 0.72 * p, -0.1 * p);
      } else {
        laddus[0].visible = false;
      }
    } else {
      // Phase 4: Golden blessing sparkles radiate around Ganesha's raised hand
      ladduBowl.position.set(0.75, -0.35, 0.35);
      laddus[0].visible = false;
      const p = Math.min(1, (t - 5.0) / 0.8);
      sparkleMat.opacity = 0.85 * p * (0.75 + 0.25 * Math.sin(t * 6));
      sparkles.forEach((s) => {
        const { angle, radius } = s.userData;
        const r = radius * (0.6 + 0.6 * p);
        s.position.set(-0.42 + Math.cos(angle + t) * r, 0.32 + Math.sin(angle + t) * r, 0.4);
      });
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

/* ==========================================================================
   4. Temple-Door Entrance & Hanging Side Garlands (4 Left + 4 Right)
   ========================================================================== */
function buildMarigoldGarlandSVG(strandIdx = 0) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 36 900');
  svg.setAttribute('preserveAspectRatio', 'xMidYMin slice');
  svg.setAttribute('class', 'garland-svg');

  const thread = document.createElementNS(ns, 'line');
  thread.setAttribute('x1', '18');
  thread.setAttribute('y1', '0');
  thread.setAttribute('x2', '18');
  thread.setAttribute('y2', '900');
  thread.setAttribute('stroke', 'rgba(240, 197, 96, 0.72)');
  thread.setAttribute('stroke-width', '1.4');
  svg.appendChild(thread);

  // Alternate 2 clean flower types (Marigold & Crimson-Cream Blossom) with airy spacing
  let stepIndex = 0;
  for (let y = 22; y < 884; y += 40) {
    // Subtle small leaf pair only every 4th flower so it stays airy and never looks cluttered
    if (stepIndex % 4 === 0) {
      const leafL = document.createElementNS(ns, 'path');
      leafL.setAttribute('d', `M18,${y - 12} C10,${y - 11} 7,${y - 5} 11,${y - 2} C14,${y - 4} 16,${y - 8} 18,${y - 12}Z`);
      leafL.setAttribute('fill', '#2e6f40');
      const leafR = document.createElementNS(ns, 'path');
      leafR.setAttribute('d', `M18,${y - 12} C26,${y - 11} 29,${y - 5} 25,${y - 2} C22,${y - 4} 20,${y - 8} 18,${y - 12}Z`);
      leafR.setAttribute('fill', '#235932');
      svg.append(leafL, leafR);
    }

    const flowerGroup = document.createElementNS(ns, 'g');
    flowerGroup.setAttribute('transform', `translate(18, ${y})`);

    const useSecondType = (stepIndex + strandIdx) % 3 === 1;

    if (!useSecondType) {
      // Type 1: Crisp 8-petal Marigold (গাঁদা)
      const isDeepOrange = stepIndex % 2 === 0;
      const outerColor = isDeepOrange ? '#f5820d' : '#ffae2b';
      const innerColor = isDeepOrange ? '#ffb703' : '#ffd166';

      for (let p = 0; p < 8; p++) {
        const petal = document.createElementNS(ns, 'ellipse');
        petal.setAttribute('rx', '4.1');
        petal.setAttribute('ry', '10.5');
        petal.setAttribute('transform', `rotate(${p * 45})`);
        petal.setAttribute('fill', outerColor);
        petal.setAttribute('stroke', '#b84f04');
        petal.setAttribute('stroke-width', '0.45');
        flowerGroup.appendChild(petal);
      }

      const innerRing = document.createElementNS(ns, 'circle');
      innerRing.setAttribute('r', '5.6');
      innerRing.setAttribute('fill', innerColor);
      const core = document.createElementNS(ns, 'circle');
      core.setAttribute('r', '2.5');
      core.setAttribute('fill', '#9c3603');
      flowerGroup.append(innerRing, core);
    } else {
      // Type 2: Delicate 5-petal Crimson-Pink Blossom (জবা / মঙ্গল পুষ্প)
      for (let p = 0; p < 5; p++) {
        const petal = document.createElementNS(ns, 'ellipse');
        petal.setAttribute('cx', '0');
        petal.setAttribute('cy', '-6.2');
        petal.setAttribute('rx', '4.6');
        petal.setAttribute('ry', '6.8');
        petal.setAttribute('transform', `rotate(${p * 72})`);
        petal.setAttribute('fill', p % 2 === 0 ? '#e63956' : '#ff5c7a');
        petal.setAttribute('stroke', '#fff3d9');
        petal.setAttribute('stroke-width', '0.35');
        flowerGroup.appendChild(petal);
      }

      const core = document.createElementNS(ns, 'circle');
      core.setAttribute('r', '3.1');
      core.setAttribute('fill', '#ffd166');
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('r', '1.3');
      dot.setAttribute('fill', '#fff3d9');
      flowerGroup.append(core, dot);
    }

    // Small pearl/jasmine spacer bead between flowers
    const bud = document.createElementNS(ns, 'circle');
    bud.setAttribute('cx', '18');
    bud.setAttribute('cy', String(y + 20));
    bud.setAttribute('r', '2.6');
    bud.setAttribute('fill', '#fff3d9');
    bud.setAttribute('stroke', '#f0c560');
    bud.setAttribute('stroke-width', '0.6');

    svg.append(flowerGroup, bud);
    stepIndex += 1;
  }
  return svg;
}

function initSideGarlands() {
  const container = document.getElementById('side-garlands');
  if (!container) return;
  const strands = Array.from(container.querySelectorAll('.garland-strand'));
  strands.forEach((strand, idx) => {
    if (!strand.hasChildNodes()) {
      strand.appendChild(buildMarigoldGarlandSVG(idx));
    }
  });

  let motionAngle = 0;
  let targetMotionAngle = 0;
  const pushStates = strands.map(() => ({ x: 0, rot: 0, targetX: 0, targetRot: 0 }));

  function applyStrandTransform(strand, pushX = 0, pushRot = 0) {
    const totalRot = pushRot + motionAngle;
    const totalX = pushX + motionAngle * 1.3;
    strand.style.transform = `translate3d(${totalX.toFixed(1)}px, 0, 0) rotate(${totalRot.toFixed(1)}deg)`;
  }

  function updateRepelTargets(clientX, clientY) {
    if (REDUCED_MOTION) return;
    strands.forEach((strand, idx) => {
      const rect = strand.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const distX = Math.abs(clientX - centerX);
      if (distX < 95 && clientY >= 0 && clientY <= window.innerHeight) {
        const pushDir = clientX < centerX ? 1 : -1;
        const strength = (1 - distX / 95) * 18;
        pushStates[idx].targetX = pushDir * strength;
        pushStates[idx].targetRot = pushDir * -strength * 0.45;
      } else {
        pushStates[idx].targetX = 0;
        pushStates[idx].targetRot = 0;
      }
    });
  }

  function clearRepelTargets() {
    pushStates.forEach((s) => {
      s.targetX = 0;
      s.targetRot = 0;
    });
  }

  // Mark strands as live (remove entrance CSS transition) once drop-in finishes
  window.addEventListener('mandap:opened', () => {
    setTimeout(() => {
      strands.forEach((s) => s.classList.add('is-live'));
    }, 900);
  });

  // Smooth 60fps physics loop for Android, iPhone & Desktop
  if (!REDUCED_MOTION) {
    window.addEventListener('deviceorientation', (e) => {
      if (!container.classList.contains('is-active') || e.gamma === null) return;
      targetMotionAngle = Math.max(-12, Math.min(12, e.gamma * 0.32));
    });

    window.addEventListener('devicemotion', (e) => {
      if (!container.classList.contains('is-active') || !e.accelerationIncludingGravity) return;
      const ax = e.accelerationIncludingGravity.x || 0;
      if (Math.abs(ax) > 4.5) {
        targetMotionAngle = Math.max(-14, Math.min(14, ax * 1.4));
      }
    });

    function tickGarlandMotion() {
      if (container.classList.contains('is-active')) {
        motionAngle += (targetMotionAngle - motionAngle) * 0.14;
        targetMotionAngle *= 0.93;

        strands.forEach((s, idx) => {
          const st = pushStates[idx];
          st.x += (st.targetX - st.x) * 0.18;
          st.rot += (st.targetRot - st.rot) * 0.18;
          if (s.classList.contains('is-live')) {
            applyStrandTransform(s, st.x, st.rot);
          }
        });
      }
      requestAnimationFrame(tickGarlandMotion);
    }
    requestAnimationFrame(tickGarlandMotion);
  }

  window.addEventListener('pointermove', (e) => {
    if (!container.classList.contains('is-active')) return;
    updateRepelTargets(e.clientX, e.clientY);
  });

  window.addEventListener('touchstart', (e) => {
    if (!container.classList.contains('is-active') || !e.touches[0]) return;
    updateRepelTargets(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!container.classList.contains('is-active') || !e.touches[0]) return;
    updateRepelTargets(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('touchend', clearRepelTargets, { passive: true });
  window.addEventListener('touchcancel', clearRepelTargets, { passive: true });
}

function initMandapCurtain() {
  const curtain = document.getElementById('mandap-curtain');
  const openBtn = document.getElementById('open-mandap-btn');
  const sideGarlands = document.getElementById('side-garlands');
  if (!curtain || !openBtn) return;

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  function openCurtain() {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    SacredAudio.switchToKarpurGauram();
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().catch(() => {});
    }
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().catch(() => {});
    }

    if (REDUCED_MOTION) {
      curtain.classList.add('is-opened');
      if (sideGarlands) sideGarlands.classList.add('is-active');
      window.dispatchEvent(new CustomEvent('mandap:opened'));
      return;
    }

    curtain.classList.add('is-opening');
    setTimeout(() => {
      curtain.classList.add('is-opened');
      if (sideGarlands) sideGarlands.classList.add('is-active');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      window.dispatchEvent(new CustomEvent('mandap:opened'));
    }, 950);
  }

  openBtn.addEventListener('click', openCurtain);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !curtain.classList.contains('is-opened')) {
      openCurtain();
    }
  });
}

function initSmartScrollHint() {
  const btn = document.getElementById('smart-scroll-hint');
  const curtain = document.getElementById('mandap-curtain');
  if (!btn) return;

  let idleTimer = null;
  let morphTimer = null;
  let cycleTimer = null;
  let isOpened = curtain ? curtain.classList.contains('is-opened') : true;

  function isNearBottom() {
    const docHeight = document.documentElement.scrollHeight;
    return window.scrollY + window.innerHeight >= docHeight - 90;
  }

  function clearTimers() {
    clearTimeout(idleTimer);
    clearTimeout(morphTimer);
    clearTimeout(cycleTimer);
  }

  function hideHint() {
    clearTimeout(morphTimer);
    clearTimeout(cycleTimer);
    btn.classList.remove('is-visible', 'is-flower');
    setTimeout(() => {
      if (!btn.classList.contains('is-visible')) {
        btn.hidden = true;
      }
    }, 450);
  }

  function runCycle() {
    if (!isOpened || document.hidden || isNearBottom()) {
      hideHint();
      return;
    }
    btn.hidden = false;
    btn.classList.remove('is-flower');
    requestAnimationFrame(() => {
      btn.classList.add('is-visible');
    });

    // Show swipe-down icon for 3s, then spin as marigold flower for 5s, then repeat
    clearTimeout(morphTimer);
    clearTimeout(cycleTimer);
    morphTimer = setTimeout(() => {
      if (!btn.classList.contains('is-visible')) return;
      btn.classList.add('is-flower');
      cycleTimer = setTimeout(runCycle, 5000);
    }, 3000);
  }

  function resetIdleTimer() {
    clearTimers();
    hideHint();
    if (!isOpened || isNearBottom()) return;
    idleTimer = setTimeout(runCycle, 5000);
  }

  btn.addEventListener('click', () => {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const nextSec = sections.find((sec) => sec.getBoundingClientRect().top > 90);
    if (nextSec) {
      nextSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.75, behavior: 'smooth' });
    }
    resetIdleTimer();
  });

  window.addEventListener('scroll', resetIdleTimer, { passive: true });
  window.addEventListener('mandap:opened', () => {
    isOpened = true;
    resetIdleTimer();
  });

  if (isOpened) {
    resetIdleTimer();
  }
}

/* ==========================================================================
   3. Sticky Nav Active State
   ========================================================================== */
function initStickyNavObserver() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('is-active', isMatch);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* ==========================================================================
   4. Three.js 3D Brass Thala, Payesh Bowl, Silver Spoon & Shader Diya Flames
   ========================================================================== */
function initThreeThala() {
  const canvas = document.getElementById('thala-3d-canvas');
  const fallback = document.getElementById('thala-fallback');
  const container = document.getElementById('thala-canvas-container');
  if (!canvas || !container) return;

  function showFallback() {
    canvas.hidden = true;
    if (fallback) fallback.hidden = false;
  }

  if (typeof window.THREE === 'undefined') {
    showFallback();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    showFallback();
    return;
  }

  if (!renderer || !renderer.getContext()) {
    showFallback();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 50);
  camera.position.set(0, 3.6, 5.4);
  camera.lookAt(0, 0.2, 0);

  // Warm ceremonial lighting
  scene.add(new THREE.AmbientLight(0xffe8b5, 0.85));
  const keyLight = new THREE.DirectionalLight(0xffd27d, 1.35);
  keyLight.position.set(4, 7, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xf59a16, 0.75);
  rimLight.position.set(-4, 3, -4);
  scene.add(rimLight);

  const thalaGroup = new THREE.Group();
  scene.add(thalaGroup);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe3a83b,
    metalness: 0.78,
    roughness: 0.24
  });

  const deepBrassMat = new THREE.MeshStandardMaterial({
    color: 0xb97a19,
    metalness: 0.72,
    roughness: 0.34
  });

  // Brass Thala Base + Raised Rim
  const plateBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.9, 0.12, 48), brassMat);
  thalaGroup.add(plateBase);

  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.09, 16, 56), brassMat);
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.07;
  thalaGroup.add(plateRim);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.025, 12, 48), deepBrassMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.068;
  thalaGroup.add(innerRing);

  // Payesh Bowl
  const bowlMat = new THREE.MeshStandardMaterial({ color: 0xf0c560, metalness: 0.82, roughness: 0.2 });
  const bowlGeo = new THREE.CylinderGeometry(0.66, 0.44, 0.36, 36, 1, false);
  const bowl = new THREE.Mesh(bowlGeo, bowlMat);
  bowl.position.set(0, 0.24, 0);
  thalaGroup.add(bowl);

  const payeshMat = new THREE.MeshStandardMaterial({ color: 0xfff3d9, roughness: 0.55, metalness: 0.05 });
  const payesh = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.05, 32), payeshMat);
  payesh.position.set(0, 0.41, 0);
  thalaGroup.add(payesh);

  // Saffron & Cashew garnish on Payesh
  const saffronMat = new THREE.MeshStandardMaterial({ color: 0xf59a16, roughness: 0.5 });
  for (let i = 0; i < 4; i++) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), saffronMat);
    const angle = (i * Math.PI) / 2 + 0.4;
    nut.position.set(Math.cos(angle) * 0.18, 0.44, Math.sin(angle) * 0.18);
    thalaGroup.add(nut);
  }

  // Silver Spoon
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe8edf5, metalness: 0.9, roughness: 0.16 });
  const spoonGroup = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.95), silverMat);
  handle.position.set(0, 0, 0.45);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), silverMat);
  scoop.scale.set(1, 0.32, 1.35);
  spoonGroup.add(handle, scoop);
  spoonGroup.position.set(0.92, 0.12, 0.35);
  spoonGroup.rotation.y = -0.55;
  thalaGroup.add(spoonGroup);

  // GLSL Flame Shader
  const flameVertexShader = `
    uniform float uTime;
    uniform float uWindX;
    uniform float uWindZ;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float h = clamp(pos.y / 0.42, 0.0, 1.0);
      float flicker = sin(uTime * 11.0 + pos.y * 8.0) * 0.025 * h;
      pos.x += (uWindX * 0.22 + flicker) * h * h;
      pos.z += (uWindZ * 0.22 + cos(uTime * 9.0) * 0.02) * h * h;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const flameFragmentShader = `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      float core = 1.0 - smoothstep(0.0, 0.65, abs(vUv.x - 0.5) * 2.0);
      float tipFade = 1.0 - smoothstep(0.55, 1.0, vUv.y);
      vec3 outerColor = vec3(0.96, 0.45, 0.05);
      vec3 innerColor = vec3(1.0, 0.93, 0.58);
      vec3 col = mix(outerColor, innerColor, core * (1.0 - vUv.y * 0.4));
      float alpha = clamp(core * tipFade * 1.15, 0.0, 0.95);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  // Create 3 Diyas around the Thala
  const diyas = [];
  const diyaPositions = [
    [1.32, 0.14, -0.55],
    [-1.25, 0.14, -0.55],
    [0, 0.14, 1.38]
  ];

  const clayMat = new THREE.MeshStandardMaterial({ color: 0x9c4514, roughness: 0.62, metalness: 0.1 });
  const oilMat = new THREE.MeshStandardMaterial({ color: 0xf59a16, roughness: 0.2, metalness: 0.1 });

  diyaPositions.forEach(([x, y, z], idx) => {
    const diyaGroup = new THREE.Group();
    diyaGroup.position.set(x, y, z);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.14, 20), clayMat);
    const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 18), oilMat);
    oil.position.y = 0.06;

    const flameMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: idx * 1.7 },
        uWindX: { value: 0 },
        uWindZ: { value: 0 }
      },
      vertexShader: flameVertexShader,
      fragmentShader: flameFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const flameGeo = new THREE.ConeGeometry(0.08, 0.42, 16, 8);
    flameGeo.translate(0, 0.21, 0);
    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    flameMesh.position.y = 0.07;

    const light = new THREE.PointLight(0xffa938, 0.9, 3.2);
    light.position.y = 0.35;

    diyaGroup.add(cup, oil, flameMesh, light);
    diyaGroup.userData = { diyaIndex: idx };
    thalaGroup.add(diyaGroup);

    diyas.push({ group: diyaGroup, flame: flameMesh, flameMat, light, lit: true });
  });

  // Pointer Drag Rotation + Wind Bending (Diyas stay eternally lit)
  let isDragging = false;
  let prevPointerX = 0;
  let rotVelocity = 0;
  let targetWindX = 0;
  let targetWindZ = 0;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevPointerX = e.clientX;
  });

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetWindX = THREE.MathUtils.clamp(nx, -1, 1);
      targetWindZ = THREE.MathUtils.clamp(ny, -1, 1);
    }

    if (!isDragging) return;
    const dx = e.clientX - prevPointerX;
    prevPointerX = e.clientX;
    thalaGroup.rotation.y += dx * 0.012;
    rotVelocity = dx * 0.004;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  // Resize Handler
  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });

  // Animation Loop
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!isDragging) {
      if (!REDUCED_MOTION) {
        thalaGroup.rotation.y += 0.22 * dt + rotVelocity;
      } else {
        thalaGroup.rotation.y += rotVelocity;
      }
      rotVelocity *= 0.94;
    }

    diyas.forEach((d) => {
      d.flameMat.uniforms.uTime.value += dt;
      d.flameMat.uniforms.uWindX.value += (targetWindX - d.flameMat.uniforms.uWindX.value) * 0.1;
      d.flameMat.uniforms.uWindZ.value += (targetWindZ - d.flameMat.uniforms.uWindZ.value) * 0.1;
    });

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // 3D Flower Placement onto the Spinning Thala
  function create3DFlower(type) {
    const group = new THREE.Group();
    const palette = {
      marigold: { petal: 0xf59a16, center: 0xffd166 },
      hibiscus: { petal: 0xd91e41, center: 0xffd166 },
      lotus: { petal: 0xff8fab, center: 0xffd166 },
      marigold2: { petal: 0xffd166, center: 0xfff3d9 }
    };
    const colors = palette[type] || palette.marigold;
    const petalMat = new THREE.MeshStandardMaterial({ color: colors.petal, roughness: 0.48 });
    const centerMat = new THREE.MeshStandardMaterial({ color: colors.center, roughness: 0.38 });

    const petalCount = type === 'hibiscus' ? 5 : 8;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), petalMat);
      petal.scale.set(1.25, 0.45, 0.85);
      petal.position.set(Math.cos(a) * 0.085, 0.02, Math.sin(a) * 0.085);
      petal.rotation.y = -a;
      group.add(petal);
    }

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), centerMat);
    core.position.y = 0.04;
    group.add(core);
    return group;
  }

  const dropRaycaster = new THREE.Raycaster();
  const dropNdc = new THREE.Vector2();

  window.dropFlowerOnThala = (type, clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    if (
      clientX < rect.left || clientX > rect.right ||
      clientY < rect.top || clientY > rect.bottom
    ) {
      return false;
    }

    dropNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    dropNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    dropRaycaster.setFromCamera(dropNdc, camera);

    const hits = dropRaycaster.intersectObject(plateBase, false);
    let localPos;
    if (hits.length > 0) {
      localPos = thalaGroup.worldToLocal(hits[0].point.clone());
    } else {
      const angle = Math.random() * Math.PI * 2;
      localPos = new THREE.Vector3(Math.cos(angle) * 1.15, 0.09, Math.sin(angle) * 1.15);
    }

    // Keep flowers on the brass plate ring outside the payesh bowl
    const r = Math.hypot(localPos.x, localPos.z);
    const clampedR = Math.max(0.78, Math.min(1.72, r || 1.1));
    const theta = Math.atan2(localPos.z, localPos.x);

    const flower3D = create3DFlower(type);
    flower3D.position.set(Math.cos(theta) * clampedR, 0.085, Math.sin(theta) * clampedR);
    thalaGroup.add(flower3D);
    return true;
  };
}

/* ==========================================================================
   5. Falling Marigold Petals (Canvas 2D)
   ========================================================================== */
function initFallingPetals() {
  if (REDUCED_MOTION) return;
  const canvas = document.getElementById('petal-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const colors = ['#f59a16', '#f0c560', '#ffae34', '#d97706'];
  const petals = Array.from({ length: 18 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 4 + Math.random() * 5,
    vy: 0.45 + Math.random() * 0.8,
    vx: -0.3 + Math.random() * 0.6,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.03,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.015) * 0.3;
      p.rot += p.vRot;

      if (p.y > height + 16) {
        p.y = -12;
        p.x = Math.random() * width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

/* ==========================================================================
   6. Draggable Flowers & Parallax Tilt on Mandap Frames
   ========================================================================== */
function initDraggableFlowers() {
  const flowers = document.querySelectorAll('.drag-flower');
  const thalaContainer = document.getElementById('thala-canvas-container');

  function isOverThala(x, y) {
    if (!thalaContainer) return false;
    const rect = thalaContainer.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  flowers.forEach((flower) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;

    flower.addEventListener('pointerdown', (e) => {
      dragging = true;
      flower.classList.add('is-dragging');
      flower.setPointerCapture(e.pointerId);
      startX = e.clientX - offsetX;
      startY = e.clientY - offsetY;
    });

    flower.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      offsetX = e.clientX - startX;
      offsetY = e.clientY - startY;
      flower.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1.12)`;
      if (thalaContainer) {
        thalaContainer.classList.toggle('is-drop-target', isOverThala(e.clientX, e.clientY));
      }
    });

    flower.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      flower.classList.remove('is-dragging');
      if (thalaContainer) thalaContainer.classList.remove('is-drop-target');

      if (isOverThala(e.clientX, e.clientY) && typeof window.dropFlowerOnThala === 'function') {
        window.dropFlowerOnThala(flower.dataset.flower, e.clientX, e.clientY);
        offsetX = 0;
        offsetY = 0;
        flower.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
        flower.style.transform = 'translate(0px, 0px)';
        setTimeout(() => {
          flower.style.transition = '';
        }, 360);
      }
    });
  });
}

function initParallaxTilt() {
  if (REDUCED_MOTION || window.matchMedia('(pointer: coarse)').matches) return;
  const frames = document.querySelectorAll('[data-tilt]');
  frames.forEach((frame) => {
    frame.addEventListener('pointermove', (e) => {
      const rect = frame.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      frame.style.transform = `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg)`;
    });
    frame.addEventListener('pointerleave', () => {
      frame.style.transform = '';
    });
  });
}

/* ==========================================================================
   7. GSAP ScrollTrigger Animations
   ========================================================================== */
function initScrollAnimations() {
  if (REDUCED_MOTION || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Poem lines appear one by one
  gsap.from('.poem-line', {
    opacity: 0,
    y: 18,
    duration: 0.65,
    stagger: 0.18,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#kobita',
      start: 'top 76%',
      once: true
    }
  });

  // Event items reveal
  gsap.from('.event-item', {
    opacity: 0,
    y: 22,
    duration: 0.55,
    stagger: 0.12,
    scrollTrigger: {
      trigger: '#onusthan',
      start: 'top 78%',
      once: true
    }
  });

  // Family arches reveal
  gsap.from('.family-arch', {
    opacity: 0,
    scale: 0.94,
    duration: 0.55,
    stagger: 0.12,
    scrollTrigger: {
      trigger: '#poribar',
      start: 'top 78%',
      once: true
    }
  });

  // Bhagya tokens reveal
  gsap.from('.bhagya-token', {
    opacity: 0,
    y: 20,
    duration: 0.5,
    stagger: 0.1,
    scrollTrigger: {
      trigger: '#bhagya',
      start: 'top 80%',
      once: true
    }
  });
}

/* ==========================================================================
   8. ভাগ্য বাছাই (Bhagya Bachai Interactive Game)
   ========================================================================== */
function initBhagyaGame() {
  const tokens = document.querySelectorAll('.bhagya-token');
  const resultBox = document.getElementById('bhagya-result');
  if (!tokens.length || !resultBox) return;

  const blessings = {
    'বই': {
      title: 'বিদ্যা ও জ্ঞানের আশীর্বাদ!',
      text: `${CONFIG.babyName} বড় হয়ে জ্ঞানের আলোয় আলোকিত হোক, বইয়ের পাতায় খুঁজে পাক নতুন পৃথিবী।`
    },
    'কলম': {
      title: 'সৃজনশীলতার আশীর্বাদ!',
      text: `${CONFIG.babyName}-র হাতে কলম হয়ে উঠুক সত্য, সুন্দর ও সৃষ্টির মধুর প্রকাশ।`
    },
    'মুদ্রা': {
      title: 'সমৃদ্ধি ও সৌভাগ্যের আশীর্বাদ!',
      text: `${CONFIG.babyName}-র জীবন ভরে উঠুক সুখ, সমৃদ্ধি আর অফুরন্ত আনন্দে।`
    },
    'মাটি': {
      title: 'শিকড় ও মমতার আশীর্বাদ!',
      text: `${CONFIG.babyName} চিরকাল মাটির টানে, পরিবারের ভালোবাসায় ও বিনয়ে অনন্য হয়ে উঠুক।`
    }
  };

  tokens.forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.choice;
      const data = blessings[choice];
      if (!data) return;

      tokens.forEach((t) => t.classList.remove('is-selected'));
      btn.classList.add('is-selected');

      const title = document.createElement('p');
      title.className = 'bhagya-blessing-title';
      title.textContent = `${choice} — ${data.title}`;

      const body = document.createElement('p');
      body.className = 'bhagya-blessing-text';
      body.textContent = data.text;

      resultBox.replaceChildren(title, body);
    });
  });
}

/* ==========================================================================
   9. আশীর্বাদ (Direct Google Sheet Submission — No Local Storage)
   ========================================================================== */
function initBlessingsForm() {
  const form = document.getElementById('blessing-form');
  const statusEl = document.getElementById('blessing-status');
  const nameInput = document.getElementById('guest-name');
  const msgInput = document.getElementById('guest-message');
  if (!form || !nameInput || !msgInput) return;

  // Clear any previously stored local blessings
  try {
    localStorage.removeItem(CONFIG.storageKey);
  } catch {
    // Ignore storage errors
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    if (!name || !message) return;

    if (CONFIG.googleSheetWebhookUrl) {
      fetch(CONFIG.googleSheetWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ name, message, text: message })
      }).catch(() => {});
    }

    form.reset();
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = 'আপনার স্নেহের আশীর্বাদ সফলভাবে পাঠানো হয়েছে। ধন্যবাদ!';
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  hydrateConfigContent();
  initAudioControls();
  initCurtain3DGanesha();
  initSideGarlands();
  initMandapCurtain();
  initSmartScrollHint();
  initStickyNavObserver();
  initThreeThala();
  initFallingPetals();
  initDraggableFlowers();
  initParallaxTilt();
  initScrollAnimations();
  initBhagyaGame();
  initBlessingsForm();
});
