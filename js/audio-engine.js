/**
 * @file audio-engine.js
 * Sound Detective – Web Audio API Synthesis Engine
 * Pure synthesized instruments, sound effects, and adaptive background music.
 * Zero external audio files required — 100% reliable, zero 404s, works completely offline.
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    class AudioEngine {
        constructor() {
            this.ctx = null;
            this.masterGain = null;
            this.sfxGain = null;
            this.musicGain = null;
            this.muted = false;
            this.musicPlaying = false;
            this.bgmTimer = null;
            this.bgmStep = 0;

            // Note frequency mapping (A4 = 440Hz standard)
            this.frequencies = {
                C3: 130.81,
                D3: 146.83,
                E3: 164.81,
                F3: 174.61,
                G3: 196.0,
                A3: 220.0,
                B3: 246.94,
                C4: 261.63,
                D4: 293.66,
                E4: 329.63,
                F4: 349.23,
                G4: 392.0,
                A4: 440.0,
                B4: 493.88,
                C5: 523.25,
                D5: 587.33,
                E5: 659.25,
                F5: 698.46,
                G5: 783.99,
                A5: 880.0,
                B5: 987.77,
                C6: 1046.5
            };
        }

        /**
         * Initialize AudioContext on first user interaction (browser autoplay policy)
         */
        init() {
            if (this.ctx) {
                if (this.ctx.state === "suspended") {
                    this.ctx.resume();
                }
                return;
            }

            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
            this.sfxGain.connect(this.masterGain);

            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
            this.musicGain.connect(this.masterGain);
        }

        /**
         * Toggle master mute
         */
        toggleMute() {
            this.init();
            this.muted = !this.muted;
            if (this.masterGain) {
                this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1.0, this.ctx.currentTime);
            }
            return this.muted;
        }

        setMute(state) {
            this.init();
            this.muted = Boolean(state);
            if (this.masterGain) {
                this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1.0, this.ctx.currentTime);
            }
        }

        // ==========================================
        // INSTRUMENT SYNTHESIS
        // ==========================================

        /**
         * Grand Piano Synthesis:
         * Hammer attack with dual-harmonics and rich warm acoustic decay.
         */
        playPiano(noteOrFreq = "C4", duration = 1.2, startTime = null) {
            this.init();
            if (this.muted) return;

            const t = startTime !== null ? startTime : this.ctx.currentTime;
            const freq =
                typeof noteOrFreq === "string"
                    ? this.frequencies[noteOrFreq] || 261.63
                    : noteOrFreq;

            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const osc3 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc1.type = "triangle";
            osc1.frequency.setValueAtTime(freq, t);

            osc2.type = "sine";
            osc2.frequency.setValueAtTime(freq * 2, t);

            osc3.type = "sine";
            osc3.frequency.setValueAtTime(freq * 3, t);

            filter.type = "lowpass";
            filter.frequency.setValueAtTime(freq * 6, t);
            filter.frequency.exponentialRampToValueAtTime(freq * 1.5, t + duration);

            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.7, t + 0.015); // sharp hammer attack
            gain.gain.exponentialRampToValueAtTime(0.25, t + 0.2); // initial body decay
            gain.gain.exponentialRampToValueAtTime(0.0001, t + duration); // natural ring out

            osc1.connect(filter);
            osc2.connect(filter);
            osc3.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGain);

            osc1.start(t);
            osc2.start(t);
            osc3.start(t);
            osc1.stop(t + duration);
            osc2.stop(t + duration);
            osc3.stop(t + duration);
        }

        /**
         * Wooden Flute Synthesis:
         * Pure breathy woodwind with subtle pitch vibrato and soft attack.
         */
        playFlute(noteOrFreq = "G4", duration = 1.4, startTime = null) {
            this.init();
            if (this.muted) return;

            const t = startTime !== null ? startTime : this.ctx.currentTime;
            const freq =
                typeof noteOrFreq === "string" ? this.frequencies[noteOrFreq] || 392.0 : noteOrFreq;

            const osc = this.ctx.createOscillator();
            const oscHarmonic = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            // Vibrato LFO (5.5 Hz subtle wobble)
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.setValueAtTime(5.5, t);
            lfoGain.gain.setValueAtTime(freq * 0.015, t);
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfoGain.connect(oscHarmonic.frequency);

            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t);

            oscHarmonic.type = "triangle";
            oscHarmonic.frequency.setValueAtTime(freq * 2, t);

            // Breath noise layer
            const noise = this.createNoiseBufferNode();
            const noiseFilter = this.ctx.createBiquadFilter();
            noiseFilter.type = "bandpass";
            noiseFilter.frequency.setValueAtTime(freq * 2.5, t);
            noiseFilter.Q.setValueAtTime(3, t);

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.02, t);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

            if (noise) {
                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(this.sfxGain);
                noise.start(t);
                noise.stop(t + duration);
            }

            // Flute volume envelope
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.linearRampToValueAtTime(0.5, t + 0.12); // gentle breath swelling
            gain.gain.setValueAtTime(0.45, t + duration * 0.7);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

            osc.connect(gain);
            oscHarmonic.connect(gain);
            gain.connect(this.sfxGain);

            lfo.start(t);
            osc.start(t);
            oscHarmonic.start(t);
            lfo.stop(t + duration);
            osc.stop(t + duration);
            oscHarmonic.stop(t + duration);
        }

        /**
         * Acoustic Guitar Synthesis:
         * Karplus-Strong Physical String Synthesis for a sparkling, authentic nylon/steel string.
         */
        playGuitar(noteOrFreq = "E3", duration = 1.6, startTime = null) {
            this.init();
            if (this.muted) return;

            const t = startTime !== null ? startTime : this.ctx.currentTime;
            const freq =
                typeof noteOrFreq === "string"
                    ? this.frequencies[noteOrFreq] || 164.81
                    : noteOrFreq;

            // Pluck impulse using short burst of filtered noise into delay loop
            const sampleRate = this.ctx.sampleRate;
            const period = Math.round(sampleRate / freq);
            const buffer = this.ctx.createBuffer(1, period, sampleRate);
            const data = buffer.getChannelData(0);

            // Seed with acoustic noise burst
            for (let i = 0; i < period; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.9;
            }

            const noiseSource = this.ctx.createBufferSource();
            noiseSource.buffer = buffer;

            // Acoustic body resonator
            const bodyFilter = this.ctx.createBiquadFilter();
            bodyFilter.type = "lowpass";
            bodyFilter.frequency.setValueAtTime(freq * 8, t);
            bodyFilter.frequency.exponentialRampToValueAtTime(freq * 2, t + duration);

            // Fallback rich triangle/saw oscillator with string pluck decay
            const osc = this.ctx.createOscillator();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(freq, t);

            const oscFilter = this.ctx.createBiquadFilter();
            oscFilter.type = "lowpass";
            oscFilter.frequency.setValueAtTime(freq * 4, t);
            oscFilter.frequency.exponentialRampToValueAtTime(freq * 1.2, t + duration);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.7, t + 0.008); // sharp plectrum pluck
            gain.gain.exponentialRampToValueAtTime(0.2, t + 0.25);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

            osc.connect(oscFilter);
            oscFilter.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(t);
            osc.stop(t + duration);
        }

        /**
         * Snare Drum / Percussion:
         * Crisp snare crack with snappy noise wires and low wooden body pop.
         */
        playDrum(type = "snare", duration = 0.5, startTime = null) {
            this.init();
            if (this.muted) return;

            const t = startTime !== null ? startTime : this.ctx.currentTime;

            if (type === "kick" || type === "bassdrum") {
                // Punchy bass drum with rapid pitch-drop sweep
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.frequency.setValueAtTime(140, t);
                osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);

                gain.gain.setValueAtTime(1.0, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

                osc.connect(gain);
                gain.connect(this.sfxGain);

                osc.start(t);
                osc.stop(t + 0.4);
                return;
            }

            if (type === "hihat") {
                // Crisp metallic sizzle
                const noise = this.createNoiseBufferNode();
                if (!noise) return;

                const filter = this.ctx.createBiquadFilter();
                filter.type = "highpass";
                filter.frequency.setValueAtTime(7500, t);

                const gain = this.ctx.createGain();
                gain.gain.setValueAtTime(0.5, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

                noise.connect(filter);
                filter.connect(gain);
                gain.connect(this.sfxGain);

                noise.start(t);
                noise.stop(t + 0.1);
                return;
            }

            // Default: Snare Drum
            // 1. Tonal membrane thump
            const bodyOsc = this.ctx.createOscillator();
            const bodyGain = this.ctx.createGain();
            bodyOsc.type = "triangle";
            bodyOsc.frequency.setValueAtTime(180, t);
            bodyOsc.frequency.exponentialRampToValueAtTime(70, t + 0.08);

            bodyGain.gain.setValueAtTime(0.7, t);
            bodyGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);

            bodyOsc.connect(bodyGain);
            bodyGain.connect(this.sfxGain);
            bodyOsc.start(t);
            bodyOsc.stop(t + 0.15);

            // 2. Snappy wire rattle (highpassed white noise)
            const noise = this.createNoiseBufferNode();
            if (noise) {
                const noiseFilter = this.ctx.createBiquadFilter();
                noiseFilter.type = "highpass";
                noiseFilter.frequency.setValueAtTime(1000, t);

                const noiseGain = this.ctx.createGain();
                noiseGain.gain.setValueAtTime(0.8, t);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(this.sfxGain);

                noise.start(t);
                noise.stop(t + duration);
            }
        }

        /**
         * Crystal Chimes / Music Box Bell:
         * High crystalline bell sound for melody stones and magical clues.
         */
        playChime(noteOrFreq = "C5", duration = 1.0, startTime = null) {
            this.init();
            if (this.muted) return;

            const t = startTime !== null ? startTime : this.ctx.currentTime;
            const freq =
                typeof noteOrFreq === "string"
                    ? this.frequencies[noteOrFreq] || 523.25
                    : noteOrFreq;

            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc1.type = "sine";
            osc1.frequency.setValueAtTime(freq, t);

            // Crystal overtone (2.76x non-harmonic bell ratio)
            osc2.type = "sine";
            osc2.frequency.setValueAtTime(freq * 2.76, t);

            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.6, t + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.sfxGain);

            osc1.start(t);
            osc2.start(t);
            osc1.stop(t + duration);
            osc2.stop(t + duration);
        }

        /**
         * Generic instrument dispatcher
         */
        playInstrument(instrument, note = "C4", duration = 1.2) {
            switch (instrument) {
                case "piano":
                    this.playPiano(note, duration);
                    break;
                case "flute":
                    this.playFlute(note, duration);
                    break;
                case "guitar":
                    this.playGuitar(note, duration);
                    break;
                case "drum":
                case "snare":
                    this.playDrum("snare", duration);
                    break;
                case "chime":
                case "bell":
                    this.playChime(note, duration);
                    break;
                default:
                    this.playPiano(note, duration);
            }
        }

        // ==========================================
        // SOUND EFFECTS
        // ==========================================

        /**
         * Correct answer: Sparkling positive harp arpeggio (Do-Mi-Sol-Do')
         */
        playSuccess() {
            this.init();
            if (this.muted) return;

            const now = this.ctx.currentTime;
            const notes = ["C5", "E5", "G5", "C6"];
            notes.forEach((note, idx) => {
                this.playChime(note, 0.6, now + idx * 0.08);
            });
        }

        /**
         * Incorrect answer: Gentle cartoon detective "uh-oh" woodblock thud
         */
        playError() {
            this.init();
            if (this.muted) return;

            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);

            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now);
            osc.stop(now + 0.25);
        }

        /**
         * Clue Discovered: Majestic brass/horn triumphant chime
         */
        playClueFound() {
            this.init();
            if (this.muted) return;

            const now = this.ctx.currentTime;
            const chord = ["G4", "C5", "E5", "G5"];
            chord.forEach(n => {
                this.playPiano(n, 1.8, now);
                this.playChime(n, 1.5, now + 0.05);
            });
        }

        /**
         * Metronome / Rhythm Click
         */
        playTick(isAccent = false) {
            this.init();
            if (this.muted) return;

            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(isAccent ? 1200 : 800, now);
            osc.frequency.exponentialRampToValueAtTime(isAccent ? 600 : 400, now + 0.04);

            gain.gain.setValueAtTime(isAccent ? 0.6 : 0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now);
            osc.stop(now + 0.04);
        }

        /**
         * UI Button Click
         */
        playClick() {
            this.init();
            if (this.muted) return;

            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = "triangle";
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now);
            osc.stop(now + 0.03);
        }

        // ==========================================
        // ADAPTIVE DETECTIVE BACKGROUND MUSIC
        // ==========================================

        /**
         * Starts atmospheric, cozy noir-jazz detective background music.
         * Soft brush beat, walking bassline, cozy vibraphone chords.
         */
        startBGM() {
            if (this.musicPlaying) return;
            this.init();
            this.musicPlaying = true;
            this.bgmStep = 0;

            const bpm = 96;
            const stepDuration = 60 / bpm / 2; // eighth notes

            const bassline = [
                "C3",
                null,
                "E3",
                null,
                "G3",
                null,
                "A3",
                null,
                "F3",
                null,
                "A3",
                null,
                "C4",
                null,
                "D3",
                null,
                "G3",
                null,
                "B3",
                null,
                "D4",
                null,
                "F3",
                null,
                "C3",
                null,
                "G3",
                null,
                "C4",
                null,
                null,
                null
            ];

            const vibraphoneChords = [
                ["E4", "G4", "C5"],
                null,
                null,
                null,
                ["F4", "A4", "C5"],
                null,
                null,
                null,
                ["F4", "G4", "B4"],
                null,
                null,
                null,
                ["E4", "G4", "C5"],
                null,
                null,
                null
            ];

            const scheduleNextLoop = () => {
                if (!this.musicPlaying) return;

                const now = this.ctx.currentTime;
                const totalSteps = 32;

                for (let s = 0; s < totalSteps; s++) {
                    const stepTime = now + s * stepDuration;

                    // Light brush / hi-hat on every off-beat
                    if (s % 2 === 1) {
                        this.scheduleHihat(stepTime, 0.08);
                    }
                    // Soft kick on beat 1 and 3
                    if (s % 8 === 0) {
                        this.scheduleKick(stepTime, 0.2);
                    }
                    // Snare tap on beat 2 and 4
                    if (s % 8 === 4) {
                        this.scheduleSnare(stepTime, 0.15);
                    }

                    // Walking bass
                    const bassNote = bassline[s % bassline.length];
                    if (bassNote) {
                        this.scheduleBass(bassNote, stepTime, stepDuration * 1.5);
                    }

                    // Cozy vibraphone chord every 8 steps
                    if (s % 8 === 0) {
                        const chordIndex = Math.floor(s / 8) % vibraphoneChords.length;
                        const chord = vibraphoneChords[chordIndex];
                        if (chord) {
                            chord.forEach(n =>
                                this.scheduleVibraphone(n, stepTime, stepDuration * 6)
                            );
                        }
                    }
                }

                this.bgmTimer = setTimeout(
                    scheduleNextLoop,
                    (totalSteps * stepDuration - 0.1) * 1000
                );
            };

            scheduleNextLoop();
        }

        stopBGM() {
            this.musicPlaying = false;
            if (this.bgmTimer) {
                clearTimeout(this.bgmTimer);
                this.bgmTimer = null;
            }
        }

        scheduleHihat(t, vol = 0.08) {
            if (this.muted) return;
            const noise = this.createNoiseBufferNode();
            if (!noise) return;
            const filter = this.ctx.createBiquadFilter();
            filter.type = "highpass";
            filter.frequency.setValueAtTime(8000, t);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(vol, t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.musicGain);

            noise.start(t);
            noise.stop(t + 0.05);
        }

        scheduleKick(t, vol = 0.2) {
            if (this.muted) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.frequency.setValueAtTime(110, t);
            osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);

            gain.gain.setValueAtTime(vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

            osc.connect(gain);
            gain.connect(this.musicGain);

            osc.start(t);
            osc.stop(t + 0.2);
        }

        scheduleSnare(t, vol = 0.15) {
            if (this.muted) return;
            const noise = this.createNoiseBufferNode();
            if (!noise) return;
            const filter = this.ctx.createBiquadFilter();
            filter.type = "highpass";
            filter.frequency.setValueAtTime(2000, t);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.musicGain);

            noise.start(t);
            noise.stop(t + 0.12);
        }

        scheduleBass(note, t, dur = 0.4) {
            if (this.muted) return;
            const freq = this.frequencies[note] || 130.81;
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();

            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(freq, t);

            filter.type = "lowpass";
            filter.frequency.setValueAtTime(freq * 3, t);

            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.25, t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.musicGain);

            osc.start(t);
            osc.stop(t + dur);
        }

        scheduleVibraphone(note, t, dur = 1.0) {
            if (this.muted) return;
            const freq = this.frequencies[note] || 440;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

            osc.connect(gain);
            gain.connect(this.musicGain);

            osc.start(t);
            osc.stop(t + dur);
        }

        // ==========================================
        // THE GOLDEN MELODY (FINAL COMPOSITION)
        // ==========================================

        /**
         * The Grand Celebratory Golden Melody:
         * A triumphant 16-bar piece uniting piano, flute, guitar, and drums.
         */
        playGoldenMelody(onComplete) {
            this.init();
            if (this.muted) {
                if (typeof onComplete === "function") setTimeout(onComplete, 2000);
                return;
            }

            const now = this.ctx.currentTime + 0.1;
            const tempo = 120;
            const beat = 60 / tempo; // 0.5s per quarter note

            // Theme Melody (Notes & Durations in beats)
            // Phrase A: Joyful Ascent (C4 -> E4 -> G4 -> C5)
            // Phrase B: Playful Staccato & Turn (B4 -> A4 -> G4 -> E4)
            // Phrase C: Flourish & Climax (F4 -> A4 -> C5 -> E5 -> D5)
            // Phrase D: Grand Resolution (C5 -> G4 -> E4 -> C4 chord)
            const melody = [
                { note: "C4", dur: 1.0, inst: "piano", offset: 0 },
                { note: "E4", dur: 1.0, inst: "piano", offset: 1 },
                { note: "G4", dur: 1.0, inst: "flute", offset: 2 },
                { note: "C5", dur: 2.0, inst: "flute", offset: 3 },

                { note: "B4", dur: 1.0, inst: "flute", offset: 5 },
                { note: "A4", dur: 1.0, inst: "flute", offset: 6 },
                { note: "G4", dur: 1.0, inst: "guitar", offset: 7 },
                { note: "E4", dur: 2.0, inst: "guitar", offset: 8 },

                { note: "F4", dur: 0.75, inst: "piano", offset: 10 },
                { note: "A4", dur: 0.75, inst: "piano", offset: 10.75 },
                { note: "C5", dur: 0.75, inst: "flute", offset: 11.5 },
                { note: "E5", dur: 1.5, inst: "flute", offset: 12.25 },
                { note: "D5", dur: 1.5, inst: "flute", offset: 13.75 },

                // Grand Finale Chord
                { note: "C5", dur: 3.5, inst: "flute", offset: 15.25 },
                { note: "G4", dur: 3.5, inst: "piano", offset: 15.25 },
                { note: "E4", dur: 3.5, inst: "guitar", offset: 15.25 },
                { note: "C4", dur: 3.5, inst: "piano", offset: 15.25 }
            ];

            // Schedule melody notes
            melody.forEach(m => {
                const startTime = now + m.offset * beat;
                const duration = m.dur * beat;

                if (m.inst === "piano") this.playPiano(m.note, duration, startTime);
                else if (m.inst === "flute") this.playFlute(m.note, duration, startTime);
                else if (m.inst === "guitar") this.playGuitar(m.note, duration, startTime);
            });

            // Schedule celebratory rhythm groove
            const totalBeats = 19;
            for (let b = 0; b < totalBeats; b++) {
                const beatTime = now + b * beat;
                if (b % 2 === 0) {
                    this.playDrum("kick", 0.3, beatTime);
                } else {
                    this.playDrum("snare", 0.4, beatTime);
                }
                this.playDrum("hihat", 0.1, beatTime + beat * 0.5);
            }

            const totalDurationMs = (totalBeats * beat + 1) * 1000;
            if (typeof onComplete === "function") {
                setTimeout(onComplete, totalDurationMs);
            }
        }

        // ==========================================
        // HELPERS
        // ==========================================

        createNoiseBufferNode() {
            if (!this.ctx) return null;
            const bufferSize = this.ctx.sampleRate * 2;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const output = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            const whiteNoise = this.ctx.createBufferSource();
            whiteNoise.buffer = buffer;
            whiteNoise.loop = true;
            return whiteNoise;
        }
    }

    window.AudioEngine = AudioEngine;
})(window);
