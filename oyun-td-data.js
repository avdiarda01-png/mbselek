/* ============================================================================
   KALE SAVUNMA 2D: ZİNDAN AKINI — 30 MOB, GERÇEKÇİ AURA & ULTRA 2D SANAT MOTORU
   - 8 Zindan Biyom Haritası (15 → 35 Dalga + Sonsuz Mod)
   - 4 Oyun Modu: Normal, Zor, Impossible, Endless (Sonsuz)
   - 6 Çok Parçalı 2D Kule (Füze Kulesi dahil) + 12 Tier-4 Evrim + Evrim Auraları
   - 30 Benzersiz 2D Mob Sınıfı (26 Normal/Elit + 4 Çok Aşamalı Dirilen/Spawnlayan Boss)
   - Gerçekçi Çok Katmanlı Additive Auralar, Rün Çemberleri & Gelişmiş 2D Karakterler
   ============================================================================ */
(function () {
    'use strict';

    const TILE = 64;
    const COLS = 15;
    const ROWS = 9;
    const W = COLS * TILE; // 960
    const H = ROWS * TILE; // 576

    const MODES = {
        normal:     { id: 'normal',     name: 'Normal',     col: '#34d399', hpMul: 1.28, spdMul: 1.06, goldMul: 0.95, armorAdd: 0,    lives: 20, scoreMul: 1.0, endless: false, desc: 'Zorlayıcı zindan savunması — Evrim şart! (20 Can)' },
        hard:       { id: 'hard',       name: 'Zor',        col: '#f59e0b', hpMul: 1.90, spdMul: 1.18, goldMul: 0.90, armorAdd: 0.08, lives: 15, scoreMul: 1.6, endless: false, desc: 'İç içe sürüler, ekstra zırh & hızlı moblar (15 Can • 1.6x Skor)' },
        impossible: { id: 'impossible', name: 'Impossible', col: '#ef4444', hpMul: 2.90, spdMul: 1.30, goldMul: 0.85, armorAdd: 0.14, lives: 10, scoreMul: 3.0, endless: false, desc: 'GERÇEK KABUS! Dev kalkanlı sürüler + Boss EMP (10 Can • 3x Skor)' },
        endless:    { id: 'endless',    name: 'Endless',    col: '#a855f7', hpMul: 1.45, spdMul: 1.10, goldMul: 0.95, armorAdd: 0.04, lives: 20, scoreMul: 2.2, endless: true,  desc: 'Sonsuz üstel zorluk! Her 10 dalgada Çift/Dev Boss!' }
    };

    const MAPS = [
        {
            id: 0, code: 'BÖLÜM 1', name: 'Zindan Avlusu', subtitle: 'Taş Koridorlar & Goblin/Tazı Akını',
            theme: 'dungeon', waves: 15, gold: 290, boss: 'boss_phoenix',
            bg1: '#1c2430', bg2: '#10151e', floor: '#283242', road: '#645c52', roadEdge: '#3b352f', accent: '#34d399',
            ambientCol: '#fbbf24', nodeX: 115, nodeY: 365,
            path: [[0,2],[3,2],[3,6],[7,6],[7,2],[11,2],[11,6],[14,6]]
        },
        {
            id: 1, code: 'BÖLÜM 2', name: 'Zümrüt Mezarlık', subtitle: 'Lanetli Orman & İskelet Ordusu',
            theme: 'crypt', waves: 18, gold: 310, boss: 'boss_lich',
            bg1: '#152922', bg2: '#0b1713', floor: '#1d382e', road: '#5d574b', roadEdge: '#2e2a23', accent: '#2dd4bf',
            ambientCol: '#34d399', nodeX: 230, nodeY: 225,
            path: [[0,1],[12,1],[12,4],[2,4],[2,7],[14,7]]
        },
        {
            id: 2, code: 'BÖLÜM 3', name: 'Kızıl Çöl Tapınağı', subtitle: 'Antik Kum Zindanı & Akrep/Samuraylar',
            theme: 'desert', waves: 20, gold: 330, boss: 'boss_phoenix',
            bg1: '#3b2615', bg2: '#24150a', floor: '#4f331c', road: '#b88c52', roadEdge: '#6e4d23', accent: '#f59e0b',
            ambientCol: '#fb923c', nodeX: 355, nodeY: 380,
            path: [[0,7],[3,7],[3,1],[7,1],[7,7],[11,7],[11,2],[14,2]]
        },
        {
            id: 3, code: 'BÖLÜM 4', name: 'Buzul Mahzeni', subtitle: 'Donmuş Kale & Buzul Leviathan',
            theme: 'ice', waves: 22, gold: 350, boss: 'boss_frostlord',
            bg1: '#12263e', bg2: '#091525', floor: '#1a3657', road: '#6992b8', roadEdge: '#315375', accent: '#38bdf8',
            ambientCol: '#bae6fd', nodeX: 475, nodeY: 210,
            path: [[0,4],[4,4],[4,1],[9,1],[9,7],[5,7],[5,5],[12,5],[12,2],[14,2]]
        },
        {
            id: 4, code: 'BÖLÜM 5', name: 'Zehirli Kanalizasyon', subtitle: 'Asit Havuzları & Spor Mantarları',
            theme: 'swamp', waves: 25, gold: 370, boss: 'boss_lich',
            bg1: '#162418', bg2: '#0b140c', floor: '#1f3322', road: '#5c4e3c', roadEdge: '#362d20', accent: '#84cc16',
            ambientCol: '#a3e635', nodeX: 595, nodeY: 375,
            path: [[0,1],[2,1],[2,7],[6,7],[6,2],[10,2],[10,7],[13,7],[13,4],[14,4]]
        },
        {
            id: 5, code: 'BÖLÜM 6', name: 'Lav Dökümhanesi', subtitle: 'Volkanik Magma & Cehennem Ordusu',
            theme: 'lava', waves: 28, gold: 390, boss: 'boss_phoenix',
            bg1: '#2b1010', bg2: '#170606', floor: '#381616', road: '#4a3d3d', roadEdge: '#ea580c', accent: '#f97316',
            ambientCol: '#f97316', nodeX: 710, nodeY: 225,
            path: [[0,4],[2,4],[2,1],[6,1],[6,4],[4,4],[4,7],[10,7],[10,1],[13,1],[13,5],[14,5]]
        },
        {
            id: 6, code: 'BÖLÜM 7', name: 'Kristal Katedral', subtitle: 'Arcane Rünler & Kıyamet Seraphları',
            theme: 'crystal', waves: 30, gold: 410, boss: 'boss_overlord',
            bg1: '#1e1236', bg2: '#100820', floor: '#2b1a4d', road: '#5c4b82', roadEdge: '#a855f7', accent: '#c084fc',
            ambientCol: '#c084fc', nodeX: 815, nodeY: 365,
            path: [[0,2],[5,2],[5,7],[1,7],[1,5],[9,5],[9,1],[13,1],[13,7],[14,7]]
        },
        {
            id: 7, code: 'FİNAL BÖLÜM', name: 'Kıyamet Tahtı', subtitle: 'Obsidyen Zindan & Overlord',
            theme: 'obsidian', waves: 35, gold: 440, boss: 'boss_overlord',
            bg1: '#1a0915', bg2: '#0b0309', floor: '#290f21', road: '#3d2838', roadEdge: '#f43f5e', accent: '#f43f5e',
            ambientCol: '#fb7185', nodeX: 875, nodeY: 195,
            path: [[0,1],[4,1],[4,4],[1,4],[1,7],[7,7],[7,2],[11,2],[11,7],[13,7],[13,3],[14,3]]
        }
    ];

    const HEROES = {
        vanguard: {
            id: 'vanguard', name: 'Siber Şövalye', title: 'Yakın Dövüş Tank', col: '#38bdf8',
            hp: 580, dmg: 44, range: 68, rate: 0.58, spd: 150, melee: true,
            ultName: 'Çelik Kasırga', ultCd: 22, ultDesc: 'Çevredeki tüm moblara 320 alan hasarı + 2.2sn sersemletme + tam can!'
        },
        pyro: {
            id: 'pyro', name: 'Alev Büyücüsü', title: 'Alan Büyü Hasarı', col: '#f97316',
            hp: 380, dmg: 52, range: 185, rate: 0.78, spd: 140, melee: false, splash: 68,
            ultName: 'Kıyamet Çemberi', ultCd: 24, ultDesc: '6 ateş meteoru + yakıcı cehennem lav çemberi bırakır!'
        },
        ranger: {
            id: 'ranger', name: 'Gölge Okçusu', title: 'Ultra Hızlı Keskin', col: '#34d399',
            hp: 400, dmg: 38, range: 235, rate: 0.32, spd: 170, melee: false, crit: 0.36,
            ultName: 'Ok Yağmuru', ultCd: 20, ultDesc: 'Haritadaki moblara 24 güdümlü kritik ok fırlatır!'
        }
    };

    const TOWERS = {
        archer: {
            id: 'archer', name: 'Okçu Kulesi', short: 'Okçu', cost: 65, color: '#34d399',
            range: 170, dmg: 26, rate: 0.42, kind: 'arrow', desc: 'Hızlı, yüksek menzil',
            evos: {
                ricochet:    { name: 'Seken Ok Ustası',  cost: 185, range: 215, dmg: 68,  rate: 0.34, bounce: 2, crit: 0.25, color: '#fbbf24', desc: 'Oklar hedefe çarpınca yakındaki 2 düşmana daha SEKER (toplam 3 hedef) + %25 kritik!' },
                twin_archer: { name: 'İkiz Okçu Kulesi', cost: 190, range: 205, dmg: 44,  rate: 0.20, multi: 2,  crit: 0.30, color: '#10b981', desc: 'Okçu sayısı 2 KATINA çıkar! Aynı anda 2 hedefe ultra hızlı kritik ok yağdırır!' }
            }
        },
        frost: {
            id: 'frost', name: 'Buz Büyü Kulesi', short: 'Buz', cost: 80, color: '#38bdf8',
            range: 155, dmg: 18, rate: 0.76, slow: 0.50, slowDur: 2.6, kind: 'frost', desc: 'Yavaşlatma & dondurma',
            evos: {
                permafrost: { name: 'Ebedi Buzul Laneti', cost: 190, range: 195, dmg: 46, rate: 0.60, slow: 0.72, slowDur: 6.5, frostDot: 24, shred: 0.42, color: '#0ea5e9', desc: 'Buz büyüsü düşmanda 6.5sn boyunca KALIR! %72 ağır yavaşlatma + sürekli buz hasarı + %42 zırh kırma!' },
                blizzard:   { name: 'Buzul Alan Fırtınası', cost: 195, range: 185, dmg: 58, rate: 0.92, splash: 108, freeze: 1.5, slow: 0.64, slowDur: 4.0, color: '#7dd3fc', desc: 'Geniş alana (108px) buz kristali patlaması atar ve alandaki tüm düşmanları 1.5sn TAM DONDURUR!' }
            }
        },
        cannon: {
            id: 'cannon', name: 'Topçu Kulesi', short: 'Topçu', cost: 100, color: '#f59e0b',
            range: 162, dmg: 58, rate: 1.25, splash: 74, kind: 'cannon', desc: 'Ağır patlamalı alan hasarı',
            evos: {
                howitzer: { name: 'Napalm Kuşatma Obüsü', cost: 215, range: 218, dmg: 168, rate: 1.45, splash: 120, burn: 42, color: '#fb7185', desc: 'Dev 120px krater patlaması + yerde 5.5sn yanan Napalm ateş çemberi!' },
                cluster:  { name: 'Misket Bombası Topu',  cost: 210, range: 205, dmg: 92,  rate: 1.15, splash: 76,  cluster: 4, color: '#f97316', desc: 'Ana gülle patlayınca etrafa 4 MİSKET BOMBASI saçıp zincirleme patlama yapar!' }
            }
        },
        missile: {
            id: 'missile', name: 'Füze Kulesi', short: 'Füze', cost: 135, color: '#ef4444',
            range: 245, dmg: 70, rate: 1.38, splash: 72, multi: 2, kind: 'missile', desc: '2 güdümlü füze + uzun menzil',
            evos: {
                icbm:      { name: 'Taktik Nükleer Füze', cost: 245, range: 325, dmg: 270, rate: 1.92, splash: 140, burn: 54, stun: 1.2, multi: 1, color: '#f43f5e', desc: 'Devasa 140px nükleer şok dalgası + 1.2sn sersemletme + radyasyon yanması!' },
                swarm_pod: { name: '5\'li Sürü Bataryası', cost: 235, range: 278, dmg: 78,  rate: 1.15, splash: 60,  multi: 5, airBonus: 1.7, color: '#fb923c', desc: 'Tek yaylımda 5 güdümlü füze fırlatır! Uçan moblara %170 bonus hasar!' }
            }
        },
        tesla: {
            id: 'tesla', name: 'Tesla Bobini', short: 'Tesla', cost: 115, color: '#c084fc',
            range: 160, dmg: 40, rate: 0.70, chain: 4, kind: 'tesla', desc: 'Zırh delen 4\'lü zincir yıldırım',
            evos: {
                storm: { name: 'Süper Fırtına Bobini', cost: 225, range: 198, dmg: 80, rate: 0.50, chain: 7, color: '#a855f7', desc: '7 düşmana aynı anda yüksek voltajlı zırh delen yıldırım fırtınası!' },
                beam:  { name: 'Plazma Odak Işını',    cost: 230, range: 220, dmg: 34, rate: 0.11, ramp: true, color: '#ec4899', desc: 'Hedefe kilitlendikçe 4.5x\'e kadar artan kesintisiz lazer (Boss eritici)!' }
            }
        },
        barracks: {
            id: 'barracks', name: 'Şövalye Kışlası', short: 'Kışla', cost: 90, color: '#60a5fa',
            range: 135, dmg: 20, rate: 0.80, kind: 'barracks', desc: 'Yola 2D asker çıkarıp durdurur',
            evos: {
                paladin:  { name: 'Altın Paladin Birliği', cost: 195, range: 145, dmg: 50, rate: 0.66, soldierHp: 400, count: 3, color: '#facc15', desc: '3 kutsal auralı, yüksek zırhlı ve kendini iyileştiren Altın Paladin!' },
                assassin: { name: 'Gölge Suikastçıları',   cost: 195, range: 155, dmg: 68, rate: 0.40, soldierHp: 230, count: 3, crit: 0.45, color: '#f43f5e', desc: '3 ultra hızlı suikastçı! %45 kritik ve ölümcül hançer darbeleri!' }
            }
        }
    };

    // 30 BENZERSİZ 2D MOB SINIFI (26 Normal/Elit + 4 Çok Aşamalı Dirilen/Spawnlayan Dev Boss!)
    const MOBS = {
        goblin:       { idx: 1,  name: 'Goblin İzci',        hp: 42,   spd: 88,  reward: 7,  armor: 0,    r: 11, col: '#4ade80' },
        skeleton:     { idx: 2,  name: 'İskelet Savaşçı',    hp: 54,   spd: 76,  reward: 8,  armor: 0,    r: 12, col: '#e2e8f0' },
        orc:          { idx: 3,  name: 'Ork Baltacı',        hp: 105,  spd: 58,  reward: 11, armor: 0.10, r: 14, col: '#65a30d' },
        spider:       { idx: 4,  name: 'Zehirli Örümcek',    hp: 72,   spd: 96,  reward: 9,  armor: 0,    r: 12, col: '#a3e635' },
        hellhound:    { idx: 5,  name: 'Cehennem Tazısı',    hp: 86,   spd: 112, reward: 11, armor: 0,    r: 13, col: '#fb923c', fireImm: true, aura: '#f97316' },
        knight:       { idx: 6,  name: 'Zırhlı Şövalye',     hp: 185,  spd: 46,  reward: 15, armor: 0.42, r: 15, col: '#94a3b8' },
        scorpion:     { idx: 7,  name: 'Zehirli Akrep',      hp: 135,  spd: 74,  reward: 14, armor: 0.22, r: 14, col: '#eab308', aura: '#84cc16' },
        wyvern:       { idx: 8,  name: 'Uçan Ejdercik',      hp: 94,   spd: 80,  reward: 14, armor: 0,    r: 14, col: '#e879f9', flying: true, aura: '#d946ef' },
        drone:        { idx: 9,  name: 'Plazma Drone',       hp: 110,  spd: 92,  reward: 15, armor: 0.15, r: 13, col: '#22d3ee', flying: true, aura: '#38bdf8' },
        healer:       { idx: 10, name: 'Şifacı Nekromanser', hp: 125,  spd: 54,  reward: 18, armor: 0,    r: 14, col: '#2dd4bf', heals: true, aura: '#34d399' },
        slime:        { idx: 11, name: 'Asit Slime',         hp: 118,  spd: 52,  reward: 12, armor: 0,    r: 15, col: '#38bdf8', splits: true, aura: '#38bdf8' },
        minislime:    { idx: 11, name: 'Mini Slime',         hp: 36,   spd: 92,  reward: 4,  armor: 0,    r: 9,  col: '#7dd3fc' },
        phantom:      { idx: 12, name: 'Gölge Hayalet',      hp: 112,  spd: 94,  reward: 16, armor: 0.12, r: 13, col: '#818cf8', phases: true, aura: '#818cf8' },
        gargoyle:     { idx: 13, name: 'Taş Gargoyle',       hp: 195,  spd: 62,  reward: 20, armor: 0.35, r: 16, col: '#64748b', flying: true },
        imp:          { idx: 14, name: 'Alev İblisi',        hp: 84,   spd: 98,  reward: 12, armor: 0,    r: 12, col: '#f97316', fireImm: true, aura: '#ef4444' },
        shroom:       { idx: 15, name: 'Zehirli Dev Mantar', hp: 175,  spd: 48,  reward: 16, armor: 0.08, r: 16, col: '#a855f7', sporeBurst: true, aura: '#a3e635' },
        frostmage:    { idx: 16, name: 'Buz Büyücüsü',       hp: 160,  spd: 58,  reward: 19, armor: 0.10, r: 14, col: '#38bdf8', frostImm: true, aura: '#7dd3fc' },
        treasure:     { idx: 17, name: 'Altın Hazine Goblini',hp: 165, spd: 118, reward: 95, armor: 0,    r: 14, col: '#facc15', aura: '#fde047' },
        samurai:      { idx: 18, name: 'Kızıl Samuray',      hp: 215,  spd: 86,  reward: 22, armor: 0.24, r: 15, col: '#f43f5e', aura: '#fb7185' },
        ram:          { idx: 19, name: 'Kuşatma Koçbaşı',    hp: 360,  spd: 38,  reward: 26, armor: 0.35, r: 19, col: '#b45309', lives: 3 },
        yeti:         { idx: 20, name: 'Buz Devi',           hp: 320,  spd: 46,  reward: 24, armor: 0.18, r: 18, col: '#bae6fd', frostImm: true, lives: 2, aura: '#7dd3fc' },
        vampire:      { idx: 21, name: 'Vampir Lordu',       hp: 245,  spd: 74,  reward: 24, armor: 0.15, r: 15, col: '#be123c', regen: 16, aura: '#e11d48' },
        juggernaut:   { idx: 22, name: 'Kalkan Juggernaut',  hp: 295,  spd: 44,  reward: 26, armor: 0.25, r: 18, col: '#3b82f6', shield: 250, lives: 2, aura: '#38bdf8' },
        golem:        { idx: 23, name: 'Alev Golemi',        hp: 470,  spd: 35,  reward: 32, armor: 0.28, r: 20, col: '#ea580c', fireImm: true, lives: 2, aura: '#f97316' },
        bomber:       { idx: 24, name: 'Bomba Goblin',       hp: 88,   spd: 106, reward: 14, armor: 0,    r: 13, col: '#facc15', bomber: true, aura: '#ef4444' },
        summoner:     { idx: 25, name: 'Karanlık Çağırıcı',  hp: 255,  spd: 48,  reward: 30, armor: 0.10, r: 16, col: '#9333ea', spawns: 'skeleton', aura: '#c084fc' },
        deathknight:  { idx: 26, name: 'Kara Şövalye',       hp: 410,  spd: 58,  reward: 34, armor: 0.38, r: 18, col: '#9f1239', shield: 180, lives: 2, aura: '#f43f5e' },
        crystalgiant: { idx: 27, name: 'Kristal Dev',        hp: 540,  spd: 36,  reward: 38, armor: 0.30, r: 21, col: '#c084fc', shield: 320, lives: 2, aura: '#e879f9' },
        tank:         { idx: 28, name: 'Meka Kuşatma Tankı', hp: 640,  spd: 34,  reward: 42, armor: 0.45, r: 21, col: '#475569', lives: 3, aura: '#f59e0b' },
        seraph:       { idx: 29, name: 'Kıyamet Seraphı',    hp: 460,  spd: 72,  reward: 45, armor: 0.22, r: 19, col: '#fbbf24', flying: true, heals: true, shield: 240, lives: 2, aura: '#fde047' },
        // 4 DEV ÇOK AŞAMALI BOSS (30. SINIF — ÖLÜNCE DİRİLİR, EMP ATAR & İÇ İÇE MOB SPAWNLAR!)
        boss_phoenix:   { idx: 30, name: 'ANKA EJDERHASI',     hp: 4200, spd: 44, reward: 220, armor: 0.24, r: 32, col: '#f97316', flying: true,  boss: true, revive: 0.80, spawns: 'hellhound',   lives: 6, fireImm: true, shield: 900,  aura: '#f97316' },
        boss_lich:      { idx: 30, name: 'ÖLÜMSÜZ LİCH KRAL',  hp: 5200, spd: 38, reward: 260, armor: 0.28, r: 32, col: '#a855f7', flying: false, boss: true, revive: 0.85, spawns: 'phantom',     lives: 7, shield: 1400, aura: '#c084fc' },
        boss_frostlord: { idx: 30, name: 'BUZUL LEVİATHAN',    hp: 6200, spd: 36, reward: 290, armor: 0.32, r: 33, col: '#38bdf8', flying: false, boss: true, revive: 0.85, spawns: 'frostmage',   lives: 8, shield: 1800, frostImm: true, aura: '#7dd3fc' },
        boss_overlord:  { idx: 30, name: 'KIYAMET OVERLORD',   hp: 8200, spd: 34, reward: 380, armor: 0.38, r: 36, col: '#f43f5e', flying: false, boss: true, revive: 0.90, spawns: 'deathknight', lives: 10, shield: 2400, aura: '#fbbf24' }
    };

    function seededRand(seed) {
        let s = seed % 2147483647;
        if (s <= 0) s += 2147483646;
        return () => (s = s * 16807 % 2147483647) / 2147483647;
    }

    // ---- REALISTIC ADDITIVE RADIAL AURA + RUNE RING HELPER ----
    function drawRealisticAura(ctx, x, y, radius, col, animT, intense) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulse = 1 + Math.sin(animT * 5 + x * 0.03) * 0.1;
        const r = radius * pulse;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, col + (intense ? '66' : '38'));
        g.addColorStop(0.55, col + (intense ? '28' : '18'));
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

        if (intense) {
            // Rotating dual arcane/energy rune rings
            ctx.strokeStyle = col + 'aa';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([7, 6]);
            ctx.beginPath(); ctx.arc(x, y, r * 0.72, animT * 1.4, animT * 1.4 + Math.PI * 2); ctx.stroke();
            ctx.setLineDash([4, 9]);
            ctx.beginPath(); ctx.arc(x, y, r * 0.52, -animT * 2.1, -animT * 2.1 + Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }

    function bakeDungeonMap(mctx, map, pathSet, waypoints) {
        const rnd = seededRand((map.id + 1) * 7919);
        const torches = [];

        const grad = mctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, map.bg1);
        grad.addColorStop(1, map.bg2);
        mctx.fillStyle = grad;
        mctx.fillRect(0, 0, W, H);

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = c * TILE, y = r * TILE;
                if (!pathSet.has(c + ',' + r)) {
                    mctx.fillStyle = (c + r) % 2 === 0 ? map.floor : map.bg1;
                    mctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
                    // Top bevel highlight + bottom inner shadow
                    mctx.fillStyle = 'rgba(255,255,255,0.04)';
                    mctx.fillRect(x + 2, y + 2, TILE - 4, 3);
                    mctx.strokeStyle = 'rgba(255,255,255,0.06)';
                    mctx.lineWidth = 1;
                    mctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
                    if (rnd() < 0.48) {
                        mctx.strokeStyle = map.theme === 'lava' || map.theme === 'obsidian'
                            ? 'rgba(249,115,22,0.32)'
                            : (map.theme === 'swamp' ? 'rgba(132,204,22,0.28)' : 'rgba(0,0,0,0.26)');
                        mctx.beginPath();
                        const sx = x + 10 + rnd() * 35, sy = y + 10 + rnd() * 35;
                        mctx.moveTo(sx, sy); mctx.lineTo(sx + (rnd() - 0.5) * 18, sy + (rnd() - 0.5) * 18);
                        mctx.stroke();
                    }
                }
            }
        }

        // Stone Dungeon Corridor Road
        mctx.save();
        mctx.lineCap = 'round'; mctx.lineJoin = 'round';
        const trace = () => {
            mctx.beginPath();
            waypoints.forEach((p, i) => i === 0 ? mctx.moveTo(p.x, p.y) : mctx.lineTo(p.x, p.y));
        };
        trace(); mctx.strokeStyle = 'rgba(0,0,0,0.62)'; mctx.lineWidth = 54; mctx.stroke();
        trace(); mctx.strokeStyle = map.roadEdge; mctx.lineWidth = 48; mctx.stroke();
        trace(); mctx.strokeStyle = map.road; mctx.lineWidth = 38; mctx.stroke();
        trace(); mctx.setLineDash([10, 14]); mctx.strokeStyle = map.accent + '55'; mctx.lineWidth = 2; mctx.stroke();
        mctx.setLineDash([]);
        mctx.restore();

        pathSet.forEach(k => {
            const [c, r] = k.split(',').map(Number);
            for (let i = 0; i < 5; i++) {
                mctx.fillStyle = 'rgba(0,0,0,0.16)';
                mctx.beginPath();
                mctx.ellipse(c * TILE + 14 + rnd() * 36, r * TILE + 14 + rnd() * 36, 5 + rnd() * 3, 2.8, rnd(), 0, Math.PI * 2);
                mctx.fill();
            }
        });

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (pathSet.has(c + ',' + r)) continue;
                const roll = rnd();
                const px = c * TILE + (rnd() < 0.5 ? 10 : TILE - 10);
                const py = r * TILE + (rnd() < 0.5 ? 10 : TILE - 10);
                if (roll < 0.13 && torches.length < 15) {
                    torches.push({ x: px, y: py, phase: rnd() * 6 });
                    mctx.fillStyle = '#475569';
                    mctx.beginPath(); mctx.arc(px, py, 5, 0, Math.PI * 2); mctx.fill();
                } else if (roll < 0.36) {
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

        // Spawn Portal Base
        const sp = waypoints[0];
        mctx.save();
        mctx.fillStyle = '#290505';
        mctx.beginPath(); mctx.arc(sp.x, sp.y, 16, 0, Math.PI * 2); mctx.fill();
        mctx.strokeStyle = '#ef4444'; mctx.lineWidth = 3; mctx.stroke();
        mctx.restore();

        // Exit Castle Keep
        const ep = waypoints[waypoints.length - 1];
        mctx.save();
        mctx.fillStyle = 'rgba(0,0,0,0.52)';
        mctx.beginPath(); mctx.ellipse(ep.x, ep.y + 20, 28, 10, 0, 0, Math.PI * 2); mctx.fill();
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

    // ---- 2D BOMBER JET RENDERER (GLOWING AFTERBURNERS + BANKING SHADOW) ----
    function drawBomberJet2D(ctx, jet, animT) {
        ctx.save();
        ctx.save();
        ctx.translate(jet.x + 30, jet.y + 46);
        ctx.rotate(jet.angle);
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.moveTo(30, 0); ctx.lineTo(-10, -26); ctx.lineTo(-18, -6); ctx.lineTo(-28, -13);
        ctx.lineTo(-22, 0); ctx.lineTo(-28, 13); ctx.lineTo(-18, 6); ctx.lineTo(-10, 26);
        ctx.closePath(); ctx.fill();
        ctx.restore();

        // Additive jet engine light aura
        drawRealisticAura(ctx, jet.x, jet.y, 44, '#38bdf8', animT, false);

        ctx.translate(jet.x, jet.y);
        ctx.rotate(jet.angle);

        const flame = 16 + Math.sin(animT * 55) * 7;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-22, -5.5); ctx.lineTo(-22 - flame * 1.6, -3); ctx.lineTo(-22, -0.5); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-22, 0.5); ctx.lineTo(-22 - flame * 1.6, 3); ctx.lineTo(-22, 5.5); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-22 - flame * 0.8, -3); ctx.lineTo(-22, -2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-22, 2); ctx.lineTo(-22 - flame * 0.8, 3); ctx.lineTo(-22, 4); ctx.fill();

        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(34, 0); ctx.lineTo(6, -10); ctx.lineTo(-10, -34); ctx.lineTo(-19, -29);
        ctx.lineTo(-12, -8); ctx.lineTo(-25, -16); ctx.lineTo(-27, -9); ctx.lineTo(-20, 0);
        ctx.lineTo(-27, 9); ctx.lineTo(-25, 16); ctx.lineTo(-12, 8); ctx.lineTo(-19, 29);
        ctx.lineTo(-10, 34); ctx.lineTo(6, 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-10, -25, 6, 4); ctx.fillRect(-10, 21, 6, 4);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-4, -17, 10, 2.6); ctx.fillRect(-4, 14.4, 10, 2.6);

        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.ellipse(4, 0, 23, 6.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(13, 0, 8.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    // ---- 2D MULTI-PART TOWER RENDERER + REALISTIC TIER-4 EVOLUTION AURA! ----
    function drawTower2D(ctx, t, animT) {
        if (t.evo) drawRealisticAura(ctx, t.x, t.y, 42, t.color, animT, true);
        else if (t.lvl >= 2) drawRealisticAura(ctx, t.x, t.y, 30, t.color, animT, false);

        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath(); ctx.ellipse(2, 18, 24, 10, 0, 0, Math.PI * 2); ctx.fill();

        const br = 22 + (t.evo ? 3.5 : 0);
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
            if (t.evo === 'ricochet') {
                // Golden Recurve Bow + Glowing Bouncing Energy Arrow
                ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5;
                ctx.beginPath(); ctx.arc(4 - rec, 0, 15, -1.25, 1.25); ctx.stroke();
                ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(-7 - rec, 0); ctx.lineTo(24 - rec, 0); ctx.stroke();
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath(); ctx.moveTo(27 - rec, 0); ctx.lineTo(20 - rec, -4.5); ctx.lineTo(20 - rec, 4.5); ctx.closePath(); ctx.fill();
            } else if (t.evo === 'twin_archer') {
                // 2x Twin Archers side-by-side!
                [-7, 7].forEach(oy => {
                    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6;
                    ctx.beginPath(); ctx.arc(4 - rec, oy, 9, -1.1, 1.1); ctx.stroke();
                    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.4;
                    ctx.beginPath(); ctx.moveTo(-5 - rec, oy); ctx.lineTo(20 - rec, oy); ctx.stroke();
                });
            } else {
                ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(4 - rec, 0, 13, -1.1, 1.1); ctx.stroke();
                ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(-6 - rec, 0); ctx.lineTo(19 - rec, 0); ctx.stroke();
            }
            if (t.recoil > 0.65) {
                ctx.fillStyle = '#fef08a';
                ctx.beginPath(); ctx.arc(22, 0, 5.5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        } else if (t.type === 'frost') {
            const bob = Math.sin(animT * 4 + t.col) * 3.5;
            ctx.save(); ctx.translate(0, bob - 3);
            ctx.fillStyle = t.color;
            ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(11, 0); ctx.lineTo(0, 13); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(4, 0); ctx.lineTo(0, 11); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
            ctx.restore();
        } else if (t.type === 'cannon') {
            ctx.save(); ctx.rotate(t.angle);
            ctx.fillStyle = t.evo ? '#7f1d1d' : '#1e293b';
            ctx.fillRect(-7 - rec, -8, 28, 16);
            ctx.fillStyle = t.color; ctx.fillRect(15 - rec, -9, 6, 18);
            if (t.recoil > 0.65) {
                ctx.fillStyle = '#fb923c';
                ctx.beginPath(); ctx.arc(24, 0, 9, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        } else if (t.type === 'missile') {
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
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(0, 0, 18, animT * 3, animT * 3 + 1.2); ctx.stroke();
        } else if (t.type === 'tesla') {
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
            const p = 6 + Math.sin(animT * 12) * 2.4;
            ctx.fillStyle = t.color; ctx.beginPath(); ctx.arc(0, -2, p + (t.evo ? 2 : 0), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -2, 3.2, 0, Math.PI * 2); ctx.fill();
        } else if (t.type === 'barracks') {
            ctx.fillStyle = '#475569'; ctx.fillRect(-13, -11, 26, 20);
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(0, 9, 7, Math.PI, 0); ctx.fill();
            ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -24); ctx.stroke();
            ctx.fillStyle = t.color;
            ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, -20); ctx.lineTo(0, -16); ctx.closePath(); ctx.fill();
        }

        ctx.fillStyle = t.evo ? '#fbbf24' : '#e2e8f0';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(t.evo ? '★EVRİM' : '★'.repeat(t.lvl), 0, 28);
        ctx.restore();
    }

    // ---- 2D HERO RENDERER WITH REALISTIC RADIANT RUNE AURA ----
    function drawHero2D(ctx, h, animT) {
        if (!h || h.deadCd > 0) return;
        drawRealisticAura(ctx, h.x, h.y + 4, 38 + h.lvl * 2, h.col, animT, true);

        ctx.save();
        const bob = Math.sin(animT * 5) * 2.5;
        ctx.translate(h.x, h.y + bob);
        // Orbiting light motes
        for (let i = 0; i < 3; i++) {
            const a = animT * 3 + (i * Math.PI * 2) / 3;
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(Math.cos(a) * 22, Math.sin(a) * 10 + 8, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = h.col;
        ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(-17, 15); ctx.lineTo(17, 15); ctx.lineTo(11, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-8, -6, 16, 18);
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(0, -11, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = h.col;
        if (h.id === 'pyro') {
            ctx.beginPath(); ctx.moveTo(-11, -14); ctx.lineTo(0, -29); ctx.lineTo(11, -14); ctx.closePath(); ctx.fill();
        } else {
            ctx.beginPath(); ctx.arc(0, -13, 8.5, Math.PI, 0); ctx.fill();
        }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(9, 2); ctx.lineTo(20, -11 + h.swing * 15); ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(-20, -34, 40, 5);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(-20, -34, 40 * Math.max(0, h.hp / h.maxHp), 5);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText('KAHRAMAN Lv' + h.lvl, 0, -38);
        ctx.restore();
    }

    // ---- 30 DISTINCT 2D MOB RENDERER + REALISTIC ELEMENTAL AURAS ----
    function drawMob2D(ctx, m, animT) {
        // Realistic Additive Aura for Bosses & Elemental/Elite Mobs!
        if (m.boss) {
            drawRealisticAura(ctx, m.x, m.y, m.r * (m.revived ? 2.6 : 2.1), m.revived ? '#fbbf24' : (m.aura || m.col), animT, true);
        } else if (m.aura) {
            drawRealisticAura(ctx, m.x, m.y, m.r * 1.9, m.aura, animT, m.type === 'treasure' || m.type === 'seraph' || m.type === 'deathknight');
        }

        ctx.save();
        const bob = m.flying ? Math.sin(animT * 9 + m.walkPhase) * 5.5 : Math.abs(Math.sin(m.walkPhase)) * 3;
        ctx.translate(m.x, m.y);

        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.beginPath(); ctx.ellipse(0, m.flying ? 20 : m.r * 0.85, m.r * 0.85, m.r * 0.35, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(0, -bob);
        if (m.phases) ctx.globalAlpha = 0.72;

        const tp = m.type;
        if (tp === 'goblin' || tp === 'bomber' || tp === 'treasure') {
            ctx.fillStyle = tp === 'treasure' ? '#ca8a04' : '#16a34a';
            ctx.beginPath(); ctx.moveTo(-13, -2); ctx.lineTo(-4, -5); ctx.lineTo(-5, 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(13, -2); ctx.lineTo(4, -5); ctx.lineTo(5, 2); ctx.fill();
            ctx.fillStyle = m.col;
            ctx.beginPath(); ctx.arc(0, 0, tp === 'treasure' ? 10 : 9, 0, Math.PI * 2); ctx.fill();
            if (tp === 'bomber') {
                ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(0, -10, 6, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(3, -15, 3, 0, Math.PI * 2); ctx.fill();
            } else if (tp === 'treasure') {
                // Golden treasure sack on back!
                ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(-7, -7, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.fillStyle = '#ef4444'; ctx.fillRect(-4, -2, 2.5, 2.5); ctx.fillRect(2, -2, 2.5, 2.5);
        } else if (tp === 'skeleton') {
            ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, -2, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-5, 4, 10, 6);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -4, 3, 3); ctx.fillRect(1.5, -4, 3, 3);
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(9, 4); ctx.lineTo(15, -6); ctx.stroke();
        } else if (tp === 'spider' || tp === 'scorpion') {
            ctx.strokeStyle = tp === 'scorpion' ? '#a16207' : '#4d7c0f'; ctx.lineWidth = 2;
            const legW = Math.sin(animT * 18 + m.walkPhase) * 4;
            for (let i = -1; i <= 1; i++) {
                ctx.beginPath(); ctx.moveTo(0, i * 3); ctx.lineTo(-15, i * 6 + legW); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, i * 3); ctx.lineTo(15, i * 6 - legW); ctx.stroke();
            }
            ctx.fillStyle = tp === 'scorpion' ? '#ca8a04' : '#1e293b';
            ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
            if (tp === 'scorpion') {
                // Curved venomous stinger tail
                ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(-4, -8, 10, 0.4, 2.9); ctx.stroke();
                ctx.fillStyle = '#84cc16'; ctx.beginPath(); ctx.arc(-11, -13, 3, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = '#a3e635'; ctx.fillRect(-4, -3, 2.5, 2.5); ctx.fillRect(2, -3, 2.5, 2.5);
        } else if (tp === 'hellhound') {
            ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.ellipse(0, 1, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(9, -3, 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(9, -5, 3.5, 2.5);
            // Flame mane
            ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(-9, -12); ctx.lineTo(-4, -2); ctx.fill();
        } else if (tp === 'orc' || tp === 'yeti') {
            ctx.fillStyle = tp === 'yeti' ? '#e0f2fe' : '#4d7c0f';
            ctx.beginPath(); ctx.arc(0, 0, m.r - 1, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = tp === 'yeti' ? '#38bdf8' : '#334155';
            ctx.beginPath(); ctx.arc(0, -4, m.r - 3, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(-16, -15); ctx.lineTo(-5, -10); ctx.fill();
            ctx.beginPath(); ctx.moveTo(10, -7); ctx.lineTo(16, -15); ctx.lineTo(5, -10); ctx.fill();
        } else if (tp === 'knight' || tp === 'juggernaut' || tp === 'samurai' || tp === 'deathknight') {
            ctx.fillStyle = m.col;
            ctx.fillRect(-m.r + 3, -m.r + 2, (m.r - 3) * 2, (m.r - 2) * 2);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-8, -6, 16, 4);
            if (tp === 'samurai') {
                // Gold Kabuto Crest + Glowing Katana
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-11, -22); ctx.lineTo(0, -17); ctx.lineTo(11, -22); ctx.closePath(); ctx.fill();
                ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(22, -12); ctx.stroke();
            } else if (tp === 'deathknight') {
                ctx.fillStyle = '#f43f5e'; ctx.fillRect(-6, -5, 4, 2.5); ctx.fillRect(2, -5, 4, 2.5);
                ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(12, 6); ctx.lineTo(22, -14); ctx.stroke();
            } else {
                ctx.fillStyle = '#38bdf8'; ctx.fillRect(7, -6, 9, 15);
            }
        } else if (tp === 'drone') {
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-14, -7); ctx.lineTo(14, -7); ctx.stroke();
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        } else if (tp === 'shroom') {
            ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-6, 0, 12, 12);
            ctx.fillStyle = '#9333ea'; ctx.beginPath(); ctx.arc(0, 1, 15, Math.PI, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#a3e635';
            ctx.beginPath(); ctx.arc(-6, -6, 3, 0, Math.PI * 2); ctx.arc(5, -8, 2.8, 0, Math.PI * 2); ctx.arc(0, -3, 2.2, 0, Math.PI * 2); ctx.fill();
        } else if (tp === 'crystalgiant') {
            ctx.fillStyle = '#9333ea';
            ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(18, -4); ctx.lineTo(12, 18); ctx.lineTo(-12, 18); ctx.lineTo(-18, -4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f3e8ff';
            ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(7, -2); ctx.lineTo(0, 14); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill();
        } else if (tp === 'seraph') {
            // 4 Radiant Golden-Violet Angel Wings + Halo!
            const wy = Math.sin(animT * 12) * 10;
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-26, -18 + wy); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(26, -18 + wy); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#c084fc';
            ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-20, 10 - wy * 0.5); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(20, 10 - wy * 0.5); ctx.lineTo(8, 12); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, -16, 11, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (tp === 'wyvern' || tp === 'gargoyle' || tp === 'boss_phoenix') {
            const sc = m.boss ? 1.9 : (tp === 'gargoyle' ? 1.15 : 1);
            const wy = Math.sin(animT * 15 + m.walkPhase) * 11 * sc;
            ctx.fillStyle = tp === 'boss_phoenix' ? (m.revived ? '#fbbf24' : '#dc2626') : (tp === 'gargoyle' ? '#475569' : '#a21caf');
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20 * sc, -13 * sc + wy); ctx.lineTo(-10 * sc, 7 * sc); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 * sc, -13 * sc + wy); ctx.lineTo(10 * sc, 7 * sc); ctx.closePath(); ctx.fill();
            ctx.fillStyle = m.revived ? '#fef08a' : m.col;
            ctx.beginPath(); ctx.ellipse(0, 0, 11 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-4 * sc, -3 * sc, 3 * sc, 3 * sc); ctx.fillRect(1 * sc, -3 * sc, 3 * sc, 3 * sc);
        } else if (tp === 'healer' || tp === 'summoner' || tp === 'vampire' || tp === 'frostmage') {
            ctx.fillStyle = m.col;
            ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill();
            ctx.fillStyle = tp === 'vampire' ? '#f8fafc' : '#fde68a';
            ctx.beginPath(); ctx.arc(0, -7, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = tp === 'healer' ? '#34d399' : (tp === 'frostmage' ? '#7dd3fc' : (tp === 'summoner' ? '#c084fc' : '#ef4444'));
            ctx.beginPath(); ctx.arc(12, -8, 4.8, 0, Math.PI * 2); ctx.fill();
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
            // BOSS LICH, FROSTLORD & OVERLORD (With Phase 2 Rebirth Aura!)
            const auraCol = m.revived ? '#fbbf24' : m.col;
            ctx.fillStyle = m.revived ? '#450a0a' : (tp === 'boss_frostlord' ? '#0c4a6e' : '#1e1b4b');
            ctx.beginPath(); ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = auraCol; ctx.fillRect(-16, -16, 32, 14);
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.moveTo(-16, -m.r); ctx.lineTo(-10, -m.r - 16); ctx.lineTo(0, -m.r - 7); ctx.lineTo(10, -m.r - 16); ctx.lineTo(16, -m.r); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-9, -4, 6, 5); ctx.fillRect(3, -4, 6, 5);
        }

        ctx.globalAlpha = 1;

        if (m.shield > 0) {
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4;
            ctx.fillStyle = 'rgba(56,189,248,0.20)';
            ctx.beginPath(); ctx.arc(0, 0, m.r + 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        if (m.freezeT > 0) {
            ctx.fillStyle = 'rgba(125,211,252,0.55)';
            ctx.fillRect(-m.r, -m.r, m.r * 2, m.r * 2);
        }

        const bw = m.boss ? 68 : 30;
        ctx.fillStyle = 'rgba(0,0,0,0.82)';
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
        drawRealisticAura, bakeDungeonMap, drawBomberJet2D, drawTower2D, drawHero2D, drawMob2D
    };
})();
