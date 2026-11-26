/**
 * @file integration.test.js
 * End-to-end integration test for Sound Detective UI, level flow, and modal interactions.
 *
 * @license AGPL-3.0-or-later
 */

const fs = require("fs");
const path = require("path");

describe("Sound Detective – Full End-to-End Simulation", () => {
    beforeEach(() => {
        const htmlPath = path.resolve(__dirname, "..", "index.html");
        let htmlContent = fs.readFileSync(htmlPath, "utf8");

        // Remove script tags from HTML to manually load into global window with mocks
        htmlContent = htmlContent.replace(/<script src="js\/.*?"><\/script>/g, "");

        // Set body and document content
        document.documentElement.innerHTML = htmlContent;

        // Mock window methods not implemented in JSDOM
        window.scrollTo = jest.fn();

        // Mock Web Audio API on window
        window.AudioContext = class MockAudioContext {
            constructor() {
                this.currentTime = 0;
                this.sampleRate = 44100;
                this.destination = {};
                this.state = "running";
            }
            createGain() {
                return {
                    gain: {
                        setValueAtTime: jest.fn(),
                        linearRampToValueAtTime: jest.fn(),
                        exponentialRampToValueAtTime: jest.fn()
                    },
                    connect: jest.fn()
                };
            }
            createOscillator() {
                return {
                    frequency: {
                        setValueAtTime: jest.fn(),
                        linearRampToValueAtTime: jest.fn(),
                        exponentialRampToValueAtTime: jest.fn()
                    },
                    type: "sine",
                    connect: jest.fn(),
                    start: jest.fn(),
                    stop: jest.fn()
                };
            }
            createBiquadFilter() {
                return {
                    frequency: {
                        setValueAtTime: jest.fn(),
                        linearRampToValueAtTime: jest.fn(),
                        exponentialRampToValueAtTime: jest.fn()
                    },
                    type: "lowpass",
                    connect: jest.fn()
                };
            }
            createBuffer() {
                return {
                    getChannelData: () => new Float32Array(100)
                };
            }
            createBufferSource() {
                return {
                    buffer: null,
                    loop: false,
                    connect: jest.fn(),
                    start: jest.fn(),
                    stop: jest.fn()
                };
            }
        };

        // Load game scripts in dependency order
        const scripts = [
            "js/audio-engine.js",
            "js/game-state.js",
            "js/detective-art.js",
            "js/level-data.js",
            "js/levels.js",
            "js/ui.js",
            "js/game.js"
        ];

        scripts.forEach(scriptRel => {
            const scriptPath = path.resolve(__dirname, "..", scriptRel);
            const scriptCode = fs.readFileSync(scriptPath, "utf8");
            window.eval(scriptCode);
        });

        // Trigger DOMContentLoaded manually
        const event = new window.Event("DOMContentLoaded");
        window.dispatchEvent(event);
    });

    test("Home screen initializes with Title and detective hero", () => {
        const titleScreen = document.getElementById("screenTitle");
        expect(titleScreen.classList.contains("active")).toBe(true);

        const mainTitle = document.querySelector(".game-main-title");
        expect(mainTitle.textContent).toBe("SOUND DETECTIVE");

        const btnStart = document.getElementById("btnStartInvestigation");
        expect(btnStart).not.toBeNull();
    });

    test("Clicking 'How to Play' opens field guide modal, and close button closes it", () => {
        const btnHowToPlay = document.getElementById("btnTitleHowToPlay");
        btnHowToPlay.click();

        const backdrop = document.getElementById("modalBackdrop");
        expect(backdrop.classList.contains("open")).toBe(true);

        const modalTitle = document.querySelector(".modal-title");
        expect(modalTitle.textContent).toContain("Field Guide");

        const closeBtn = document.querySelector(".btn-close-modal");
        closeBtn.click();
        expect(backdrop.classList.contains("open")).toBe(false);
    });

    test("Clicking 'Start Investigation' transitions to Kingdom Map screen", () => {
        const btnStart = document.getElementById("btnStartInvestigation");
        btnStart.click();

        const titleScreen = document.getElementById("screenTitle");
        const mapScreen = document.getElementById("screenMap");

        expect(titleScreen.classList.contains("active")).toBe(false);
        expect(mapScreen.classList.contains("active")).toBe(true);

        // 5 cases should be in the map grid
        const cards = document.querySelectorAll(".case-node-card");
        expect(cards.length).toBe(5);

        // Case 1 should be unlocked, Case 2-5 locked
        expect(cards[0].classList.contains("unlocked")).toBe(true);
        expect(cards[1].classList.contains("locked")).toBe(true);
    });

    test("Clicking Case 1 launches Level 1: The Missing Instrument", () => {
        const btnStart = document.getElementById("btnStartInvestigation");
        btnStart.click();

        const case1Card = document.querySelector('.case-node-card[data-level="1"]');
        case1Card.click();

        const levelScreen = document.getElementById("screenLevel");
        expect(levelScreen.classList.contains("active")).toBe(true);

        const levelTitle = document.querySelector(".level-title");
        expect(levelTitle.textContent).toContain("The Missing Instrument");

        const instrumentCards = document.querySelectorAll(".instrument-card");
        expect(instrumentCards.length).toBe(4);
    });

    test("Solving Level 1 round awards score and progresses", () => {
        const game = window.soundDetectiveGame;
        game.startLevel(1);

        const container = document.getElementById("levelContainer");
        const round = game.levels.activeLevelData.rounds[0]; // Piano target
        const pianoCard = container.querySelector(
            `.instrument-card[data-id="${round.targetInstrument}"]`
        );

        const initialScore = game.state.score;
        pianoCard.click();

        expect(game.state.score).toBeGreaterThan(initialScore);
        expect(pianoCard.classList.contains("correct")).toBe(true);
    });

    test("Clues notebook modal lists unlocked vs locked evidence", () => {
        const game = window.soundDetectiveGame;
        game.state.completeLevel(1); // Unlocks Ivory Key

        const btnNotebook = document.getElementById("btnNotebook");
        btnNotebook.click();

        const backdrop = document.getElementById("modalBackdrop");
        expect(backdrop.classList.contains("open")).toBe(true);

        const unlockedClues = document.querySelectorAll(".clue-item-card.unlocked");
        expect(unlockedClues.length).toBe(1);
        expect(unlockedClues[0].textContent).toContain("The Ivory Key");
    });

    test("Level 4 correctly handles beats, rests, and silence verification", () => {
        const game = window.soundDetectiveGame;
        game.startLevel(4);

        const container = document.getElementById("levelContainer");
        const round = game.levels.activeLevelData.rounds[0];

        // Verify guide banner and drum pad exist
        const guide = container.querySelector(".rhythm-guide-banner");
        expect(guide).not.toBeNull();

        const drumPad = container.querySelector("#btnDrumPad");
        expect(drumPad).not.toBeNull();

        const restBtn = container.querySelector("#btnRestAction");
        expect(restBtn).not.toBeNull();

        // Simulate a rest beat evaluation (expected = 0, beatHasBeenTapped = false)
        const roundWithRest = { targetPattern: [1, 1, 0, 1] };
        game.levels.currentBeatIdx = 2; // beat 2 is REST (0)
        game.levels.beatHasBeenTapped = false;
        game.levels.finalizeBeat(2, roundWithRest, container);

        expect(game.levels.rhythmResults[2]).toBe(true); // Silence kept is correct!
        const restFeedback = container.querySelector("#beatFeedback_2");
        expect(restFeedback.textContent).toBe("✓ Rest Kept!");
    });
});
