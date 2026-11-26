/**
 * @file game.test.js
 * Unit tests for Sound Detective game state, level data, and SVG art generation.
 *
 * @license AGPL-3.0-or-later
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

function loadModule(relativePath, context) {
    const fullPath = path.resolve(__dirname, "..", relativePath);
    const code = fs.readFileSync(fullPath, "utf8");
    vm.runInNewContext(code, context);
}

describe("Sound Detective – Educational Game Suite", () => {
    let context;

    beforeEach(() => {
        const mockStorage = {};
        context = {
            window: {},
            console: console,
            localStorage: {
                getItem: key => (key in mockStorage ? mockStorage[key] : null),
                setItem: (key, val) => {
                    mockStorage[key] = String(val);
                },
                removeItem: key => {
                    delete mockStorage[key];
                }
            }
        };
        context.window = context;

        loadModule("js/game-state.js", context);
        loadModule("js/detective-art.js", context);
        loadModule("js/level-data.js", context);
    });

    describe("GameState Management", () => {
        test("initializes with default settings", () => {
            const state = new context.GameState();
            expect(state.score).toBe(0);
            expect(state.lives).toBe(3);
            expect(state.maxLives).toBe(3);
            expect(state.currentLevel).toBe(1);
            expect(state.unlockedLevels).toEqual([1]);
            expect(state.completedLevels).toEqual([]);
            expect(state.clues).toEqual([]);
        });

        test("score increases with combo streak multipliers", () => {
            const state = new context.GameState();
            const gain1 = state.addScore(100);
            expect(gain1).toBe(100);
            expect(state.score).toBe(100);
            expect(state.streak).toBe(1);

            const gain2 = state.addScore(100);
            expect(gain2).toBe(125); // 1 + 0.25 = 1.25x
            expect(state.score).toBe(225);
            expect(state.streak).toBe(2);
        });

        test("losing lives resets streak and clamps at zero", () => {
            const state = new context.GameState();
            state.addScore(100);
            expect(state.streak).toBe(1);

            expect(state.loseLife()).toBe(2);
            expect(state.streak).toBe(0);
            expect(state.loseLife()).toBe(1);
            expect(state.loseLife()).toBe(0);
            expect(state.loseLife()).toBe(0); // clamps at 0
        });

        test("completing levels unlocks subsequent levels and awards clue artifacts", () => {
            const state = new context.GameState();
            state.completeLevel(1);

            expect(state.completedLevels).toContain(1);
            expect(state.unlockedLevels).toContain(2);
            expect(state.clues.length).toBe(1);
            expect(state.clues[0].id).toBe("ivory_key");
            expect(state.score).toBe(250); // level completion bonus
        });

        test("persistence saves and restores progress", () => {
            const state1 = new context.GameState();
            state1.addScore(300);
            state1.completeLevel(1);

            const state2 = new context.GameState();
            expect(state2.score).toBe(state1.score);
            expect(state2.unlockedLevels).toContain(2);
            expect(state2.clues.length).toBe(1);
        });

        test("resetProgress resets all state and storage", () => {
            const state = new context.GameState();
            state.completeLevel(1);
            state.completeLevel(2);
            state.resetProgress();

            expect(state.score).toBe(0);
            expect(state.unlockedLevels).toEqual([1]);
            expect(state.completedLevels).toEqual([]);
            expect(state.clues).toEqual([]);
        });
    });

    describe("LevelData Integrity", () => {
        test("all 5 levels are present with valid titles and storylines", () => {
            const data = context.LevelData;
            expect(Object.keys(data)).toEqual(["1", "2", "3", "4", "5"]);

            for (let lvl = 1; lvl <= 5; lvl++) {
                expect(data[lvl].title).toBeDefined();
                expect(data[lvl].story).toBeDefined();
            }
        });

        test("Level 1 contains valid instrument rounds", () => {
            const l1 = context.LevelData[1];
            expect(l1.rounds.length).toBeGreaterThanOrEqual(4);
            l1.rounds.forEach(round => {
                expect(["piano", "flute", "guitar", "drum"]).toContain(round.targetInstrument);
                expect(round.choices.length).toBe(4);
                expect(round.hintText).toBeDefined();
            });
        });

        test("Level 2 contains crystal chime notes and sequences", () => {
            const l2 = context.LevelData[2];
            expect(l2.crystals.length).toBe(4);
            expect(l2.rounds.length).toBeGreaterThanOrEqual(3);
            l2.rounds.forEach(round => {
                expect(round.sequence.length).toBeGreaterThanOrEqual(3);
            });
        });

        test("Level 3 contains acoustic orbs with exactly one odd sound per round", () => {
            const l3 = context.LevelData[3];
            expect(l3.rounds.length).toBe(3);
            l3.rounds.forEach(round => {
                expect(round.orbs.length).toBe(3);
                const oddCount = round.orbs.filter(o => o.isOdd).length;
                expect(oddCount).toBe(1);
            });
        });

        test("Level 4 contains valid rhythm patterns with beats and rests", () => {
            const l4 = context.LevelData[4];
            expect(l4.rounds.length).toBe(3);
            l4.rounds.forEach(round => {
                expect(round.bpm).toBeGreaterThan(0);
                expect(round.targetPattern.length).toBe(4);
                expect(round.visualLabels.length).toBe(4);
            });
        });

        test("Level 5 contains 3 finale phases", () => {
            const l5 = context.LevelData[5];
            expect(l5.phases.length).toBe(3);
            expect(l5.phases[0].phase).toBe(1);
            expect(l5.phases[1].phase).toBe(2);
            expect(l5.phases[2].phase).toBe(3);
        });
    });

    describe("DetectiveArt Vector Illustration", () => {
        test("generates detective SVG for various poses", () => {
            const art = context.DetectiveArt;
            const poses = ["neutral", "investigating", "thinking", "celebrating"];
            poses.forEach(pose => {
                const svg = art.getDetective(pose, 100, 120);
                expect(svg).toContain("<svg");
                expect(svg).toContain("</svg>");
                expect(svg).toContain("detective-character");
            });
        });

        test("generates all instrument vector cards", () => {
            const art = context.DetectiveArt;
            const instruments = ["piano", "flute", "guitar", "drum"];
            instruments.forEach(inst => {
                const svg = art.getInstrumentIcon(inst, 80);
                expect(svg).toContain("<svg");
                expect(svg).toContain("</svg>");
            });
        });

        test("generates the radiant Golden Melody artifact SVG", () => {
            const art = context.DetectiveArt;
            const svg = art.getGoldenMelody(120, 140);
            expect(svg).toContain("<svg");
            expect(svg).toContain("golden-melody-artifact");
        });
    });
});
