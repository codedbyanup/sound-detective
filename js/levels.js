/**
 * @file levels.js
 * Sound Detective – Five Interactive Musical Level Controllers
 * Handles gameplay logic, user interactions, audio playback, scoring, and level completion.
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    class LevelManager {
        constructor(audio, state, ui) {
            this.audio = audio;
            this.state = state;
            this.ui = ui;

            this.currentRound = 0;
            this.activeLevelData = null;
            this.playerSequence = [];
            this.isDemonstrating = false;
            this.rhythmInterval = null;
            this.rhythmHits = [];
            this.rhythmStep = 0;
        }

        // ==========================================
        // LEVEL 1: THE MISSING INSTRUMENT
        // ==========================================

        setupLevel1(container) {
            const data = LevelData[1];
            this.activeLevelData = data;
            this.currentRound = 0;

            this.renderLevel1Round(container);
        }

        renderLevel1Round(container) {
            const round = this.activeLevelData.rounds[this.currentRound];
            const totalRounds = this.activeLevelData.rounds.length;

            container.innerHTML = `
                <div class="level-header-card">
                    <div class="level-meta">
                        <span class="badge">Case 1 of 5</span>
                        <span class="round-counter">Clue Progress: ${this.currentRound + 1} / ${totalRounds}</span>
                    </div>
                    <h2 class="level-title">${this.activeLevelData.title}</h2>
                    <p class="level-story-text">${this.activeLevelData.story}</p>
                </div>

                <div class="investigation-chamber">
                    <div class="sound-station">
                        <div class="gramophone-box">
                            <div class="sound-waves" id="soundWaves">
                                <span class="wave"></span><span class="wave"></span><span class="wave"></span><span class="wave"></span>
                            </div>
                            <button id="btnReplaySound" class="btn btn-primary btn-large btn-pulse">
                                <span class="icon">🔊</span> Listen to Mystery Sound
                            </button>
                        </div>
                        <div class="detective-speech" id="hintBubble">
                            <p id="detectiveSpeechText">"Hark! Listen carefully to the timbre. Is it struck, blown, or plucked?"</p>
                        </div>
                    </div>

                    <div class="instrument-grid">
                        ${round.choices
                            .map(
                                c => `
                            <button class="instrument-card" data-id="${c.id}">
                                <div class="card-icon">${DetectiveArt.getInstrumentIcon(c.id, 90)}</div>
                                <div class="card-name">${c.name}</div>
                            </button>
                        `
                            )
                            .join("")}
                    </div>

                    <div class="chamber-actions">
                        <button id="btnHint" class="btn btn-secondary">
                            <span class="icon">💡</span> Request Detective Hint
                        </button>
                    </div>
                </div>
            `;

            // Bind Event Listeners
            const btnReplay = container.querySelector("#btnReplaySound");
            btnReplay.addEventListener("click", () => this.playLevel1Sound(round));

            const btnHint = container.querySelector("#btnHint");
            btnHint.addEventListener("click", () => {
                const bubble = container.querySelector("#detectiveSpeechText");
                bubble.textContent = `Detective Hint: ${round.hintText}`;
                this.state.hintsUsed += 1;
                this.ui.updateHUD();
            });

            const cards = container.querySelectorAll(".instrument-card");
            cards.forEach(card => {
                card.addEventListener("click", () => {
                    const chosenId = card.getAttribute("data-id");
                    this.handleLevel1Guess(chosenId, round, card, container);
                });
            });

            // Automatically play mystery sound after short delay on entering round
            setTimeout(() => this.playLevel1Sound(round), 600);
        }

        playLevel1Sound(round) {
            const waves = document.getElementById("soundWaves");
            if (waves) waves.classList.add("active");

            const inst = round.targetInstrument;
            if (inst === "drum") {
                this.audio.playDrum("snare", 0.4);
                setTimeout(() => this.audio.playDrum("snare", 0.4), 250);
                setTimeout(() => this.audio.playDrum("snare", 0.4), 450);
            } else {
                round.notes.forEach((note, idx) => {
                    setTimeout(
                        () => {
                            this.audio.playInstrument(inst, note, 0.7);
                        },
                        idx * (round.tempo * 1000)
                    );
                });
            }

            const totalDuration = (round.notes.length * (round.tempo || 0.4) + 0.6) * 1000;
            setTimeout(() => {
                if (waves) waves.classList.remove("active");
            }, totalDuration);
        }

        handleLevel1Guess(chosenId, round, cardElement, container) {
            const isCorrect = chosenId === round.targetInstrument;

            if (isCorrect) {
                cardElement.classList.add("correct");
                this.audio.playSuccess();
                this.state.addScore(150);
                this.ui.updateHUD();

                const speech = container.querySelector("#detectiveSpeechText");
                speech.innerHTML = `<strong>"Brilliant deduction!"</strong> That was indeed the ${round.choices.find(c => c.id === chosenId).name}!`;

                setTimeout(() => {
                    this.currentRound += 1;
                    if (this.currentRound < this.activeLevelData.rounds.length) {
                        this.renderLevel1Round(container);
                    } else {
                        this.completeCurrentLevel();
                    }
                }, 1300);
            } else {
                cardElement.classList.add("shake-incorrect");
                setTimeout(() => cardElement.classList.remove("shake-incorrect"), 600);

                this.audio.playError();
                const livesLeft = this.state.loseLife();
                this.ui.updateHUD();

                const chosenMeta = round.choices.find(c => c.id === chosenId);
                const speech = container.querySelector("#detectiveSpeechText");
                speech.innerHTML = `<strong>"Not quite!"</strong> ${chosenMeta ? chosenMeta.hint : "Listen again and compare the acoustic tones."}`;

                if (livesLeft <= 0) {
                    this.handleGameOver();
                }
            }
        }

        // ==========================================
        // LEVEL 2: THE SECRET MELODY
        // ==========================================

        setupLevel2(container) {
            const data = LevelData[2];
            this.activeLevelData = data;
            this.currentRound = 0;

            this.renderLevel2Round(container);
        }

        renderLevel2Round(container) {
            const round = this.activeLevelData.rounds[this.currentRound];
            const crystals = this.activeLevelData.crystals;
            this.playerSequence = [];
            this.isDemonstrating = false;

            container.innerHTML = `
                <div class="level-header-card">
                    <div class="level-meta">
                        <span class="badge">Case 2 of 5</span>
                        <span class="round-counter">Cipher Step: ${this.currentRound + 1} / ${this.activeLevelData.rounds.length}</span>
                    </div>
                    <h2 class="level-title">${this.activeLevelData.title}</h2>
                    <p class="level-story-text">${round.title} — ${this.activeLevelData.story}</p>
                </div>

                <div class="investigation-chamber">
                    <div class="melody-status-banner">
                        <span id="melodyInstructionText">Listen closely to the crystal chime sequence...</span>
                    </div>

                    <div class="crystal-cavern">
                        ${crystals
                            .map(
                                c => `
                            <button class="crystal-bell" data-note="${c.note}" style="--crystal-color: ${c.color}; --crystal-glow: ${c.glow}">
                                <div class="crystal-gem"></div>
                                <div class="crystal-label">${c.solfege}</div>
                                <div class="crystal-note">${c.name}</div>
                            </button>
                        `
                            )
                            .join("")}
                    </div>

                    <div class="sequence-display" id="sequenceProgress">
                        ${round.sequence.map(() => `<span class="sequence-dot"></span>`).join("")}
                    </div>

                    <div class="chamber-actions">
                        <button id="btnReplaySequence" class="btn btn-primary">
                            <span class="icon">🔁</span> Replay Secret Melody
                        </button>
                        <button id="btnMelodyHint" class="btn btn-secondary">
                            <span class="icon">💡</span> Musical Clue
                        </button>
                    </div>
                </div>
            `;

            // Bind listeners
            const btnReplay = container.querySelector("#btnReplaySequence");
            btnReplay.addEventListener("click", () => {
                if (!this.isDemonstrating) this.playLevel2Sequence(round, container);
            });

            const btnHint = container.querySelector("#btnMelodyHint");
            btnHint.addEventListener("click", () => {
                const banner = container.querySelector("#melodyInstructionText");
                banner.textContent = `Detective Hint: ${round.hint}`;
                this.state.hintsUsed += 1;
                this.ui.updateHUD();
            });

            const crystalButtons = container.querySelectorAll(".crystal-bell");
            crystalButtons.forEach(btn => {
                btn.addEventListener("click", () => {
                    if (this.isDemonstrating) return;
                    const note = btn.getAttribute("data-note");
                    this.handleLevel2NoteInput(note, btn, round, container);
                });
            });

            setTimeout(() => this.playLevel2Sequence(round, container), 800);
        }

        playLevel2Sequence(round, container) {
            this.isDemonstrating = true;
            this.playerSequence = [];
            this.updateSequenceDots(container, round.sequence.length);

            const banner = container.querySelector("#melodyInstructionText");
            if (banner) banner.textContent = "Listening to the thief's melody...";

            const crystals = container.querySelectorAll(".crystal-bell");
            crystals.forEach(c => c.classList.remove("player-active"));

            round.sequence.forEach((note, index) => {
                setTimeout(() => {
                    this.audio.playChime(note, 0.8);

                    const targetBtn = container.querySelector(`.crystal-bell[data-note="${note}"]`);
                    if (targetBtn) {
                        targetBtn.classList.add("playing");
                        setTimeout(() => targetBtn.classList.remove("playing"), 450);
                    }
                }, index * 750);
            });

            setTimeout(
                () => {
                    this.isDemonstrating = false;
                    if (banner)
                        banner.textContent =
                            "Your turn! Repeat the melody by tapping the crystals.";
                },
                round.sequence.length * 750 + 400
            );
        }

        handleLevel2NoteInput(note, btnElement, round, container) {
            this.audio.playChime(note, 0.6);
            btnElement.classList.add("player-active");
            setTimeout(() => btnElement.classList.remove("player-active"), 300);

            this.playerSequence.push(note);
            const currentStep = this.playerSequence.length - 1;

            const dots = container.querySelectorAll(".sequence-dot");
            if (dots[currentStep]) {
                dots[currentStep].classList.add("filled");
            }

            // Check if note matches expected at this position
            if (this.playerSequence[currentStep] !== round.sequence[currentStep]) {
                // Mistake made
                this.audio.playError();
                const livesLeft = this.state.loseLife();
                this.ui.updateHUD();

                if (dots[currentStep]) dots[currentStep].classList.add("wrong");

                const banner = container.querySelector("#melodyInstructionText");
                if (banner) banner.textContent = "Off-key note! Listen again and repeat.";

                if (livesLeft <= 0) {
                    this.handleGameOver();
                    return;
                }

                setTimeout(() => this.playLevel2Sequence(round, container), 1200);
                return;
            }

            // If sequence completed successfully
            if (this.playerSequence.length === round.sequence.length) {
                this.audio.playSuccess();
                this.state.addScore(200);
                this.ui.updateHUD();

                const banner = container.querySelector("#melodyInstructionText");
                if (banner) banner.textContent = "Melody Cipher Decoded!";

                setTimeout(() => {
                    this.currentRound += 1;
                    if (this.currentRound < this.activeLevelData.rounds.length) {
                        this.renderLevel2Round(container);
                    } else {
                        this.completeCurrentLevel();
                    }
                }, 1300);
            }
        }

        updateSequenceDots(container, total) {
            const dots = container.querySelectorAll(".sequence-dot");
            dots.forEach(d => {
                d.classList.remove("filled", "wrong");
            });
        }

        // ==========================================
        // LEVEL 3: FIND THE ODD SOUND
        // ==========================================

        setupLevel3(container) {
            const data = LevelData[3];
            this.activeLevelData = data;
            this.currentRound = 0;

            this.renderLevel3Round(container);
        }

        renderLevel3Round(container) {
            const round = this.activeLevelData.rounds[this.currentRound];
            let selectedOrbId = null;

            container.innerHTML = `
                <div class="level-header-card">
                    <div class="level-meta">
                        <span class="badge">Case 3 of 5</span>
                        <span class="round-counter">Sound Test: ${this.currentRound + 1} / ${this.activeLevelData.rounds.length}</span>
                    </div>
                    <h2 class="level-title">${this.activeLevelData.title}</h2>
                    <p class="level-story-text">${round.title} — Two orbs sound identical. One has been disguised by the thief!</p>
                </div>

                <div class="investigation-chamber">
                    <div class="orbs-row">
                        ${round.orbs
                            .map(
                                orb => `
                            <div class="acoustic-orb-container" data-id="${orb.id}">
                                <div class="orb-disc">
                                    <div class="orb-core"></div>
                                    <div class="orb-waves"></div>
                                    <span class="orb-id">${orb.id}</span>
                                </div>
                                <div class="orb-label">${orb.label}</div>
                                <button class="btn btn-small btn-secondary btn-listen-orb" data-id="${orb.id}">
                                    ▶ Listen
                                </button>
                                <button class="btn btn-primary btn-accuse-orb" data-id="${orb.id}">
                                    This is Odd!
                                </button>
                            </div>
                        `
                            )
                            .join("")}
                    </div>

                    <div class="chamber-actions">
                        <button id="btnPlayAllOrbs" class="btn btn-secondary">
                            <span class="icon">🎧</span> Compare All 3 in Sequence
                        </button>
                        <button id="btnOddHint" class="btn btn-secondary">
                            <span class="icon">💡</span> Acoustic Clue
                        </button>
                    </div>

                    <div class="detective-speech" id="oddSpeechBox">
                        <p id="oddSpeechText">Click "Listen" on each orb to inspect its resonance, then accuse the odd sound.</p>
                    </div>
                </div>
            `;

            // Listen to individual orb
            container.querySelectorAll(".btn-listen-orb").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    const orb = round.orbs.find(o => o.id === id);
                    this.playOrbSound(orb, container);
                });
            });

            // Accuse odd orb
            container.querySelectorAll(".btn-accuse-orb").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    this.handleOddOrbAccusation(id, round, container);
                });
            });

            // Play all in sequence
            container.querySelector("#btnPlayAllOrbs").addEventListener("click", () => {
                this.playAllOrbsSequence(round.orbs, container);
            });

            // Hint
            container.querySelector("#btnOddHint").addEventListener("click", () => {
                const speech = container.querySelector("#oddSpeechText");
                speech.textContent = `Detective Clue: ${round.hint}`;
                this.state.hintsUsed += 1;
                this.ui.updateHUD();
            });

            // Auto-play all on start
            setTimeout(() => this.playAllOrbsSequence(round.orbs, container), 600);
        }

        playOrbSound(orb, container) {
            const orbElement = container.querySelector(
                `.acoustic-orb-container[data-id="${orb.id}"]`
            );
            if (orbElement) {
                orbElement.classList.add("playing");
                setTimeout(() => orbElement.classList.remove("playing"), 700);
            }
            this.audio.playInstrument(orb.inst, orb.note, 0.9);
        }

        playAllOrbsSequence(orbs, container) {
            orbs.forEach((orb, index) => {
                setTimeout(() => {
                    this.playOrbSound(orb, container);
                }, index * 900);
            });
        }

        handleOddOrbAccusation(chosenId, round, container) {
            const chosenOrb = round.orbs.find(o => o.id === chosenId);
            const speech = container.querySelector("#oddSpeechText");

            if (chosenOrb.isOdd) {
                this.audio.playSuccess();
                this.state.addScore(175);
                this.ui.updateHUD();

                const orbElement = container.querySelector(
                    `.acoustic-orb-container[data-id="${chosenId}"]`
                );
                if (orbElement) orbElement.classList.add("correct-orb");

                speech.innerHTML = `<strong>"Target confirmed!"</strong> Orb ${chosenId} is indeed the anomaly!`;

                setTimeout(() => {
                    this.currentRound += 1;
                    if (this.currentRound < this.activeLevelData.rounds.length) {
                        this.renderLevel3Round(container);
                    } else {
                        this.completeCurrentLevel();
                    }
                }, 1300);
            } else {
                this.audio.playError();
                const livesLeft = this.state.loseLife();
                this.ui.updateHUD();

                const orbElement = container.querySelector(
                    `.acoustic-orb-container[data-id="${chosenId}"]`
                );
                if (orbElement) {
                    orbElement.classList.add("shake-incorrect");
                    setTimeout(() => orbElement.classList.remove("shake-incorrect"), 600);
                }

                speech.innerHTML = `<strong>"Negative!"</strong> Orb ${chosenId} is matching another orb. Look closer for the real odd one!`;

                if (livesLeft <= 0) {
                    this.handleGameOver();
                }
            }
        }

        // ==========================================
        // LEVEL 4: THE RHYTHM CRIMINAL
        // ==========================================

        setupLevel4(container) {
            const data = LevelData[4];
            this.activeLevelData = data;
            this.currentRound = 0;
            this.isPlayingRhythmTurn = false;
            this.isDemoPlaying = false;
            this.currentBeatIdx = -1;
            this.beatHasBeenTapped = false;
            this.roundTimeouts = [];

            this.renderLevel4Round(container);
        }

        renderLevel4Round(container) {
            this.cleanLevel4();
            const round = this.activeLevelData.rounds[this.currentRound];
            this.isPlayingRhythmTurn = false;
            this.isDemoPlaying = false;
            this.currentBeatIdx = -1;
            this.beatHasBeenTapped = false;
            this.rhythmResults = [];

            container.innerHTML = `
                <div class="level-header-card">
                    <div class="level-meta">
                        <span class="badge">Case 4 of 5</span>
                        <span class="round-counter">Rhythm Lock: ${this.currentRound + 1} / ${this.activeLevelData.rounds.length}</span>
                    </div>
                    <h2 class="level-title">${this.activeLevelData.title}</h2>
                    <p class="level-story-text">${round.title} — ${this.activeLevelData.story}</p>
                </div>

                <div class="investigation-chamber">
                    <div class="rhythm-guide-banner">
                        <div class="rhythm-guide-item">
                            <span class="badge badge-gold">🥁 BEAT</span> Tap Drum Pad or Spacebar
                        </div>
                        <div class="rhythm-guide-item">
                            <span class="badge badge-purple">🤫 REST</span> Stay Silent! Do NOT tap (or click Rest)
                        </div>
                    </div>

                    <div class="metronome-display">
                        <div class="metronome-pendulum" id="metronomePendulum"></div>
                        <div class="beat-indicators" id="beatIndicators">
                            ${round.visualLabels
                                .map(
                                    (lbl, idx) => `
                                <div class="beat-box ${round.targetPattern[idx] === 0 ? "is-rest" : ""}" data-beat="${idx}">
                                    <div class="beat-num">${idx + 1}</div>
                                    <div class="beat-type">${lbl === "REST" ? "🤫 REST" : lbl}</div>
                                    <div class="beat-feedback" id="beatFeedback_${idx}"></div>
                                </div>
                            `
                                )
                                .join("")}
                        </div>
                    </div>

                    <div class="rhythm-tap-station">
                        <button id="btnDrumPad" class="drum-tap-pad">
                            <span class="drum-pad-label" id="drumPadLabel">TAP TO THE BEAT</span>
                            <span class="drum-pad-sub" id="drumPadSub">(Click or Press Spacebar)</span>
                        </button>
                        <div style="margin-top: 14px; display: flex; gap: 10px; justify-content: center;">
                            <button id="btnRestAction" class="btn btn-secondary btn-small" title="Click to indicate a rest, or simply do not tap!">
                                🤫 Silence / Rest
                            </button>
                        </div>
                    </div>

                    <div class="chamber-actions">
                        <button id="btnStartPlayerTurn" class="btn btn-primary btn-large btn-pulse">
                            ▶ START MY TURN (Follow Metronome)
                        </button>
                        <button id="btnPlayTargetRhythm" class="btn btn-secondary">
                            <span class="icon">👂</span> Listen to Demo
                        </button>
                        <button id="btnRhythmHint" class="btn btn-secondary">
                            <span class="icon">💡</span> Rhythm Hint
                        </button>
                    </div>

                    <div class="detective-speech" id="rhythmSpeechBox">
                        <p id="rhythmSpeechText">
                            Click <strong>"Start My Turn"</strong> to tap along with the metronome! On <strong>REST</strong> beats, stay silent and keep your hands off the drum.
                        </p>
                    </div>
                </div>
            `;

            // Bind Event Listeners
            const btnStart = container.querySelector("#btnStartPlayerTurn");
            btnStart.addEventListener("click", () => this.startPlayerTurn(round, container));

            const btnPlayRhythm = container.querySelector("#btnPlayTargetRhythm");
            btnPlayRhythm.addEventListener("click", () => this.playLevel4Demo(round, container));

            const btnHint = container.querySelector("#btnRhythmHint");
            btnHint.addEventListener("click", () => {
                const speech = container.querySelector("#rhythmSpeechText");
                speech.textContent = `Detective Hint: ${round.hint}`;
                this.state.hintsUsed += 1;
                this.ui.updateHUD();
            });

            // Drum Pad listener (Spacebar or Click)
            const pad = container.querySelector("#btnDrumPad");
            const handleUserTap = e => {
                if (e) e.preventDefault();
                this.handleRhythmInput(true, round, container);
            };
            pad.addEventListener("click", handleUserTap);

            // Rest action button listener (for users who prefer an explicit click)
            const btnRest = container.querySelector("#btnRestAction");
            btnRest.addEventListener("click", e => {
                if (e) e.preventDefault();
                this.handleRhythmInput(false, round, container);
            });

            // Global spacebar listener
            this.spaceHandler = e => {
                if (e.code === "Space" && !e.repeat) {
                    e.preventDefault();
                    this.handleRhythmInput(true, round, container);
                }
            };
            window.addEventListener("keydown", this.spaceHandler);

            // Auto-play demo once when round loads
            const tDemo = setTimeout(() => this.playLevel4Demo(round, container), 700);
            this.roundTimeouts.push(tDemo);
        }

        playLevel4Demo(round, container) {
            if (this.isPlayingRhythmTurn || this.isDemoPlaying) return;
            this.isDemoPlaying = true;

            const beatMs = (60 / round.bpm) * 1000;
            const boxes = container.querySelectorAll(".beat-box");
            const pendulum = container.querySelector("#metronomePendulum");
            const speech = container.querySelector("#rhythmSpeechText");
            const padLabel = container.querySelector("#drumPadLabel");
            const padSub = container.querySelector("#drumPadSub");

            if (speech) {
                speech.innerHTML = `<strong>"Listening to Demo..."</strong> Watch which beats play and which beats rest!`;
            }

            boxes.forEach(b => {
                b.classList.remove("active-tick", "active-rest", "hit-success", "hit-wrong");
                const fb = b.querySelector(".beat-feedback");
                if (fb) fb.textContent = "";
            });

            round.targetPattern.forEach((hit, idx) => {
                const t = setTimeout(() => {
                    boxes.forEach(b => b.classList.remove("active-tick", "active-rest"));

                    if (pendulum) {
                        pendulum.style.transform =
                            idx % 2 === 0 ? "rotate(20deg)" : "rotate(-20deg)";
                    }

                    if (hit === 1) {
                        if (boxes[idx]) boxes[idx].classList.add("active-tick");
                        if (padLabel) padLabel.textContent = "🥁 BEAT!";
                        if (padSub) padSub.textContent = "(Thief taps here)";
                        this.audio.playDrum("snare", 0.35);
                    } else {
                        if (boxes[idx]) boxes[idx].classList.add("active-rest");
                        if (padLabel) padLabel.textContent = "🤫 REST!";
                        if (padSub) padSub.textContent = "(Thief pauses in silence)";
                        this.audio.playTick(false);
                    }
                }, idx * beatMs);
                this.roundTimeouts.push(t);
            });

            const tEnd = setTimeout(
                () => {
                    boxes.forEach(b => b.classList.remove("active-tick", "active-rest"));
                    if (pendulum) pendulum.style.transform = "rotate(0deg)";
                    if (padLabel) padLabel.textContent = "TAP TO THE BEAT";
                    if (padSub) padSub.textContent = "(Click or Press Spacebar)";
                    if (speech) {
                        speech.innerHTML = `Now it's your turn! Click <strong>"START MY TURN"</strong> when ready.`;
                    }
                    this.isDemoPlaying = false;
                },
                round.targetPattern.length * beatMs + 300
            );
            this.roundTimeouts.push(tEnd);
        }

        startPlayerTurn(round, container) {
            if (this.isPlayingRhythmTurn || this.isDemoPlaying) return;
            this.isPlayingRhythmTurn = true;
            this.currentBeatIdx = -1;
            this.beatHasBeenTapped = false;
            this.rhythmResults = [];

            const beatMs = (60 / round.bpm) * 1000;
            const boxes = container.querySelectorAll(".beat-box");
            const pendulum = container.querySelector("#metronomePendulum");
            const speech = container.querySelector("#rhythmSpeechText");
            const pad = container.querySelector("#btnDrumPad");
            const padLabel = container.querySelector("#drumPadLabel");
            const padSub = container.querySelector("#drumPadSub");
            const btnStart = container.querySelector("#btnStartPlayerTurn");
            if (btnStart) btnStart.disabled = true;

            boxes.forEach(b => {
                b.classList.remove("active-tick", "active-rest", "hit-success", "hit-wrong");
                const fb = b.querySelector(".beat-feedback");
                if (fb) fb.textContent = "";
            });

            // Count-in pre-roll
            if (speech) speech.innerHTML = `<strong>"Ready..."</strong> Starting in 2... 1...`;
            this.audio.playTick(true);

            const tPre = setTimeout(() => {
                if (pendulum) pendulum.style.transform = "rotate(-15deg)";
                this.audio.playTick(false);
            }, beatMs * 0.5);
            this.roundTimeouts.push(tPre);

            const tStart = setTimeout(() => {
                if (speech)
                    speech.innerHTML = `<strong>"GO!"</strong> Keep time with the pendulum!`;

                // Run each beat sequentially
                round.targetPattern.forEach((expected, idx) => {
                    const tBeat = setTimeout(() => {
                        if (idx > 0) {
                            this.finalizeBeat(idx - 1, round, container);
                        }

                        this.currentBeatIdx = idx;
                        this.beatHasBeenTapped = false;

                        boxes.forEach(b => b.classList.remove("active-tick", "active-rest"));

                        if (pendulum) {
                            pendulum.style.transform =
                                idx % 2 === 0 ? "rotate(20deg)" : "rotate(-20deg)";
                        }

                        if (expected === 1) {
                            if (boxes[idx]) boxes[idx].classList.add("active-tick");
                            if (pad) pad.classList.remove("rest-mode");
                            if (padLabel) padLabel.textContent = "🥁 TAP NOW!";
                            if (padSub) padSub.textContent = "Press Space or Click!";
                            this.audio.playTick(false);
                        } else {
                            if (boxes[idx]) boxes[idx].classList.add("active-rest");
                            if (pad) pad.classList.add("rest-mode");
                            if (padLabel) padLabel.textContent = "🤫 REST! DO NOT TAP!";
                            if (padSub) padSub.textContent = "Stay silent!";
                            this.audio.playTick(false);
                        }
                    }, idx * beatMs);
                    this.roundTimeouts.push(tBeat);
                });

                // Finalize last beat and evaluate
                const tFinal = setTimeout(() => {
                    this.finalizeBeat(round.targetPattern.length - 1, round, container);

                    boxes.forEach(b => b.classList.remove("active-tick", "active-rest"));
                    if (pendulum) pendulum.style.transform = "rotate(0deg)";
                    if (pad) pad.classList.remove("rest-mode");
                    if (padLabel) padLabel.textContent = "TAP TO THE BEAT";
                    if (padSub) padSub.textContent = "(Click or Press Spacebar)";
                    if (btnStart) btnStart.disabled = false;

                    this.isPlayingRhythmTurn = false;
                    this.currentBeatIdx = -1;

                    this.evaluateRhythmAttempt(round, container);
                }, round.targetPattern.length * beatMs);
                this.roundTimeouts.push(tFinal);
            }, beatMs);
            this.roundTimeouts.push(tStart);
        }

        finalizeBeat(idx, round, container) {
            if (idx < 0 || idx >= round.targetPattern.length) return;
            const expected = round.targetPattern[idx];
            const feedback = container.querySelector(`#beatFeedback_${idx}`);
            const box = container.querySelector(`.beat-box[data-beat="${idx}"]`);

            if (expected === 1) {
                // Expected TAP
                if (this.beatHasBeenTapped) {
                    this.rhythmResults[idx] = true;
                    if (box) box.classList.add("hit-success");
                    if (feedback) feedback.textContent = "✓ Hit!";
                } else {
                    this.rhythmResults[idx] = false;
                    if (box) box.classList.add("hit-wrong");
                    if (feedback) feedback.textContent = "✗ Missed!";
                }
            } else {
                // Expected REST (Silence)
                if (!this.beatHasBeenTapped) {
                    this.rhythmResults[idx] = true;
                    if (box) box.classList.add("hit-success");
                    if (feedback) feedback.textContent = "✓ Rest Kept!";
                } else {
                    this.rhythmResults[idx] = false;
                    if (box) box.classList.add("hit-wrong");
                    if (feedback) feedback.textContent = "✗ Tapped on Rest!";
                }
            }
        }

        handleRhythmInput(isTapAction, round, container) {
            const pad = container.querySelector("#btnDrumPad");
            if (pad && isTapAction) {
                pad.classList.add("tapped");
                setTimeout(() => pad.classList.remove("tapped"), 120);
            }

            // Outside active turn, allow practicing
            if (!this.isPlayingRhythmTurn || this.currentBeatIdx < 0) {
                if (isTapAction) this.audio.playDrum("snare", 0.35);
                return;
            }

            const expected = round.targetPattern[this.currentBeatIdx];
            const box = container.querySelector(`.beat-box[data-beat="${this.currentBeatIdx}"]`);
            const feedback = container.querySelector(`#beatFeedback_${this.currentBeatIdx}`);

            if (isTapAction) {
                // User tapped drum or spacebar
                this.audio.playDrum("snare", 0.35);
                this.beatHasBeenTapped = true;

                if (expected === 1) {
                    if (box) box.classList.add("hit-success");
                    if (feedback) feedback.textContent = "✓ Hit!";
                } else {
                    this.audio.playError();
                    if (box) box.classList.add("hit-wrong");
                    if (feedback) feedback.textContent = "✗ Tapped on Rest!";
                }
            } else {
                // User explicitly clicked "Silence / Rest" button
                if (expected === 0) {
                    this.beatHasBeenTapped = false;
                    if (box) box.classList.add("hit-success");
                    if (feedback) feedback.textContent = "✓ Rest Kept!";
                } else {
                    this.audio.playError();
                    this.beatHasBeenTapped = false;
                    if (box) box.classList.add("hit-wrong");
                    if (feedback) feedback.textContent = "✗ Missed Beat!";
                }
            }
        }

        evaluateRhythmAttempt(round, container) {
            let correctCount = 0;
            for (let i = 0; i < round.targetPattern.length; i++) {
                if (this.rhythmResults[i]) correctCount++;
            }

            const speech = container.querySelector("#rhythmSpeechText");
            const btnStart = container.querySelector("#btnStartPlayerTurn");

            if (correctCount >= 3) {
                this.audio.playSuccess();
                this.state.addScore(225);
                this.ui.updateHUD();

                if (speech) {
                    speech.innerHTML = `<strong>"Masterful rhythm!"</strong> You hit ${correctCount}/${round.targetPattern.length} beats and respected the rests!`;
                }

                setTimeout(() => {
                    this.cleanLevel4();
                    this.currentRound += 1;
                    if (this.currentRound < this.activeLevelData.rounds.length) {
                        this.renderLevel4Round(container);
                    } else {
                        this.completeCurrentLevel();
                    }
                }, 1400);
            } else {
                this.audio.playError();
                const livesLeft = this.state.loseLife();
                this.ui.updateHUD();

                if (speech) {
                    speech.innerHTML = `<strong>"Timing missed!"</strong> You scored ${correctCount}/${round.targetPattern.length}. <em>Remember: on REST beats, keep your hands off the spacebar and let the metronome pass!</em> Click <strong>"START MY TURN"</strong> to try again.`;
                }

                if (btnStart) btnStart.disabled = false;

                if (livesLeft <= 0) {
                    this.cleanLevel4();
                    this.handleGameOver();
                }
            }
        }

        cleanLevel4() {
            if (this.spaceHandler) {
                window.removeEventListener("keydown", this.spaceHandler);
                this.spaceHandler = null;
            }
            if (Array.isArray(this.roundTimeouts)) {
                this.roundTimeouts.forEach(t => clearTimeout(t));
                this.roundTimeouts = [];
            }
            this.isPlayingRhythmTurn = false;
            this.isDemoPlaying = false;
        }

        // ==========================================
        // LEVEL 5: RECOVER THE GOLDEN MELODY (BOSS)
        // ==========================================

        setupLevel5(container) {
            const data = LevelData[5];
            this.activeLevelData = data;
            this.currentPhase = 1;

            this.selectedHarmony = null;
            this.selectedPhrases = [];
            this.selectedTempo = null;

            this.renderLevel5Phase(container);
        }

        renderLevel5Phase(container) {
            const phase = this.activeLevelData.phases.find(p => p.phase === this.currentPhase);

            container.innerHTML = `
                <div class="level-header-card golden-header">
                    <div class="level-meta">
                        <span class="badge badge-gold">Final Confrontation</span>
                        <span class="round-counter">Vault Restoration: Step ${this.currentPhase} / 3</span>
                    </div>
                    <h2 class="level-title">${this.activeLevelData.title}</h2>
                    <p class="level-story-text">${phase.title} — ${phase.prompt}</p>
                </div>

                <div class="investigation-chamber vault-chamber">
                    <div class="vault-artifact-display">
                        ${DetectiveArt.getGoldenMelody(140, 150)}
                    </div>

                    <div class="phase-workspace" id="phaseWorkspace">
                        <!-- Content rendered dynamically per phase -->
                    </div>

                    <div class="detective-speech" id="vaultSpeechBox">
                        <p id="vaultSpeechText">The Golden Vault responds to harmony, melodic structure, and tempo. Choose wisely!</p>
                    </div>

                    <div class="chamber-actions">
                        <button id="btnVaultHint" class="btn btn-secondary">
                            <span class="icon">💡</span> Vault Clue
                        </button>
                    </div>
                </div>
            `;

            container.querySelector("#btnVaultHint").addEventListener("click", () => {
                const speech = container.querySelector("#vaultSpeechText");
                speech.textContent = `Detective Hint: ${phase.hint}`;
                this.state.hintsUsed += 1;
                this.ui.updateHUD();
            });

            const workspace = container.querySelector("#phaseWorkspace");

            if (this.currentPhase === 1) {
                this.renderPhase1(workspace, phase, container);
            } else if (this.currentPhase === 2) {
                this.renderPhase2(workspace, phase, container);
            } else if (this.currentPhase === 3) {
                this.renderPhase3(workspace, phase, container);
            }
        }

        renderPhase1(workspace, phase, container) {
            workspace.innerHTML = `
                <div class="options-row">
                    ${phase.options
                        .map(
                            opt => `
                        <button class="choice-card" data-id="${opt.id}">
                            <div class="card-icon">${DetectiveArt.getInstrumentIcon(opt.id, 80)}</div>
                            <div class="choice-title">${opt.name}</div>
                            <div class="choice-desc">${opt.desc}</div>
                        </button>
                    `
                        )
                        .join("")}
                </div>
            `;

            workspace.querySelectorAll(".choice-card").forEach(card => {
                card.addEventListener("click", () => {
                    const id = card.getAttribute("data-id");
                    const opt = phase.options.find(o => o.id === id);

                    if (opt.correct) {
                        this.audio.playSuccess();
                        this.state.addScore(250);
                        this.ui.updateHUD();

                        card.classList.add("correct");
                        const speech = container.querySelector("#vaultSpeechText");
                        speech.innerHTML = `<strong>"Harmony Restored!"</strong> The Grand Piano locks into the first vault gear!`;

                        setTimeout(() => {
                            this.currentPhase = 2;
                            this.renderLevel5Phase(container);
                        }, 1300);
                    } else {
                        this.audio.playError();
                        const livesLeft = this.state.loseLife();
                        this.ui.updateHUD();

                        card.classList.add("shake-incorrect");
                        setTimeout(() => card.classList.remove("shake-incorrect"), 600);

                        if (livesLeft <= 0) this.handleGameOver();
                    }
                });
            });
        }

        renderPhase2(workspace, phase, container) {
            let userSequence = [];

            workspace.innerHTML = `
                <p class="phase-guide">Click each phrase to listen, then arrange them in order: <strong>Phrase A -> Phrase B -> Phrase C</strong></p>
                <div class="phrase-list">
                    ${phase.phrases
                        .map(
                            p => `
                        <div class="phrase-card" data-id="${p.id}">
                            <div class="phrase-info">
                                <span class="phrase-badge">Phrase ${p.id}</span>
                                <span class="phrase-name">${p.name}</span>
                            </div>
                            <div class="phrase-actions">
                                <button class="btn btn-small btn-secondary btn-preview-phrase" data-id="${p.id}">
                                    ▶ Preview
                                </button>
                                <button class="btn btn-small btn-primary btn-add-phrase" data-id="${p.id}">
                                    Select
                                </button>
                            </div>
                        </div>
                    `
                        )
                        .join("")}
                </div>

                <div class="phrase-slots-display">
                    <div class="slot-box" data-slot="0">Slot 1: Empty</div>
                    <div class="slot-box" data-slot="1">Slot 2: Empty</div>
                    <div class="slot-box" data-slot="2">Slot 3: Empty</div>
                </div>

                <div class="slot-actions">
                    <button id="btnResetPhrases" class="btn btn-secondary btn-small">Reset Order</button>
                    <button id="btnConfirmMelody" class="btn btn-primary" disabled>Lock In Melody Sequence</button>
                </div>
            `;

            // Preview phrase
            workspace.querySelectorAll(".btn-preview-phrase").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    const phrase = phase.phrases.find(p => p.id === id);
                    phrase.notes.forEach((note, idx) => {
                        setTimeout(() => {
                            this.audio.playInstrument(phrase.inst, note, 0.7);
                        }, idx * 350);
                    });
                });
            });

            // Add phrase
            workspace.querySelectorAll(".btn-add-phrase").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    if (userSequence.includes(id) || userSequence.length >= 3) return;

                    userSequence.push(id);
                    btn.disabled = true;

                    const slots = workspace.querySelectorAll(".slot-box");
                    const slotIdx = userSequence.length - 1;
                    if (slots[slotIdx]) {
                        slots[slotIdx].textContent = `Slot ${slotIdx + 1}: Phrase ${id}`;
                        slots[slotIdx].classList.add("filled");
                    }

                    if (userSequence.length === 3) {
                        workspace.querySelector("#btnConfirmMelody").disabled = false;
                    }
                });
            });

            // Reset
            workspace.querySelector("#btnResetPhrases").addEventListener("click", () => {
                userSequence = [];
                workspace.querySelectorAll(".btn-add-phrase").forEach(b => (b.disabled = false));
                workspace.querySelectorAll(".slot-box").forEach((s, idx) => {
                    s.textContent = `Slot ${idx + 1}: Empty`;
                    s.classList.remove("filled");
                });
                workspace.querySelector("#btnConfirmMelody").disabled = true;
            });

            // Confirm
            workspace.querySelector("#btnConfirmMelody").addEventListener("click", () => {
                const isCorrect =
                    JSON.stringify(userSequence) === JSON.stringify(phase.correctOrder);
                if (isCorrect) {
                    this.audio.playSuccess();
                    this.state.addScore(300);
                    this.ui.updateHUD();

                    const speech = container.querySelector("#vaultSpeechText");
                    speech.innerHTML = `<strong>"Sequence Validated!"</strong> The musical gears are turning smoothly!`;

                    setTimeout(() => {
                        this.currentPhase = 3;
                        this.renderLevel5Phase(container);
                    }, 1300);
                } else {
                    this.audio.playError();
                    const livesLeft = this.state.loseLife();
                    this.ui.updateHUD();

                    const speech = container.querySelector("#vaultSpeechText");
                    speech.innerHTML = `<strong>"Harmony disharmony!"</strong> That progression isn't in ascending resolution. Try again!`;

                    if (livesLeft <= 0) this.handleGameOver();
                }
            });
        }

        renderPhase3(workspace, phase, container) {
            workspace.innerHTML = `
                <div class="options-row">
                    ${phase.options
                        .map(
                            opt => `
                        <button class="choice-card" data-bpm="${opt.bpm}">
                            <div class="tempo-glyph">♩ = ${opt.bpm}</div>
                            <div class="choice-title">${opt.name}</div>
                        </button>
                    `
                        )
                        .join("")}
                </div>
            `;

            workspace.querySelectorAll(".choice-card").forEach(card => {
                card.addEventListener("click", () => {
                    const bpm = parseInt(card.getAttribute("data-bpm"), 10);
                    const opt = phase.options.find(o => o.bpm === bpm);

                    if (opt.correct) {
                        card.classList.add("correct");
                        this.state.addScore(350);
                        this.ui.updateHUD();

                        const speech = container.querySelector("#vaultSpeechText");
                        speech.innerHTML = `<strong>"THE VAULT IS UNLOCKED!"</strong> The Golden Melody rises into the kingdom!`;

                        // Trigger Grand Finale
                        setTimeout(() => this.triggerGrandFinale(), 1200);
                    } else {
                        this.audio.playError();
                        const livesLeft = this.state.loseLife();
                        this.ui.updateHUD();

                        card.classList.add("shake-incorrect");
                        setTimeout(() => card.classList.remove("shake-incorrect"), 600);

                        if (livesLeft <= 0) this.handleGameOver();
                    }
                });
            });
        }

        triggerGrandFinale() {
            this.state.completeLevel(5);
            this.audio.stopBGM();

            // Play celebratory orchestral Golden Melody composition
            this.audio.playGoldenMelody(() => {
                // Celebration finishes
            });

            this.ui.showVictoryModal();
        }

        // ==========================================
        // COMMON LEVEL LIFECYCLE
        // ==========================================

        completeCurrentLevel() {
            this.audio.playClueFound();
            this.state.completeLevel(this.state.currentLevel);
            this.ui.updateHUD();
            this.ui.showLevelCompleteModal(this.state.currentLevel);
        }

        handleGameOver() {
            this.audio.playError();
            this.ui.showGameOverModal(this.state.currentLevel);
        }
    }

    window.LevelManager = LevelManager;
})(window);
