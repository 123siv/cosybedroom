/**
 * Synthesized Procedural Audio Manager using Web Audio API
 * Generates all sound effects in real time without external audio files.
 */
export class SoundFXManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.fanOsc = null;
    this.fanGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.fanGain) {
      this.fanGain.gain.setValueAtTime(this.isMuted ? 0 : 0.04, this.ctx?.currentTime || 0);
    }
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(this.isMuted ? 0 : (this.isMusicPlaying ? 0.16 : 0), this.ctx?.currentTime || 0);
    }
    return this.isMuted;
  }

  // Cozy Lo-Fi / Chill Beats generator for the Sound Speaker
  startSpeakerMusic() {
    if (!this.ctx) this.init();
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    // Master music gain node with smooth fade-in
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.musicGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.16, this.ctx.currentTime + 0.8);
    this.musicGain.connect(this.ctx.destination);

    // Warm Lowpass Filter for analog acoustic speaker tone
    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.setValueAtTime(1800, this.ctx.currentTime);
    this.musicFilter.connect(this.musicGain);

    this.musicStep = 0;

    // Warm Lo-Fi Chord Progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    const chords = [
      { bass: 87.31, notes: [174.61, 220.00, 261.63, 329.63] }, // F3, A3, C4, E4
      { bass: 82.41, notes: [164.81, 196.00, 246.94, 293.66] }, // E3, G3, B3, D4
      { bass: 73.42, notes: [146.83, 174.61, 220.00, 261.63] }, // D3, F3, A3, C4
      { bass: 65.41, notes: [130.81, 164.81, 196.00, 246.94] }  // C3, E3, G3, B3
    ];

    const playNote = (freq, time, duration, gainVal, type = 'sine') => {
      if (!this.isMusicPlaying || !this.ctx) return;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);

      noteGain.gain.setValueAtTime(0.0001, time);
      noteGain.gain.linearRampToValueAtTime(gainVal, time + 0.03);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(noteGain);
      noteGain.connect(this.musicFilter);

      osc.start(time);
      osc.stop(time + duration + 0.05);
    };

    const playDrum = (time, type) => {
      if (!this.isMusicPlaying || !this.ctx) return;
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.frequency.setValueAtTime(115, time);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.14);
        g.gain.setValueAtTime(0.32, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + 0.18);
      } else if (type === 'hat') {
        const bufSize = Math.floor(this.ctx.sampleRate * 0.035);
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const f = this.ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.setValueAtTime(7000, time);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.05, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
        src.connect(f);
        f.connect(g);
        g.connect(this.musicGain);
        src.start(time);
      }
    };

    const stepInterval = 0.48; // 62.5 BPM relaxed groove
    const loop = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chordIdx = Math.floor((this.musicStep / 8) % chords.length);
      const beatInChord = this.musicStep % 8;
      const chord = chords[chordIdx];

      // Bass note
      if (beatInChord === 0) {
        playNote(chord.bass, now, 1.6, 0.22, 'triangle');
        playDrum(now, 'kick');
      } else if (beatInChord === 4) {
        playDrum(now, 'kick');
      }

      // Gentle hi-hat on every 2 beats
      if (beatInChord % 2 === 0) {
        playDrum(now, 'hat');
      }

      // Melodic Rhodes-like electric piano arpeggios
      if (beatInChord === 0 || beatInChord === 2 || beatInChord === 3 || beatInChord === 5 || beatInChord === 6) {
        const noteIdx = (beatInChord * 2) % chord.notes.length;
        const freq = chord.notes[noteIdx];
        playNote(freq, now, 0.95, 0.11, 'sine');
        playNote(freq * 2, now, 0.5, 0.02, 'sine');
      }

      this.musicStep++;
      this.musicTimer = setTimeout(loop, stepInterval * 1000);
    };

    loop();
  }

  stopSpeakerMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      setTimeout(() => {
        if (!this.isMusicPlaying && this.musicGain) {
          try { this.musicGain.disconnect(); } catch (e) {}
          this.musicGain = null;
        }
      }, 550);
    }
  }

  toggleSpeakerMusic() {
    if (this.isMusicPlaying) {
      this.stopSpeakerMusic();
      return false;
    } else {
      this.startSpeakerMusic();
      return true;
    }
  }

  // Crisp, tactile paper page turn rustle
  playPageTurn() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.18;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.42));
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + 0.16);
    filter.Q.setValueAtTime(1.8, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    whiteNoise.start(now);
  }

  // Subtle oscillating retro fan hum
  setFanSpeed(speedRatio) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (speedRatio > 0.05) {
      if (!this.fanOsc) {
        this.fanOsc = this.ctx.createOscillator();
        this.fanGain = this.ctx.createGain();
        this.fanFilter = this.ctx.createBiquadFilter();

        this.fanOsc.type = 'sawtooth';
        this.fanOsc.frequency.setValueAtTime(45, now);

        this.fanFilter.type = 'lowpass';
        this.fanFilter.frequency.setValueAtTime(120, now);

        this.fanGain.gain.setValueAtTime(0, now);

        this.fanOsc.connect(this.fanFilter);
        this.fanFilter.connect(this.fanGain);
        this.fanGain.connect(this.ctx.destination);
        this.fanOsc.start(now);
      }

      const targetGain = this.isMuted ? 0 : 0.035 * speedRatio;
      this.fanGain.gain.setTargetAtTime(targetGain, now, 0.2);
      this.fanOsc.frequency.setTargetAtTime(35 + speedRatio * 35, now, 0.3);
    } else if (this.fanGain) {
      this.fanGain.gain.setTargetAtTime(0, now, 0.2);
    }
  }

  // Tactile switch click
  playSwitchClick(isOn) {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isOn ? 1150 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.04);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Metallic desk lamp toggle click
  playLampClick() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(1750, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.035);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Soft cloth rustle when selecting clothes
  playClothRustle() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.22;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  // Soft wood floor tap footstep
  playFootstep() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  // Futuristic tactile click / trigger shot for Gaming Joystick
  playJoystickClick() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // Soft hydraulic swivel sound for Gaming Chair
  playChairSwivel() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.45);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  // Soft crystal bell chime when checking the live wall clock
  playClockChime() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.12, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.60);
    });
  }

  // Modern electronic dual-tone beep for AC remote/power
  playAcBeep(isOn = true) {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    if (isOn) {
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.setValueAtTime(1600, now + 0.08);
    } else {
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.setValueAtTime(950, now + 0.08);
    }

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  // Soft fabric rustle & cushion compression when lounging on couch
  playCouchSettle() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  // Natural wood wardrobe door creak / soft magnetic latch click
  playCupboardDoor(isOpen = true) {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    if (isOpen) {
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(240, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    } else {
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + (isOpen ? 0.36 : 0.19));
  }

  // Smooth fabric curtain slide / window sash latch sound
  playCurtainSlide(isOpen = true) {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    if (isOpen) {
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(480, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.38);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    } else {
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.28);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + (isOpen ? 0.40 : 0.30));
  }

  // Wooden desk/nightstand drawer gliding pull-out & push-in sound
  playDrawerSlide(isOpen = true) {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    if (isOpen) {
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.linearRampToValueAtTime(180, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.32);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    } else {
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.22);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + (isOpen ? 0.34 : 0.24));
  }

  // Crisp parchment paper note unfolding / handling rustle
  playPaperRustle() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.linearRampToValueAtTime(860, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.24);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Fender Telecaster Electric Guitar warm chord strum
  playGuitarStrum() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Emaj9 guitar chord: E2, B2, E3, G#3, B3, D#4, F#4
    const stringFreqs = [82.41, 123.47, 164.81, 207.65, 246.94, 311.13, 369.99];

    stringFreqs.forEach((freq, idx) => {
      const stringTime = now + (idx * 0.028); // Strum delay across strings
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Electric guitar pickup harmonic character
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, stringTime);

      // Lowpass filter per string to give warm tube amp tone
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, stringTime);
      filter.frequency.exponentialRampToValueAtTime(350, stringTime + 1.8);

      gain.gain.setValueAtTime(0.0001, stringTime);
      gain.gain.linearRampToValueAtTime(0.08, stringTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, stringTime + 2.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(stringTime);
      osc.stop(stringTime + 2.3);
    });
  }
}

export const soundManager = new SoundFXManager();
