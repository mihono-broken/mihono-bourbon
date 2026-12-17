(function () {
  'use strict';

  var STORAGE_KEY_VOL = 'mb_bgm_vol';
  var DEFAULT_VOLUME = 35; // 0..100
  var BAR_COUNT = 24;
  var LOOKAHEAD_MS = 25;
  var SCHEDULE_AHEAD_SEC = 0.12;

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function loadStoredVolume() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY_VOL);
      if (raw !== null) {
        var parsed = Number(raw);
        if (Number.isFinite(parsed)) {
          return clamp(Math.round(parsed), 0, 100);
        }
      }
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
    return DEFAULT_VOLUME;
  }

  function saveStoredVolume(volPercent) {
    try {
      window.localStorage.setItem(STORAGE_KEY_VOL, String(clamp(Math.round(volPercent), 0, 100)));
    } catch (_) {
      // Ignore storage errors
    }
  }

  // ---------------------------------------------------------------------------
  // Track Definitions (64-step = 4-bar 16th-note musical loops)
  // ---------------------------------------------------------------------------
  var TRACKS = [
    {
      id: '01',
      code: 'TRK 01',
      title: 'G00 1st. F\u221E; OVERDRIVE',
      subtitle: 'Cyber Synthwave // 154 BPM \u00B7 F# Minor',
      bpm: 154,
      accentA: '#ff4fa3',
      accentB: '#5cf2eb',
      bars: [
        { root: 42, arp: [54, 57, 61, 66, 61, 57, 61, 66, 54, 57, 61, 66, 69, 66, 61, 57] }, // F#m
        { root: 38, arp: [50, 54, 57, 62, 57, 54, 57, 62, 50, 54, 57, 62, 66, 62, 57, 54] }, // D
        { root: 45, arp: [57, 61, 64, 69, 64, 61, 64, 69, 57, 61, 64, 69, 73, 69, 64, 61] }, // A
        { root: 40, arp: [52, 56, 59, 64, 59, 56, 59, 64, 52, 56, 59, 64, 68, 64, 59, 56] }  // E
      ],
      // 64-step lead melody (null = rest)
      lead: [
        73, null, null, 73, 76, null, 73, null, 69, null, 71, null, 73, null, null, null,
        74, null, null, 74, 78, null, 74, null, 73, null, 69, null, 66, null, null, null,
        76, null, null, 76, 81, null, 76, null, 73, null, 71, null, 73, null, 76, null,
        71, null, 73, null, 76, null, 71, null, 68, null, null, 71, 73, null, null, null
      ]
    },
    {
      id: '02',
      code: 'TRK 02',
      title: 'RITTO UPHILL IRON',
      subtitle: 'Training Groove // 130 BPM \u00B7 D Minor',
      bpm: 130,
      accentA: '#5cf2eb',
      accentB: '#a78bfa',
      bars: [
        { root: 38, chord: [50, 53, 57, 62] }, // Dm
        { root: 34, chord: [46, 50, 53, 58] }, // Bb
        { root: 36, chord: [48, 52, 55, 60] }, // C
        { root: 33, chord: [45, 48, 52, 57] }  // Am
      ],
      bassRhythm: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      chordSteps: [0, 3, 6, 10, 12],
      lead: [
        69, null, 69, null, 74, null, 72, null, 69, null, 65, null, 67, null, 69, null,
        70, null, 70, null, 74, null, 70, null, 69, null, 65, null, 62, null, null, null,
        72, null, 72, null, 76, null, 74, null, 72, null, 67, null, 69, null, 72, null,
        69, null, 67, null, 65, null, 64, null, 62, null, null, 65, 67, null, null, null
      ]
    },
    {
      id: '03',
      code: 'TRK 03',
      title: 'CODE: ICING LOUNGE',
      subtitle: 'Valentine Lo-Fi // 104 BPM \u00B7 Eb Major',
      bpm: 104,
      accentA: '#f3c16c',
      accentB: '#ff4fa3',
      bars: [
        { root: 36, chord: [48, 51, 55, 58, 62] }, // Cm9
        { root: 41, chord: [53, 56, 60, 63, 67] }, // Fm9
        { root: 34, chord: [46, 50, 56, 60, 65] }, // Bb9sus/13
        { root: 39, chord: [51, 55, 58, 62, 67] }  // Ebmaj9
      ],
      lead: [
        null, null, 74, null, null, null, 75, null, 79, null, null, null, 75, null, 74, null,
        null, null, 72, null, null, null, 75, null, 77, null, null, null, 75, null, null, null,
        null, null, 74, null, 75, null, 74, null, 70, null, null, null, 72, null, 74, null,
        75, null, null, null, 79, null, null, null, 75, null, null, null, null, null, null, null
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // Web Audio Synth Engine
  // ---------------------------------------------------------------------------
  var audioCtx = null;
  var masterGain = null;
  var compressor = null;
  var analyser = null;
  var noiseBuffer = null;
  var freqData = null;

  var isPlaying = false;
  var currentTrackIndex = 0;
  var currentStep = 0;
  var nextNoteTime = 0;
  var schedulerTimer = null;
  var volumePercent = loadStoredVolume();
  var isMuted = false;
  var lastNonZeroVol = volumePercent > 0 ? volumePercent : DEFAULT_VOLUME;

  // UI references
  var ui = null;
  var rafId = null;
  var barLevels = new Float32Array(BAR_COUNT);
  var peakLevels = new Float32Array(BAR_COUNT);
  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function ensureAudioContext() {
    if (audioCtx) {
      return audioCtx;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    audioCtx = new AudioCtx();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(getEffectiveGain(), audioCtx.currentTime);

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.18, audioCtx.currentTime);

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    freqData = new Uint8Array(analyser.frequencyBinCount);

    masterGain.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(audioCtx.destination);

    // Pre-generate 1 second of white noise for percussion
    var length = audioCtx.sampleRate;
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var output = noiseBuffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    return audioCtx;
  }

  function getEffectiveGain() {
    if (isMuted || volumePercent <= 0) {
      return 0.0001;
    }
    // Musical logarithmic-ish curve scaled so 100% is comfortable & clean
    var norm = volumePercent / 100;
    return Math.pow(norm, 1.35) * 0.78;
  }

  function applyGain(immediate) {
    if (!audioCtx || !masterGain) {
      return;
    }
    var now = audioCtx.currentTime;
    var target = isPlaying ? getEffectiveGain() : 0.0001;
    masterGain.gain.cancelScheduledValues(now);
    if (immediate) {
      masterGain.gain.setValueAtTime(target, now);
    } else {
      masterGain.gain.setTargetAtTime(target, now, 0.025);
    }
  }

  // --- Synth Voices ---

  function playKick(time, level, soft) {
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = 'sine';
    var startFreq = soft ? 112 : 148;
    var endFreq = soft ? 44 : 38;
    var decay = soft ? 0.16 : 0.21;

    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.07);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + decay + 0.02);
  }

  function playSnare(time, level, soft) {
    // Filtered noise burst
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = audioCtx.createBiquadFilter();
    filter.type = soft ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(soft ? 1600 : 1400, time);
    if (soft) {
      filter.Q.setValueAtTime(1.2, time);
    }

    var nGain = audioCtx.createGain();
    var dur = soft ? 0.09 : 0.14;
    nGain.gain.setValueAtTime(level * (soft ? 0.55 : 0.72), time);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(masterGain);
    src.start(time);
    src.stop(time + dur + 0.02);

    // Body tone
    var osc = audioCtx.createOscillator();
    var oGain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(soft ? 195 : 210, time);
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.06);

    oGain.gain.setValueAtTime(level * (soft ? 0.3 : 0.42), time);
    oGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);

    osc.connect(oGain);
    oGain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  function playHat(time, level, open, soft) {
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(soft ? 6200 : 7800, time);

    var gain = audioCtx.createGain();
    var dur = open ? (soft ? 0.13 : 0.18) : (soft ? 0.032 : 0.042);
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(time);
    src.stop(time + dur + 0.015);
  }

  function playBass(time, midi, dur, type, cutoff, level) {
    var osc = audioCtx.createOscillator();
    var filter = audioCtx.createBiquadFilter();
    var gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(type === 'sawtooth' ? 3.2 : 2.0, time);
    filter.frequency.setValueAtTime(cutoff * 2.1, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(140, cutoff), time + Math.min(dur, 0.14));

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function playArp(time, midi, dur, level) {
    var osc = audioCtx.createOscillator();
    var filter = audioCtx.createBiquadFilter();
    var gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(2.6, time);
    filter.frequency.setValueAtTime(3400, time);
    filter.frequency.exponentialRampToValueAtTime(720, time + dur);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function playLead(time, midi, dur, level, style) {
    var freq = midiToFreq(midi);
    var gain = audioCtx.createGain();
    var filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';

    if (style === 'bell') {
      // Warm Valentine sine-bell chime
      var carrier = audioCtx.createOscillator();
      var overtone = audioCtx.createOscillator();
      var overGain = audioCtx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, time);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, time);
      overGain.gain.setValueAtTime(level * 0.22, time);
      overGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur * 0.45, 0.25));

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      carrier.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(masterGain);

      carrier.start(time);
      overtone.start(time);
      carrier.stop(time + dur + 0.03);
      overtone.stop(time + dur + 0.03);
      return;
    }

    // Dual slightly detuned oscillators for cyber lead
    var osc1 = audioCtx.createOscillator();
    var osc2 = audioCtx.createOscillator();
    osc1.type = style === 'square' ? 'square' : 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.004, time);

    filter.frequency.setValueAtTime(style === 'square' ? 2400 : 3800, time);
    filter.frequency.exponentialRampToValueAtTime(1100, time + dur);
    filter.Q.setValueAtTime(1.5, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.012);
    gain.gain.setValueAtTime(level * 0.78, time + dur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.03);
    osc2.stop(time + dur + 0.03);
  }

  function playChord(time, notes, dur, style, level) {
    var perVoice = level / Math.max(1, notes.length);
    for (var i = 0; i < notes.length; i++) {
      var noteTime = style === 'epiano' ? time + i * 0.016 : time;
      var freq = midiToFreq(notes[i]);
      var osc = audioCtx.createOscillator();
      var filter = audioCtx.createBiquadFilter();
      var gain = audioCtx.createGain();

      if (style === 'epiano') {
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1900, noteTime);
        filter.frequency.exponentialRampToValueAtTime(620, noteTime + dur);

        gain.gain.setValueAtTime(0.0001, noteTime);
        gain.gain.linearRampToValueAtTime(perVoice * 1.15, noteTime + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + dur);

        // Subtle tine bell overtone
        var tine = audioCtx.createOscillator();
        var tineGain = audioCtx.createGain();
        tine.type = 'sine';
        tine.frequency.setValueAtTime(freq * 3, noteTime);
        tineGain.gain.setValueAtTime(perVoice * 0.18, noteTime);
        tineGain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.14);
        tine.connect(tineGain);
        tineGain.connect(masterGain);
        tine.start(noteTime);
        tine.stop(noteTime + 0.16);
      } else {
        // Pulsing cyber stab chord
        osc.type = 'sawtooth';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, noteTime);
        filter.frequency.exponentialRampToValueAtTime(520, noteTime + dur);
        filter.Q.setValueAtTime(1.8, noteTime);

        gain.gain.setValueAtTime(0.0001, noteTime);
        gain.gain.linearRampToValueAtTime(perVoice, noteTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + dur);
      }

      osc.frequency.setValueAtTime(freq, noteTime);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start(noteTime);
      osc.stop(noteTime + dur + 0.03);
    }
  }

  // --- Pattern Scheduler ---

  function scheduleStep(step, time) {
    var track = TRACKS[currentTrackIndex];
    var stepDur = 60 / track.bpm / 4;
    var barIdx = Math.floor(step / 16) % 4;
    var subStep = step % 16;
    var bar = track.bars[barIdx];

    if (currentTrackIndex === 0) {
      // Track 01: G00 1st. F∞; OVERDRIVE (154 BPM synthwave)
      if (subStep % 4 === 0 || (barIdx === 3 && subStep === 14)) {
        playKick(time, 0.52, false);
      }
      if (subStep === 4 || subStep === 12) {
        playSnare(time, 0.34, false);
      }
      if (subStep % 2 === 0) {
        var openHat = subStep === 2 || subStep === 10;
        playHat(time, openHat ? 0.14 : 0.085, openHat, false);
      } else if (subStep === 15) {
        playHat(time, 0.07, false, false);
      }

      // Driving octave sawtooth bass
      var bassNote = subStep % 2 === 0 ? bar.root : bar.root + 12;
      playBass(time, bassNote, stepDur * 0.85, 'sawtooth', 520, 0.28);

      // Driving 16th-note synthwave arpeggio
      var arpNote = bar.arp[subStep];
      if (arpNote) {
        playArp(time, arpNote, stepDur * 0.9, 0.13);
      }

      // Bright lead melody
      var lead0 = track.lead[step];
      if (lead0) {
        playLead(time, lead0, stepDur * 2.2, 0.16, 'saw');
      }
    } else if (currentTrackIndex === 1) {
      // Track 02: RITTO UPHILL IRON (130 BPM minor training groove)
      if (subStep === 0 || subStep === 6 || subStep === 8 || (barIdx % 2 === 1 && subStep === 14)) {
        playKick(time, 0.5, false);
      }
      if (subStep === 4 || subStep === 12) {
        playSnare(time, 0.34, false);
      }
      if (subStep % 2 === 0) {
        playHat(time, subStep % 4 === 2 ? 0.12 : 0.075, subStep === 14, false);
      }

      // Rhythmic square bass
      if (track.bassRhythm[subStep]) {
        var bNote = subStep === 10 || subStep === 14 ? bar.root + 12 : bar.root;
        playBass(time, bNote, stepDur * 1.15, 'square', 440, 0.24);
      }

      // Pulsing synth chords
      if (track.chordSteps.indexOf(subStep) !== -1) {
        playChord(time, bar.chord, stepDur * 1.8, 'stab', 0.26);
      }

      // Energetic minor lead motif
      var lead1 = track.lead[step];
      if (lead1) {
        playLead(time, lead1, stepDur * 1.7, 0.13, 'square');
      }
    } else {
      // Track 03: CODE: ICING LOUNGE (104 BPM Valentine lo-fi)
      if (subStep === 0 || subStep === 7 || subStep === 10) {
        playKick(time, 0.36, true);
      }
      if (subStep === 4 || subStep === 12) {
        playSnare(time, 0.2, true);
      }
      if (subStep % 2 === 0) {
        playHat(time, subStep % 4 === 2 ? 0.065 : 0.04, subStep === 10, true);
      }

      // Warm sub-bass pulse
      if (subStep === 0 || subStep === 10) {
        playBass(time, bar.root, stepDur * 4.5, 'sine', 260, 0.28);
      }

      // Warm Valentine lo-fi e-piano chords
      if (subStep === 0 || subStep === 10) {
        playChord(time, bar.chord, stepDur * (subStep === 0 ? 8.5 : 5.5), 'epiano', 0.34);
      }

      // Delicate sine-bell top line
      var lead2 = track.lead[step];
      if (lead2) {
        playLead(time, lead2, stepDur * 3.6, 0.14, 'bell');
      }
    }
  }

  function schedulerTick() {
    if (!isPlaying || !audioCtx) {
      return;
    }
    var track = TRACKS[currentTrackIndex];
    var stepDur = 60 / track.bpm / 4;

    while (nextNoteTime < audioCtx.currentTime + SCHEDULE_AHEAD_SEC) {
      scheduleStep(currentStep, nextNoteTime);
      nextNoteTime += stepDur;
      currentStep = (currentStep + 1) % 64;
    }
  }

  // ---------------------------------------------------------------------------
  // Transport & Public API
  // ---------------------------------------------------------------------------

  function play() {
    var ctx = ensureAudioContext();
    if (!ctx) {
      return false;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    if (!isPlaying) {
      isPlaying = true;
      nextNoteTime = ctx.currentTime + 0.04;
      applyGain(false);
      if (schedulerTimer) {
        window.clearInterval(schedulerTimer);
      }
      schedulerTimer = window.setInterval(schedulerTick, LOOKAHEAD_MS);
      schedulerTick();
      updateUI();
      startVisualizer();
    }
    return true;
  }

  function pause() {
    if (!isPlaying) {
      return;
    }
    isPlaying = false;
    if (schedulerTimer) {
      window.clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    applyGain(false);
    updateUI();
    // Let visualizer smoothly decay to idle bars, then stop RAF
    if (!prefersReducedMotion()) {
      startVisualizer();
    } else {
      drawVisualizerFrame(true);
    }
  }

  function toggle() {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
    return isPlaying;
  }

  function resolveTrackIndex(indexOrId) {
    if (typeof indexOrId === 'number' && Number.isFinite(indexOrId)) {
      var len = TRACKS.length;
      return ((Math.floor(indexOrId) % len) + len) % len;
    }
    if (typeof indexOrId === 'string') {
      var trimmed = indexOrId.trim().toLowerCase();
      for (var i = 0; i < TRACKS.length; i++) {
        if (
          TRACKS[i].id === trimmed ||
          TRACKS[i].title.toLowerCase() === trimmed ||
          String(i) === trimmed
        ) {
          return i;
        }
      }
    }
    return currentTrackIndex;
  }

  function selectTrack(indexOrId) {
    var nextIdx = resolveTrackIndex(indexOrId);
    currentTrackIndex = nextIdx;
    currentStep = 0;
    if (isPlaying && audioCtx) {
      nextNoteTime = audioCtx.currentTime + 0.04;
    }
    updateUI();
    if (!isPlaying || prefersReducedMotion()) {
      drawVisualizerFrame(true);
    }
    return currentTrackIndex;
  }

  function setVolume(val) {
    var clamped = clamp(Math.round(Number(val) || 0), 0, 100);
    volumePercent = clamped;
    if (clamped > 0) {
      isMuted = false;
      lastNonZeroVol = clamped;
    }
    saveStoredVolume(volumePercent);
    applyGain(false);
    updateUI();
  }

  function toggleMute() {
    if (isMuted || volumePercent === 0) {
      isMuted = false;
      if (volumePercent === 0) {
        volumePercent = lastNonZeroVol || DEFAULT_VOLUME;
        saveStoredVolume(volumePercent);
      }
    } else {
      isMuted = true;
    }
    applyGain(false);
    updateUI();
  }

  // Expose public API immediately
  window.MBBgm = {
    play: play,
    pause: pause,
    toggle: toggle,
    selectTrack: selectTrack
  };

  // ---------------------------------------------------------------------------
  // Canvas 24-Bar Spectrum Visualizer
  // ---------------------------------------------------------------------------

  function resizeCanvas() {
    if (!ui || !ui.canvas) {
      return;
    }
    var rect = ui.canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(120, Math.round(rect.width * dpr));
    var h = Math.max(28, Math.round(rect.height * dpr));
    if (ui.canvas.width !== w || ui.canvas.height !== h) {
      ui.canvas.width = w;
      ui.canvas.height = h;
    }
  }

  function getIdleBarHeight(index) {
    // Subtle symmetrical studio standby profile (0.09..0.22)
    var center = (BAR_COUNT - 1) / 2;
    var dist = Math.abs(index - center) / center;
    var wave = 0.05 * Math.sin(index * 0.85 + currentTrackIndex * 1.4);
    return clamp(0.18 - dist * 0.08 + wave, 0.08, 0.24);
  }

  function drawVisualizerFrame(forceStatic) {
    if (!ui || !ui.canvas || !ui.ctx2d) {
      return false;
    }
    resizeCanvas();
    var ctx = ui.ctx2d;
    var w = ui.canvas.width;
    var h = ui.canvas.height;
    var track = TRACKS[currentTrackIndex];
    var reduced = prefersReducedMotion();

    ctx.clearRect(0, 0, w, h);

    var liveData = false;
    if (isPlaying && analyser && freqData && !reduced && !forceStatic) {
      analyser.getByteFrequencyData(freqData);
      liveData = true;
    }

    var padX = Math.max(4, Math.round(w * 0.02));
    var padY = Math.max(3, Math.round(h * 0.1));
    var usableW = w - padX * 2;
    var usableH = h - padY * 2;
    var gap = Math.max(2, Math.round(usableW * 0.015));
    var barW = Math.max(2, (usableW - gap * (BAR_COUNT - 1)) / BAR_COUNT);

    var grad = ctx.createLinearGradient(0, h - padY, 0, padY);
    grad.addColorStop(0, track.accentA);
    grad.addColorStop(1, track.accentB);

    var stillMoving = false;
    var maxBin = freqData ? Math.min(freqData.length - 1, 78) : 64;

    for (var i = 0; i < BAR_COUNT; i++) {
      var target;
      if (liveData) {
        // Logarithmic-like bin spread across audible synth range
        var t0 = Math.pow(i / BAR_COUNT, 1.35);
        var t1 = Math.pow((i + 1) / BAR_COUNT, 1.35);
        var b0 = Math.max(1, Math.floor(t0 * maxBin));
        var b1 = Math.max(b0 + 1, Math.floor(t1 * maxBin));
        var sum = 0;
        for (var b = b0; b < b1; b++) {
          sum += freqData[b];
        }
        var avg = sum / (b1 - b0) / 255;
        target = clamp(0.08 + avg * 0.96, 0.08, 1);
      } else if (isPlaying && reduced) {
        // Subtle elevated static bars when playing under reduced motion
        target = clamp(getIdleBarHeight(i) * 2.1, 0.14, 0.48);
      } else {
        target = getIdleBarHeight(i);
      }

      if (forceStatic || reduced) {
        barLevels[i] = target;
        peakLevels[i] = target;
      } else {
        var ease = target > barLevels[i] ? 0.38 : 0.16;
        barLevels[i] += (target - barLevels[i]) * ease;
        if (Math.abs(target - barLevels[i]) > 0.006) {
          stillMoving = true;
        }
        if (barLevels[i] >= peakLevels[i]) {
          peakLevels[i] = barLevels[i];
        } else {
          peakLevels[i] = Math.max(barLevels[i], peakLevels[i] - 0.015);
          if (peakLevels[i] - barLevels[i] > 0.008) {
            stillMoving = true;
          }
        }
      }

      var barH = Math.max(2, Math.round(barLevels[i] * usableH));
      var x = padX + i * (barW + gap);
      var y = h - padY - barH;

      ctx.globalAlpha = isPlaying ? 0.92 : 0.36;
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, barW, barH);

      // Peak cap
      if (isPlaying && !reduced) {
        var capH = Math.max(2, Math.round(h * 0.05));
        var capY = Math.max(padY, h - padY - Math.round(peakLevels[i] * usableH) - capH);
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = '#f3f6fc';
        ctx.fillRect(x, capY, barW, capH);
      }
    }

    ctx.globalAlpha = 1;
    return isPlaying || stillMoving;
  }

  function startVisualizer() {
    if (rafId !== null) {
      return;
    }
    if (prefersReducedMotion()) {
      drawVisualizerFrame(true);
      return;
    }
    function loop() {
      var keepGoing = drawVisualizerFrame(false);
      if (keepGoing) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }
    rafId = window.requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------------------
  // DOM Rendering & UI Sync
  // ---------------------------------------------------------------------------

  var ICON_PLAY = '<svg class="bgm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
  var ICON_PAUSE = '<svg class="bgm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  var ICON_PREV = '<svg class="bgm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6l-8.5 6z"/></svg>';
  var ICON_NEXT = '<svg class="bgm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>';
  var ICON_VOL = '<svg class="bgm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
  var ICON_MUTE = '<svg class="bgm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>';

  function updateUI() {
    if (!ui) {
      return;
    }
    var track = TRACKS[currentTrackIndex];
    ui.deck.classList.toggle('is-playing', isPlaying);
    ui.deck.setAttribute('data-track', String(currentTrackIndex));

    ui.playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    ui.playBtn.setAttribute('aria-label', isPlaying ? 'Pause BGM' : 'Play BGM');
    ui.playBtn.innerHTML = isPlaying ? ICON_PAUSE : ICON_PLAY;

    ui.stateBadge.textContent = isPlaying ? 'LIVE' : 'STANDBY';
    ui.bpmBadge.textContent = track.bpm + ' BPM';
    ui.trackCode.textContent = track.code + ' // ' + track.id + ' OF 0' + TRACKS.length;
    ui.trackTitle.textContent = track.title;
    ui.trackSub.textContent = track.subtitle;

    var displayedVol = isMuted ? 0 : volumePercent;
    ui.slider.value = String(displayedVol);
    ui.volVal.textContent = displayedVol + '%';
    ui.muteBtn.innerHTML = displayedVol === 0 ? ICON_MUTE : ICON_VOL;
    ui.muteBtn.setAttribute('aria-label', displayedVol === 0 ? 'Unmute BGM' : 'Mute BGM');
    ui.muteBtn.setAttribute('aria-pressed', displayedVol === 0 ? 'true' : 'false');

    for (var i = 0; i < ui.pills.length; i++) {
      ui.pills[i].setAttribute('aria-pressed', i === currentTrackIndex ? 'true' : 'false');
    }
  }

  function mount(root) {
    if (root.dataset.bgmMounted === 'true') {
      return;
    }
    root.dataset.bgmMounted = 'true';

    var pillsHtml = TRACKS.map(function (t, idx) {
      return (
        '<button type="button" class="bgm-pill" data-bgm-track="' + idx + '" aria-pressed="' + (idx === 0 ? 'true' : 'false') + '">' +
          '<span class="bgm-pill-left">' +
            '<span class="bgm-pill-num">' + t.id + '</span>' +
            '<span class="bgm-pill-name">' + t.title + '</span>' +
          '</span>' +
          '<span class="bgm-pill-bpm">' + t.bpm + '</span>' +
        '</button>'
      );
    }).join('');

    root.innerHTML =
      '<section class="bgm-deck" data-track="0" aria-label="Procedural Cyber Synth BGM Player">' +
        '<div class="bgm-head">' +
          '<div class="bgm-brand">' +
            '<span class="bgm-led" aria-hidden="true"></span>' +
            '<span>AUDIO ENGINE // PROCEDURAL CYBER SYNTH BGM</span>' +
          '</div>' +
          '<div class="bgm-telemetry">' +
            '<span class="bgm-badge bgm-badge-bpm" data-bgm-bpm>154 BPM</span>' +
            '<span class="bgm-badge bgm-badge-state" data-bgm-state>STANDBY</span>' +
          '</div>' +
        '</div>' +
        '<div class="bgm-main">' +
          '<div class="bgm-transport" role="group" aria-label="Playback controls">' +
            '<button type="button" class="bgm-btn" data-bgm-prev aria-label="Previous track">' + ICON_PREV + '</button>' +
            '<button type="button" class="bgm-btn bgm-btn-play" data-bgm-play aria-pressed="false" aria-label="Play BGM">' + ICON_PLAY + '</button>' +
            '<button type="button" class="bgm-btn" data-bgm-next aria-label="Next track">' + ICON_NEXT + '</button>' +
          '</div>' +
          '<div class="bgm-display">' +
            '<div class="bgm-meta">' +
              '<span class="bgm-track-code" data-bgm-code>TRK 01 // 01 OF 03</span>' +
              '<span class="bgm-track-title" data-bgm-title></span>' +
              '<span class="bgm-track-sub" data-bgm-sub></span>' +
            '</div>' +
            '<div class="bgm-vis-wrap">' +
              '<canvas class="bgm-canvas" data-bgm-canvas aria-hidden="true"></canvas>' +
            '</div>' +
          '</div>' +
          '<div class="bgm-volume">' +
            '<button type="button" class="bgm-mute-btn" data-bgm-mute aria-label="Mute BGM" aria-pressed="false">' + ICON_VOL + '</button>' +
            '<input type="range" class="bgm-slider" data-bgm-vol min="0" max="100" step="1" value="' + volumePercent + '" aria-label="BGM volume">' +
            '<span class="bgm-vol-val" data-bgm-vol-val>' + volumePercent + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="bgm-tracks" role="group" aria-label="Track selector">' +
          pillsHtml +
        '</div>' +
      '</section>';

    var deck = root.querySelector('.bgm-deck');
    var canvas = root.querySelector('[data-bgm-canvas]');

    ui = {
      deck: deck,
      playBtn: root.querySelector('[data-bgm-play]'),
      prevBtn: root.querySelector('[data-bgm-prev]'),
      nextBtn: root.querySelector('[data-bgm-next]'),
      muteBtn: root.querySelector('[data-bgm-mute]'),
      slider: root.querySelector('[data-bgm-vol]'),
      volVal: root.querySelector('[data-bgm-vol-val]'),
      bpmBadge: root.querySelector('[data-bgm-bpm]'),
      stateBadge: root.querySelector('[data-bgm-state]'),
      trackCode: root.querySelector('[data-bgm-code]'),
      trackTitle: root.querySelector('[data-bgm-title]'),
      trackSub: root.querySelector('[data-bgm-sub]'),
      canvas: canvas,
      ctx2d: canvas ? canvas.getContext('2d') : null,
      pills: Array.prototype.slice.call(root.querySelectorAll('[data-bgm-track]'))
    };

    ui.playBtn.addEventListener('click', toggle);
    ui.prevBtn.addEventListener('click', function () {
      selectTrack(currentTrackIndex - 1);
    });
    ui.nextBtn.addEventListener('click', function () {
      selectTrack(currentTrackIndex + 1);
    });
    ui.muteBtn.addEventListener('click', toggleMute);
    ui.slider.addEventListener('input', function (e) {
      setVolume(e.target.value);
    });

    ui.pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var idx = Number(pill.getAttribute('data-bgm-track'));
        selectTrack(idx);
      });
    });

    window.addEventListener('resize', function () {
      if (!isPlaying || prefersReducedMotion()) {
        drawVisualizerFrame(true);
      }
    });

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', function () {
        if (prefersReducedMotion()) {
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
          drawVisualizerFrame(true);
        } else if (isPlaying) {
          startVisualizer();
        }
      });
    }

    updateUI();
    drawVisualizerFrame(true);
  }

  function init() {
    var root = document.getElementById('synth-bgm-root');
    if (root) {
      mount(root);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
