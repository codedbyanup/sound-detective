# 🕵️‍♂️ Sound Detective – The Mystery of the Stolen Melody

An interactive music-learning detective game designed for the **Sugar Labs / Music Blocks** community.

---

## 🌟 The Story & Concept

The **Music Kingdom** has fallen silent. The mysterious **Shadow Maestro** has broken into the Royal Palace Vault and stolen the kingdom's most sacred treasure: **The Golden Melody**.

Deprived of this resonant harmonic source, instruments across the realm have lost their identities and voices. As **Detective Clef**, the player travels through five mysterious acoustic realms, training their ears, deducing musical clues, solving rhythmic ciphers, and assembling the multi-track harmony needed to restore the Golden Melody!

---

## 🎵 Five Interactive Musical Levels

| Case # | Title                         | Realm                          | Musical Core Concept                     | Gameplay Mechanic                                                                                                                  |
| :----: | :---------------------------- | :----------------------------- | :--------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **1**  | **The Missing Instrument**    | _Workshop of Whispering Woods_ | **Timbre Recognition**                   | Listen to unknown sound samples; identify whether sound is struck (piano), blown (flute), plucked (guitar), or percussion (snare). |
| **2**  | **The Secret Melody**         | _The Melodic Caves_            | **Pitch Ear Training & Sequence Memory** | Simon-style crystalline chime sequence; memorize ascending/descending solfège intervals and repeat them.                           |
| **3**  | **Find the Odd Sound**        | _The Acoustic Lab_             | **Critical Listening & Discernment**     | Compare three resonating orbs; isolate acoustic anomalies across pitch micro-intervals, octave shifts, and timbre changes.         |
| **4**  | **The Rhythm Criminal**       | _The Clockwork Tower_          | **Rhythm & Metronome Meter**             | Observe pendulum metronome; tap beat patterns (downbeats, syncopation, and rests) using mouse clicks or the keyboard spacebar.     |
| **5**  | **Recover the Golden Melody** | _The Royal Palace Vault_       | **Harmonic Multi-Track Synthesis**       | Final puzzle: choose foundation harmony, order 3 melodic phrases into resolution, and dial in the royal vault tempo.               |

---

## 🛠️ Technical Architecture

This application was engineered with zero external asset dependencies, ensuring it runs completely offline in any browser or Sugar OS environment.

- **Synthesized Web Audio Engine (`js/audio-engine.js`)**:
    - **Piano**: Dual-harmonic triangle/sine oscillator with lowpass frequency envelope and rapid hammer attack.
    - **Flute**: Sine oscillator paired with bandpass-filtered noise for breathy embouchure and sweet vibrato.
    - **Acoustic Guitar**: Karplus-Strong plucked string modeling with woody resonance.
    - **Drums**: Dynamic dual-decay kick oscillator, white noise burst snare with resonant rim tone, and metallic high-pass hi-hat.
    - **BGM**: Live multi-track detective jazz groove featuring walking bass line, hi-hat swing, and vibraphone chords.
    - **Grand Finale**: 16-bar triumphant polyphonic orchestral composition uniting all four instruments.
- **Pure SVG Graphic Design (`js/detective-art.js`)**:
    - Expressive character art for Detective Clef (neutral, thinking, investigating, celebrating).
    - Silhouette for the Shadow Maestro.
    - Beautiful instrument vector cards, crystal bells, acoustic orbs, and the radiant Golden Melody artifact.
- **State & Local Persistence (`js/game-state.js`)**:
    - Unlocked case registry, lives system, streak multipliers, and evidence notebook backed by `localStorage`.

---

## 🚀 Running Locally

1. Clone or navigate to the repository directory:
    ```bash
    cd sound-detective
    ```
2. Start any local static HTTP server:
    ```bash
    # Python 3
    python -m http.server 3000

    # Or using Node
    npx serve .
    ```
3. Open your browser and navigate to:
    ```
    http://127.0.0.1:3000/sound-detective/index.html
    ```

---

## 🎯 Educational Standards & Music Blocks Alignment

- **Acoustic Physics**: Understanding how vibrations in air columns, struck strings, and drumheads shape timbre.
- **Ear Training**: Solfège pitch discrimination (Do, Mi, Sol, High Do).
- **Rhythmic Literacy**: Internalizing pulse, tempo (BPM), and rest intervals.
- **Music Composition**: Understanding structural progression: antecedent and consequent phrases, harmonic accompaniment, and tempo pacing.

---

## 📜 License

Licensed under the **GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later)** to match the Sugar Labs and Music Blocks open source standard.
