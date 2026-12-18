/* ============================================================================
   OYUN 6: KALE SAVUNMA 2D — 8 HARİTALI EVRİMLİ TOWER DEFENSE
   - 8 görsel 2D biyom haritası (önceden çizilmiş detaylı zemin, yollar, ağaçlar, kaleler)
   - 5 farklı çok parçalı 2D kule (Lv1 -> Lv2 -> Lv3 -> 2 Dallı Tier-4 Evrim!)
   - 10 benzersiz animasyonlu 2D mob sınıfı + 3 benzersiz Epic Boss
   - Komutan aktif yetenekleri (Meteor Yağmuru & Buzul Fırtınası), hedef önceliği, 1x/2x/3x hız
   ============================================================================ */
(function () {
    'use strict';

    const TILE = 60;
    const COLS = 15;
    const ROWS = 9;
    const W = COLS * TILE; // 900
    const H = ROWS * TILE; // 540

    const MAPS = [
        {
            id: 0, name: '1. Zümrüt Orman', theme: 'forest', waves: 6, gold: 240, lives: 20,
            bg1: '#1d4d2f', bg2: '#173d25', road: '#b89668', roadEdge: '#7d623e', accent: '#34d399',
            path: [[0,2],[3,2],[3,6],[7,6],[7,2],[11,2],[11,6],[14,6]]
        },
        {
            id: 1, name: '2. Kızıl Çöl Kanyonu', theme: 'desert', waves: 7, gold: 260, lives: 20,
            bg1: '#9a6b35', bg2: '#7c5326', road: '#d9b57e', roadEdge: '#8a5d2d', accent: '#f59e0b',
            path: [[0,1],[12,1],[12,4],[2,4],[2,7],[14,7]]
        },
        {
            id: 2, name: '3. Buzul Tundra', theme: 'ice', waves: 7, gold: 270, lives: 20,
            bg1: '#1e3a5f', bg2: '#172c4a', road: '#7aa2c4', roadEdge: '#436788', accent: '#38bdf8',
            path: [[0,7],[3,7],[3,1],[7,1],[7,7],[11,7],[11,2],[14,2]]
        },
        {
            id: 3, name: '4. Volkanik Lav Kalesi', theme: 'lava', waves: 8, gold: 280, lives: 18,
            bg1: '#2d1616', bg2: '#200f0f', road: '#524040', roadEdge: '#d9480f', accent: '#fb7185',
            path: [[0,4],[4,4],[4,1],[9,1],[9,7],[5,7],[5,5],[12,5],[12,2],[14,2]]
        },
        {
            id: 4, name: '5. Zehirli Bataklık', theme: 'swamp', waves: 8, gold: 290, lives: 18,
            bg1: '#1d2f24', bg2: '#142219', road: '#756048', roadEdge: '#473928', accent: '#84cc16',
            path: [[0,1],[2,1],[2,7],[6,7],[6,2],[10,2],[10,7],[13,7],[13,4],[14,4]]
        },
        {
            id: 5, name: '6. Kristal Tapınak', theme: 'crystal', waves: 9, gold: 310, lives: 18,
            bg1: '#251a40', bg2: '#1a1130', road: '#6d5b97', roadEdge: '#a855f7', accent: '#c084fc',
            path: [[0,4],[2,4],[2,1],[6,1],[6,4],[4,4],[4,7],[10,7],[10,1],[13,1],[13,5],[14,5]]
        },
        {
            id: 6, name: '7. Neon Siber Şehir', theme: 'cyber', waves: 9, gold: 330, lives: 16,
            bg1: '#0b1526', bg2: '#070e1c', road: '#1e293b', roadEdge: '#38bdf8', accent: '#22d3ee',
            path: [[0,2],[5,2],[5,7],[1,7],[1,5],[9,5],[9,1],[13,1],[13,7],[14,7]]
        },
        {
            id: 7, name: '8. Kıyamet Kalesi (Final)', theme: 'obsidian', waves: 10, gold: 360, lives: 16,
            bg1: '#1a0c18', bg2: '#110710', road: '#3f2e3e', roadEdge: '#f43f5e', accent: '#f43f5e',
            path: [[0,1],[4,1],[4,4],[1,4],[1,7],[7,7],[7,2],[11,2],[11,7],[13,7],[13,3],[14,3]]
        }
    ];

    const TOWERS = {
        archer: {
            id: 'archer', name: 'Okçu Kulesi', short: 'Okçu', cost: 65, color: '#34d399',
            range: 155, dmg: 22, rate: 0.48, kind: 'arrow', desc: 'Hızlı, yüksek menzilli temel kule',
            evos: {
                sniper: { name: 'Plazma Nişancı', cost: 180, range: 295, dmg: 145, rate: 1.25, crit: 0.32, color: '#fbbf24', desc: 'Dev menzil, %32 kritik (2.3x) atış' },
                gatling: { name: 'Gatling Fırtına', cost: 175, range: 165, dmg: 17, rate: 0.13, color: '#10b981', desc: '4 namlulu aşırı hızlı makineli' }
            }
        },
        frost: {
            id: 'frost', name: 'Buz Kulesi', short: 'Buz', cost: 80, color: '#38bdf8',
            range: 140, dmg: 15, rate: 0.82, slow: 0.48, kind: 'frost', desc: 'Düşmanları yavaşlatır',
            evos: {
                glacier: { name: 'Buzul Dondurucu', cost: 190, range: 165, dmg: 42, rate: 1.05, splash: 68, freeze: 1.15, slow: 0.62, color: '#7dd3fc', desc: 'Alan hasarı + 1.15sn tam DONDURMA' },
                cryo: { name: 'Kriyo Zırh Kırıcı', cost: 185, range: 175, dmg: 28, rate: 0.65, splash: 82, slow: 0.58, shred: 0.35, color: '#0ea5e9', desc: 'Geniş alan yavaşlatma + %35 Zırh Kırma' }
            }
        },
        cannon: {
            id: 'cannon', name: 'Topçu Kulesi', short: 'Topçu', cost: 100, color: '#f59e0b',
            range: 150, dmg: 48, rate: 1.35, splash: 62, kind: 'cannon', desc: 'Patlamalı alan hasarı (Zırh delici)',
            evos: {
                nuke: { name: 'Nükleer Havan', cost: 210, range: 190, dmg: 135, rate: 1.65, splash: 100, burn: 26, color: '#ef4444', desc: 'Dev patlama + yakıcı napalm alanı' },
                missile: { name: 'Çoklu Füze Bataryası', cost: 205, range: 215, dmg: 64, rate: 1.15, splash: 54, multi: 3, color: '#f97316', desc: 'Tek seferde 3 hedefe güdümlü füze' }
            }
        },
        tesla: {
            id: 'tesla', name: 'Tesla Bobini', short: 'Tesla', cost: 115, color: '#c084fc',
            range: 145, dmg: 34, rate: 0.78, chain: 3, kind: 'tesla', desc: 'Zincirleme yıldırım (Zırh yok sayar)',
            evos: {
                storm: { name: 'Fırtına Bobini', cost: 220, range: 175, dmg: 62, rate: 0.62, chain: 6, color: '#a855f7', desc: '6 düşmana aynı anda yüksek voltaj' },
                beam: { name: 'Plazma Odak Işını', cost: 225, range: 195, dmg: 26, rate: 0.14, ramp: true, color: '#ec4899', desc: 'Sürekli odaklanan ışın (Boss eritici 3.5x)' }
            }
        },
        barracks: {
            id: 'barracks', name: 'Şövalye Kışlası', short: 'Kışla', cost: 90, color: '#60a5fa',
            range: 125, dmg: 16, rate: 0.9, kind: 'barracks', desc: 'Yola 2D asker çıkarıp düşmanı durdurur',
            evos: {
                paladin: { name: 'Altın Paladinler', cost: 195, range: 135, dmg: 38, rate: 0.78, soldierHp: 280, count: 3, color: '#facc15', desc: '3 dev zırhlı Paladin + iyileşme aurası' },
                assassin: { name: 'Gölge Suikastçıları', cost: 195, range: 145, dmg: 52, rate: 0.48, soldierHp: 175, count: 3, crit: 0.35, color: '#f43f5e', desc: '3 hızlı suikastçı, kritik & zehir hançeri' }
            }
        }
    };

    const MOB_DEFS = {
        goblin:  { name: 'Goblin İzci',    hp: 46,   spd: 82, reward: 10, armor: 0,    r: 11, flying: false, lives: 1, col: '#4ade80' },
        orc:     { name: 'Ork Savaşçı',    hp: 96,   spd: 56, reward: 14, armor: 0.08, r: 14, flying: false, lives: 1, col: '#65a30d' },
        knight:  { name: 'Zırhlı Şövalye', hp: 165,  spd: 44, reward: 20, armor: 0.38, r: 15, flying: false, lives: 1, col: '#94a3b8' },
        wyvern:  { name: 'Uçan Ejdercik',  hp: 88,   spd: 74, reward: 18, armor: 0,    r: 14, flying: true,  lives: 1, col: '#e879f9' },
        healer:  { name: 'Şifacı Büyücü',  hp: 110,  spd: 52, reward: 22, armor: 0,    r: 13, flying: false, lives: 1, col: '#2dd4bf', heals: true },
        slime:   { name: 'Bölünen Slime',  hp: 105,  spd: 48, reward: 15, armor: 0,    r: 14, flying: false, lives: 1, col: '#38bdf8', splits: true },
        minislime:{ name: 'Mini Slime',    hp: 36,   spd: 84, reward: 6,  armor: 0,    r: 9,  flying: false, lives: 1, col: '#7dd3fc' },
        phantom: { name: 'Gölge Hayalet',  hp: 95,   spd: 88, reward: 20, armor: 0.1,  r: 13, flying: false, lives: 1, col: '#818cf8', phases: true },
        ram:     { name: 'Kuşatma Koçbaşı',hp: 310,  spd: 34, reward: 32, armor: 0.32, r: 18, flying: false, lives: 3, col: '#b45309' },
        golem:   { name: 'Alev Golemi',    hp: 390,  spd: 32, reward: 38, armor: 0.25, r: 19, flying: false, lives: 2, col: '#f97316', fireImm: true },
        boss_dragon:   { name: 'KADİM EJDERHA',   hp: 1150, spd: 36, reward: 130, armor: 0.2,  r: 25, flying: true,  lives: 5, col: '#ef4444', boss: true },
        boss_titan:    { name: 'DEMİR TİTAN',     hp: 1750, spd: 28, reward: 160, armor: 0.35, r: 27, flying: false, lives: 6, col: '#64748b', boss: true },
        boss_overlord: { name: 'KIYAMET LORDU',   hp: 2550, spd: 32, reward: 220, armor: 0.28, r: 28, flying: false, lives: 8, col: '#c026d3', boss: true }
    };

    const PRIOS = [
        { id: 'first', label: 'İlk' },
        { id: 'strong', label: 'Güçlü' },
        { id: 'close', label: 'Yakın' },
        { id: 'flying', label: 'Uçan' }
    ];

    function getStars() {
        try { return JSON.parse(localStorage.getItem('as_td2d_stars') || '{}'); } catch (e) { return {}; }
    }
    function saveStar(mapId, stars) {
        const cur = getStars();
        if ((cur[mapId] || 0) < stars) {
            cur[mapId] = stars;
            try { localStorage.setItem('as_td2d_stars', JSON.stringify(cur)); } catch (e) {}
        }
    }
    function getUnlocked() {
        try { return Math.max(1, parseInt(localStorage.getItem('as_td2d_unlocked') || '1', 10) || 1); } catch (e) { return 1; }
    }
    function saveUnlocked(n) {
        try { localStorage.setItem('as_td2d_unlocked', String(Math.max(getUnlocked(), Math.min(8, n)))); } catch (e) {}
    }

    function createTowerDefense2D(canvas, dockEl) {
        const ctx = canvas.getContext('2d');
        canvas.width = W;
        canvas.height = H;

        // Offscreen static map cache
        const mapCache = document.createElement('canvas');
        mapCache.width = W;
        mapCache.height = H;
        const mctx = mapCache.getContext('2d');

        let mapIdx = 0;
        let pathSet = new Set();
        let waypoints = [];
        let towers = [];
        let soldiers = [];
        let mobs = [];
        let projs = [];
        let beams = [];
        let particles = [];
        let floatTexts = [];
        let burnZones = [];

        let gold = 240, lives = 20, score = 0, wave = 0;
        let waveActive = false, spawnQueue = [], spawnCd = 0;
        let speedMul = 1, paused = false, over = false, autoWave = false;
        let buildType = 'archer';
        let selTower = null;
        let hoverTile = null;
        let activeSkill = null; // 'meteor' | null
        let meteorCd = 0, freezeCd = 0;
        let statusMsg = 'Harita üzerindeki boş alanlara tıklayıp 2D kule kur, Lv3 sonrası EVRİM seç!';
        let rafId = 0, lastTs = 0, animTime = 0, shakeTimer = 0;

        const SFX = () => (window.ArcadeEngine && window.ArcadeEngine.sfx) || {};

        function seededRand(seed) {
            let s = seed % 2147483647;
            if (s <= 0) s += 2147483646;
            return () => (s = s * 16807 % 2147483647) / 2147483647;
        }

        function buildPathData(map) {
            pathSet = new Set();
            waypoints = map.path.map(([c, r]) => ({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2, c, r }));
            for (let i = 0; i < map.path.length - 1; i++) {
                const [c1, r1] = map.path[i];
                const [c2, r2] = map.path[i + 1];
                const dc = Math.sign(c2 - c1), dr = Math.sign(r2 - r1);
                let c = c1, r = r1;
                pathSet.add(c + ',' + r);
                while (c !== c2 || r !== r2) {
                    c += dc; r += dr;
                    pathSet.add(c + ',' + r);
                }
            }
        }

        function bakeTerrain(map) {
            const rnd = seededRand((map.id + 1) * 9173);
            // Base terrain gradient
            const grad = mctx.createLinearGradient(0, 0, W, H);
            grad.addColorStop(0, map.bg1);
            grad.addColorStop(1, map.bg2);
            mctx.fillStyle = grad;
            mctx.fillRect(0, 0, W, H);

            // Subtle checkerboard tile texture + biome details
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const x = c * TILE, y = r * TILE;
                    if ((c + r) % 2 === 0) {
                        mctx.fillStyle = 'rgba(255,255,255,0.025)';
                        mctx.fillRect(x, y, TILE, TILE);
                    }
                    if (!pathSet.has(c + ',' + r)) {
                        // Subtle buildable tile corner markers
                        mctx.strokeStyle = 'rgba(255,255,255,0.05)';
                        mctx.lineWidth = 1;
                        mctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
                        // Ground details (grass tufts, pebbles, cracks, circuits)
                        for (let d = 0; d < 3; d++) {
                            const dx = x + 8 + rnd() * (TILE - 16);
                            const dy = y + 8 + rnd() * (TILE - 16);
                            if (map.theme === 'forest') {
                                mctx.fillStyle = 'rgba(52,211,153,0.16)';
                                mctx.beginPath(); mctx.arc(dx, dy, 2 + rnd() * 2.5, 0, Math.PI * 2); mctx.fill();
                            } else if (map.theme === 'desert') {
                                mctx.fillStyle = 'rgba(253,224,71,0.14)';
                                mctx.fillRect(dx, dy, 6, 2);
                            } else if (map.theme === 'ice') {
                                mctx.strokeStyle = 'rgba(186,230,253,0.2)';
                                mctx.beginPath(); mctx.moveTo(dx, dy); mctx.lineTo(dx + 7, dy + 4); mctx.stroke();
                            } else if (map.theme === 'lava' || map.theme === 'obsidian') {
                                mctx.strokeStyle = 'rgba(249,115,22,0.22)';
                                mctx.beginPath(); mctx.moveTo(dx, dy); mctx.lineTo(dx + 8, dy - 4); mctx.stroke();
                            } else if (map.theme === 'cyber') {
                                mctx.strokeStyle = 'rgba(56,189,248,0.16)';
                                mctx.beginPath(); mctx.moveTo(dx, dy); mctx.lineTo(dx + 10, dy); mctx.lineTo(dx + 10, dy + 6); mctx.stroke();
                            } else if (map.theme === 'swamp') {
                                mctx.fillStyle = 'rgba(132,204,22,0.14)';
                                mctx.beginPath(); mctx.ellipse(dx, dy, 6, 3.5, 0, 0, Math.PI * 2); mctx.fill();
                            } else {
                                mctx.fillStyle = 'rgba(192,132,252,0.16)';
                                mctx.fillRect(dx, dy, 4, 4);
                            }
                        }
                    }
                }
            }

            // Road rendering (outer curb + main road + cobble highlights + dashed center)
            mctx.save();
            mctx.lineCap = 'round';
            mctx.lineJoin = 'round';
            const traceRoad = () => {
                mctx.beginPath();
                waypoints.forEach((p, i) => i === 0 ? mctx.moveTo(p.x, p.y) : mctx.lineTo(p.x, p.y));
            };
            // Drop shadow
            traceRoad(); mctx.strokeStyle = 'rgba(0,0,0,0.45)'; mctx.lineWidth = 46; mctx.stroke();
            // Curb
            traceRoad(); mctx.strokeStyle = map.roadEdge; mctx.lineWidth = 42; mctx.stroke();
            // Main surface
            traceRoad(); mctx.strokeStyle = map.road; mctx.lineWidth = 34; mctx.stroke();
            // Subtle center guide
            traceRoad();
            mctx.setLineDash([8, 12]);
            mctx.strokeStyle = 'rgba(255,255,255,0.18)';
            mctx.lineWidth = 2;
            mctx.stroke();
            mctx.setLineDash([]);
            mctx.restore();

            // Cobblestones along path tiles
            pathSet.forEach(key => {
                const [c, r] = key.split(',').map(Number);
                for (let k = 0; k < 4; k++) {
                    const sx = c * TILE + 14 + rnd() * 32;
                    const sy = r * TILE + 14 + rnd() * 32;
                    mctx.fillStyle = 'rgba(0,0,0,0.12)';
                    mctx.beginPath(); mctx.ellipse(sx, sy, 4 + rnd() * 3, 2.5, rnd(), 0, Math.PI * 2); mctx.fill();
                }
            });

            // Decorative 2D environmental props on corner/edge non-path tiles (kept small so tiles stay buildable & clear!)
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    if (pathSet.has(c + ',' + r)) continue;
                    if (rnd() > 0.32) continue;
                    const px = c * TILE + (rnd() < 0.5 ? 11 : TILE - 11);
                    const py = r * TILE + (rnd() < 0.5 ? 11 : TILE - 11);
                    drawBiomeProp(mctx, map.theme, px, py, rnd);
                }
            }

            // Spawn Portal (Start)
            const sp = waypoints[0];
            mctx.save();
            mctx.fillStyle = 'rgba(239,68,68,0.28)';
            mctx.beginPath(); mctx.arc(sp.x, sp.y, 24, 0, Math.PI * 2); mctx.fill();
            mctx.strokeStyle = '#ef4444'; mctx.lineWidth = 3;
            mctx.beginPath(); mctx.arc(sp.x, sp.y, 17, 0, Math.PI * 2); mctx.stroke();
            mctx.fillStyle = '#450a0a';
            mctx.beginPath(); mctx.arc(sp.x, sp.y, 12, 0, Math.PI * 2); mctx.fill();
            mctx.restore();

            // Castle Fortress (Exit)
            const ep = waypoints[waypoints.length - 1];
            drawCastle(mctx, ep.x, ep.y, map.accent);
        }

        function drawBiomeProp(c, theme, x, y, rnd) {
            c.save();
            // Ground shadow
            c.fillStyle = 'rgba(0,0,0,0.3)';
            c.beginPath(); c.ellipse(x + 2, y + 6, 9, 4, 0, 0, Math.PI * 2); c.fill();
            if (theme === 'forest' || theme === 'swamp') {
                // Layered 2D Pine Tree
                c.fillStyle = '#5c3a21';
                c.fillRect(x - 2, y, 4, 6);
                c.fillStyle = theme === 'swamp' ? '#365314' : '#15803d';
                c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x - 9, y + 2); c.lineTo(x + 9, y + 2); c.closePath(); c.fill();
                c.fillStyle = theme === 'swamp' ? '#4d7c0f' : '#22c55e';
                c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x - 6, y - 4); c.lineTo(x + 6, y - 4); c.closePath(); c.fill();
            } else if (theme === 'desert') {
                // Cactus or Boulder
                if (rnd() < 0.5) {
                    c.fillStyle = '#15803d';
                    c.fillRect(x - 2.5, y - 9, 5, 14);
                    c.fillRect(x - 7, y - 5, 5, 3);
                    c.fillRect(x + 2, y - 7, 5, 3);
                } else {
                    c.fillStyle = '#a16207';
                    c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill();
                }
            } else if (theme === 'ice') {
                // Ice crystal spire
                c.fillStyle = '#7dd3fc';
                c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 6, y + 2); c.lineTo(x, y + 5); c.lineTo(x - 6, y + 2); c.closePath(); c.fill();
                c.fillStyle = '#e0f2fe';
                c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 2, y + 3); c.lineTo(x - 4, y + 2); c.closePath(); c.fill();
            } else if (theme === 'lava' || theme === 'obsidian') {
                // Volcanic rock with magma glow
                c.fillStyle = '#292524';
                c.beginPath(); c.moveTo(x - 7, y + 5); c.lineTo(x - 4, y - 6); c.lineTo(x + 5, y - 4); c.lineTo(x + 8, y + 5); c.closePath(); c.fill();
                c.fillStyle = '#f97316';
                c.fillRect(x - 2, y - 2, 4, 2);
            } else if (theme === 'crystal') {
                c.fillStyle = '#a855f7';
                c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 5, y + 4); c.lineTo(x - 5, y + 4); c.closePath(); c.fill();
                c.fillStyle = '#f3e8ff';
                c.fillRect(x - 1, y - 8, 2, 7);
            } else {
                // Cyber pylon
                c.fillStyle = '#334155';
                c.fillRect(x - 5, y - 7, 10, 12);
                c.fillStyle = '#38bdf8';
                c.fillRect(x - 3, y - 5, 6, 2);
            }
            c.restore();
        }

        function drawCastle(c, x, y, accent) {
            c.save();
            // Shadow
            c.fillStyle = 'rgba(0,0,0,0.45)';
            c.beginPath(); c.ellipse(x, y + 18, 24, 9, 0, 0, Math.PI * 2); c.fill();
            // Main stone keep
            c.fillStyle = '#475569';
            c.fillRect(x - 18, y - 12, 36, 28);
            // Side turrets
            c.fillStyle = '#64748b';
            c.fillRect(x - 23, y - 19, 11, 35);
            c.fillRect(x + 12, y - 19, 11, 35);
            // Battlements
            c.fillStyle = '#94a3b8';
            for (let i = -22; i <= 16; i += 8) c.fillRect(x + i, y - 23, 5, 5);
            // Arched gate
            c.fillStyle = '#0f172a';
            c.beginPath(); c.arc(x, y + 6, 8, Math.PI, 0); c.lineTo(x + 8, y + 16); c.lineTo(x - 8, y + 16); c.closePath(); c.fill();
            // Glowing pennant flag
            c.strokeStyle = '#e2e8f0'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y - 29); c.stroke();
            c.fillStyle = accent;
            c.beginPath(); c.moveTo(x, y - 29); c.lineTo(x + 14, y - 24); c.lineTo(x, y - 19); c.closePath(); c.fill();
            c.restore();
        }

        function nearestRoadPoint(tx, ty) {
            let best = waypoints[0], bestD = 1e9;
            pathSet.forEach(k => {
                const [c, r] = k.split(',').map(Number);
                const px = c * TILE + TILE / 2, py = r * TILE + TILE / 2;
                const d = Math.hypot(px - tx, py - ty);
                if (d < bestD) { bestD = d; best = { x: px, y: py }; }
            });
            return best;
        }

        function loadMap(idx) {
            mapIdx = Math.max(0, Math.min(MAPS.length - 1, idx));
            const map = MAPS[mapIdx];
            buildPathData(map);
            bakeTerrain(map);
            towers = []; soldiers = []; mobs = []; projs = []; beams = [];
            particles = []; floatTexts = []; burnZones = [];
            gold = map.gold; lives = map.lives; wave = 0; score = 0;
            waveActive = false; spawnQueue = []; spawnCd = 0;
            selTower = null; activeSkill = null; meteorCd = 0; freezeCd = 0;
            over = false; paused = false;
            statusMsg = map.name + ' hazır! Boş bir kareye kule yerleştir ve Dalgayı Başlat.';
            renderDock();
            pushHud();
        }

        function buildWaveQueue(wNum) {
            const map = MAPS[mapIdx];
            const scale = 1 + mapIdx * 0.24 + (wNum - 1) * 0.22;
            const q = [];
            const push = (type, n, gap) => { for (let i = 0; i < n; i++) q.push({ type, scale, gap: gap || 0.72 }); };

            if (wNum === 1) {
                push('goblin', 8, 0.75); push('orc', 3, 0.9);
            } else if (wNum === 2) {
                push('goblin', 7, 0.6); push('orc', 5, 0.85); push('slime', 3, 1.0);
            } else if (wNum === 3) {
                push('knight', 4, 1.0); push('wyvern', 5, 0.75); push('healer', 2, 1.1); push('goblin', 6, 0.5);
            } else if (wNum === 4) {
                push('orc', 6, 0.7); push('phantom', 5, 0.65); push('slime', 4, 0.9); push('knight', 4, 0.95);
            } else if (wNum === 5) {
                push('ram', 2, 1.6); push('healer', 3, 0.9); push('wyvern', 6, 0.65); push('knight', 5, 0.85);
                if (wNum === Math.floor(map.waves / 2) || wNum === 5) push('boss_dragon', 1, 2.0);
            } else if (wNum < map.waves) {
                push('golem', 2 + Math.floor(wNum / 3), 1.4);
                push('phantom', 6, 0.55);
                push('healer', 3, 0.9);
                push('wyvern', 6, 0.6);
                push('slime', 5, 0.8);
                push('ram', 2, 1.4);
            } else {
                // Final Wave with Epic Boss!
                push('knight', 6, 0.75);
                push('healer', 4, 0.85);
                push('golem', 3, 1.3);
                push('wyvern', 7, 0.55);
                const bossType = mapIdx < 3 ? 'boss_dragon' : (mapIdx < 6 ? 'boss_titan' : 'boss_overlord');
                push(bossType, 1, 2.2);
                push('phantom', 6, 0.5);
            }
            return q;
        }

        function startWave() {
            const map = MAPS[mapIdx];
            if (waveActive || over || wave >= map.waves) return;
            wave++;
            waveActive = true;
            spawnQueue = buildWaveQueue(wave);
            spawnCd = 0.2;
            statusMsg = 'Dalga ' + wave + '/' + map.waves + ' başladı! (' + spawnQueue.length + ' düşman)';
            if (SFX().powerup) SFX().powerup();
            renderDock();
            pushHud();
        }

        function spawnMob(type, scale, wpIdx, xOverride, yOverride) {
            const def = MOB_DEFS[type];
            const sp = waypoints[wpIdx || 0];
            const maxHp = Math.round(def.hp * scale);
            mobs.push({
                id: Math.random().toString(36).slice(2),
                type, name: def.name, col: def.col, r: def.r,
                flying: def.flying, boss: !!def.boss,
                heals: !!def.heals, splits: !!def.splits, phases: !!def.phases, fireImm: !!def.fireImm,
                armor: def.armor, lives: def.lives, reward: def.reward,
                hp: maxHp, maxHp, spd: def.spd,
                x: xOverride !== undefined ? xOverride : sp.x,
                y: yOverride !== undefined ? yOverride : sp.y,
                wp: (wpIdx || 0) + 1,
                slowT: 0, slowAmt: 0, freezeT: 0, shredT: 0, burnT: 0, burnDps: 0,
                healCd: 2.5, phaseCd: 3.5, engagedBy: null, walkPhase: Math.random() * 6,
                scale
            });
        }

        function addFx(x, y, col, n, spdMul) {
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2;
                const sp = (30 + Math.random() * 95) * (spdMul || 1);
                particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.55 + Math.random() * 0.35, maxLife: 0.9, col, sz: 2 + Math.random() * 3 });
            }
        }

        function addFloat(x, y, text, col) {
            floatTexts.push({ x, y, text, col, life: 0.95 });
        }

        function spawnBarracksSoldiers(t) {
            soldiers = soldiers.filter(s => s.towerId !== t.id);
            const rally = nearestRoadPoint(t.x, t.y);
            const cnt = t.evo ? (TOWERS.barracks.evos[t.evo].count || 3) : (t.lvl >= 2 ? 3 : 2);
            const hp = t.evo ? TOWERS.barracks.evos[t.evo].soldierHp : (95 + t.lvl * 45);
            const dmg = t.evo ? TOWERS.barracks.evos[t.evo].dmg : (14 + t.lvl * 8);
            const rate = t.evo ? TOWERS.barracks.evos[t.evo].rate : 0.85;
            for (let i = 0; i < cnt; i++) {
                const ang = (i / cnt) * Math.PI * 2;
                soldiers.push({
                    towerId: t.id, evo: t.evo, lvl: t.lvl,
                    rx: rally.x + Math.cos(ang) * 14, ry: rally.y + Math.sin(ang) * 14,
                    x: rally.x + Math.cos(ang) * 14, y: rally.y + Math.sin(ang) * 14,
                    hp, maxHp: hp, dmg, rate, cd: 0, deadCd: 0, target: null, swing: 0
                });
            }
        }

        function damageMob(m, rawDmg, kind, tower) {
            if (!m || m.hp <= 0) return;
            let dmg = rawDmg;
            // Armor calculation (magic/tesla/burn ignores armor)
            if (kind === 'arrow' || kind === 'melee') {
                const effArmor = Math.max(0, m.armor - (m.shredT > 0 ? 0.35 : 0));
                dmg *= (1 - effArmor);
            } else if (kind === 'cannon') {
                const effArmor = Math.max(0, m.armor * 0.45 - (m.shredT > 0 ? 0.2 : 0));
                dmg *= (1 - effArmor);
            }
            if (m.shredT > 0) dmg *= 1.25;
            dmg = Math.max(1, Math.round(dmg));
            m.hp -= dmg;
            if (tower) tower.totalDmg += dmg;

            if (m.hp <= 0) {
                gold += m.reward;
                score += m.reward * 12;
                if (tower) tower.kills++;
                addFx(m.x, m.y, m.col, m.boss ? 28 : 10, m.boss ? 1.5 : 1);
                addFloat(m.x, m.y - 12, '+' + m.reward + 'g', '#fbbf24');
                if (m.splits) {
                    spawnMob('minislime', m.scale, Math.max(0, m.wp - 1), m.x - 10, m.y - 6);
                    spawnMob('minislime', m.scale, Math.max(0, m.wp - 1), m.x + 10, m.y + 6);
                }
                if (m.boss && SFX().clear) SFX().clear(3);
            }
        }

        function placeOrSelect(cx, cy) {
            if (over) return;
            if (activeSkill === 'meteor' && meteorCd <= 0) {
                activeSkill = null;
                meteorCd = 22;
                shakeTimer = 0.35;
                if (SFX().hit) SFX().hit();
                for (let k = 0; k < 3; k++) {
                    const mx = cx + (Math.random() - 0.5) * 65;
                    const my = cy + (Math.random() - 0.5) * 65;
                    addFx(mx, my, '#f97316', 22, 1.6);
                    burnZones.push({ x: mx, y: my, r: 58, dps: 36, life: 4.5 });
                    mobs.forEach(m => {
                        if (Math.hypot(m.x - mx, m.y - my) <= 86) {
                            damageMob(m, 145 + mapIdx * 28, 'magic', null);
                        }
                    });
                }
                addFloat(cx, cy - 20, 'METEOR YAĞMURU!', '#f97316');
                statusMsg = 'Meteor Yağmuru isabet etti!';
                renderDock();
                return;
            }

            const col = Math.floor(cx / TILE), row = Math.floor(cy / TILE);
            if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

            const existing = towers.find(t => t.col === col && t.row === row);
            if (existing) {
                selTower = existing;
                statusMsg = existing.name + ' (Lv' + existing.lvl + (existing.evo ? ' ★EVRİM' : '') + ') seçildi.';
                renderDock();
                return;
            }

            if (pathSet.has(col + ',' + row)) {
                statusMsg = 'Yol üzerine kule kurulamaz; yol kenarındaki boş kareleri seç.';
                selTower = null;
                renderDock();
                return;
            }

            const def = TOWERS[buildType];
            if (gold < def.cost) {
                statusMsg = def.name + ' için ' + def.cost + ' Altın gerekli!';
                renderDock();
                return;
            }

            gold -= def.cost;
            const t = {
                id: Math.random().toString(36).slice(2),
                type: def.id, name: def.name, col, row,
                x: col * TILE + TILE / 2, y: row * TILE + TILE / 2,
                lvl: 1, evo: null, invested: def.cost,
                range: def.range, dmg: def.dmg, rate: def.rate,
                splash: def.splash || 0, slow: def.slow || 0, chain: def.chain || 0,
                crit: 0, freeze: 0, shred: 0, burn: 0, multi: 1, ramp: false,
                color: def.color, prio: 'first',
                cd: 0, angle: 0, recoil: 0, kills: 0, totalDmg: 0,
                beamTargetId: null, beamRamp: 1
            };
            towers.push(t);
            selTower = t;
            if (t.type === 'barracks') spawnBarracksSoldiers(t);
            addFx(t.x, t.y, t.color, 12, 0.9);
            if (SFX().drop) SFX().drop();
            statusMsg = def.name + ' kuruldu! Tıklayarak Lv3 ve Evrim yapabilirsin.';
            renderDock();
            pushHud();
        }

        function upgradeSelected() {
            if (!selTower || selTower.lvl >= 3) return;
            const cost = Math.round(TOWERS[selTower.type].cost * (selTower.lvl === 1 ? 0.85 : 1.35));
            if (gold < cost) { statusMsg = 'Yükseltme için ' + cost + 'g gerekli!'; renderDock(); return; }
            gold -= cost;
            selTower.invested += cost;
            selTower.lvl++;
            selTower.dmg = Math.round(selTower.dmg * 1.48);
            selTower.range = Math.round(selTower.range + 16);
            selTower.rate = Math.max(0.14, +(selTower.rate * 0.88).toFixed(2));
            if (selTower.chain) selTower.chain++;
            if (selTower.slow) selTower.slow = Math.min(0.62, selTower.slow + 0.06);
            if (selTower.type === 'barracks') spawnBarracksSoldiers(selTower);
            addFx(selTower.x, selTower.y, '#fbbf24', 16, 1.1);
            addFloat(selTower.x, selTower.y - 20, 'LEVEL ' + selTower.lvl + '!', '#fbbf24');
            if (SFX().bonus) SFX().bonus();
            statusMsg = selTower.name + ' Lv' + selTower.lvl + ' oldu!' + (selTower.lvl === 3 ? ' Artık TIER-4 EVRİM seçebilirsin!' : '');
            renderDock();
            pushHud();
        }

        function evolveSelected(evoKey) {
            if (!selTower || selTower.lvl < 3 || selTower.evo) return;
            const evo = TOWERS[selTower.type].evos[evoKey];
            if (!evo) return;
            if (gold < evo.cost) { statusMsg = evo.name + ' evrimi için ' + evo.cost + 'g gerekli!'; renderDock(); return; }
            gold -= evo.cost;
            selTower.invested += evo.cost;
            selTower.evo = evoKey;
            selTower.name = evo.name;
            selTower.color = evo.color;
            selTower.range = evo.range;
            selTower.dmg = evo.dmg;
            selTower.rate = evo.rate;
            selTower.splash = evo.splash || 0;
            selTower.slow = evo.slow || 0;
            selTower.freeze = evo.freeze || 0;
            selTower.shred = evo.shred || 0;
            selTower.burn = evo.burn || 0;
            selTower.chain = evo.chain || 0;
            selTower.crit = evo.crit || 0;
            selTower.multi = evo.multi || 1;
            selTower.ramp = !!evo.ramp;
            if (selTower.type === 'barracks') spawnBarracksSoldiers(selTower);
            shakeTimer = 0.2;
            addFx(selTower.x, selTower.y, evo.color, 26, 1.4);
            addFloat(selTower.x, selTower.y - 24, '★ EVRİM: ' + evo.name.toUpperCase(), evo.color);
            if (SFX().clear) SFX().clear(3);
            statusMsg = 'EVRİM TAMAMLANDI: ' + evo.name + ' aktif!';
            renderDock();
            pushHud();
        }

        function sellSelected() {
            if (!selTower) return;
            const refund = Math.round(selTower.invested * 0.75);
            gold += refund;
            soldiers = soldiers.filter(s => s.towerId !== selTower.id);
            towers = towers.filter(t => t !== selTower);
            addFloat(selTower.x, selTower.y - 10, '+' + refund + 'g', '#34d399');
            selTower = null;
            if (SFX().eat) SFX().eat();
            renderDock();
            pushHud();
        }

        function castFreezeSkill() {
            if (freezeCd > 0 || over) return;
            freezeCd = 28;
            mobs.forEach(m => {
                m.freezeT = Math.max(m.freezeT, m.boss ? 1.8 : 3.5);
                m.slowT = Math.max(m.slowT, 6.0);
                m.slowAmt = Math.max(m.slowAmt, 0.55);
                addFx(m.x, m.y, '#7dd3fc', 8, 0.9);
            });
            addFloat(W / 2, H / 2, 'BUZUL FIRTINASI!', '#7dd3fc');
            if (SFX().powerup) SFX().powerup();
            statusMsg = 'Buzul Fırtınası tüm düşmanları dondurdu!';
            renderDock();
        }

        function pickTarget(t, excludeIds) {
            const cands = mobs.filter(m => m.hp > 0 && (!excludeIds || !excludeIds.includes(m.id)) && Math.hypot(m.x - t.x, m.y - t.y) <= t.range);
            if (!cands.length) return null;
            if (t.prio === 'strong') cands.sort((a, b) => b.hp - a.hp);
            else if (t.prio === 'close') cands.sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y));
            else if (t.prio === 'flying') cands.sort((a, b) => (b.flying ? 1 : 0) - (a.flying ? 1 : 0) || b.wp - a.wp);
            else cands.sort((a, b) => b.wp - a.wp);
            return cands[0];
        }

        function update(dt) {
            if (paused || over) return;
            const step = dt * speedMul;
            animTime += step;
            if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
            if (meteorCd > 0) meteorCd = Math.max(0, meteorCd - step);
            if (freezeCd > 0) freezeCd = Math.max(0, freezeCd - step);

            // Spawn queue
            if (waveActive && spawnQueue.length > 0) {
                spawnCd -= step;
                if (spawnCd <= 0) {
                    const next = spawnQueue.shift();
                    spawnMob(next.type, next.scale, 0);
                    spawnCd = next.gap;
                }
            }

            // Burn zones
            burnZones.forEach(z => {
                z.life -= step;
                mobs.forEach(m => {
                    if (!m.flying && !m.fireImm && Math.hypot(m.x - z.x, m.y - z.y) <= z.r) {
                        m.hp -= z.dps * step;
                        if (m.hp <= 0) damageMob(m, 1, 'magic', null);
                    }
                });
            });
            burnZones = burnZones.filter(z => z.life > 0);

            // Update Mobs
            mobs.forEach(m => {
                if (m.hp <= 0) return;
                m.walkPhase += step * (m.spd / 10);
                if (m.slowT > 0) m.slowT -= step;
                if (m.freezeT > 0) m.freezeT -= step;
                if (m.shredT > 0) m.shredT -= step;
                if (m.burnT > 0 && !m.fireImm) {
                    m.burnT -= step;
                    m.hp -= m.burnDps * step;
                    if (m.hp <= 0) { damageMob(m, 1, 'magic', null); return; }
                }

                // Healer aura
                if (m.heals && m.freezeT <= 0) {
                    m.healCd -= step;
                    if (m.healCd <= 0) {
                        m.healCd = 3.2;
                        mobs.forEach(ally => {
                            if (ally.hp > 0 && ally.hp < ally.maxHp && Math.hypot(ally.x - m.x, ally.y - m.y) <= 95) {
                                ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.16));
                            }
                        });
                        addFx(m.x, m.y, '#2dd4bf', 8, 0.7);
                    }
                }

                // Phantom short blink
                if (m.phases && m.freezeT <= 0) {
                    m.phaseCd -= step;
                    if (m.phaseCd <= 0) {
                        m.phaseCd = 4.2;
                        const wp = waypoints[m.wp];
                        if (wp) {
                            const dx = wp.x - m.x, dy = wp.y - m.y, d = Math.hypot(dx, dy) || 1;
                            const jump = Math.min(d, 38);
                            m.x += (dx / d) * jump; m.y += (dy / d) * jump;
                            addFx(m.x, m.y, '#818cf8', 6, 0.6);
                        }
                    }
                }

                // Blocked by melee soldier?
                if (m.engagedBy && (m.engagedBy.deadCd > 0 || m.engagedBy.hp <= 0)) m.engagedBy = null;
                if (m.freezeT > 0 || (m.engagedBy && !m.flying)) return;

                const wp = waypoints[m.wp];
                if (!wp) {
                    lives = Math.max(0, lives - m.lives);
                    m.hp = 0;
                    shakeTimer = 0.25;
                    if (SFX().hit) SFX().hit();
                    if (lives <= 0) {
                        over = true;
                        if (SFX().gameover) SFX().gameover();
                        statusMsg = 'Kale düştü! Yeniden dene veya farklı kule dizilimi kur.';
                    }
                    pushHud();
                    return;
                }
                const sp = m.spd * (m.slowT > 0 ? (1 - m.slowAmt) : 1);
                const dx = wp.x - m.x, dy = wp.y - m.y, d = Math.hypot(dx, dy);
                if (d <= sp * step + 2) { m.x = wp.x; m.y = wp.y; m.wp++; }
                else { m.x += (dx / d) * sp * step; m.y += (dy / d) * sp * step; }
            });
            mobs = mobs.filter(m => m.hp > 0);

            // Update Barracks Soldiers
            soldiers.forEach(s => {
                if (s.deadCd > 0) {
                    s.deadCd -= step;
                    if (s.deadCd <= 0) { s.hp = s.maxHp; s.x = s.rx; s.y = s.ry; }
                    return;
                }
                if (s.swing > 0) s.swing = Math.max(0, s.swing - step * 4);
                if (s.cd > 0) s.cd -= step;
                if (s.evo === 'paladin' && s.hp < s.maxHp) s.hp = Math.min(s.maxHp, s.hp + 12 * step);

                if (!s.target || s.target.hp <= 0 || Math.hypot(s.target.x - s.rx, s.target.y - s.ry) > 75) {
                    if (s.target && s.target.engagedBy === s) s.target.engagedBy = null;
                    s.target = mobs.find(m => !m.flying && m.hp > 0 && (!m.engagedBy || m.engagedBy === s) && Math.hypot(m.x - s.rx, m.y - s.ry) <= 68) || null;
                    if (s.target) s.target.engagedBy = s;
                }

                const destX = s.target ? s.target.x - 10 : s.rx;
                const destY = s.target ? s.target.y : s.ry;
                const dx = destX - s.x, dy = destY - s.y, d = Math.hypot(dx, dy);
                if (d > 4) { s.x += (dx / d) * 75 * step; s.y += (dy / d) * 75 * step; }

                if (s.target && d < 22 && s.cd <= 0) {
                    s.cd = s.rate;
                    s.swing = 1;
                    const isCrit = s.evo === 'assassin' && Math.random() < 0.35;
                    const tRef = towers.find(t => t.id === s.towerId);
                    damageMob(s.target, isCrit ? s.dmg * 2.1 : s.dmg, 'melee', tRef);
                    if (isCrit) addFloat(s.target.x, s.target.y - 16, 'KRİTİK!', '#f43f5e');
                    // Mob counter-attack
                    s.hp -= (s.target.boss ? 34 : 11);
                    if (s.hp <= 0) {
                        if (s.target.engagedBy === s) s.target.engagedBy = null;
                        s.target = null;
                        s.deadCd = 6.5;
                        addFx(s.x, s.y, '#94a3b8', 8, 0.7);
                    }
                }
            });

            // Update Towers
            beams = [];
            towers.forEach(t => {
                if (t.type === 'barracks') return;
                if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - step * 5);
                if (t.cd > 0) t.cd -= step;

                // Focused Plasma Beam Evo
                if (t.ramp) {
                    let tgt = mobs.find(m => m.id === t.beamTargetId && m.hp > 0 && Math.hypot(m.x - t.x, m.y - t.y) <= t.range);
                    if (!tgt) {
                        tgt = pickTarget(t);
                        t.beamTargetId = tgt ? tgt.id : null;
                        t.beamRamp = 1;
                    }
                    if (tgt) {
                        t.angle = Math.atan2(tgt.y - t.y, tgt.x - t.x);
                        t.beamRamp = Math.min(3.5, t.beamRamp + step * 0.65);
                        beams.push({ x1: t.x, y1: t.y, x2: tgt.x, y2: tgt.y, col: t.color, w: 2 + t.beamRamp * 1.4, kind: 'laser' });
                        if (t.cd <= 0) {
                            t.cd = t.rate;
                            damageMob(tgt, t.dmg * t.beamRamp, 'tesla', t);
                            addFx(tgt.x, tgt.y, t.color, 2, 0.5);
                        }
                    }
                    return;
                }

                if (t.cd > 0) return;
                const tgt = pickTarget(t);
                if (!tgt) return;

                t.angle = Math.atan2(tgt.y - t.y, tgt.x - t.x);
                t.cd = t.rate;
                t.recoil = 1;

                if (t.type === 'tesla') {
                    // Chain lightning
                    let cur = tgt, hitIds = [tgt.id];
                    beams.push({ x1: t.x, y1: t.y, x2: tgt.x, y2: tgt.y, col: t.color, w: 3, kind: 'lightning' });
                    damageMob(tgt, t.dmg, 'tesla', t);
                    for (let c = 1; c < (t.chain || 3); c++) {
                        const nxt = mobs.find(m => m.hp > 0 && !hitIds.includes(m.id) && Math.hypot(m.x - cur.x, m.y - cur.y) <= 125);
                        if (!nxt) break;
                        hitIds.push(nxt.id);
                        beams.push({ x1: cur.x, y1: cur.y, x2: nxt.x, y2: nxt.y, col: t.color, w: 2.2, kind: 'lightning' });
                        damageMob(nxt, Math.round(t.dmg * 0.82), 'tesla', t);
                        cur = nxt;
                    }
                    if (SFX().shoot) SFX().shoot();
                } else if (t.multi > 1) {
                    const used = [];
                    for (let k = 0; k < t.multi; k++) {
                        const mt = pickTarget(t, used) || tgt;
                        used.push(mt.id);
                        projs.push({ x: t.x, y: t.y, target: mt, spd: 340, dmg: t.dmg, col: t.color, kind: 'cannon', splash: t.splash, tower: t, homing: true });
                    }
                    if (SFX().shoot) SFX().shoot();
                } else {
                    const isCrit = t.crit && Math.random() < t.crit;
                    projs.push({
                        x: t.x + Math.cos(t.angle) * 16, y: t.y + Math.sin(t.angle) * 16,
                        target: tgt, spd: t.evo === 'sniper' ? 720 : (t.type === 'cannon' ? 280 : 450),
                        dmg: isCrit ? Math.round(t.dmg * 2.3) : t.dmg,
                        isCrit, col: t.color, kind: t.type,
                        splash: t.splash, slow: t.slow, freeze: t.freeze, shred: t.shred, burn: t.burn,
                        tower: t
                    });
                }
            });

            // Update Projectiles
            projs.forEach(p => {
                if (!p.target || p.target.hp <= 0) { p.dead = true; return; }
                const dx = p.target.x - p.x, dy = p.target.y - p.y, d = Math.hypot(dx, dy);
                if (d <= p.spd * step + 7) {
                    p.dead = true;
                    const hitList = p.splash > 0
                        ? mobs.filter(m => Math.hypot(m.x - p.target.x, m.y - p.target.y) <= p.splash)
                        : [p.target];
                    hitList.forEach(m => {
                        damageMob(m, p.dmg, p.kind, p.tower);
                        if (p.slow) { m.slowT = Math.max(m.slowT, 2.2); m.slowAmt = Math.max(m.slowAmt, p.slow); }
                        if (p.freeze && !m.boss) { m.freezeT = Math.max(m.freezeT, p.freeze); }
                        if (p.shred) { m.shredT = Math.max(m.shredT, 4.0); }
                    });
                    if (p.burn) burnZones.push({ x: p.target.x, y: p.target.y, r: 54, dps: p.burn, life: 4.0 });
                    if (p.isCrit) addFloat(p.target.x, p.target.y - 18, 'KRİTİK ' + p.dmg + '!', '#fbbf24');
                    addFx(p.target.x, p.target.y, p.col, p.splash ? 14 : 5, p.splash ? 1.2 : 0.7);
                } else {
                    p.x += (dx / d) * p.spd * step;
                    p.y += (dy / d) * p.spd * step;
                }
            });
            projs = projs.filter(p => !p.dead);

            // Particles & floating text
            particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; });
            particles = particles.filter(pt => pt.life > 0);
            floatTexts.forEach(ft => { ft.y -= 28 * dt; ft.life -= dt; });
            floatTexts = floatTexts.filter(ft => ft.life > 0);

            // Wave cleared check
            if (waveActive && spawnQueue.length === 0 && mobs.length === 0) {
                waveActive = false;
                const bonus = 40 + wave * 14 + mapIdx * 10;
                gold += bonus; score += 200 + wave * 60;
                const map = MAPS[mapIdx];
                if (wave >= map.waves) {
                    const stars = lives >= 16 ? 3 : (lives >= 9 ? 2 : 1);
                    saveStar(mapIdx, stars);
                    saveUnlocked(mapIdx + 2);
                    if (window.ArcadeEngine && window.ArcadeEngine.saveBest) window.ArcadeEngine.saveBest('6', score);
                    if (SFX().clear) SFX().clear(3);
                    statusMsg = map.name + ' TAMAMLANDI! (' + '★'.repeat(stars) + ') Yeni harita açıldı!';
                } else {
                    statusMsg = 'Dalga ' + wave + ' temizlendi! +' + bonus + 'g bonus.';
                    if (autoWave) setTimeout(() => { if (!over && !paused && !waveActive) startWave(); }, 1100);
                }
                renderDock();
                pushHud();
            }
        }

        // ---- 2D ILLUSTRATED TOWER RENDERER ----
        function drawTower2D(t) {
            ctx.save();
            ctx.translate(t.x, t.y);

            // Ground shadow
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.beginPath(); ctx.ellipse(2, 16, 22, 9, 0, 0, Math.PI * 2); ctx.fill();

            // Stone/Metal Octagonal Pedestal
            const baseR = 20 + (t.evo ? 3 : 0);
            ctx.fillStyle = t.evo ? '#1e1b4b' : '#1e293b';
            ctx.strokeStyle = t.evo ? t.color : '#64748b';
            ctx.lineWidth = t.evo ? 2.6 : 2;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4 + Math.PI / 8;
                const px = Math.cos(a) * baseR, py = Math.sin(a) * baseR;
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // Inner tower masonry rim
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();

            // Tower-specific 2D Turret Art
            const rec = t.recoil * 4;
            if (t.type === 'archer') {
                ctx.save();
                ctx.rotate(t.angle);
                // Crossbow / Sniper / Gatling
                if (t.evo === 'sniper') {
                    ctx.fillStyle = '#fbbf24';
                    ctx.fillRect(-6 - rec, -3.5, 30, 7);
                    ctx.fillStyle = '#fef08a';
                    ctx.fillRect(6 - rec, -1.5, 19, 3);
                    // Scope
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(-2 - rec, -7, 10, 4);
                } else if (t.evo === 'gatling') {
                    ctx.fillStyle = '#475569';
                    ctx.fillRect(-8, -8, 14, 16);
                    ctx.fillStyle = '#10b981';
                    for (let b = -5; b <= 5; b += 3.3) ctx.fillRect(4 - rec, b - 1, 18, 2.2);
                } else {
                    // Bow arms
                    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.arc(4 - rec, 0, 12, -1.1, 1.1); ctx.stroke();
                    // Arrow shaft
                    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.moveTo(-6 - rec, 0); ctx.lineTo(18 - rec, 0); ctx.stroke();
                }
                ctx.restore();
            } else if (t.type === 'frost') {
                // Levitating rotating Frost Crystal
                const bob = Math.sin(animTime * 4 + t.col) * 3;
                ctx.save();
                ctx.translate(0, bob - 3);
                ctx.fillStyle = t.color;
                ctx.beginPath();
                ctx.moveTo(0, -14); ctx.lineTo(10, 0); ctx.lineTo(0, 12); ctx.lineTo(-10, 0); ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#e0f2fe';
                ctx.beginPath();
                ctx.moveTo(0, -14); ctx.lineTo(4, 0); ctx.lineTo(0, 10); ctx.lineTo(-4, 0); ctx.closePath();
                ctx.fill();
                if (t.evo) {
                    ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.5;
                    ctx.beginPath(); ctx.arc(0, 0, 16, animTime * 2, animTime * 2 + 4.2); ctx.stroke();
                }
                ctx.restore();
            } else if (t.type === 'cannon') {
                ctx.save();
                ctx.rotate(t.angle);
                if (t.evo === 'missile') {
                    ctx.fillStyle = '#334155';
                    ctx.fillRect(-10, -10, 20, 20);
                    ctx.fillStyle = '#f97316';
                    [-6, 0, 6].forEach(oy => { ctx.fillRect(4 - rec, oy - 2, 12, 4); });
                } else {
                    // Heavy barrel
                    ctx.fillStyle = t.evo === 'nuke' ? '#7f1d1d' : '#1e293b';
                    ctx.fillRect(-6 - rec, -7, 26, 14);
                    ctx.fillStyle = t.color;
                    ctx.fillRect(14 - rec, -8, 6, 16);
                    if (t.evo === 'nuke') {
                        ctx.fillStyle = '#facc15';
                        ctx.fillRect(2 - rec, -5, 5, 10);
                    }
                }
                ctx.restore();
            } else if (t.type === 'tesla') {
                // Copper coils + pulsing electric orb
                ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
                const pulse = 5 + Math.sin(animTime * 9) * 2;
                ctx.fillStyle = t.color;
                ctx.beginPath(); ctx.arc(0, -2, pulse + (t.evo ? 2 : 0), 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(0, -2, 3, 0, Math.PI * 2); ctx.fill();
            } else if (t.type === 'barracks') {
                // Mini Fortress Gate + Banner
                ctx.fillStyle = '#475569';
                ctx.fillRect(-12, -10, 24, 18);
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.arc(0, 8, 6, Math.PI, 0); ctx.fill();
                // Banner flag
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.8;
                ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -22); ctx.stroke();
                ctx.fillStyle = t.color;
                ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(12, -18); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
            }

            // Level stars / Evolution Crown
            ctx.fillStyle = t.evo ? '#fbbf24' : '#e2e8f0';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(t.evo ? '★EVRİM' : '★'.repeat(t.lvl), 0, 26);

            ctx.restore();
        }

        // ---- 2D ILLUSTRATED SOLDIER RENDERER ----
        function drawSoldier2D(s) {
            if (s.deadCd > 0) return;
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath(); ctx.ellipse(0, 8, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
            // Body
            ctx.fillStyle = s.evo === 'paladin' ? '#facc15' : (s.evo === 'assassin' ? '#f43f5e' : '#3b82f6');
            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
            // Helmet visor
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(-4, -5, 8, 3);
            // Sword swing
            ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(5, 1); ctx.lineTo(12, -5 + s.swing * 9); ctx.stroke();
            // Mini HP bar
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-8, -13, 16, 3);
            ctx.fillStyle = '#34d399'; ctx.fillRect(-8, -13, 16 * Math.max(0, s.hp / s.maxHp), 3);
            ctx.restore();
        }

        // ---- 2D ILLUSTRATED MOB RENDERER ----
        function drawMob2D(m) {
            ctx.save();
            const bob = m.flying ? Math.sin(animTime * 9 + m.walkPhase) * 4 : Math.abs(Math.sin(m.walkPhase)) * 3;
            ctx.translate(m.x, m.y);

            // Ground shadow (offset down for flying units)
            ctx.fillStyle = 'rgba(0,0,0,0.4)';
            ctx.beginPath(); ctx.ellipse(0, m.flying ? 18 : m.r * 0.85, m.r * 0.85, m.r * 0.35, 0, 0, Math.PI * 2); ctx.fill();

            ctx.translate(0, -bob);
            if (m.phases) ctx.globalAlpha = 0.78;

            if (m.type === 'goblin') {
                // Pointed ears + green head + dagger
                ctx.fillStyle = '#16a34a';
                ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-4, -5); ctx.lineTo(-5, 2); ctx.fill();
                ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(4, -5); ctx.lineTo(5, 2); ctx.fill();
                ctx.fillStyle = '#4ade80';
                ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ef4444'; ctx.fillRect(-4, -2, 2.5, 2.5); ctx.fillRect(2, -2, 2.5, 2.5);
            } else if (m.type === 'orc') {
                // Bulky orc + horned helm + axe
                ctx.fillStyle = '#4d7c0f';
                ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#334155';
                ctx.beginPath(); ctx.arc(0, -4, 10, Math.PI, 0); ctx.fill();
                ctx.fillStyle = '#f8fafc'; // Horns
                ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(-14, -13); ctx.lineTo(-5, -9); ctx.fill();
                ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(14, -13); ctx.lineTo(5, -9); ctx.fill();
            } else if (m.type === 'knight') {
                // Steel armor + kite shield
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(-10, -11, 20, 22);
                ctx.fillStyle = '#1e293b'; ctx.fillRect(-7, -6, 14, 3); // visor
                ctx.fillStyle = '#38bdf8'; // shield
                ctx.beginPath(); ctx.moveTo(7, -6); ctx.lineTo(15, -4); ctx.lineTo(13, 8); ctx.lineTo(7, 10); ctx.closePath(); ctx.fill();
            } else if (m.type === 'wyvern' || m.type === 'boss_dragon') {
                const sc = m.boss ? 1.75 : 1;
                const wingY = Math.sin(animTime * 14 + m.walkPhase) * 10 * sc;
                ctx.fillStyle = m.boss ? '#991b1b' : '#a21caf';
                // Flapping wings
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18 * sc, -12 * sc + wingY); ctx.lineTo(-10 * sc, 6 * sc); ctx.closePath(); ctx.fill();
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18 * sc, -12 * sc + wingY); ctx.lineTo(10 * sc, 6 * sc); ctx.closePath(); ctx.fill();
                // Dragon body
                ctx.fillStyle = m.col;
                ctx.beginPath(); ctx.ellipse(0, 0, 10 * sc, 7 * sc, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fde047'; ctx.fillRect(-3 * sc, -3 * sc, 2.5 * sc, 2.5 * sc); ctx.fillRect(1 * sc, -3 * sc, 2.5 * sc, 2.5 * sc);
            } else if (m.type === 'healer') {
                // Hooded robe + glowing green staff
                ctx.fillStyle = '#0f766e';
                ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(11, 10); ctx.lineTo(-11, 10); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#2dd4bf';
                ctx.beginPath(); ctx.arc(11, -6, 4.5, 0, Math.PI * 2); ctx.fill();
            } else if (m.type === 'slime' || m.type === 'minislime') {
                const r = m.r;
                ctx.fillStyle = m.col;
                ctx.beginPath(); ctx.arc(0, 2, r, Math.PI, 0); ctx.lineTo(r, 6); ctx.lineTo(-r, 6); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -2, 2.5, 3); ctx.fillRect(2, -2, 2.5, 3);
            } else if (m.type === 'phantom') {
                ctx.fillStyle = '#6366f1';
                ctx.beginPath(); ctx.arc(0, -3, 10, Math.PI, 0); ctx.lineTo(10, 10); ctx.lineTo(4, 6); ctx.lineTo(0, 11); ctx.lineTo(-5, 6); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#e0e7ff'; ctx.fillRect(-4, -5, 3, 3); ctx.fillRect(2, -5, 3, 3);
            } else if (m.type === 'ram') {
                ctx.fillStyle = '#78350f'; ctx.fillRect(-16, -10, 32, 20);
                ctx.fillStyle = '#94a3b8'; ctx.fillRect(10, -5, 10, 10);
                ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(-9, 10, 4.5, 0, Math.PI * 2); ctx.arc(9, 10, 4.5, 0, Math.PI * 2); ctx.fill();
            } else if (m.type === 'golem') {
                ctx.fillStyle = '#292524';
                ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(0, 2); ctx.lineTo(9, -5); ctx.stroke();
                ctx.fillStyle = '#fb923c'; ctx.fillRect(-5, -8, 3, 3); ctx.fillRect(3, -8, 3, 3);
            } else {
                // Titan / Overlord Boss
                ctx.strokeStyle = m.col; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(0, 0, m.r + 5 + Math.sin(animTime * 6) * 2, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = '#1e293b';
                ctx.beginPath(); ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = m.col;
                ctx.fillRect(-14, -14, 28, 12);
                // Crown
                ctx.fillStyle = '#facc15';
                ctx.beginPath(); ctx.moveTo(-12, -m.r); ctx.lineTo(-8, -m.r - 11); ctx.lineTo(0, -m.r - 5); ctx.lineTo(8, -m.r - 11); ctx.lineTo(12, -m.r); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#fef08a'; ctx.fillRect(-8, -4, 5, 4); ctx.fillRect(3, -4, 5, 4);
            }

            ctx.globalAlpha = 1;

            // Freeze / Slow / Shred overlays
            if (m.freezeT > 0) {
                ctx.fillStyle = 'rgba(125,211,252,0.52)';
                ctx.fillRect(-m.r, -m.r, m.r * 2, m.r * 2);
            }
            if (m.shredT > 0) {
                ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(0, 0, m.r + 3, 0, Math.PI * 2); ctx.stroke();
            }

            // HP Bar
            const bw = m.boss ? 54 : 28;
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(-bw / 2, -m.r - 12, bw, 5);
            ctx.fillStyle = m.boss ? '#f43f5e' : (m.hp / m.maxHp > 0.45 ? '#34d399' : '#f59e0b');
            ctx.fillRect(-bw / 2, -m.r - 12, bw * Math.max(0, m.hp / m.maxHp), 5);
            if (m.boss) {
                ctx.fillStyle = '#fde047';
                ctx.font = 'bold 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(m.name, 0, -m.r - 16);
            }
            ctx.restore();
        }

        function draw() {
            ctx.save();
            if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);

            // 1. Blit baked 2D illustrated terrain
            ctx.drawImage(mapCache, 0, 0);

            // 2. Burn zones
            burnZones.forEach(z => {
                ctx.fillStyle = 'rgba(249,115,22,0.28)';
                ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = 'rgba(251,146,60,0.65)'; ctx.lineWidth = 2; ctx.stroke();
            });

            // 3. Hover placement preview & range circle
            if (hoverTile && !over) {
                const { c, r } = hoverTile;
                const cx = c * TILE + TILE / 2, cy = r * TILE + TILE / 2;
                if (activeSkill === 'meteor') {
                    ctx.fillStyle = 'rgba(249,115,22,0.22)';
                    ctx.beginPath(); ctx.arc(cx, cy, 86, 0, Math.PI * 2); ctx.fill();
                    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.stroke();
                } else {
                    const blocked = pathSet.has(c + ',' + r) || towers.some(t => t.col === c && t.row === r);
                    const def = TOWERS[buildType];
                    ctx.fillStyle = blocked ? 'rgba(239,68,68,0.22)' : 'rgba(56,189,248,0.18)';
                    ctx.fillRect(c * TILE + 2, r * TILE + 2, TILE - 4, TILE - 4);
                    if (!blocked) {
                        ctx.strokeStyle = def.color + '88'; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.arc(cx, cy, def.range, 0, Math.PI * 2); ctx.stroke();
                    }
                }
            }

            // 4. Selected tower range circle
            if (selTower) {
                ctx.fillStyle = 'rgba(56,189,248,0.09)';
                ctx.strokeStyle = selTower.color;
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 6]);
                ctx.beginPath(); ctx.arc(selTower.x, selTower.y, selTower.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.setLineDash([]);
            }

            // 5. Towers, Soldiers, Mobs (ground then flying)
            towers.forEach(drawTower2D);
            soldiers.forEach(drawSoldier2D);
            mobs.filter(m => !m.flying).forEach(drawMob2D);
            mobs.filter(m => m.flying).forEach(drawMob2D);

            // 6. Lightning & Laser beams
            beams.forEach(b => {
                ctx.save();
                ctx.strokeStyle = b.col; ctx.lineWidth = b.w;
                ctx.beginPath();
                if (b.kind === 'lightning') {
                    ctx.moveTo(b.x1, b.y1);
                    const midX = (b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 20;
                    const midY = (b.y1 + b.y2) / 2 + (Math.random() - 0.5) * 20;
                    ctx.lineTo(midX, midY);
                    ctx.lineTo(b.x2, b.y2);
                } else {
                    ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2);
                }
                ctx.stroke();
                ctx.restore();
            });

            // 7. Projectiles
            projs.forEach(p => {
                ctx.fillStyle = p.col;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 'cannon' ? 5.5 : 3.8, 0, Math.PI * 2); ctx.fill();
            });

            // 8. Particles & Floating Damage/Gold Text
            particles.forEach(pt => {
                ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
                ctx.fillStyle = pt.col;
                ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;

            floatTexts.forEach(ft => {
                ctx.globalAlpha = Math.max(0, ft.life);
                ctx.fillStyle = ft.col;
                ctx.font = 'bold 12px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(ft.text, ft.x, ft.y);
            });
            ctx.globalAlpha = 1;

            // Top-left map badge on canvas
            ctx.fillStyle = 'rgba(5,9,20,0.72)';
            ctx.fillRect(10, 10, 230, 26);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(MAPS[mapIdx].name + '  •  Dalga ' + wave + '/' + MAPS[mapIdx].waves, 18, 27);

            ctx.restore();
        }

        function pushHud() {
            const best = (window.ArcadeEngine && window.ArcadeEngine.saveBest) ? window.ArcadeEngine.saveBest('6', score) : score;
            if (window.ArcadeEngine && window.ArcadeEngine.emitHud) {
                window.ArcadeEngine.emitHud({
                    score, best,
                    extra1Label: 'ALTIN / CAN',
                    extra1Val: gold + 'g • ♥' + lives,
                    extra2Label: 'HARİTA / DALGA',
                    extra2Val: 'M' + (mapIdx + 1) + ' • ' + wave + '/' + MAPS[mapIdx].waves,
                    paused, over,
                    overText: 'Skor: ' + score + ' • ' + MAPS[mapIdx].name
                });
            }
        }

        function renderDock() {
            const unlocked = getUnlocked();
            const starsMap = getStars();
            const map = MAPS[mapIdx];
            const mapBtns = MAPS.map((m, i) => {
                const locked = i >= unlocked;
                const st = starsMap[i] ? ' ' + '★'.repeat(starsMap[i]) : '';
                return `<button type="button" class="st-pill ${i === mapIdx ? 'st-pill-on' : ''}" data-map="${i}" ${locked ? 'disabled style="opacity:0.4;"' : ''}>${locked ? '🔒 ' : ''}H${i + 1}${st}</button>`;
            }).join('');

            const towerBtns = Object.values(TOWERS).map(t => `
                <button type="button" class="st-shop-card ${buildType === t.id ? 'sel' : ''}" data-bt="${t.id}" style="border-top:3px solid ${t.color};">
                    <div style="display:flex;justify-content:space-between;width:100%;font-size:0.78rem;">
                        <strong>${t.short}</strong>
                        <span class="mono" style="color:#fbbf24;">${t.cost}g</span>
                    </div>
                    <small style="color:#94a3b8;font-size:0.68rem;">${t.desc}</small>
                </button>
            `).join('');

            let inspectHtml = '';
            if (selTower) {
                const baseDef = TOWERS[selTower.type];
                const upCost = selTower.lvl < 3 ? Math.round(baseDef.cost * (selTower.lvl === 1 ? 0.85 : 1.35)) : 0;
                const prioBtns = PRIOS.map(p => `<button type="button" class="st-pill ${selTower.prio === p.id ? 'st-pill-on' : ''}" data-prio="${p.id}">${p.label}</button>`).join('');
                let evoHtml = '';
                if (selTower.lvl === 3 && !selTower.evo) {
                    evoHtml = `<div class="st-sub" style="color:#fbbf24;">★ TIER-4 EVRİM SEÇ (KALICI GÜÇLENME)</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px;">` +
                        Object.entries(baseDef.evos).map(([k, ev]) => `
                            <button type="button" class="st-shop-card" data-evo="${k}" style="border:1.5px solid ${ev.color};">
                                <div style="display:flex;justify-content:space-between;width:100%;">
                                    <strong style="color:${ev.color};">★ ${ev.name}</strong>
                                    <span class="mono" style="color:#fbbf24;">${ev.cost}g</span>
                                </div>
                                <small style="color:#cbd5e1;font-size:0.72rem;">${ev.desc}</small>
                            </button>
                        `).join('') + `</div>`;
                }
                inspectHtml = `
                    <div style="margin-top:12px;padding:12px;border-radius:12px;background:rgba(15,23,42,0.85);border:1px solid ${selTower.color}88;">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                            <div>
                                <strong style="color:${selTower.color};font-size:0.95rem;">${selTower.name} (Lv${selTower.lvl}${selTower.evo ? ' ★EVRİM' : ''})</strong>
                                <span class="mono" style="font-size:0.74rem;color:#94a3b8;margin-left:10px;">Hasar: ${selTower.dmg} • Menzil: ${selTower.range} • Skor: ${selTower.kills} düşman</span>
                            </div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                ${selTower.lvl < 3 ? `<button type="button" class="st-btn st-btn-go" id="tdUpBtn">Yükselt Lv${selTower.lvl + 1} (${upCost}g)</button>` : ''}
                                <button type="button" class="st-btn st-btn-warn" id="tdSellBtn">Sat (+${Math.round(selTower.invested * 0.75)}g)</button>
                            </div>
                        </div>
                        ${evoHtml}
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span class="mono" style="font-size:0.7rem;color:#94a3b8;">HEDEF:</span>
                            ${prioBtns}
                        </div>
                    </div>
                `;
            }

            dockEl.innerHTML = `
                <div class="st-bar">
                    <div class="st-note">${statusMsg}</div>
                    <div style="display:flex;gap:7px;flex-wrap:wrap;">
                        <button type="button" class="st-btn" id="tdMeteorBtn" ${meteorCd > 0 ? 'disabled' : ''} style="border-color:#f97316;color:#fb923c;">☄ Meteor ${meteorCd > 0 ? '(' + Math.ceil(meteorCd) + 's)' : (activeSkill === 'meteor' ? '[HARİTAYA TIKLA]' : 'Hazır')}</button>
                        <button type="button" class="st-btn" id="tdFreezeBtn" ${freezeCd > 0 ? 'disabled' : ''} style="border-color:#38bdf8;color:#7dd3fc;">❄ Buzul ${freezeCd > 0 ? '(' + Math.ceil(freezeCd) + 's)' : 'Hazır'}</button>
                        <button type="button" class="st-btn" id="tdSpdBtn">Hız: ${speedMul}x</button>
                        <button type="button" class="st-btn" id="tdAutoBtn">Oto-Dalga: ${autoWave ? 'Açık' : 'Kapalı'}</button>
                        <button type="button" class="st-btn st-btn-go" id="tdWaveBtn" ${waveActive || wave >= map.waves ? 'disabled' : ''}>${wave >= map.waves ? 'Harita Tamam!' : 'Dalgayı Başlat (' + (wave + 1) + '/' + map.waves + ')'}</button>
                    </div>
                </div>
                <div class="st-sub">8 HARİTA SEÇİMİ (YILDIZ KAZAN & SONRAKİNİ AÇ)</div>
                <div class="st-traits">${mapBtns}</div>
                <div class="st-sub">5 FARKLI 2D KULE İNŞA ET (LV3 SONRASI 2 DALLI EVRİM)</div>
                <div class="st-shop">${towerBtns}</div>
                ${inspectHtml}
            `;

            dockEl.querySelectorAll('[data-map]').forEach(b => b.onclick = () => loadMap(parseInt(b.dataset.map, 10)));
            dockEl.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { buildType = b.dataset.bt; activeSkill = null; selTower = null; renderDock(); });
            dockEl.querySelectorAll('[data-evo]').forEach(b => b.onclick = () => evolveSelected(b.dataset.evo));
            dockEl.querySelectorAll('[data-prio]').forEach(b => b.onclick = () => { if (selTower) { selTower.prio = b.dataset.prio; renderDock(); } });
            const up = dockEl.querySelector('#tdUpBtn'); if (up) up.onclick = upgradeSelected;
            const sell = dockEl.querySelector('#tdSellBtn'); if (sell) sell.onclick = sellSelected;
            dockEl.querySelector('#tdWaveBtn').onclick = startWave;
            dockEl.querySelector('#tdSpdBtn').onclick = () => { speedMul = speedMul === 1 ? 2 : (speedMul === 2 ? 3 : 1); renderDock(); };
            dockEl.querySelector('#tdAutoBtn').onclick = () => { autoWave = !autoWave; renderDock(); };
            dockEl.querySelector('#tdMeteorBtn').onclick = () => { if (meteorCd <= 0) { activeSkill = activeSkill === 'meteor' ? null : 'meteor'; statusMsg = activeSkill ? 'Haritada Meteor düşecek yere tıkla!' : 'İptal edildi.'; renderDock(); } };
            dockEl.querySelector('#tdFreezeBtn').onclick = castFreezeSkill;
        }

        function canvasCoords(e) {
            const rect = canvas.getBoundingClientRect();
            return { x: (e.clientX - rect.left) * (W / rect.width), y: (e.clientY - rect.top) * (H / rect.height) };
        }
        function onCanvasClick(e) { const p = canvasCoords(e); placeOrSelect(p.x, p.y); }
        function onCanvasMove(e) {
            const p = canvasCoords(e);
            hoverTile = { c: Math.floor(p.x / TILE), r: Math.floor(p.y / TILE) };
        }
        function onCanvasLeave() { hoverTile = null; }

        canvas.addEventListener('click', onCanvasClick);
        canvas.addEventListener('mousemove', onCanvasMove);
        canvas.addEventListener('mouseleave', onCanvasLeave);

        let dockTimer = 0;
        function loop(ts) {
            const dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000);
            lastTs = ts;
            update(dt);
            draw();
            dockTimer += dt;
            if (dockTimer > 0.6 && (meteorCd > 0 || freezeCd > 0)) { dockTimer = 0; renderDock(); }
            rafId = requestAnimationFrame(loop);
        }

        loadMap(0);
        rafId = requestAnimationFrame(loop);

        return {
            stop() {
                cancelAnimationFrame(rafId);
                canvas.removeEventListener('click', onCanvasClick);
                canvas.removeEventListener('mousemove', onCanvasMove);
                canvas.removeEventListener('mouseleave', onCanvasLeave);
            },
            input(act) {
                if (act === 'pause' && !over) { paused = !paused; pushHud(); }
                if (act === 'restart') loadMap(mapIdx);
            }
        };
    }

    if (window.ArcadeEngine && window.ArcadeEngine.registerStrategy) {
        window.ArcadeEngine.registerStrategy({
            id: '6',
            loginCode: 'Oyun6',
            tag: '2D KULE SAVUNMA • 8 HARİTA & EVRİM',
            title: 'Kale Savunma 2D (8 Harita & Evrim)',
            desc: '8 görsel 2D biyom haritası, 5 çok parçalı kule, Lv1–Lv3 + 2 dallı Tier-4 Evrimler, 10 farklı animasyonlu mob, Epic Bosslar ve Komutan yetenekleri!',
            controls: 'Haritada kule kur • Lv3 sonrası Evrim seç • Meteor & Buzul yeteneklerini kullan',
            accent: '#34d399',
            factory: createTowerDefense2D
        });
    }
})();
