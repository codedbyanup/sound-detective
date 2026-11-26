/**
 * @file game.js
 * Sound Detective – Master Game Controller & Scene Orchestrator
 * Integrates audio, game state, level manager, and UI.
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    class SoundDetectiveGame {
        constructor() {
            this.audio = new AudioEngine();
            this.state = new GameState();
            this.ui = new GameUI(this.state, this.audio);
            this.levels = new LevelManager(this.audio, this.state, this.ui);

            // Cache UI screens
            this.screenTitle = document.getElementById("screenTitle");
            this.screenMap = document.getElementById("screenMap");
            this.screenLevel = document.getElementById("screenLevel");
            this.levelContainer = document.getElementById("levelContainer");
            this.mapGrid = document.getElementById("kingdomMapGrid");

            // Buttons
            this.btnStartInvestigation = document.getElementById("btnStartInvestigation");
            this.btnTitleHowToPlay = document.getElementById("btnTitleHowToPlay");
            this.btnReturnToMap = document.getElementById("btnReturnToMap");
            this.brandHeader = document.getElementById("brandHeader");

            this.hasStartedAudio = false;

            this.initListeners();
            this.renderMapNodes();
            this.showTitleScreen();
        }

        initListeners() {
            // First user interaction unlocks Web Audio context
            const unlockAudio = () => {
                if (!this.hasStartedAudio) {
                    this.audio.init();
                    if (this.state.musicEnabled && !this.audio.musicPlaying) {
                        this.audio.startBGM();
                    }
                    this.hasStartedAudio = true;
                }
            };

            if (this.btnStartInvestigation) {
                this.btnStartInvestigation.addEventListener("click", () => {
                    unlockAudio();
                    this.audio.playClueFound();
                    this.showMapScreen();
                });
            }

            if (this.btnTitleHowToPlay) {
                this.btnTitleHowToPlay.addEventListener("click", () => {
                    unlockAudio();
                    this.ui.showHowToPlayModal();
                });
            }

            if (this.btnReturnToMap) {
                this.btnReturnToMap.addEventListener("click", () => {
                    unlockAudio();
                    this.showMapScreen();
                });
            }

            if (this.brandHeader) {
                this.brandHeader.addEventListener("click", () => {
                    this.showTitleScreen();
                });
            }

            // Global click to ensure audio context is active
            window.addEventListener("click", unlockAudio, { once: true });
        }

        switchScreen(targetScreen) {
            [this.screenTitle, this.screenMap, this.screenLevel].forEach(screen => {
                if (screen) {
                    screen.classList.remove("active");
                }
            });

            if (targetScreen) {
                targetScreen.classList.add("active");
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        }

        showTitleScreen() {
            this.switchScreen(this.screenTitle);
            this.ui.updateHUD();
        }

        showMapScreen() {
            this.renderMapNodes();
            this.switchScreen(this.screenMap);
            this.ui.updateHUD();
        }

        renderMapNodes() {
            if (!this.mapGrid) return;
            this.mapGrid.innerHTML = "";

            const levelIcons = {
                1: "🎻",
                2: "💎",
                3: "🔮",
                4: "⏱️",
                5: "👑"
            };

            for (let lvl = 1; lvl <= 5; lvl++) {
                const data = LevelData[lvl];
                const isUnlocked = this.state.isLevelUnlocked(lvl);
                const isCompleted = this.state.isLevelCompleted(lvl);
                const isCurrent = this.state.currentLevel === lvl;

                const card = document.createElement("div");
                card.className = `case-node-card ${isUnlocked ? "unlocked" : "locked"} ${isCompleted ? "completed" : ""} ${isCurrent && !isCompleted ? "active" : ""}`;
                card.setAttribute("data-level", lvl);

                let statusText = "🔒 Locked";
                if (isCompleted) statusText = "✓ Case Solved";
                else if (isUnlocked) statusText = "▶ Investigate";

                card.innerHTML = `
                    <span class="case-num-badge">Case #${lvl}</span>
                    <div class="case-icon-wrapper" style="font-size: 44px;">
                        ${levelIcons[lvl]}
                    </div>
                    <h3 class="case-title">${data.title.split(": ")[1] || data.title}</h3>
                    <div class="case-location">${data.subtitle || "Kingdom Mystery"}</div>
                    <div class="case-status-badge ${isCurrent && isUnlocked && !isCompleted ? "current" : ""}">${statusText}</div>
                `;

                if (isUnlocked) {
                    card.addEventListener("click", () => {
                        this.startLevel(lvl);
                    });
                }

                this.mapGrid.appendChild(card);
            }
        }

        startLevel(levelNumber) {
            this.ui.closeModal();
            this.state.startLevel(levelNumber);
            this.ui.updateHUD();
            this.switchScreen(this.screenLevel);

            if (!this.levelContainer) return;
            this.levelContainer.innerHTML = "";

            switch (levelNumber) {
                case 1:
                    this.levels.setupLevel1(this.levelContainer);
                    break;
                case 2:
                    this.levels.setupLevel2(this.levelContainer);
                    break;
                case 3:
                    this.levels.setupLevel3(this.levelContainer);
                    break;
                case 4:
                    this.levels.setupLevel4(this.levelContainer);
                    break;
                case 5:
                    this.levels.setupLevel5(this.levelContainer);
                    break;
                default:
                    this.levels.setupLevel1(this.levelContainer);
                    break;
            }
        }

        resetAndRestart() {
            this.state.resetProgress();
            this.ui.closeModal();
            this.startLevel(1);
        }
    }

    // Initialize game when DOM is ready
    window.addEventListener("DOMContentLoaded", () => {
        const game = new SoundDetectiveGame();
        window.soundDetectiveGame = game;
        window.soundDetectiveUI = game.ui;
    });

    window.SoundDetectiveGame = SoundDetectiveGame;
})(window);
