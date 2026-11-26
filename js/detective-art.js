/**
 * @file detective-art.js
 * Sound Detective – SVG Vector Illustration & Animation Library
 * Beautiful, cartoon-style detective characters, musical instruments, and scene art.
 * Pure self-contained scalable vector graphics.
 *
 * @license AGPL-3.0-or-later
 */

(function (window) {
    "use strict";

    const DetectiveArt = {
        /**
         * Friendly Detective Character (Detective Clef)
         * @param {string} pose - "neutral" | "investigating" | "celebrating" | "thinking"
         */
        getDetective(pose = "neutral", width = 160, height = 200) {
            let armRight = `
                <!-- Magnifying Glass Arm -->
                <path d="M100 95 Q125 110 135 90" stroke="#c28b5e" stroke-width="12" stroke-linecap="round" fill="none"/>
                <!-- Magnifying Glass -->
                <circle cx="140" cy="80" r="18" fill="rgba(180, 230, 255, 0.45)" stroke="#e6b800" stroke-width="5"/>
                <line x1="130" y1="92" x2="120" y2="108" stroke="#8a5323" stroke-width="6" stroke-linecap="round"/>
                <circle cx="137" cy="77" r="5" fill="#ffffff" opacity="0.8"/>
            `;

            let faceDetail = `
                <!-- Eyes -->
                <ellipse cx="65" cy="55" rx="5" ry="7" fill="#2d3748"/>
                <circle cx="67" cy="53" r="2" fill="#ffffff"/>
                <ellipse cx="85" cy="55" rx="5" ry="7" fill="#2d3748"/>
                <circle cx="87" cy="53" r="2" fill="#ffffff"/>
                <!-- Cheerful smile -->
                <path d="M68 68 Q75 75 82 68" stroke="#2d3748" stroke-width="3" stroke-linecap="round" fill="none"/>
            `;

            if (pose === "thinking") {
                faceDetail = `
                    <ellipse cx="65" cy="53" rx="5" ry="5" fill="#2d3748"/>
                    <circle cx="67" cy="51" r="2" fill="#ffffff"/>
                    <ellipse cx="85" cy="53" rx="5" ry="5" fill="#2d3748"/>
                    <circle cx="87" cy="51" r="2" fill="#ffffff"/>
                    <path d="M68 70 Q75 66 82 70" stroke="#2d3748" stroke-width="3" stroke-linecap="round" fill="none"/>
                `;
                armRight = `
                    <!-- Finger to chin thinking -->
                    <path d="M100 95 Q110 80 85 75" stroke="#c28b5e" stroke-width="12" stroke-linecap="round" fill="none"/>
                `;
            } else if (pose === "celebrating") {
                faceDetail = `
                    <!-- Happy squint eyes -->
                    <path d="M60 55 Q65 48 70 55" stroke="#2d3748" stroke-width="3.5" stroke-linecap="round" fill="none"/>
                    <path d="M80 55 Q85 48 90 55" stroke="#2d3748" stroke-width="3.5" stroke-linecap="round" fill="none"/>
                    <!-- Wide joy smile -->
                    <path d="M66 65 Q75 80 84 65 Z" fill="#e53e3e"/>
                `;
                armRight = `
                    <!-- Raised arm celebration -->
                    <path d="M100 90 Q120 60 130 40" stroke="#c28b5e" stroke-width="12" stroke-linecap="round" fill="none"/>
                    <!-- Magnifying glass held high -->
                    <circle cx="132" cy="30" r="16" fill="rgba(180, 230, 255, 0.6)" stroke="#f6ad55" stroke-width="4"/>
                    <line x1="124" y1="42" x2="116" y2="56" stroke="#8a5323" stroke-width="5" stroke-linecap="round"/>
                `;
            }

            return `
            <svg class="detective-character" width="${width}" height="${height}" viewBox="0 0 170 210" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <radialGradient id="trenchGrad" cx="50%" cy="40%" r="60%">
                        <stop offset="0%" stop-color="#dfa76a"/>
                        <stop offset="100%" stop-color="#b87f48"/>
                    </radialGradient>
                    <linearGradient id="hatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#8a5323"/>
                        <stop offset="100%" stop-color="#58310c"/>
                    </linearGradient>
                </defs>

                <!-- Shadow -->
                <ellipse cx="75" cy="198" rx="45" ry="8" fill="rgba(0, 0, 0, 0.25)"/>

                <!-- Legs -->
                <rect x="58" y="145" width="12" height="42" rx="5" fill="#3b2b1c"/>
                <rect x="78" y="145" width="12" height="42" rx="5" fill="#3b2b1c"/>
                <!-- Shoes -->
                <path d="M50 188 Q65 186 72 188 L72 196 L50 196 Z" fill="#1a120b"/>
                <path d="M76 188 Q90 186 98 188 L98 196 L76 196 Z" fill="#1a120b"/>

                <!-- Left Arm -->
                <path d="M48 95 Q30 115 42 140" stroke="#c28b5e" stroke-width="12" stroke-linecap="round" fill="none"/>

                <!-- Trench Coat Body -->
                <path d="M48 85 L100 85 L114 160 L36 160 Z" fill="url(#trenchGrad)"/>
                <!-- Coat Lapels -->
                <path d="M50 85 L74 125 L74 160" stroke="#8a5323" stroke-width="3" fill="none"/>
                <path d="M98 85 L74 125" stroke="#8a5323" stroke-width="3" fill="none"/>
                <!-- Belt & Buckle -->
                <rect x="42" y="125" width="66" height="8" fill="#58310c"/>
                <rect x="70" y="123" width="10" height="12" rx="2" fill="#ffd700" stroke="#b7791f" stroke-width="2"/>

                <!-- Right Arm -->
                ${armRight}

                <!-- Detective Head -->
                <circle cx="75" cy="60" r="24" fill="#ffd8b3"/>
                ${faceDetail}

                <!-- Detective Hat -->
                <!-- Hat Brim -->
                <path d="M40 45 Q75 32 110 45" stroke="#4a2800" stroke-width="7" stroke-linecap="round" fill="none"/>
                <!-- Hat Crown -->
                <path d="M52 42 C52 20 62 14 75 14 C88 14 98 20 98 42 Z" fill="url(#hatGrad)"/>
                <!-- Hat Ribbon with Musical Note Clef Pin -->
                <path d="M52 38 Q75 34 98 38" stroke="#e53e3e" stroke-width="6" fill="none"/>
                <!-- Golden Treble Clef Feather on Hat -->
                <path d="M96 28 Q108 14 116 10 Q112 24 100 32" fill="#ffd700"/>
            </svg>
            `;
        },

        /**
         * The Mysterious Thief (Shadow Maestro)
         */
        getThief(width = 140, height = 180) {
            return `
            <svg class="thief-character" width="${width}" height="${height}" viewBox="0 0 140 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Shadow -->
                <ellipse cx="70" cy="170" rx="35" ry="6" fill="rgba(0, 0, 0, 0.3)"/>
                <!-- Swirling Purple Smoke Silhouette -->
                <path d="M30 160 Q10 120 40 90 Q20 50 50 30 Q70 10 90 30 Q120 50 100 90 Q130 120 110 160 Z" fill="url(#thiefSmoke)"/>
                <!-- Thief Cloak -->
                <path d="M45 80 L95 80 L115 165 L25 165 Z" fill="#2d134d"/>
                <!-- Mask Eyes Glow -->
                <ellipse cx="58" cy="65" rx="7" ry="3" fill="#00f0ff" transform="rotate(-10 58 65)"/>
                <ellipse cx="82" cy="65" rx="7" ry="3" fill="#00f0ff" transform="rotate(10 82 65)"/>
                <!-- Top Hat -->
                <rect x="35" y="45" width="70" height="6" rx="3" fill="#19092b"/>
                <path d="M48 45 L50 15 L90 15 L92 45 Z" fill="#1f0e38"/>
                <rect x="49" y="38" width="42" height="5" fill="#9f7aea"/>
                <defs>
                    <radialGradient id="thiefSmoke" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="#441a78" stop-opacity="0.9"/>
                        <stop offset="100%" stop-color="#1a0933" stop-opacity="0.3"/>
                    </radialGradient>
                </defs>
            </svg>
            `;
        },

        /**
         * Instrument Vector Cards
         */
        getInstrumentIcon(type, size = 110) {
            switch (type) {
                case "piano":
                    return `
                    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
                        <!-- Piano Wing Body -->
                        <path d="M20 30 C20 15 80 15 95 35 C105 50 105 80 100 95 L20 95 Z" fill="#2d3748" stroke="#1a202c" stroke-width="3"/>
                        <!-- Golden Music Stand -->
                        <rect x="40" y="25" width="40" height="8" rx="2" fill="#ecc94b"/>
                        <!-- White Keys -->
                        <g fill="#ffffff" stroke="#cbd5e0" stroke-width="1.5">
                            <rect x="25" y="65" width="10" height="28" rx="2"/>
                            <rect x="35" y="65" width="10" height="28" rx="2"/>
                            <rect x="45" y="65" width="10" height="28" rx="2"/>
                            <rect x="55" y="65" width="10" height="28" rx="2"/>
                            <rect x="65" y="65" width="10" height="28" rx="2"/>
                            <rect x="75" y="65" width="10" height="28" rx="2"/>
                            <rect x="85" y="65" width="10" height="28" rx="2"/>
                        </g>
                        <!-- Black Keys -->
                        <g fill="#1a202c">
                            <rect x="32" y="65" width="6" height="17" rx="1"/>
                            <rect x="42" y="65" width="6" height="17" rx="1"/>
                            <rect x="62" y="65" width="6" height="17" rx="1"/>
                            <rect x="72" y="65" width="6" height="17" rx="1"/>
                            <rect x="82" y="65" width="6" height="17" rx="1"/>
                        </g>
                        <!-- Sparkle -->
                        <circle cx="92" cy="30" r="3" fill="#faf089"/>
                    </svg>
                    `;
                case "flute":
                    return `
                    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
                        <!-- Flute Body angled -->
                        <g transform="rotate(-35 60 60)">
                            <rect x="15" y="55" width="90" height="10" rx="4" fill="#d69e2e" stroke="#975a16" stroke-width="2"/>
                            <!-- Lip Plate & Embouchure -->
                            <rect x="22" y="53" width="14" height="14" rx="3" fill="#f6e05e" stroke="#b7791f"/>
                            <ellipse cx="29" cy="60" rx="3" ry="2" fill="#744210"/>
                            <!-- Finger Keys -->
                            <circle cx="48" cy="60" r="2.5" fill="#ffffff" stroke="#744210"/>
                            <circle cx="58" cy="60" r="2.5" fill="#ffffff" stroke="#744210"/>
                            <circle cx="68" cy="60" r="2.5" fill="#ffffff" stroke="#744210"/>
                            <circle cx="78" cy="60" r="2.5" fill="#ffffff" stroke="#744210"/>
                            <circle cx="88" cy="60" r="2.5" fill="#ffffff" stroke="#744210"/>
                            <circle cx="96" cy="60" r="2" fill="#ffffff" stroke="#744210"/>
                        </g>
                        <!-- Musical Wind Gust Puffs -->
                        <path d="M85 30 Q95 25 105 32" stroke="#63b3ed" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                        <path d="M90 40 Q102 38 108 45" stroke="#63b3ed" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                        <circle cx="106" cy="22" r="3" fill="#90cdf4"/>
                    </svg>
                    `;
                case "guitar":
                    return `
                    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
                        <g transform="rotate(-30 60 60)">
                            <!-- Neck & Headstock -->
                            <rect x="56" y="10" width="8" height="50" fill="#b7791f"/>
                            <path d="M54 6 L66 6 L68 18 L52 18 Z" fill="#744210"/>
                            <!-- Tuning Pegs -->
                            <circle cx="50" cy="10" r="2" fill="#ecc94b"/>
                            <circle cx="50" cy="14" r="2" fill="#ecc94b"/>
                            <circle cx="70" cy="10" r="2" fill="#ecc94b"/>
                            <circle cx="70" cy="14" r="2" fill="#ecc94b"/>
                            <!-- Acoustic Body (Figure-8) -->
                            <ellipse cx="60" cy="65" rx="16" ry="12" fill="#dd6b20" stroke="#742a2a" stroke-width="2"/>
                            <ellipse cx="60" cy="85" rx="22" ry="18" fill="#c05621" stroke="#742a2a" stroke-width="2"/>
                            <!-- Sound Hole -->
                            <circle cx="60" cy="72" r="7" fill="#2d3748" stroke="#ffd700" stroke-width="1.5"/>
                            <!-- Bridge -->
                            <rect x="52" y="92" width="16" height="4" rx="1" fill="#742a2a"/>
                            <!-- Strings -->
                            <line x1="57" y1="12" x2="57" y2="92" stroke="#ffffff" stroke-width="0.8" opacity="0.85"/>
                            <line x1="59" y1="12" x2="59" y2="92" stroke="#ffffff" stroke-width="0.8" opacity="0.85"/>
                            <line x1="61" y1="12" x2="61" y2="92" stroke="#ffffff" stroke-width="0.8" opacity="0.85"/>
                            <line x1="63" y1="12" x2="63" y2="92" stroke="#ffffff" stroke-width="0.8" opacity="0.85"/>
                        </g>
                    </svg>
                    `;
                case "drum":
                case "snare":
                    return `
                    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
                        <!-- Snare Body Cylinder -->
                        <rect x="25" y="45" width="70" height="36" fill="#e53e3e" stroke="#9b2c2c" stroke-width="2"/>
                        <!-- Metal Lug Rods -->
                        <line x1="35" y1="45" x2="35" y2="81" stroke="#cbd5e0" stroke-width="3"/>
                        <line x1="50" y1="45" x2="50" y2="81" stroke="#cbd5e0" stroke-width="3"/>
                        <line x1="70" y1="45" x2="70" y2="81" stroke="#cbd5e0" stroke-width="3"/>
                        <line x1="85" y1="45" x2="85" y2="81" stroke="#cbd5e0" stroke-width="3"/>
                        <!-- Top Drumhead -->
                        <ellipse cx="60" cy="45" rx="35" ry="12" fill="#edf2f7" stroke="#cbd5e0" stroke-width="3"/>
                        <ellipse cx="60" cy="45" rx="32" ry="9" fill="#f7fafc"/>
                        <!-- Bottom Rim -->
                        <path d="M25 81 C25 90 95 90 95 81" stroke="#cbd5e0" stroke-width="4" fill="none"/>
                        <!-- Crossed Drumsticks -->
                        <line x1="20" y1="20" x2="75" y2="52" stroke="#d69e2e" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="75" cy="52" r="3" fill="#b7791f"/>
                        <line x1="100" y1="20" x2="45" y2="52" stroke="#d69e2e" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="45" cy="52" r="3" fill="#b7791f"/>
                        <!-- Rhythm Sparkles -->
                        <path d="M60 22 L62 26 L66 26 L63 29 L64 33 L60 30 L56 33 L57 29 L54 26 L58 26 Z" fill="#ffd700"/>
                    </svg>
                    `;
                default:
                    return `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 3}" fill="#ecc94b"/></svg>`;
            }
        },

        /**
         * Golden Melody Clef Artifact (Grand Trophy)
         */
        getGoldenMelody(width = 160, height = 180) {
            return `
            <svg class="golden-melody-artifact" width="${width}" height="${height}" viewBox="0 0 160 180" fill="none">
                <defs>
                    <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="#fff59d"/>
                        <stop offset="50%" stop-color="#fbc02d"/>
                        <stop offset="100%" stop-color="#f57f17"/>
                    </radialGradient>
                    <filter id="aura">
                        <feGaussianBlur stdDeviation="6" result="blur"/>
                        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
                    </filter>
                </defs>

                <!-- Floating Radiant Magic Rings -->
                <circle cx="80" cy="90" r="65" stroke="rgba(255, 235, 59, 0.4)" stroke-width="3" stroke-dasharray="6 6"/>
                <circle cx="80" cy="90" r="50" stroke="rgba(255, 215, 0, 0.6)" stroke-width="2"/>

                <!-- Giant Golden Treble Clef -->
                <path d="M80 160 C75 160 70 156 70 150 C70 142 78 140 80 140 C85 140 85 130 80 120 C65 110 50 95 50 75 C50 55 65 35 78 15 C82 10 86 10 84 25 C82 45 74 65 74 80 C74 100 105 100 105 78 C105 60 90 52 82 52 C78 52 75 55 75 58 C75 62 78 65 82 65 C85 65 88 62 88 60 C88 60 92 72 82 78 C76 80 72 75 72 70 C72 50 98 40 98 25 C98 15 90 10 82 25 L80 160"
                      fill="none" stroke="url(#goldGlow)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" filter="url(#aura)"/>

                <!-- Sparkling Stars -->
                <polygon points="40,30 43,38 51,40 45,45 47,53 40,48 33,53 35,45 29,40 37,38" fill="#ffffff"/>
                <polygon points="120,40 122,46 128,47 123,51 125,57 120,53 115,57 117,51 112,47 118,46" fill="#fff59d"/>
                <polygon points="130,120 132,126 138,127 133,131 135,137 130,133 125,137 127,131 122,127 128,126" fill="#ffd700"/>
            </svg>
            `;
        }
    };

    window.DetectiveArt = DetectiveArt;
})(window);
