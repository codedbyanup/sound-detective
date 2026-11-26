/**
 * @file game-state.js
 * Sound Detective – Game State & Persistence Manager
 * Tracks scores, lives, level unlocks, clues, and local storage state.
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    const STORAGE_KEY = "sound_detective_saved_progress_v1";

    class GameState {
        constructor() {
            this.maxLives = 3;
            this.currentLevel = 1;
            this.lives = this.maxLives;
            this.score = 0;
            this.streak = 0;
            this.hintsUsed = 0;
            this.unlockedLevels = [1];
            this.completedLevels = [];
            this.clues = [];
            this.soundEnabled = true;
            this.musicEnabled = true;

            this.load();
        }

        /**
         * Clue definitions unlocked across levels
         */
        static get ClueRegistry() {
            return {
                1: {
                    id: "ivory_key",
                    title: "The Ivory Key",
                    location: "Workshop of Whispering Woods",
                    desc: "An enchanted piano key vibrating with pure acoustic tone. Proves the thief fled into the musical cavern.",
                    icon: "key"
                },
                2: {
                    id: "melody_scroll",
                    title: "The Cipher Scroll",
                    location: "The Melodic Caves",
                    desc: "A glowing parchment containing the four opening interval pitches of the Golden Melody.",
                    icon: "scroll"
                },
                3: {
                    id: "acoustic_crystal",
                    title: "The Resonance Crystal",
                    location: "The Acoustic Lab",
                    desc: "A crystal that filters out discordant sound waves, revealing the true harmonic resonance.",
                    icon: "crystal"
                },
                4: {
                    id: "gear_pendulum",
                    title: "The Clockwork Gear",
                    location: "The Clockwork Tower",
                    desc: "A rhythmic pendulum gear synchronized to the secret tempo of the Royal Vault.",
                    icon: "gear"
                },
                5: {
                    id: "golden_melody",
                    title: "The Golden Melody",
                    location: "The Royal Palace Vault",
                    desc: "The sacred treasure of the Music Kingdom has been recovered! Every instrument sings once more.",
                    icon: "melody"
                }
            };
        }

        /**
         * Reset state for current active level
         */
        startLevel(levelNumber) {
            this.currentLevel = levelNumber;
            this.lives = this.maxLives;
            this.hintsUsed = 0;
            this.streak = 0;
            this.save();
        }

        /**
         * Correct answer: award points with streak multiplier
         */
        addScore(basePoints = 100) {
            this.streak += 1;
            const multiplier = Math.min(3, 1 + (this.streak - 1) * 0.25);
            const gained = Math.round(basePoints * multiplier);
            this.score += gained;
            this.save();
            return gained;
        }

        /**
         * Incorrect answer: lose a life
         */
        loseLife() {
            this.streak = 0;
            this.lives = Math.max(0, this.lives - 1);
            this.save();
            return this.lives;
        }

        /**
         * Complete current level and unlock next level
         */
        completeLevel(levelNumber) {
            if (!this.completedLevels.includes(levelNumber)) {
                this.completedLevels.push(levelNumber);
            }

            const nextLevel = levelNumber + 1;
            if (nextLevel <= 5 && !this.unlockedLevels.includes(nextLevel)) {
                this.unlockedLevels.push(nextLevel);
            }

            // Award clue for this level
            const clue = GameState.ClueRegistry[levelNumber];
            if (clue && !this.clues.some(c => c.id === clue.id)) {
                this.clues.push(clue);
            }

            // Completion bonus
            this.score += 250;
            this.save();
        }

        /**
         * Check if level is unlocked
         */
        isLevelUnlocked(levelNumber) {
            return this.unlockedLevels.includes(levelNumber);
        }

        /**
         * Check if level is completed
         */
        isLevelCompleted(levelNumber) {
            return this.completedLevels.includes(levelNumber);
        }

        /**
         * Save to localStorage
         */
        save() {
            try {
                const data = {
                    score: this.score,
                    unlockedLevels: this.unlockedLevels,
                    completedLevels: this.completedLevels,
                    clues: this.clues,
                    soundEnabled: this.soundEnabled,
                    musicEnabled: this.musicEnabled
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            } catch (e) {
                // Ignore storage quota or disabled storage in sandboxed iframes
            }
        }

        /**
         * Load from localStorage
         */
        load() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const data = JSON.parse(raw);
                    if (data.score !== undefined) this.score = data.score;
                    if (Array.isArray(data.unlockedLevels))
                        this.unlockedLevels = data.unlockedLevels;
                    if (Array.isArray(data.completedLevels))
                        this.completedLevels = data.completedLevels;
                    if (Array.isArray(data.clues)) this.clues = data.clues;
                    if (data.soundEnabled !== undefined) this.soundEnabled = data.soundEnabled;
                    if (data.musicEnabled !== undefined) this.musicEnabled = data.musicEnabled;
                }
            } catch (e) {
                // Use defaults
            }
        }

        /**
         * Reset entire game progress
         */
        resetProgress() {
            try {
                localStorage.removeItem(STORAGE_KEY);
            } catch (e) {}

            this.score = 0;
            this.lives = this.maxLives;
            this.streak = 0;
            this.hintsUsed = 0;
            this.currentLevel = 1;
            this.unlockedLevels = [1];
            this.completedLevels = [];
            this.clues = [];
            this.save();
        }
    }

    window.GameState = GameState;
})(window);
