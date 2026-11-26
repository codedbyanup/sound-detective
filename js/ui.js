/**
 * @file ui.js
 * Sound Detective – UI Controller & Modal System
 * Manages heads-up display (HUD), modal dialogs, case notebooks, and visual feedback.
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    class GameUI {
        constructor(state, audio) {
            this.state = state;
            this.audio = audio;

            // Cache DOM elements
            this.hudScore = document.getElementById("hudScore");
            this.hudLives = document.getElementById("hudLives");
            this.hudClues = document.getElementById("hudClues");
            this.btnSoundToggle = document.getElementById("btnSoundToggle");
            this.btnMusicToggle = document.getElementById("btnMusicToggle");
            this.btnNotebook = document.getElementById("btnNotebook");
            this.btnHowToPlay = document.getElementById("btnHowToPlay");

            // Modals
            this.modalBackdrop = document.getElementById("modalBackdrop");
            this.modalContainer = document.getElementById("modalContainer");

            this.initListeners();
            this.updateHUD();
        }

        initListeners() {
            if (this.btnSoundToggle) {
                this.btnSoundToggle.addEventListener("click", () => {
                    const isMuted = this.audio.toggleMute();
                    this.state.soundEnabled = !isMuted;
                    this.state.save();
                    this.updateAudioButtons();
                });
            }

            if (this.btnMusicToggle) {
                this.btnMusicToggle.addEventListener("click", () => {
                    if (this.audio.musicPlaying) {
                        this.audio.stopBGM();
                        this.state.musicEnabled = false;
                    } else {
                        this.audio.startBGM();
                        this.state.musicEnabled = true;
                    }
                    this.state.save();
                    this.updateAudioButtons();
                });
            }

            if (this.btnNotebook) {
                this.btnNotebook.addEventListener("click", () => {
                    this.showNotebookModal();
                });
            }

            if (this.btnHowToPlay) {
                this.btnHowToPlay.addEventListener("click", () => {
                    this.showHowToPlayModal();
                });
            }

            if (this.modalBackdrop) {
                this.modalBackdrop.addEventListener("click", e => {
                    if (e.target === this.modalBackdrop) {
                        this.closeModal();
                    }
                });
            }
        }

        updateHUD() {
            if (this.hudScore) {
                this.hudScore.textContent = this.state.score.toLocaleString();
            }

            if (this.hudLives) {
                this.hudLives.innerHTML = "";
                for (let i = 0; i < this.state.maxLives; i++) {
                    const heart = document.createElement("span");
                    heart.className = `heart-icon ${i >= this.state.lives ? "lost" : ""}`;
                    heart.textContent = "❤️";
                    this.hudLives.appendChild(heart);
                }
            }

            if (this.hudClues) {
                this.hudClues.textContent = `${this.state.clues.length}/5`;
            }

            this.updateAudioButtons();
        }

        updateAudioButtons() {
            if (this.btnSoundToggle) {
                this.btnSoundToggle.textContent = this.audio.muted ? "🔇" : "🔊";
                this.btnSoundToggle.title = this.audio.muted ? "Unmute Sound" : "Mute Sound";
            }

            if (this.btnMusicToggle) {
                this.btnMusicToggle.textContent = this.audio.musicPlaying ? "🎵" : "⏹";
                this.btnMusicToggle.title = this.audio.musicPlaying
                    ? "Stop Detective Jazz"
                    : "Play Detective Jazz";
            }
        }

        openModal(contentHtml) {
            if (!this.modalBackdrop || !this.modalContainer) return;
            this.modalContainer.innerHTML = contentHtml;
            this.modalBackdrop.classList.add("open");

            const closeBtn = this.modalContainer.querySelector(".btn-close-modal");
            if (closeBtn) {
                closeBtn.addEventListener("click", () => this.closeModal());
            }
        }

        closeModal() {
            if (!this.modalBackdrop) return;
            this.modalBackdrop.classList.remove("open");
        }

        // ==========================================
        // HOW TO PLAY MODAL
        // ==========================================

        showHowToPlayModal() {
            const html = `
                <div class="modal-card">
                    <div class="modal-header">
                        <h3 class="modal-title"><span>🕵️‍♂️</span> Sound Detective Field Guide</h3>
                        <button class="btn-close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px;">
                            ${DetectiveArt.getDetective("investigating", 90, 110)}
                            <p style="font-size:14px; color:#e2e8f0; line-height:1.5;">
                                Welcome, Detective! The Music Kingdom has fallen silent. To recover the stolen Golden Melody, you must solve 5 musical mysteries across the realm.
                            </p>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:12px; font-size:14px;">
                            <div style="background:var(--bg-primary); padding:10px 14px; border-radius:8px; border-left:3px solid #ffbe3b;">
                                <strong>Level 1 — Timbre Recognition:</strong> Listen to struck, blown, and plucked instruments and identify their acoustic signature.
                            </div>
                            <div style="background:var(--bg-primary); padding:10px 14px; border-radius:8px; border-left:3px solid #00d2d3;">
                                <strong>Level 2 — Melodic Ear Training:</strong> Memorize and repeat the pitch sequences on the glowing crystal bells.
                            </div>
                            <div style="background:var(--bg-primary); padding:10px 14px; border-radius:8px; border-left:3px solid #9b59b6;">
                                <strong>Level 3 — Acoustic Discrimination:</strong> Compare three sound orbs and isolate the odd pitch or timbre anomaly.
                            </div>
                            <div style="background:var(--bg-primary); padding:10px 14px; border-radius:8px; border-left:3px solid #ff4757;">
                                <strong>Level 4 — Rhythm Reproduction:</strong> Follow the metronome clock and tap the exact beat patterns and rests.
                            </div>
                            <div style="background:var(--bg-primary); padding:10px 14px; border-radius:8px; border-left:3px solid #2ed573;">
                                <strong>Level 5 — Grand Vault Synthesis:</strong> Assemble the multi-track harmony, phrases, and tempo to unlock the Golden Melody!
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="window.soundDetectiveUI.closeModal()">Ready to Investigate</button>
                    </div>
                </div>
            `;
            this.openModal(html);
        }

        // ==========================================
        // CASE NOTEBOOK / CLUES MODAL
        // ==========================================

        showNotebookModal() {
            const allClues = GameState.ClueRegistry;
            const collectedIds = this.state.clues.map(c => c.id);

            const html = `
                <div class="modal-card">
                    <div class="modal-header">
                        <h3 class="modal-title"><span>📓</span> Case File & Recovered Clues</h3>
                        <button class="btn-close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="clues-grid">
                            ${Object.keys(allClues)
                                .map(lvl => {
                                    const clue = allClues[lvl];
                                    const isUnlocked = collectedIds.includes(clue.id);
                                    return `
                                    <div class="clue-item-card ${isUnlocked ? "unlocked" : "locked"}">
                                        <div class="clue-icon-box">
                                            ${isUnlocked ? (clue.id === "golden_melody" ? "✨" : "🔍") : "🔒"}
                                        </div>
                                        <div class="clue-item-info">
                                            <h4>${isUnlocked ? clue.title : `Mystery Clue #${lvl}`}</h4>
                                            <p>${isUnlocked ? clue.desc : "Solve Case #" + lvl + " to inspect this musical evidence."}</p>
                                        </div>
                                    </div>
                                `;
                                })
                                .join("")}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="window.soundDetectiveUI.closeModal()">Close Case File</button>
                    </div>
                </div>
            `;
            this.openModal(html);
        }

        // ==========================================
        // LEVEL COMPLETE MODAL
        // ==========================================

        showLevelCompleteModal(levelNumber) {
            const clue = GameState.ClueRegistry[levelNumber];
            const nextLevel = levelNumber + 1;
            const isLastLevel = levelNumber >= 5;

            const html = `
                <div class="modal-card">
                    <div class="modal-header">
                        <h3 class="modal-title"><span>🎉</span> Case #${levelNumber} Solved!</h3>
                    </div>
                    <div class="modal-body">
                        <div class="celebration-banner">
                            <div class="celebration-character">
                                ${DetectiveArt.getDetective("celebrating", 120, 140)}
                            </div>
                            <h3 class="celebration-title">Incredible Deduction!</h3>
                            <p class="celebration-sub">You have recovered vital evidence from the scene.</p>
                        </div>

                        ${
                            clue
                                ? `
                            <div class="clue-item-card unlocked" style="margin: 16px 0;">
                                <div class="clue-icon-box">🗝️</div>
                                <div class="clue-item-info">
                                    <h4>Clue Acquired: ${clue.title}</h4>
                                    <p>${clue.desc}</p>
                                </div>
                            </div>
                        `
                                : ""
                        }

                        <div class="victory-score-box">
                            <div class="victory-score-label">Case Bonus Awarded</div>
                            <div class="victory-score-num">+250 PTS</div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="window.soundDetectiveGame.showMapScreen()">
                            🗺️ Kingdom Map
                        </button>
                        ${
                            !isLastLevel
                                ? `
                            <button class="btn btn-primary" onclick="window.soundDetectiveGame.startLevel(${nextLevel})">
                                Next Case: #${nextLevel} ➔
                            </button>
                        `
                                : `
                            <button class="btn btn-primary" onclick="window.soundDetectiveUI.showVictoryModal()">
                                Grand Finale 🏆
                            </button>
                        `
                        }
                    </div>
                </div>
            `;
            this.openModal(html);
        }

        // ==========================================
        // GAME OVER MODAL
        // ==========================================

        showGameOverModal(levelNumber) {
            const html = `
                <div class="modal-card">
                    <div class="modal-header">
                        <h3 class="modal-title"><span>⚠️</span> Sound Trail Lost!</h3>
                    </div>
                    <div class="modal-body">
                        <div class="celebration-banner">
                            <div class="celebration-character">
                                ${DetectiveArt.getDetective("thinking", 120, 140)}
                            </div>
                            <h3 class="celebration-title" style="color:var(--accent-crimson)">Out of Musical Hearts!</h3>
                            <p class="celebration-sub">The thief slipped into the shadows, but your investigation is not over.</p>
                        </div>
                        <p style="font-size:14px; text-align:center; color:#9cb3c9; margin: 12px 0;">
                            A true Sound Detective listens closely, pauses, and tries again with fresh ears!
                        </p>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="window.soundDetectiveGame.showMapScreen()">
                            🗺️ Kingdom Map
                        </button>
                        <button class="btn btn-primary" onclick="window.soundDetectiveGame.startLevel(${levelNumber})">
                            🔄 Retry Case #${levelNumber}
                        </button>
                    </div>
                </div>
            `;
            this.openModal(html);
        }

        // ==========================================
        // GRAND VICTORY MODAL
        // ==========================================

        showVictoryModal() {
            let rank = "Master Sound Detective";
            if (this.state.score >= 2500) rank = "Legendary Royal Maestro";
            else if (this.state.score >= 1800) rank = "Grand Musical Sleuth";

            const html = `
                <div class="modal-card" style="max-width: 620px;">
                    <div class="modal-header" style="background: linear-gradient(135deg, rgba(255,190,59,0.2), rgba(255,121,63,0.1));">
                        <h3 class="modal-title" style="color:var(--accent-gold);">
                            <span>👑</span> THE MUSIC KINGDOM IS SAVED!
                        </h3>
                    </div>
                    <div class="modal-body">
                        <div class="celebration-banner">
                            <div class="celebration-character">
                                ${DetectiveArt.getGoldenMelody(130, 140)}
                            </div>
                            <h3 class="celebration-title" style="font-size:32px;">The Golden Melody Has Returned!</h3>
                            <p class="celebration-sub">All pianos, flutes, guitars, and drums across the realm play in divine harmony once again.</p>
                        </div>

                        <div class="victory-score-box" style="border-color:var(--accent-gold); box-shadow:0 0 25px rgba(255,190,59,0.25);">
                            <div class="victory-score-label">Detective Rank Earned</div>
                            <div class="victory-score-num" style="font-size:28px; margin-bottom:6px;">${rank}</div>
                            <div style="font-size:16px; color:#ffffff;">Final Score: <strong>${this.state.score.toLocaleString()}</strong> PTS</div>
                            <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">Hints Requested: ${this.state.hintsUsed} | Clues Collected: 5/5</div>
                        </div>

                        <div style="background:var(--bg-primary); border-radius:12px; padding:14px; text-align:center; font-size:13px; color:#a0aec0; line-height:1.5;">
                            "Through timbre, melody, acoustic clarity, rhythm, and harmony, you proved that listening is the most powerful magic in the kingdom."
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="window.soundDetectiveGame.showMapScreen()">
                            🗺️ Case Map
                        </button>
                        <button class="btn btn-primary" onclick="window.soundDetectiveGame.resetAndRestart()">
                            🔄 Play Again from Case 1
                        </button>
                    </div>
                </div>
            `;
            this.openModal(html);
        }
    }

    window.GameUI = GameUI;
})(window);
