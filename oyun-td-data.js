/* ============================================================================
   KALE SAVUNMA 2D: ZİNDAN AKINI (DUNGEON RAMPAGE EDITION) — VERİ & 2D SANAT MOTORU
   - 8 Zindan Biyom Haritası (15 → 35 Dalga + Sonsuz Mod)
   - 4 Oyun Modu: Normal, Zor, Impossible, Endless (Sonsuz)
   - 6 Çok Parçalı 2D Kule (Füze Kulesi dahil!) + 12 Tier-4 Evrim
   - 20 Benzersiz 2D Mob Sınıfı + 3 Çok Aşamalı (Dirilen & Mob Spawnlayan) Dev Boss
   - 3 Oynanabilir 2D Kahraman + Hilal Rotasında Uçan Füze Bombardıman Uçağı
   ============================================================================ */
(function () {
    'use strict';

    const TILE = 64;
    const COLS = 15;
    const ROWS = 9;
    const W = COLS * TILE; // 960
    const H = ROWS * TILE; // 576

    const MODES = {
        normal:     { id: 'normal',     name: 'Normal',     col: '#34d399', hpMul: 1.0,  spdMul: 1.0,  goldMul: 1.0,  lives: 20, scoreMul: 1.0, endless: false, desc: 'Dengeli zindan savunması (20 Can)' },
        hard:       { id: 'hard',       name: 'Zor',        col: '#f59e0b', hpMul: 1.48, spdMul: 1.12, goldMul: 0.95, lives: 15, scoreMul: 1.5, endless: false, desc: 'Güçlü moblar, hızlı dalgalar (15 Can • 1.5x Skor)' },
        impossible: { id: 'impossible', name: 'Impossible', col: '#ef4444', hpMul: 2.15, spdMul: 1.22, goldMul: 0.90, lives: 10, scoreMul: 2.5, endless: false, desc: 'Acımasız kabus zorluğu (10 Can • 2.5x Skor)' },
        endless:    { id: 'endless',    name: 'Endless',    col: '#a855f7', hpMul: 1.15, spdMul: 1.05, goldMul: 1.05, lives: 20, scoreMul: 2.0, endless: true,  desc: 'Sonsuz dalgalar! Her 10 dalgada Dev Boss!' }
    };

    const MAPS = [
        {
            id: 0, code: 'BÖLÜM 1', name: 'Zindan Avlusu', subtitle: 'Taş Koridorlar & Goblin Akını',
            theme: 'dungeon', waves: 15, gold: 280, boss: 'boss_phoenix',
            bg1: '#1c2430', bg2: '#121821', floor: '#283242', road: '#645c52', roadEdge: '#3b352f', accent: '#34d399',
            nodeX: 115, nodeY: 365,
            path: [[0,2],[3,2],[3,6],[7,6],[7,2],[11,2],[11,6],[14,6]]
        },
        {
            id: 1, code: 'BÖLÜM 2', name: 'Zümrüt Mezarlık', subtitle: 'Lanetli Orman & İskelet Ordusu',
            theme: 'crypt', waves: 18, gold: 300, boss: 'boss_lich',
            bg1: '#152922', bg2: '#0d1a16', floor: '#1d382e', road: '#5d574b', roadEdge: '#2e2a23', accent: '#2dd4bf',
            nodeX: 230, nodeY: 225,
            path: [[0,1],[12,1],[12,4],[2,4],[2,7],[14,7]]
        },
        {
            id: 2, code: 'BÖLÜM 3', name: 'Kızıl Çöl Tapınağı', subtitle: 'Antik Kum Zindanı & Golemler',
            theme: 'desert', waves: 20, gold: 320, boss: 'boss_phoenix',
            bg1: '#3b2615', bg2: '#26170b', floor: '#4f331c', road: '#b88c52', roadEdge: '#6e4d23', accent: '#f59e0b',
            nodeX: 355, nodeY: 380,
            path: [[0,7],[3,7],[3,1],[7,1],[7,7],[11,7],[11,2],[14,2]]
        },
        {
            id: 3, code: 'BÖLÜM 4', name: 'Buzul Mahzeni', subtitle: 'Donmuş Kale & Buz Devleri',
            theme: 'ice', waves: 22, gold: 340, boss: 'boss_lich',
            bg1: '#12263e', bg2: '#0b1829', floor: '#1a3657', road: '#6992b8', roadEdge: '#315375', accent: '#38bdf8',
            nodeX: 475, nodeY: 210,
            path: [[0,4],[4,4],[4,1],[9,1],[9,7],[5,7],[5,5],[12,5],[12,2],[14,2]]
        },
        {
            id: 4, code: 'BÖLÜM 5', name: 'Zehirli Kanalizasyon', subtitle: 'Asit Havuzları & Örümcek Yuvası',
            theme: 'swamp', waves: 25, gold: 360, boss: 'boss_lich',
            bg1: '#162418', bg2: '#0c160e', floor: '#1f3322', road: '#5c4e3c', roadEdge: '#362d20', accent: '#84cc16',
            nodeX: 595, nodeY: 375,
            path: [[0,1],[2,1],[2,7],[6,7],[6,2],[10,2],[10,7],[13,7],[13,4],[14,4]]
        },
        {
            id: 5, code: 'BÖLÜM 6', name: 'Lav Dökümhanesi', subtitle: 'Volkanik Magma & Alev İblisleri',
            theme: 'lava', waves: 28, gold: 390, boss: 'boss_phoenix',
            bg1: '#2b1010', bg2: '#1a0808', floor: '#381616', road: '#4a3d3d', roadEdge: '#ea580c', accent: '#f97316',
            nodeX: 710, nodeY: 225,
            path: [[0,4],[2,4],[2,1],[6,1],[6,4],[4,4],[4,7],[10,7],[10,1],[13,1],[13,5],[14,5]]
        },
        {
            id: 6, code: 'BÖLÜM 7', name: 'Kristal Katedral', subtitle: 'Arcane Rünler & Vampir Lordları',
            theme: 'crystal', waves: 30, gold: 420, boss: 'boss_overlord',
            bg1: '#1e1236', bg2: '#120a24', floor: '#2b1a4d', road: '#5c4b82', roadEdge: '#a855f7', accent: '#c084fc',
            nodeX: 815, nodeY: 365,
            path: [[0,2],[5,2],[5,7],[1,7],[1,5],[9,5],[9,1],[13,1],[13,7],[14,7]]
        },
        {
            id: 7, code: 'FİNAL BÖLÜM', name: 'Kıyamet Tahtı', subtitle: 'Obsidyen Zindan & Overlord',
            theme: 'obsidian', waves: 35, gold: 460, boss: 'boss_overlord',
            bg1: '#1a0915', bg2: '#0d040b', floor: '#290f21', road: '#3d2838', roadEdge: '#f43f5e', accent: '#f43f5e',
            nodeX: 875, nodeY: 195,
            path: [[0,1],[4,1],[4,4],[1,4],[1,7],[7,7],[7,2],[11,2],[11,7],[13,7],[13,3],[14,3]]
        }
    ];

    const HEROES = {
        vanguard: {
            id: 'vanguard', name: 'Siber Şövalye', title: 'Yakın Dövüş Tank', col: '#38bdf8',
            hp: 520, dmg: 38, range: 64, rate: 0.65, spd: 145, melee: true,
            ultName: 'Çelik Kasırga', ultCd: 24, ultDesc: 'Çevredeki tüm moblara 260 alan hasarı + 2sn sersemletme + tam can!'
        },
        pyro: {
            id: 'pyro', name: 'Alev Büyücüsü', title: 'Alan Büyü Hasarı', col: '#f97316',
            hp: 340, dmg: 46, range: 175, rate: 0.85, spd: 135, melee: false, splash: 60,
            ultName: 'Kıyamet Çemberi', ultCd: 26, ultDesc: 'Etrafına 5 ateş topu + yakıcı lav çemberi bırakır!'
        },
        ranger: {
            id: 'ranger', name: 'Gölge Okçusu', title: 'Ultra Hızlı Keskin', col: '#34d399',
            hp: 360, dmg: 34, range: 225, rate: 0.36, spd: 165, melee: false, crit: 0.32,
            ultName: 'Ok Yağmuru', ultCd: 22, ultDesc: 'Haritadaki düşmanlara 18 güdümlü kritik ok fırlatır!'
        }
    };

    const TOWERS = {
        archer: {
            id: 'archer', name: 'Okçu Kulesi', short: 'Okçu', cost: 65, color: '#34d399',
            range: 165, dmg: 24, rate: 0.45, kind: 'arrow', desc: 'Hızlı, yüksek menzil',
            evos: {
                sniper:  { name: 'Plazma Nişancı', cost: 185, range: 320, dmg: 160, rate: 1.18, crit: 0.35, color: '#fbbf24', desc: 'Dev menzil, %35 kritik (2.4x)' },
                gatling: { name: 'Gatling Fırtına', cost: 180, range: 175, dmg: 19,  rate: 0.12, color: '#10b981', desc: '4 namlulu aşırı hızlı makineli' }
            }
        },
        frost: {
            id: 'frost', name: 'Buz Kulesi', short: 'Buz', cost: 80, color: '#38bdf8',
            range: 150, dmg: 16, rate: 0.80, slow: 0.48, kind: 'frost', desc: 'Yavaşlatma & dondurma',
            evos: {
                glacier: { name: 'Buzul Dondurucu',   cost: 195, range: 175, dmg: 46, rate: 1.0,  splash: 72, freeze: 1.25, slow: 0.65, color: '#7dd3fc', desc: 'Alan hasarı + 1.25sn TAM DONMA' },
                cryo:    { name: 'Kriyo Zırh Kırıcı', cost: 190, range: 185, dmg: 30, rate: 0.62, splash: 88, slow: 0.60, shred: 0.40, color: '#0ea5e9', desc: 'Geniş alan + %40 Zırh Kırma' }
            }
        },
        cannon: {
            id: 'cannon', name: 'Topçu Kulesi', short: 'Topçu', cost: 100, color: '#f59e0b',
            range: 158, dmg: 52, rate: 1.32, splash: 68, kind: 'cannon', desc: 'Ağır patlamalı alan hasarı',
            evos: {
                howitzer: { name: 'Kuşatma Obüsü', cost: 215, range: 210, dmg: 145, rate: 1.55, splash: 105, burn: 30, color: '#fb7185', desc: 'Dev krater patlaması + yakma' },
                flak:     { name: 'Uçaksavar Top', cost: 205, range: 195, dmg: 76,  rate: 0.68, splash: 62,  airBonus: 1.8, color: '#f97316', desc: 'Uçanlara %180 hasar, hızlı şarapnel' }
            }
        },
        missile: {
            id: 'missile', name: 'Füze Kulesi', short: 'Füze', cost: 135, color: '#ef4444',
            range: 235, dmg: 64, rate: 1.45, splash: 66, multi: 2, kind: 'missile', desc: '2 güdümlü füze + uzun menzil',
            evos: {
                icbm:      { name: 'Taktik Nükleer',  cost: 245, range: 310, dmg: 225, rate: 2.05, splash: 125, burn: 42, stun: 0.85, multi: 1, color: '#f43f5e', desc: 'Devasa nükleer şok dalgası + sersemletme' },
                swarm_pod: { name: '5\'li Sürü Füze', cost: 235, range: 265, dmg: 68,  rate: 1.25, splash: 54,  multi: 5, airBonus: 1.5, color: '#fb923c', desc: 'Tek yaylımda 5 güdümlü füze!' }
            }
        },
        tesla: {
            id: 'tesla', name: 'Tesla Bobini', short: 'Tesla', cost: 115, color: '#c084fc',
            range: 155, dmg: 36, rate: 0.75, chain: 3, kind: 'tesla', desc: 'Zırh delen zincir yıldırım',
            evos: {
                storm: { name: 'Fırtına Bobini',   cost: 225, range: 185, dmg: 68, rate: 0.58, chain: 6, color: '#a855f7', desc: '6 hedefe yüksek voltaj zinciri' },
                beam:  { name: 'Plazma Odak Işını',cost: 230, range: 210, dmg: 28, rate: 0.12, ramp: true, color: '#ec4899', desc: 'Boss eritici 4x artan lazer ışını' }
            }
        },
        barracks: {
            id: 'barracks', name: 'Şövalye Kışlası', short: 'Kışla', cost: 90, color: '#60a5fa',
            range: 130, dmg: 18, rate: 0.85, kind: 'barracks', desc: 'Yola 2D asker çıkarıp durdurur',
            evos: {
                paladin:  { name: 'Altın Paladinler',    cost: 195, range: 140, dmg: 42, rate: 0.72, soldierHp: 320, count: 3, color: '#facc15', desc: '3 ölümsüz kalkanlı Paladin + şifa' },
                assassin: { name: 'Gölge Suikastçıları', cost: 195, range: 150, dmg: 58, rate: 0.45, soldierHp: 195, count: 3, crit: 0.38, color: '#f43f5e', desc: '3 kritik vuran zehirli suikastçı' }
            }
        }
    };

    // 20 BENZERSİZ 2D MOB SINIFI (17 Normal/Elit + 3 Çok Aşamalı Dirilen/Spawnlayan Dev Boss!)
    const MOBS = {
        goblin:     { idx: 1,  name: 'Goblin İzci',      hp: 46,   spd: 86, reward: 9,  armor: 0,    r: 11, col: '#4ade80' },
        skeleton:   { idx: 2,  name: 'İskelet Savaşçı',  hp: 58,   spd: 74, reward: 10, armor: 0,    r: 12, col: '#e2e8f0' },
        orc:        { idx: 3,  name: 'Ork Baltacı',      hp: 108,  spd: 58, reward: 13, armor: 0.10, r: 14, col: '#65a30d' },
        spider:     { idx: 4,  name: 'Zehirli Örümcek',  hp: 76,   spd: 94, reward: 12, armor: 0,    r: 12, col: '#a3e635' },
        knight:     { idx: 5,  name: 'Zırhlı Şövalye',   hp: 185,  spd: 46, reward: 18, armor: 0.42, r: 15, col: '#94a3b8' },
        wyvern:     { idx: 6,  name: 'Uçan Ejdercik',    hp: 96,   spd: 78, reward: 17, armor: 0,    r: 14, col: '#e879f9', flying: true },
        healer:     { idx: 7,  name: 'Şifacı Nekromanser',hp: 125, spd: 54, reward: 22, armor: 0,    r: 13, col: '#2dd4bf', heals: true },
        slime:      { idx: 8,  name: 'Asit Slime',       hp: 120,  spd: 50, reward: 14, armor: 0,    r: 15, col: '#38bdf8', splits: true },
        minislime:  { idx: 8,  name: 'Mini Slime',       hp: 40,   spd: 88, reward: 5,  armor: 0,    r: 9,  col: '#7dd3fc' },
        phantom:    { idx: 9,  name: 'Gölge Hayalet',    hp: 115,  spd: 90, reward: 19, armor: 0.12, r: 13, col: '#818cf8', phases: true },
        gargoyle:   { idx: 10, name: 'Taş Gargoyle',     hp: 190,  spd: 62, reward: 24, armor: 0.35, r: 16, col: '#64748b', flying: true },
        imp:        { idx: 11, name: 'Alev İblisi',      hp: 88,   spd: 96, reward: 15, armor: 0,    r: 12, col: '#f97316', fireImm: true },
        ram:        { idx: 12, name: 'Kuşatma Koçbaşı',  hp: 360,  spd: 36, reward: 30, armor: 0.35, r: 19, col: '#b45309', lives: 3 },
        yeti:       { idx: 13, name: 'Buz Devi',         hp: 310,  spd: 44, reward: 28, armor: 0.18, r: 18, col: '#bae6fd', frostImm: true, lives: 2 },
        vampire:    { idx: 14, name: 'Vampir Lordu',     hp: 240,  spd: 72, reward: 28, armor: 0.15, r: 15, col: '#be123c', regen: 14 },
        juggernaut: { idx: 15, name: 'Kalkan Juggernaut',hp: 290,  spd: 42, reward: 32, armor: 0.25, r: 18, col: '#3b82f6', shield: 220, lives: 2 },
        golem:      { idx: 16, name: 'Alev Golemi',      hp: 460,  spd: 34, reward: 38, armor: 0.28, r: 20, col: '#ea580c', fireImm: true, lives: 2 },
        bomber:     { idx: 17, name: 'Bomba Goblin',     hp: 92,   spd: 102,reward: 18, armor: 0,    r: 13, col: '#facc15', bomber: true },
        summoner:   { idx: 18, name: 'Karanlık Çağırıcı',hp: 250,  spd: 46, reward: 36, armor: 0.10, r: 16, col: '#9333ea', spawns: 'skeleton' },
        tank:       { idx: 19, name: 'Meka Kuşatma Tankı',hp: 620, spd: 32, reward: 48, armor: 0.45, r: 21, col: '#475569', lives: 3 },
        // 3 DEV ÇOK AŞAMALI BOSS (20. SINIF — ÖLÜNCE DİRİLİR & MOB SPAWNLAR!)
        boss_phoenix:  { idx: 20, name: 'ANKA EJDERHASI',    hp: 2200, spd: 38, reward: 200, armor: 0.20, r: 30, col: '#f97316', flying: true,  boss: true, revive: 0.70, spawns: 'imp',      lives: 6, fireImm: true },
        boss_lich:     { idx: 20, name: 'ÖLÜMSÜZ LİCH KRAL', hp: 2800, spd: 34, reward: 250, armor: 0.25, r: 30, col: '#a855f7', flying: false, boss: true, revive: 0.75, spawns: 'skeleton', lives: 7, shield: 600 },
        boss_overlord: { idx: 20, name: 'KIYAMET OVERLORD',  hp: 3800, spd: 30, reward: 340, armor: 0.34, r: 34, col: '#f43f5e', flying: false, boss: true, revive: 0.80, spawns: 'golem',    lives: 10, shield: 900 }
    };

    function seededRand(seed) {
        let s = seed % 2147483647;
        if (s <= 0) s += 2147483646;
        return () => (s = s * 16807 % 2147483647) / 2147483647;
    }

    function bakeDungeonMap(mctx, map, pathSet, waypoints) {
        const rnd = seededRand((map.id + 1) * 7919);
        const torches = [];

        // 1. Dungeon Floor Gradient + Stone Flagstone Tiles
        const grad = mctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, map.bg1);
        grad.addColorStop(1, map.bg2);
        mctx.fillStyle = grad;
        mctx.fillRect(0, 0, W, H);

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = c * TILE, y = r * TILE;
                if (!pathSet.has(c + ',' + r)) {
                    // Beveled Dungeon Stone Tile
                    mctx.fillStyle = (c + r) % 2 === 0 ? map.floor : map.bg1;
                    mctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
                    mctx.strokeStyle = 'rgba(255,255,255,0.06)';
                    mctx.lineWidth = 1;
                    mctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
                    // Cracks & Moss / Lava veins
                    if (rnd() < 0.45) {
                        mctx.strokeStyle = map.theme === 'lava' || map.theme === 'obsidian'
                            ? 'rgba(249,115,22,0.28)'
                            : (map.theme === 'swamp' ? 'rgba(132,204,22,0.24)' : 'rgba(0,0,0,0.24)');
                        mctx.beginPath();
                        const sx = x + 10 + rnd() * 35, sy = y + 10 + rnd() * 35;
                        mctx.moveTo(sx, sy); mctx.lineTo(sx + (rnd() - 0.5) * 18, sy + (rnd() - 0.5) * 18);
                        mctx.stroke();
                    }
                }
            }
        }

        // 2. Dungeon Rampage Stone Corridor Road
        mctx.save();
        mctx.lineCap = 'round'; mctx.lineJoin = 'round';
        const trace = () => {
            mctx.beginPath();
            waypoints.forEach((p, i) => i === 0 ? mctx.moveTo(p.x, p.y) : mctx.lineTo(p.x, p.y));
        };
        trace(); mctx.strokeStyle = 'rgba(0,0,0,0.6)'; mctx.lineWidth = 52; mctx.stroke();
        trace(); mctx.strokeStyle = map.roadEdge; mctx.lineWidth = 46; mctx.stroke();
        trace(); mctx.strokeStyle = map.road; mctx.lineWidth = 38; mctx.stroke();
        trace(); mctx.setLineDash([10, 14]); mctx.strokeStyle = map.accent + '44'; mctx.lineWidth = 2; mctx.stroke();
        mctx.setLineDash([]);
        mctx.restore();

        // Cobblestones along path
        pathSet.forEach(k => {
            const [c, r] = k.split(',').map(Number);
            for (let i = 0; i < 5; i++) {
                mctx.fillStyle = 'rgba(0,0,0,0.16)';
                mctx.beginPath();
                mctx.ellipse(c * TILE + 14 + rnd() * 36, r * TILE + 14 + rnd() * 36, 5 + rnd() * 3, 2.8, rnd(), 0, Math.PI * 2);
                mctx.fill();
            }
        });

        // 3. Dungeon Corner Pillars, Skulls, Crystals, Torches (placed in corners so tile centers stay clear for towers!)
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (pathSet.has(c + ',' + r)) continue;
                const roll = rnd();
                const px = c * TILE + (rnd() < 0.5 ? 10 : TILE - 10);
                const py = r * TILE + (rnd() < 0.5 ? 10 : TILE - 10);
                if (roll < 0.11 && torches.length < 12) {
                    torches.push({ x: px, y: py, phase: rnd() * 6 });
                    mctx.fillStyle = '#475569';
                    mctx.beginPath(); mctx.arc(px, py, 5, 0, Math.PI * 2); mctx.fill();
                } else if (roll < 0.34) {
                    mctx.save();
                    mctx.fillStyle = 'rgba(0,0,0,0.35)';
                    mctx.beginPath(); mctx.ellipse(px + 2, py + 5, 8, 4, 0, 0, Math.PI * 2); mctx.fill();
                    if (map.theme === 'crypt' || map.theme === 'dungeon') {
                        mctx.fillStyle = '#64748b'; mctx.fillRect(px - 5, py - 9, 10, 13);
                        mctx.fillStyle = '#94a3b8'; mctx.fillRect(px - 6, py - 11, 12, 3);
                    } else if (map.theme === 'crystal' || map.theme === 'ice') {
                        mctx.fillStyle = map.accent;
                        mctx.beginPath(); mctx.moveTo(px, py - 12); mctx.lineTo(px + 5, py + 2); mctx.lineTo(px - 5, py + 2); mctx.closePath(); mctx.fill();
                    } else if (map.theme === 'lava' || map.theme === 'obsidian') {
                        mctx.fillStyle = '#292524'; mctx.beginPath(); mctx.arc(px, py, 6, 0, Math.PI * 2); mctx.fill();
                        mctx.fillStyle = '#f97316'; mctx.fillRect(px - 2, py - 2, 4, 3);
                    } else {
                        mctx.fillStyle = '#15803d';
                        mctx.beginPath(); mctx.moveTo(px, py - 12); mctx.lineTo(px - 7, py + 3); mctx.lineTo(px + 7, py + 3); mctx.closePath(); mctx.fill();
                    }
                    mctx.restore();
                }
            }
        }

        // 4. Iron Dungeon Spawn Gate (Start)
        const sp = waypoints[0];
        mctx.save();
        mctx.fillStyle = 'rgba(239,68,68,0.3)';
        mctx.beginPath(); mctx.arc(sp.x, sp.y, 26, 0, Math.PI * 2); mctx.fill();
        mctx.strokeStyle = '#ef4444'; mctx.lineWidth = 3;
        mctx.beginPath(); mctx.arc(sp.x, sp.y, 18, 0, Math.PI * 2); mctx.stroke();
        mctx.fillStyle = '#290505';
        mctx.beginPath(); mctx.arc(sp.x, sp.y, 13, 0, Math.PI * 2); mctx.fill();
        mctx.restore();

        // 5. Citadel Fortress Keep (Exit)
        const ep = waypoints[waypoints.length - 1];
        mctx.save();
        mctx.fillStyle = 'rgba(0,0,0,0.5)';
        mctx.beginPath(); mctx.ellipse(ep.x, ep.y + 20, 26, 10, 0, 0, Math.PI * 2); mctx.fill();
        mctx.fillStyle = '#475569'; mctx.fillRect(ep.x - 20, ep.y - 14, 40, 30);
        mctx.fillStyle = '#64748b'; mctx.fillRect(ep.x - 26, ep.y - 22, 12, 38); mctx.fillRect(ep.x + 14, ep.y - 22, 12, 38);
        mctx.fillStyle = '#94a3b8'; for (let i = -24; i <= 18; i += 8) mctx.fillRect(ep.x + i, ep.y - 26, 5, 5);
        mctx.fillStyle = '#0f172a';
        mctx.beginPath(); mctx.arc(ep.x, ep.y + 6, 9, Math.PI, 0); mctx.lineTo(ep.x + 9, ep.y + 16); mctx.lineTo(ep.x - 9, ep.y + 16); mctx.closePath(); mctx.fill();
        mctx.strokeStyle = '#f8fafc'; mctx.lineWidth = 2;
        mctx.beginPath(); mctx.moveTo(ep.x, ep.y - 14); mctx.lineTo(ep.x, ep.y - 34); mctx.stroke();
        mctx.fillStyle = map.accent;
        mctx.beginPath(); mctx.moveTo(ep.x, ep.y - 34); mctx.lineTo(ep.x + 16, ep.y - 28); mctx.lineTo(ep.x, ep.y - 22); mctx.closePath(); mctx.fill();
        mctx.restore();

        return torches;
    }

    // ---- 2D BOMBER JET RENDERER (HİLAL ROTASINDA GEÇEN FÜZE UÇAĞI!) ----
    function drawBomberJet2D(ctx, jet, animT) {
        ctx.save();
        // Ground shadow offset below jet
        ctx.save();
        ctx.translate(jet.x + 28, jet.y + 44);
        ctx.rotate(jet.angle);
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.moveTo(28, 0); ctx.lineTo(-10, -24); ctx.lineTo(-18, -6); ctx.lineTo(-26, -12);
        ctx.lineTo(-22, 0); ctx.lineTo(-26, 12); ctx.lineTo(-18, 6); ctx.lineTo(-10, 24);
        ctx.closePath(); ctx.fill();
        ctx.restore();

        ctx.translate(jet.x, jet.y);
        ctx.rotate(jet.angle);

        // Glowing twin afterburners
        const flame = 12 + Math.sin(animT * 50) * 6;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-22, -5); ctx.lineTo(-22 - flame * 1.4, -3); ctx.lineTo(-22, -1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-22, 1); ctx.lineTo(-22 - flame * 1.4, 3); ctx.lineTo(-22, 5); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-22 - flame * 0.7, -3); ctx.lineTo(-22, -2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-22, 2); ctx.lineTo(-22 - flame * 0.7, 3); ctx.lineTo(-22, 4); ctx.fill();

        // Swept fighter-bomber wings
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(32, 0); ctx.lineTo(6, -9); ctx.lineTo(-10, -32); ctx.lineTo(-18, -28);
        ctx.lineTo(-12, -8); ctx.lineTo(-24, -15); ctx.lineTo(-26, -9); ctx.lineTo(-20, 0);
        ctx.lineTo(-26, 9); ctx.lineTo(-24, 15); ctx.lineTo(-12, 8); ctx.lineTo(-18, 28);
        ctx.lineTo(-10, 32); ctx.lineTo(6, 9);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Wing accent stripes + underwing missiles
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-10, -24, 6, 4); ctx.fillRect(-10, 20, 6, 4);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-4, -16, 9, 2.5); ctx.fillRect(-4, 13.5, 9, 2.5);

        // Fuselage & Glowing Cyan Cockpit
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.ellipse(4, 0, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(12, 0, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    // ---- 2D MULTI-PART TOWER RENDERER (INCLUDING FÜZE KULESİ!) ----
    function drawTower2D(ctx, t, animT) {
        ctx.save();
        ctx.translate(t.x, t.y);
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(2, 18, 24, 10, 0, 0, Math.PI * 2); ctx.fill();

        // Octagonal Stone/Steel Bastion Base
        const br = 22 + (t.evo ? 3 : 0);
        ctx.fillStyle = t.evo ? '#1e1b4b' : '#1e293b';
        ctx.strokeStyle = t.evo ? t.color : '#64748b';
        ctx.lineWidth = t.evo ? 2.8 : 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4 + Math.PI / 8;
            i === 0 ? ctx.moveTo(Math.cos(a) * br, Math.sin(a) * br) : ctx.lineTo(Math.cos(a) * br, Math.sin(a) * br);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();

        const rec = t.recoil * 4.5;
        if (t.type === 'archer') {
            ctx.save(); ctx.rotate(t.angle);
            if (t.evo === 'sniper') {
                ctx.fillStyle = '#fbbf24'; ctx.fillRect(-6 - rec, -3.5, 32, 7);
                ctx.fillStyle = '#fef08a'; ctx.fillRect(8 - rec, -1.5, 20, 3);
                ctx.fillStyle = '#0f172a'; ctx.fillRect(-2 - rec, -7, 10, 4);
            } else if (t.evo === 'gatling') {
                ctx.fillStyle = '#475569'; ctx.fillRect(-8, -9, 14, 18);
                ctx.fillStyle = '#10b981'; for (let b = -6; b <= 6; b += 4) ctx.fillRect(4 - rec, b - 1, 19, 2.4);
            } else {
                ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(4 - rec, 0, 13, -1.1, 1.1); ctx.stroke();
                ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(-6 - rec, 0); ctx.lineTo(19 - rec, 0); ctx.stroke();
            }
            ctx.restore();
        } else if (t.type === 'frost') {
            const bob = Math.sin(animT * 4 + t.col) * 3.5;
            ctx.save(); ctx.translate(0, bob - 3);
            ctx.fillStyle = t.color;
            ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(11, 0); ctx.lineTo(0, 13); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(4, 0); ctx.lineTo(0, 11); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
            if (t.evo) {
                ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.8;
                ctx.beginPath(); ctx.arc(0, 0, 18, animT * 2.5, animT * 2.5 + 4.4); ctx.stroke();
            }
            ctx.restore();
        } else if (t.type === 'cannon') {
            ctx.save(); ctx.rotate(t.angle);
            ctx.fillStyle = t.evo ? '#7f1d1d' : '#1e293b';
            ctx.fillRect(-7 - rec, -8, 28, 16);
            ctx.fillStyle = t.color; ctx.fillRect(15 - rec, -9, 6, 18);
            ctx.restore();
        } else if (t.type === 'missile') {
            // DEDICATED MISSILE SILO TURRET + WARHEAD PODS + RADAR!
            ctx.save(); ctx.rotate(t.angle);
            ctx.fillStyle = '#334155'; ctx.fillRect(-11, -12, 22, 24);
            ctx.strokeStyle = t.color; ctx.lineWidth = 1.8; ctx.strokeRect(-11, -12, 22, 24);
            const pods = t.evo === 'icbm' ? [0] : (t.evo === 'swarm_pod' ? [-8, -4, 0, 4, 8] : [-6, 6]);
            pods.forEach(oy => {
                ctx.fillStyle = '#e2e8f0';
                ctx.fillRect(-2 - rec, oy - (t.evo === 'icbm' ? 5 : 2.2), t.evo === 'icbm' ? 24 : 16, t.evo === 'icbm' ? 10 : 4.4);
                ctx.fillStyle = t.color;
                ctx.beginPath();
                const tipX = (t.evo === 'icbm' ? 28 : 19) - rec;
                ctx.moveTo(tipX, oy); ctx.lineTo(tipX - 6, oy - (t.evo === 'icbm' ? 5 : 2.5)); ctx.lineTo(tipX - 6, oy + (t.evo === 'icbm' ? 5 : 2.5));
                ctx.closePath(); ctx.fill();
            });
            ctx.restore();
            // Spinning mini radar dish
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(0, 0, 18, animT * 3, animT * 3 + 1.2); ctx.stroke();
        } else if (t.type === 'tesla') {
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
            const p = 6 + Math.sin(animT * 10) * 2.2;
            ctx.fillStyle = t.color; ctx.beginPath(); ctx.arc(0, -2, p + (t.evo ? 2 : 0), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -2, 3, 0, Math.PI * 2); ctx.fill();
        } else if (t.type === 'barracks') {
            ctx.fillStyle = '#475569'; ctx.fillRect(-13, -11, 26, 20);
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(0, 9, 7, Math.PI, 0); ctx.fill();
            ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -24); ctx.stroke();
            ctx.fillStyle = t.color;
            ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, -20); ctx.lineTo(0, -16); ctx.closePath(); ctx.fill();
        }

        // Level badge
        ctx.fillStyle = t.evo ? '#fbbf24' : '#e2e8f0';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(t.evo ? '★EVRİM' : '★'.repeat(t.lvl), 0, 28);
        ctx.restore();
    }

    // ---- 2D HERO RENDERER ----
    function drawHero2D(ctx, h, animT) {
        if (!h || h.deadCd > 0) return;
        ctx.save();
        const bob = Math.sin(animT * 5) * 2.5;
        ctx.translate(h.x, h.y + bob);
        // Golden Hero Aura
        ctx.strokeStyle = h.col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 14, 18 + Math.sin(animT * 4) * 2, 7, 0, 0, Math.PI * 2); ctx.stroke();
        // Cape
        ctx.fillStyle = h.col;
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-16, 14); ctx.lineTo(16, 14); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill();
        // Body + Helmet
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-8, -6, 16, 18);
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(0, -11, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = h.col;
        if (h.id === 'pyro') {
            ctx.beginPath(); ctx.moveTo(-11, -14); ctx.lineTo(0, -28); ctx.lineTo(11, -14); ctx.closePath(); ctx.fill();
        } else {
            ctx.beginPath(); ctx.arc(0, -13, 8.5, Math.PI, 0); ctx.fill();
        }
        // Weapon
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(9, 2); ctx.lineTo(19, -10 + h.swing * 14); ctx.stroke();
        // HP & Level Tag
        ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(-18, -32, 36, 5);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(-18, -32, 36 * Math.max(0, h.hp / h.maxHp), 5);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 9px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText('KAHRAMAN Lv' + h.lvl, 0, -36);
        ctx.restore();
    }

    // ---- 20 DISTINCT 2D MOB RENDERER ----
    function drawMob2D(ctx, m, animT) {
        ctx.save();
        const bob = m.flying ? Math.sin(animT * 9 + m.walkPhase) * 5 : Math.abs(Math.sin(m.walkPhase)) * 3;
        ctx.translate(m.x, m.y);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(0, m.flying ? 20 : m.r * 0.85, m.r * 0.85, m.r * 0.35, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(0, -bob);
        if (m.phases) ctx.globalAlpha = 0.72;

        const tp = m.type;
        if (tp === 'goblin' || tp === 'bomber') {
            ctx.fillStyle = '#16a34a';
            ctx.beginPath(); ctx.moveTo(-13, -2); ctx.lineTo(-4, -5); ctx.lineTo(-5, 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(13, -2); ctx.lineTo(4, -5); ctx.lineTo(5, 2); ctx.fill();
            ctx.fillStyle = tp === 'bomber' ? '#facc15' : '#4ade80';
            ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
            if (tp === 'bomber') {
                ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(0, -10, 6, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(3, -15, 2.8, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = '#ef4444'; ctx.fillRect(-4, -2, 2.5, 2.5); ctx.fillRect(2, -2, 2.5, 2.5);
        } else if (tp === 'skeleton') {
            ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, -2, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-5, 4, 10, 6);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -4, 3, 3); ctx.fillRect(1.5, -4, 3, 3);
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(9, 4); ctx.lineTo(15, -6); ctx.stroke();
        } else if (tp === 'spider') {
            ctx.strokeStyle = '#4d7c0f'; ctx.lineWidth = 2;
            const legW = Math.sin(animT * 18 + m.walkPhase) * 4;
            for (let i = -1; i <= 1; i++) {
                ctx.beginPath(); ctx.moveTo(0, i * 3); ctx.lineTo(-15, i * 6 + legW); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, i * 3); ctx.lineTo(15, i * 6 - legW); ctx.stroke();
            }
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#a3e635'; ctx.fillRect(-4, -3, 2.5, 2.5); ctx.fillRect(2, -3, 2.5, 2.5);
        } else if (tp === 'orc' || tp === 'yeti') {
            ctx.fillStyle = tp === 'yeti' ? '#e0f2fe' : '#4d7c0f';
            ctx.beginPath(); ctx.arc(0, 0, m.r - 1, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = tp === 'yeti' ? '#38bdf8' : '#334155';
            ctx.beginPath(); ctx.arc(0, -4, m.r - 3, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(-16, -15); ctx.lineTo(-5, -10); ctx.fill();
            ctx.beginPath(); ctx.moveTo(10, -7); ctx.lineTo(16, -15); ctx.lineTo(5, -10); ctx.fill();
        } else if (tp === 'knight' || tp === 'juggernaut') {
            ctx.fillStyle = tp === 'juggernaut' ? '#1d4ed8' : '#94a3b8';
            ctx.fillRect(-m.r + 3, -m.r + 2, (m.r - 3) * 2, (m.r - 2) * 2);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-8, -6, 16, 4);
            ctx.fillStyle = '#38bdf8'; ctx.fillRect(7, -6, 9, 15);
        } else if (tp === 'wyvern' || tp === 'gargoyle' || tp === 'boss_phoenix') {
            const sc = m.boss ? 1.85 : (tp === 'gargoyle' ? 1.15 : 1);
            const wy = Math.sin(animT * 15 + m.walkPhase) * 11 * sc;
            ctx.fillStyle = tp === 'boss_phoenix' ? (m.revived ? '#fbbf24' : '#dc2626') : (tp === 'gargoyle' ? '#475569' : '#a21caf');
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20 * sc, -13 * sc + wy); ctx.lineTo(-10 * sc, 7 * sc); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 * sc, -13 * sc + wy); ctx.lineTo(10 * sc, 7 * sc); ctx.closePath(); ctx.fill();
            ctx.fillStyle = m.revived ? '#fef08a' : m.col;
            ctx.beginPath(); ctx.ellipse(0, 0, 11 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-4 * sc, -3 * sc, 3 * sc, 3 * sc); ctx.fillRect(1 * sc, -3 * sc, 3 * sc, 3 * sc);
        } else if (tp === 'healer' || tp === 'summoner' || tp === 'vampire') {
            ctx.fillStyle = m.col;
            ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill();
            ctx.fillStyle = tp === 'vampire' ? '#f8fafc' : '#fde68a';
            ctx.beginPath(); ctx.arc(0, -7, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = tp === 'healer' ? '#34d399' : (tp === 'summoner' ? '#c084fc' : '#ef4444');
            ctx.beginPath(); ctx.arc(12, -8, 4.5, 0, Math.PI * 2); ctx.fill();
        } else if (tp === 'slime' || tp === 'minislime') {
            ctx.fillStyle = m.col;
            ctx.beginPath(); ctx.arc(0, 2, m.r, Math.PI, 0); ctx.lineTo(m.r, 6); ctx.lineTo(-m.r, 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -2, 2.5, 3); ctx.fillRect(2, -2, 2.5, 3);
        } else if (tp === 'phantom' || tp === 'imp') {
            ctx.fillStyle = m.col;
            ctx.beginPath(); ctx.arc(0, -3, 10, Math.PI, 0); ctx.lineTo(10, 10); ctx.lineTo(0, 6); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-4, -5, 3, 3); ctx.fillRect(2, -5, 3, 3);
        } else if (tp === 'ram' || tp === 'tank') {
            ctx.fillStyle = tp === 'tank' ? '#334155' : '#78350f';
            ctx.fillRect(-18, -12, 36, 22);
            ctx.fillStyle = tp === 'tank' ? '#ef4444' : '#94a3b8';
            ctx.fillRect(8, -4, 15, 8);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(-11, 11, 5, 0, Math.PI * 2); ctx.arc(11, 11, 5, 0, Math.PI * 2); ctx.fill();
        } else if (tp === 'golem') {
            ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(0, 3); ctx.lineTo(10, -5); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-6, -8, 4, 4); ctx.fillRect(3, -8, 4, 4);
        } else {
            // BOSS LICH & OVERLORD (With Phase 2 Rebirth Aura!)
            const auraCol = m.revived ? '#fbbf24' : m.col;
            ctx.strokeStyle = auraCol; ctx.lineWidth = m.revived ? 4 : 3;
            ctx.beginPath(); ctx.arc(0, 0, m.r + 6 + Math.sin(animT * 8) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = m.revived ? '#450a0a' : '#1e1b4b';
            ctx.beginPath(); ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = auraCol; ctx.fillRect(-16, -16, 32, 14);
            // Crown
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.moveTo(-15, -m.r); ctx.lineTo(-10, -m.r - 14); ctx.lineTo(0, -m.r - 6); ctx.lineTo(10, -m.r - 14); ctx.lineTo(15, -m.r); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-9, -4, 6, 5); ctx.fillRect(3, -4, 6, 5);
        }

        ctx.globalAlpha = 1;

        // Energy Shield Bubble (Juggernaut / Bosses)
        if (m.shield > 0) {
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
            ctx.fillStyle = 'rgba(56,189,248,0.18)';
            ctx.beginPath(); ctx.arc(0, 0, m.r + 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        if (m.freezeT > 0) {
            ctx.fillStyle = 'rgba(125,211,252,0.55)';
            ctx.fillRect(-m.r, -m.r, m.r * 2, m.r * 2);
        }

        // HP & Shield Bar
        const bw = m.boss ? 64 : 30;
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(-bw / 2, -m.r - 13, bw, 5);
        ctx.fillStyle = m.boss ? (m.revived ? '#fbbf24' : '#f43f5e') : (m.hp / m.maxHp > 0.45 ? '#34d399' : '#f59e0b');
        ctx.fillRect(-bw / 2, -m.r - 13, bw * Math.max(0, m.hp / m.maxHp), 5);
        if (m.shield > 0 && m.maxShield > 0) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(-bw / 2, -m.r - 17, bw * Math.max(0, m.shield / m.maxShield), 3);
        }
        ctx.restore();
    }

    window.TD2D_DATA = {
        TILE, COLS, ROWS, W, H,
        MODES, MAPS, HEROES, TOWERS, MOBS,
        bakeDungeonMap, drawBomberJet2D, drawTower2D, drawHero2D, drawMob2D
    };
})();
