/**
 * @file level-data.js
 * Sound Detective – Level Data, Story Prompts, & Musical Challenge Definitions
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    const LevelData = {
        1: {
            title: "Level 1: The Missing Instrument",
            subtitle: "Workshop of Whispering Woods",
            story: "A famous royal instrument has lost its voice and identity! Listen to the sound echoing in the workshop and deduce which instrument it belongs to.",
            clueAwarded: "The Ivory Key of Harmony",
            rounds: [
                {
                    targetInstrument: "piano",
                    notes: ["C4", "E4", "G4", "C5"],
                    tempo: 0.35,
                    choices: [
                        {
                            id: "piano",
                            name: "Grand Piano",
                            hint: "Notice the rich, hammered percussive attack of felt hitting steel strings."
                        },
                        {
                            id: "flute",
                            name: "Wooden Flute",
                            hint: "A flute has a gentle, airy breath sound, not struck strings."
                        },
                        {
                            id: "drum",
                            name: "Snare Drum",
                            hint: "A snare drum has a noisy, unpitched snap, not melodic notes."
                        },
                        {
                            id: "guitar",
                            name: "Acoustic Guitar",
                            hint: "A guitar has a sharper plucked twang with nylon or steel vibrations."
                        }
                    ],
                    hintText:
                        "Listen closely to the acoustic warmth and the crisp hammer strike followed by ringing sustain. That's a keyboard instrument!"
                },
                {
                    targetInstrument: "flute",
                    notes: ["G4", "B4", "D5", "G5"],
                    tempo: 0.45,
                    choices: [
                        {
                            id: "guitar",
                            name: "Acoustic Guitar",
                            hint: "A guitar has a plucked string sound, not a gentle stream of air."
                        },
                        {
                            id: "flute",
                            name: "Wooden Flute",
                            hint: "Pure vibrating air column with subtle breathiness and sweet vibrato!"
                        },
                        {
                            id: "drum",
                            name: "Snare Drum",
                            hint: "Drums produce rhythmic percussion rather than flowing sustained pitches."
                        },
                        {
                            id: "piano",
                            name: "Grand Piano",
                            hint: "Piano notes decay steadily after being struck; this sound floats with breath!"
                        }
                    ],
                    hintText:
                        "Notice the smooth, breathy sound that floats like a bird. This woodwind instrument uses vibrating air instead of strings!"
                },
                {
                    targetInstrument: "guitar",
                    notes: ["E3", "A3", "D4", "G4"],
                    tempo: 0.38,
                    choices: [
                        {
                            id: "flute",
                            name: "Wooden Flute",
                            hint: "This sound has distinct plucked string transients, not breath."
                        },
                        {
                            id: "piano",
                            name: "Grand Piano",
                            hint: "A piano has heavier bass hammer resonance; this has a distinct wooden twang."
                        },
                        {
                            id: "guitar",
                            name: "Acoustic Guitar",
                            hint: "Acoustic string plucked by fingers, vibrating across a wooden soundboard!"
                        },
                        {
                            id: "drum",
                            name: "Snare Drum",
                            hint: "Drums rattle without melodic string pitch."
                        }
                    ],
                    hintText:
                        "Hear the bright pluck and the vibrant twang of taut strings over a hollow wooden body. It's a string instrument played with fingers!"
                },
                {
                    targetInstrument: "drum",
                    notes: ["snare"],
                    tempo: 0.3,
                    choices: [
                        {
                            id: "flute",
                            name: "Wooden Flute",
                            hint: "Flutes play soft notes; this sound is a sharp rhythmic crack!"
                        },
                        {
                            id: "drum",
                            name: "Snare Drum",
                            hint: "Tight drumhead struck by sticks, with metal wires rattling underneath!"
                        },
                        {
                            id: "guitar",
                            name: "Acoustic Guitar",
                            hint: "Guitars produce musical pitch; this is purely percussive."
                        },
                        {
                            id: "piano",
                            name: "Grand Piano",
                            hint: "Pianos have keys and melodic harmony; this is unpitched rhythm."
                        }
                    ],
                    hintText:
                        "Listen to the sharp, energetic crack and the metallic rattle of snare wires underneath. This percussion keeps the kingdom's beat!"
                }
            ]
        },

        2: {
            title: "Level 2: The Secret Melody",
            subtitle: "The Melodic Caves",
            story: "The thief left a glowing musical cipher on crystal stalactites inside the cave. Listen carefully to the sequence of notes and play them back in exact order!",
            clueAwarded: "The Cipher Scroll",
            crystals: [
                {
                    id: "C4",
                    name: "Ruby Do",
                    solfege: "Do",
                    note: "C4",
                    color: "#e53e3e",
                    glow: "#feb2b2"
                },
                {
                    id: "E4",
                    name: "Amber Mi",
                    solfege: "Mi",
                    note: "E4",
                    color: "#dd6b20",
                    glow: "#fbd38d"
                },
                {
                    id: "G4",
                    name: "Emerald Sol",
                    solfege: "Sol",
                    note: "G4",
                    color: "#38a169",
                    glow: "#9ae6b4"
                },
                {
                    id: "C5",
                    name: "Sapphire Do'",
                    solfege: "High Do",
                    note: "C5",
                    color: "#3182ce",
                    glow: "#90cdf4"
                }
            ],
            rounds: [
                {
                    title: "Round 1: The Rising Triad",
                    sequence: ["C4", "E4", "G4"],
                    hint: "The melody climbs steadily upward like steps on a staircase: Do -> Mi -> Sol."
                },
                {
                    title: "Round 2: The Crystal Leap",
                    sequence: ["C4", "G4", "E4", "C5"],
                    hint: "Starts low on Do, leaps high to Sol, drops to Mi, then reaches the peak High Do'!"
                },
                {
                    title: "Round 3: The Thief's Secret Code",
                    sequence: ["G4", "E4", "C4", "E4", "C5"],
                    hint: "A cascading wave: High Sol, down to Mi, down to Do, back up to Mi, and grand leap to High Do!"
                }
            ]
        },

        3: {
            title: "Level 3: Find the Odd Sound",
            subtitle: "Chamber of Acoustics",
            story: "The thief tried to tamper with the kingdom's acoustic orbs! Two sound orbs produce identical frequencies, but one has been altered. Find the odd one out!",
            clueAwarded: "The Resonance Crystal",
            rounds: [
                {
                    title: "Round 1: The Pitch Anomaly",
                    type: "pitch",
                    orbs: [
                        { id: "A", inst: "piano", note: "A4", isOdd: false, label: "Orb Alpha" },
                        { id: "B", inst: "piano", note: "A4", isOdd: false, label: "Orb Beta" },
                        { id: "C", inst: "piano", note: "D5", isOdd: true, label: "Orb Gamma" }
                    ],
                    hint: "Two of the orbs sing at the same standard pitch (A4 440Hz). Listen for the one that sounds distinctly higher!"
                },
                {
                    title: "Round 2: The Timbre Disguise",
                    type: "timbre",
                    orbs: [
                        { id: "A", inst: "piano", note: "C4", isOdd: false, label: "Orb Alpha" },
                        { id: "B", inst: "flute", note: "C4", isOdd: true, label: "Orb Beta" },
                        { id: "C", inst: "piano", note: "C4", isOdd: false, label: "Orb Gamma" }
                    ],
                    hint: "All orbs are playing the exact same note (Middle C), but one has an airy wooden tone instead of a piano hammer!"
                },
                {
                    title: "Round 3: The Octave Illusion",
                    type: "octave",
                    orbs: [
                        { id: "A", inst: "guitar", note: "E4", isOdd: false, label: "Orb Alpha" },
                        { id: "B", inst: "guitar", note: "E3", isOdd: true, label: "Orb Beta" },
                        { id: "C", inst: "guitar", note: "E4", isOdd: false, label: "Orb Gamma" }
                    ],
                    hint: "Listen to the depth of the sound. One orb vibrates an entire octave lower with deep bass resonance."
                }
            ]
        },

        4: {
            title: "Level 4: The Rhythm Criminal",
            subtitle: "The Clockwork Tower",
            story: "The thief escaped into the Clockwork Tower and locked the vault with a rhythmic clockwork code. Listen to the metronome, watch the beat, and tap the rhythm in time!",
            clueAwarded: "The Clockwork Gear",
            rounds: [
                {
                    title: "Round 1: The Steady March (4/4 Beat)",
                    bpm: 100,
                    beats: [1, 2, 3, 4],
                    targetPattern: [1, 1, 1, 1], // quarter notes on every beat
                    visualLabels: ["Beat 1", "Beat 2", "Beat 3", "Beat 4"],
                    hint: "Tap on every single beat like a steady ticking clock: 1 - 2 - 3 - 4!"
                },
                {
                    title: "Round 2: The Missing Beat (Rhythm with Rest)",
                    bpm: 100,
                    beats: [1, 2, 3, 4],
                    targetPattern: [1, 1, 0, 1], // beat 3 is a rest!
                    visualLabels: ["Beat 1", "Beat 2", "REST", "Beat 4"],
                    hint: "Tap on beat 1, tap on beat 2, wait silently on beat 3 (Rest!), then tap on beat 4!"
                },
                {
                    title: "Round 3: The Syncopated Clock (Swing Groove)",
                    bpm: 100,
                    beats: [1, 2, 3, 4],
                    targetPattern: [1, 0, 1, 1], // beat 2 is a rest, beats 3 and 4 are energetic
                    visualLabels: ["Beat 1", "REST", "Beat 3", "Beat 4"],
                    hint: "Start strong on 1, let beat 2 rest, then tap double on 3 and 4!"
                }
            ]
        },

        5: {
            title: "Level 5: Recover the Golden Melody",
            subtitle: "The Royal Palace Vault",
            story: "The final showdown! The Golden Melody has been broken into 3 musical puzzle pieces. Reassemble the harmony, melody, and tempo to unlock the vault and restore the Music Kingdom!",
            clueAwarded: "The Golden Melody",
            phases: [
                {
                    phase: 1,
                    title: "Step 1: Choose the Royal Harmony Instrument",
                    prompt: "Which instrument forms the harmonic foundation of the Golden Melody?",
                    options: [
                        {
                            id: "piano",
                            name: "Grand Piano",
                            correct: true,
                            desc: "The king of instruments provides rich chordal harmony."
                        },
                        {
                            id: "snare",
                            name: "Snare Drum",
                            correct: false,
                            desc: "Drums provide rhythm, not pitch chords."
                        },
                        {
                            id: "triangle",
                            name: "Metal Triangle",
                            correct: false,
                            desc: "Too light for harmonic foundations."
                        }
                    ],
                    hint: "Choose the versatile polyphonic keyboard instrument capable of playing multi-note chords."
                },
                {
                    phase: 2,
                    title: "Step 2: Sequence the Three Melody Phrases",
                    prompt: "The Golden Melody has 3 musical phrases. Order them from beginning to grand climax!",
                    phrases: [
                        {
                            id: "A",
                            name: "Phrase A: The Joyful Ascent (C4 - E4 - G4 - C5)",
                            inst: "piano",
                            notes: ["C4", "E4", "G4", "C5"]
                        },
                        {
                            id: "B",
                            name: "Phrase B: The Playful Descent (B4 - A4 - G4 - E4)",
                            inst: "flute",
                            notes: ["B4", "A4", "G4", "E4"]
                        },
                        {
                            id: "C",
                            name: "Phrase C: The Grand Resolution (F4 - A4 - C5 - E5)",
                            inst: "flute",
                            notes: ["F4", "A4", "C5", "E5"]
                        }
                    ],
                    correctOrder: ["A", "B", "C"],
                    hint: "Start with the climbing opening theme (A), followed by the melodic middle variation (B), resolving in the soaring grand finale (C)!"
                },
                {
                    phase: 3,
                    title: "Step 3: Set the Royal Master Tempo",
                    prompt: "Choose the lively Allegro tempo to breathe life back into the kingdom!",
                    options: [
                        { bpm: 60, name: "60 BPM (Adagio - Slow)", correct: false },
                        { bpm: 120, name: "120 BPM (Allegro - Joyful & Lively)", correct: true },
                        { bpm: 220, name: "220 BPM (Presto - Too fast!)", correct: false }
                    ],
                    hint: "A standard joyous, marching celebration tempo is Allegro (around 120 beats per minute)."
                }
            ]
        }
    };

    window.LevelData = LevelData;
})(window);
