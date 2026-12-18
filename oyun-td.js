/* ============================================================================
   OYUN 6: KALE SAVUNMA 2D — ZİNDAN AKINI (DUNGEON RAMPAGE EDITION)
   - Giriş Ekranı (OYNA) -> Dungeon Rampage Harita/Bölüm/Mod/Kahraman Seçimi -> Savaş
   - Normal / Zor / Impossible / Endless (Sonsuz) Modlar • 15–35+ Dalga
   - 2-3 dalgada 1 rastgele kenardan HİLAL ROTASINDA geçip yola füze atan UÇAK!
   - 6 Kule (Füze Kulesi dahil) + 12 Evrim • 20 Mob + Dirilen & Spawnlayan Dev Bosslar
   - Oynanabilir Seviye Atlayan Kahraman + Meteor / Buzul / Ulti • Sıfır-Kaydırma Kokpit
   ============================================================================ */
(function () {
    'use strict';

    function getStars() {
        try { return JSON.parse(localStorage.getItem('as_td3d_stars') || '{}'); } catch (e) { return {}; }
    }
    function saveStar(mapId, stars) {
        const cur = getStars();
        if ((cur[mapId] || 0) < stars) {
            cur[mapId] = stars;
            try { localStorage.setItem('as_td3d_stars', JSON.stringify(cur)); } catch (e) {}
        }
    }
    function getUnlocked() {
        try { return Math.max(1, parseInt(localStorage.getItem('as_td3d_unlocked') || '1', 10) || 1); } catch (e) { return 1; }
    }
    function saveUnlocked(n) {
        try { localStorage.setItem('as_td3d_unlocked', String(Math.max(getUnlocked(), Math.min(8, n)))); } catch (e) {}
    }

    function createDungeonTD(canvas, dockEl) {
        const D = window.TD2D_DATA;
        const { TILE, COLS, ROWS, W, H, MODES, MAPS, HEROES, TOWERS, MOBS } = D;
        const ctx = canvas.getContext('2d');
        canvas.width = W;
        canvas.height = H;

        const mapCache = document.createElement('canvas');
        mapCache.width = W;
        mapCache.height = H;
        const mctx = mapCache.getContext('2d');

        // Screen state: 'title' | 'mapselect' | 'playing'
        let screen = 'title';
        let freeUnlockAll = false;
        let mapIdx = 0;
        let modeId = 'normal';
        let heroId = 'vanguard';

        // Map & Battle state
        let pathSet = new Set();
        let waypoints = [];
        let torches = [];
        let towers = [], soldiers = [], mobs = [], projs = [], beams = [];
        let particles = [], shockwaves = [], craters = [], floatTexts = [], burnZones = [], snowFlakes = [];
        let explosions = [], tracers = [], critBursts = [];
        let hero = null;
        let activeJet = null;
        let nextJetWave = 2;

        let gold = 340, lives = 20, score = 0, wave = 0, totalKills = 0;
        let waveActive = false, spawnQueue = [], spawnCd = 0;
        let speedMul = 1, paused = false, over = false, victory = false, autoWave = false;
        let buildType = 'archer';
        let selTower = null;
        let hoverTile = null;
        let activeAction = null; // 'meteor' | 'moveHero' | null
        let meteorCd = 0, freezeCd = 0, ultCd = 0;
        let bannerText = '', bannerCol = '#fbbf24', bannerTimer = 0;
        let statusMsg = 'Zindan kapıları açıldı! Boş taş karelere kule yerleştir.';
        let rafId = 0, lastTs = 0, animT = 0, shakeT = 0;

        // Ambient menu embers
        const embers = Array.from({ length: 48 }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            vy: -18 - Math.random() * 35, vx: (Math.random() - 0.5) * 20,
            sz: 1.5 + Math.random() * 3, col: Math.random() < 0.6 ? '#f97316' : '#fbbf24'
        }));

        const SFX = () => (window.ArcadeEngine && window.ArcadeEngine.sfx) || {};

        function showBanner(text, col, dur) {
            bannerText = text; bannerCol = col || '#fbbf24'; bannerTimer = dur || 3.2;
        }

        function addFx(x, y, col, n, spd) {
            if (particles.length > 520) return;
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2;
                const sp = (40 + Math.random() * 155) * (spd || 1);
                particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.45, maxLife: 0.9, col, sz: 2 + Math.random() * 3.8, glow: true });
            }
        }

        function addExplosion(x, y, r, col) {
            explosions.push({ x, y, r, col: col || '#f97316', life: 0.34, maxLife: 0.34 });
            addShockwave(x, y, r * 1.15, col || '#fb923c', r > 80 ? 5 : 3);
            addShockwave(x, y, r * 0.72, '#fef08a', 2);
            addFx(x, y, col || '#f97316', r > 80 ? 22 : 12, 1.35);
            addFx(x, y, '#fef08a', r > 80 ? 10 : 5, 1.0);
        }

        function addTracer(x1, y1, x2, y2, col, w) {
            tracers.push({ x1, y1, x2, y2, col, w: w || 2.2, life: 0.22, maxLife: 0.22 });
        }

        function addCritBurst(x, y, col) {
            critBursts.push({ x, y, col: col || '#fbbf24', life: 0.28, maxLife: 0.28 });
        }

        function addShockwave(x, y, maxR, col, lw) {
            shockwaves.push({ x, y, r: 8, maxR, col, lw: lw || 3.5, life: 0.42, maxLife: 0.42 });
        }

        function addCrater(x, y, r) {
            craters.push({ x, y, r, life: 14 });
            if (craters.length > 26) craters.shift();
        }

        function addFloat(x, y, text, col) {
            floatTexts.push({ x, y, text, col, life: 0.95 });
        }

        function buildPathData(map) {
            pathSet = new Set();
            waypoints = map.path.map(([c, r]) => ({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2, c, r }));
            for (let i = 0; i < map.path.length - 1; i++) {
                const [c1, r1] = map.path[i], [c2, r2] = map.path[i + 1];
                const dc = Math.sign(c2 - c1), dr = Math.sign(r2 - r1);
                let c = c1, r = r1;
                pathSet.add(c + ',' + r);
                while (c !== c2 || r !== r2) { c += dc; r += dr; pathSet.add(c + ',' + r); }
            }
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

        function startMatch() {
            const map = MAPS[mapIdx];
            const mode = MODES[modeId];
            const hDef = HEROES[heroId];
            screen = 'playing';
            buildPathData(map);
            torches = D.bakeDungeonMap(mctx, map, pathSet, waypoints);

            towers = []; soldiers = []; mobs = []; projs = []; beams = [];
            particles = []; shockwaves = []; craters = []; floatTexts = []; burnZones = []; snowFlakes = [];
            explosions = []; tracers = []; critBursts = [];
            activeJet = null;
            nextJetWave = 2 + Math.floor(Math.random() * 2); // 2 or 3

            gold = Math.round(map.gold * mode.goldMul);
            lives = mode.lives;
            score = 0; wave = 0; totalKills = 0;
            waveActive = false; spawnQueue = []; spawnCd = 0;
            selTower = null; activeAction = null;
            meteorCd = 0; freezeCd = 0; ultCd = 0;
            paused = false; over = false; victory = false;

            const midWp = waypoints[Math.min(waypoints.length - 2, 2)] || waypoints[0];
            hero = {
                id: hDef.id, name: hDef.name, col: hDef.col,
                x: midWp.x, y: midWp.y, tx: midWp.x, ty: midWp.y,
                lvl: 1, xp: 0, hp: hDef.hp, maxHp: hDef.hp,
                dmg: hDef.dmg, range: hDef.range, rate: hDef.rate, spd: hDef.spd,
                melee: hDef.melee, splash: hDef.splash || 0, crit: hDef.crit || 0.12,
                cd: 0, deadCd: 0, swing: 0
            };

            showBanner(map.code + ': ' + map.name.toUpperCase() + ' [' + mode.name.toUpperCase() + ']', map.accent, 3.0);
            statusMsg = 'Kule kur (Füze/Okçu/Buz/Topçu/Tesla/Kışla) • Sağ tıkla Kahramanı taşı!';
            if (SFX().powerup) SFX().powerup();
            renderDock();
            pushHud();
        }

        // ---- 30-MOB HARDCORE OVERLAPPING MULTI-SPAWN WAVE GENERATOR ----
        function buildWaveQueue(wNum) {
            const map = MAPS[mapIdx];
            const mode = MODES[modeId];
            const steep = wNum > 5 ? (Math.pow(1.105, wNum - 5) - 1) : 0;
            const baseScale = (1 + mapIdx * 0.28 + (wNum - 1) * 0.22 + steep) * mode.hpMul;
            const endlessBoost = mode.endless && wNum > 15 ? Math.pow(1.09, wNum - 15) : 1;
            const scale = baseScale * endlessBoost;
            const q = [];
            // pack(types[], count, gap): spawns ALL types in the array SIMULTANEOUSLY overlapping!
            const pack = (types, n, gap) => {
                for (let i = 0; i < n; i++) q.push({ types, scale, gap: gap || 0.34 });
            };

            const isFinal = !mode.endless && wNum >= map.waves;
            const isMiniBoss = wNum > 0 && wNum % 5 === 0 && !isFinal;
            const isEndlessBoss = mode.endless && wNum % 10 === 0;

            if (wNum === 1) {
                pack(['goblin', 'skeleton'], 8, 0.42);
                pack(['hellhound', 'goblin'], 6, 0.36);
                pack(['orc', 'spider'], 4, 0.48);
            } else if (wNum === 2) {
                pack(['skeleton', 'spider'], 9, 0.34);
                pack(['orc', 'scorpion', 'goblin'], 6, 0.44);
                pack(['hellhound', 'hellhound'], 5, 0.32);
            } else if (wNum === 3) {
                pack(['knight', 'goblin', 'hellhound'], 6, 0.46);
                pack(['slime', 'wyvern'], 6, 0.42);
                pack(['drone', 'spider'], 6, 0.34);
                pack(['treasure', 'goblin'], 1, 0.4);
            } else if (wNum === 4) {
                pack(['knight', 'healer', 'imp'], 5, 0.48);
                pack(['samurai', 'drone', 'spider'], 7, 0.34);
                pack(['shroom', 'scorpion', 'slime'], 5, 0.44);
            } else if (isMiniBoss) {
                pack(['juggernaut', 'healer', 'samurai'], 5, 0.44);
                pack(['frostmage', 'wyvern', 'phantom'], 6, 0.36);
                pack(['ram', 'golem', 'healer'], 3, 0.80);
                pack([wNum >= 20 ? 'boss_frostlord' : (wNum >= 10 ? 'boss_lich' : 'boss_phoenix'), 'healer', 'knight'], 1, 1.4);
                pack(['hellhound', 'phantom', 'bomber'], 7, 0.28);
                pack(['treasure'], 1, 0.4);
            } else if (isFinal || isEndlessBoss) {
                pack(['deathknight', 'juggernaut', 'healer'], 6, 0.42);
                pack(['seraph', 'vampire', 'summoner'], 6, 0.40);
                pack(['tank', 'crystalgiant', 'gargoyle'], 5, 0.65);
                const bossPick = isEndlessBoss
                    ? (wNum % 30 === 0 ? 'boss_overlord' : (wNum % 20 === 0 ? 'boss_frostlord' : 'boss_lich'))
                    : map.boss;
                // Double Boss on Endless Wave 20+ or Impossible Final!
                if ((isEndlessBoss && wNum >= 20) || (modeId === 'impossible' && isFinal)) {
                    pack([bossPick, 'boss_phoenix', 'seraph', 'healer'], 1, 1.6);
                } else {
                    pack([bossPick, 'deathknight', 'healer', 'seraph'], 1, 1.6);
                }
                pack(['bomber', 'hellhound', 'phantom', 'samurai'], 8, 0.25);
            } else {
                const earlyPool = ['goblin', 'skeleton', 'orc', 'spider', 'hellhound', 'slime', 'imp', 'scorpion'];
                const midPool   = ['knight', 'wyvern', 'drone', 'healer', 'phantom', 'gargoyle', 'shroom', 'frostmage', 'samurai', 'bomber', 'yeti'];
                const latePool  = ['ram', 'vampire', 'juggernaut', 'golem', 'summoner', 'deathknight', 'crystalgiant', 'tank', 'seraph'];
                const pick = arr => arr[Math.floor(Math.random() * arr.length)];
                const squads = 5 + Math.min(6, Math.floor(wNum / 3));
                const overlapSize = wNum >= 12 ? 4 : (wNum >= 6 ? 3 : 2);
                for (let g = 0; g < squads; g++) {
                    const types = [];
                    for (let k = 0; k < overlapSize; k++) {
                        if (wNum >= 7 && k === 0) types.push(pick(latePool));
                        else if (wNum >= 3 && k === 1) types.push(pick(midPool));
                        else types.push(pick(wNum >= 10 ? midPool : earlyPool));
                    }
                    const cnt = 5 + Math.floor(wNum / 3);
                    pack(types, cnt, Math.max(0.20, 0.46 - wNum * 0.01));
                }
                if (wNum % 3 === 0) pack(['treasure', 'hellhound', 'hellhound'], 2, 0.35);
            }
            return q;
        }

        // ---- HİLAL ŞEKLİNDE GEÇEN FÜZE BOMBARDIMAN UÇAĞI (EVERY 2-3 WAVES!) ----
        function spawnCrescentJet() {
            const edge = Math.floor(Math.random() * 4);
            let p0, p1, p2;
            const rx = 180 + Math.random() * (W - 360);
            const ry = 140 + Math.random() * (H - 280);
            if (edge === 0) { // Left -> curving crescent -> Right
                p0 = { x: -70, y: 80 + Math.random() * (H - 160) };
                p2 = { x: W + 70, y: 80 + Math.random() * (H - 160) };
                p1 = { x: W / 2, y: p0.y > H / 2 ? -90 : H + 90 }; // Dramatic crescent curve!
            } else if (edge === 1) { // Right -> Left crescent
                p0 = { x: W + 70, y: 80 + Math.random() * (H - 160) };
                p2 = { x: -70, y: 80 + Math.random() * (H - 160) };
                p1 = { x: W / 2, y: p0.y > H / 2 ? -90 : H + 90 };
            } else if (edge === 2) { // Top -> Bottom crescent
                p0 = { x: rx, y: -70 };
                p2 = { x: W - rx, y: H + 70 };
                p1 = { x: rx > W / 2 ? -80 : W + 80, y: H / 2 };
            } else { // Bottom -> Top crescent
                p0 = { x: rx, y: H + 70 };
                p2 = { x: W - rx, y: -70 };
                p1 = { x: rx > W / 2 ? -80 : W + 80, y: H / 2 };
            }
            activeJet = { p0, p1, p2, t: 0, x: p0.x, y: p0.y, angle: 0, dropCd: 0.22, missilesLeft: 8 };
            showBanner('✈ HAVA DESTEĞİ! UÇAK HİLAL ROTASINDA FÜZE YAĞDIRIYOR!', '#38bdf8', 3.2);
            if (SFX().powerup) SFX().powerup();
        }

        function startWave() {
            const map = MAPS[mapIdx];
            const mode = MODES[modeId];
            if (waveActive || over || (!mode.endless && wave >= map.waves)) return;
            wave++;
            waveActive = true;
            spawnQueue = buildWaveQueue(wave);
            spawnCd = 0.18;

            if (wave >= nextJetWave) {
                nextJetWave = wave + 2 + Math.floor(Math.random() * 2); // Next in 2–3 waves!
                setTimeout(() => { if (screen === 'playing' && !over && waveActive) spawnCrescentJet(); }, 1800);
            }

            const totalW = mode.endless ? '∞' : map.waves;
            const mobCount = spawnQueue.reduce((acc, item) => acc + (item.types ? item.types.length : 1), 0);
            statusMsg = 'Dalga ' + wave + '/' + totalW + ' BASKIN! (' + mobCount + ' iç içe mob)';
            if (SFX().powerup) SFX().powerup();
            renderDock();
            pushHud();
        }

        function spawnMob(type, scale, wpIdx, xOv, yOv) {
            const def = MOBS[type];
            if (!def) return;
            const mode = MODES[modeId];
            const sp = waypoints[wpIdx || 0];
            const maxHp = Math.round(def.hp * scale);
            let sh = def.shield ? Math.round(def.shield * scale * 0.85) : 0;
            if (modeId === 'impossible' && !sh && (def.idx >= 12 || def.boss)) sh = Math.round(maxHp * 0.35);
            const jitterX = xOv !== undefined ? xOv : (sp.x + (Math.random() - 0.5) * 18);
            const jitterY = yOv !== undefined ? yOv : (sp.y + (Math.random() - 0.5) * 18);
            const effReward = def.type === 'treasure' || type === 'treasure' ? def.reward : Math.max(3, Math.round((def.reward || 10) * 0.86));
            mobs.push({
                id: Math.random().toString(36).slice(2),
                type, name: def.name, col: def.col, r: def.r, aura: def.aura || null,
                flying: !!def.flying, boss: !!def.boss,
                heals: !!def.heals, splits: !!def.splits, phases: !!def.phases,
                fireImm: !!def.fireImm, frostImm: !!def.frostImm, bomber: !!def.bomber, sporeBurst: !!def.sporeBurst,
                regen: def.regen || 0, spawns: def.spawns || null, revive: def.revive || 0, revived: false,
                armor: Math.min(0.72, (def.armor || 0) + (mode.armorAdd || 0)), lives: def.lives || 1, reward: effReward,
                hp: maxHp, maxHp, shield: sh, maxShield: sh,
                spd: def.spd * mode.spdMul,
                x: jitterX, y: jitterY,
                wp: (wpIdx || 0) + 1,
                slowT: 0, slowAmt: 0, freezeT: 0, shredT: 0, burnT: 0, burnDps: 0,
                healCd: 2.5, phaseCd: 3.4, spawnMinionCd: def.boss ? 4.2 : 5.4, empCd: def.boss ? 7.5 : 0,
                engagedBy: null, walkPhase: Math.random() * 6,
                scale
            });
            if (def.boss) {
                shakeT = 0.4;
                showBanner('⚠ DEV BOSS GELİYOR: ' + def.name + '!', def.col, 3.6);
                if (SFX().gameover) SFX().gameover();
            }
        }

        function spawnBarracksSoldiers(t) {
            soldiers = soldiers.filter(s => s.towerId !== t.id);
            const rally = nearestRoadPoint(t.x, t.y);
            const cnt = t.evo ? (TOWERS.barracks.evos[t.evo].count || 3) : (t.lvl >= 2 ? 3 : 2);
            const hp = t.evo ? TOWERS.barracks.evos[t.evo].soldierHp : (110 + t.lvl * 55);
            const dmg = t.evo ? TOWERS.barracks.evos[t.evo].dmg : (16 + t.lvl * 9);
            const rate = t.evo ? TOWERS.barracks.evos[t.evo].rate : 0.8;
            for (let i = 0; i < cnt; i++) {
                const ang = (i / cnt) * Math.PI * 2;
                soldiers.push({
                    towerId: t.id, evo: t.evo,
                    rx: rally.x + Math.cos(ang) * 16, ry: rally.y + Math.sin(ang) * 16,
                    x: rally.x + Math.cos(ang) * 16, y: rally.y + Math.sin(ang) * 16,
                    hp, maxHp: hp, dmg, rate, cd: 0, deadCd: 0, stunT: 0, target: null, swing: 0
                });
            }
        }

        function damageMob(m, rawDmg, kind, tower) {
            if (!m || m.hp <= 0) return;
            let dmg = rawDmg;
            if (kind === 'arrow' || kind === 'melee') {
                const effArmor = Math.max(0, m.armor - (m.shredT > 0 ? 0.40 : 0));
                dmg *= (1 - effArmor);
            } else if (kind === 'cannon' || kind === 'missile') {
                const effArmor = Math.max(0, m.armor * 0.38 - (m.shredT > 0 ? 0.2 : 0));
                dmg *= (1 - effArmor);
            }
            if (m.shredT > 0) dmg *= 1.3;
            dmg = Math.max(1, Math.round(dmg));
            if (tower) tower.totalDmg += dmg;

            // Absorb energy shield first
            if (m.shield > 0) {
                const abs = Math.min(m.shield, dmg);
                m.shield -= abs;
                dmg -= abs;
            }
            m.hp -= dmg;

            if (m.hp <= 0) {
                // MULTI-PHASE BOSS REBIRTH!!
                if (m.revive > 0 && !m.revived) {
                    m.revived = true;
                    m.hp = Math.round(m.maxHp * m.revive);
                    m.shield = Math.max(Math.round(m.maxHp * 0.35), m.maxShield);
                    m.maxShield = Math.max(m.maxShield, m.shield);
                    m.spd *= 1.35;
                    shakeT = 0.6;
                    addExplosion(m.x, m.y, 145, '#fbbf24');
                    showBanner('🔥 ' + m.name + ' ÖLÜMDEN DİRİLDİ! FAZ 2 + 5 ELİT MUHAFIZ!', '#fbbf24', 4.0);
                    if (SFX().clear) SFX().clear(3);
                    // Spawn 5 overlapping elite escorts simultaneously on rebirth!
                    for (let k = 0; k < 5; k++) {
                        const ang = (k / 5) * Math.PI * 2;
                        spawnMob(m.spawns || 'skeleton', m.scale * 0.85, Math.max(0, m.wp - 1), m.x + Math.cos(ang) * 22, m.y + Math.sin(ang) * 22);
                    }
                    return;
                }

                // True death
                const mode = MODES[modeId];
                gold += m.reward;
                score += Math.round(m.reward * 14 * mode.scoreMul);
                totalKills++;
                if (tower) tower.kills++;

                // Hero XP gain
                if (hero && hero.lvl < 10) {
                    hero.xp += m.boss ? 90 : 8;
                    if (hero.xp >= hero.lvl * 35) {
                        hero.xp = 0; hero.lvl++;
                        hero.maxHp = Math.round(hero.maxHp * 1.18);
                        hero.hp = hero.maxHp;
                        hero.dmg = Math.round(hero.dmg * 1.22);
                        addShockwave(hero.x, hero.y, 65, '#fbbf24', 3);
                        addFloat(hero.x, hero.y - 26, 'KAHRAMAN Lv' + hero.lvl + '!', '#fbbf24');
                    }
                }

                addFx(m.x, m.y, m.col, m.boss ? 46 : 14, m.boss ? 1.9 : 1.1);
                if (m.boss) { addExplosion(m.x, m.y, 145, m.col); shakeT = 0.5; }
                if (m.type === 'treasure') {
                    addExplosion(m.x, m.y, 75, '#facc15');
                    addFloat(m.x, m.y - 22, '★ HAZİNE +' + m.reward + 'g!', '#fde047');
                } else {
                    addFloat(m.x, m.y - 12, '+' + m.reward + 'g', '#fbbf24');
                }
                if (m.sporeBurst) { addShockwave(m.x, m.y, 68, '#a3e635', 3.5); addFx(m.x, m.y, '#a3e635', 16, 1.2); }

                if (m.splits) {
                    spawnMob('minislime', m.scale, Math.max(0, m.wp - 1), m.x - 10, m.y - 6);
                    spawnMob('minislime', m.scale, Math.max(0, m.wp - 1), m.x + 10, m.y + 6);
                }
                if (m.bomber) {
                    addShockwave(m.x, m.y, 58, '#facc15', 3);
                    soldiers.forEach(s => { if (Math.hypot(s.x - m.x, s.y - m.y) <= 65) s.stunT = 2.0; });
                }
            }
        }

        function triggerHeroUlt() {
            if (!hero || hero.deadCd > 0 || ultCd > 0 || over) return;
            const hDef = HEROES[heroId];
            ultCd = hDef.ultCd;
            shakeT = 0.35;
            if (SFX().clear) SFX().clear(3);
            showBanner('⚡ KAHRAMAN ULTİSİ: ' + hDef.ultName.toUpperCase() + '!', hDef.col, 2.5);

            if (hero.id === 'vanguard') {
                hero.hp = hero.maxHp;
                addShockwave(hero.x, hero.y, 155, '#38bdf8', 5);
                addFx(hero.x, hero.y, '#38bdf8', 32, 1.5);
                mobs.forEach(m => {
                    if (Math.hypot(m.x - hero.x, m.y - hero.y) <= 165) {
                        damageMob(m, 220 + hero.lvl * 45, 'magic', null);
                        if (!m.boss) m.freezeT = Math.max(m.freezeT, 2.0);
                    }
                });
            } else if (hero.id === 'pyro') {
                for (let k = 0; k < 5; k++) {
                    const ang = (k / 5) * Math.PI * 2;
                    const tx = hero.x + Math.cos(ang) * 95, ty = hero.y + Math.sin(ang) * 95;
                    addShockwave(tx, ty, 85, '#f97316', 4);
                    addFx(tx, ty, '#f97316', 18, 1.4);
                    addCrater(tx, ty, 24);
                    burnZones.push({ x: tx, y: ty, r: 64, dps: 45 + hero.lvl * 8, life: 5.5 });
                    mobs.forEach(m => { if (Math.hypot(m.x - tx, m.y - ty) <= 95) damageMob(m, 160 + hero.lvl * 30, 'magic', null); });
                }
            } else {
                const liveMobs = mobs.filter(m => m.hp > 0);
                for (let k = 0; k < 18; k++) {
                    const tgt = liveMobs[k % Math.max(1, liveMobs.length)];
                    if (!tgt) break;
                    projs.push({ x: hero.x, y: hero.y, target: tgt, spd: 680, dmg: 75 + hero.lvl * 18, isCrit: true, col: '#34d399', kind: 'arrow', splash: 0, homing: true });
                }
            }
            renderDock();
        }

        function castFreezeSkill() {
            if (freezeCd > 0 || over) return;
            freezeCd = 28;
            for (let i = 0; i < 90; i++) {
                snowFlakes.push({ x: Math.random() * W, y: Math.random() * H, vy: 50 + Math.random() * 90, vx: -20 + Math.random() * 40, sz: 2 + Math.random() * 3, life: 3.5 });
            }
            mobs.forEach(m => {
                if (m.frostImm) return;
                m.freezeT = Math.max(m.freezeT, m.boss ? 1.8 : 3.8);
                m.slowT = Math.max(m.slowT, 6.5);
                m.slowAmt = Math.max(m.slowAmt, 0.55);
                addShockwave(m.x, m.y, 35, '#7dd3fc', 2);
            });
            showBanner('❄ BUZUL FIRTINASI! TÜM DÜŞMANLAR DONDU!', '#7dd3fc', 2.6);
            if (SFX().powerup) SFX().powerup();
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

        function placeOrSelect(cx, cy) {
            if (over) return;

            if (activeAction === 'moveHero' && hero) {
                hero.tx = cx; hero.ty = cy;
                activeAction = null;
                addShockwave(cx, cy, 28, hero.col, 2);
                statusMsg = hero.name + ' yeni konuma ilerliyor!';
                renderDock();
                return;
            }

            if (activeAction === 'meteor' && meteorCd <= 0) {
                activeAction = null;
                meteorCd = 22;
                shakeT = 0.45;
                if (SFX().hit) SFX().hit();
                for (let k = 0; k < 4; k++) {
                    const mx = cx + (Math.random() - 0.5) * 85, my = cy + (Math.random() - 0.5) * 85;
                    addShockwave(mx, my, 98, '#f97316', 5);
                    addFx(mx, my, '#f97316', 26, 1.6);
                    addCrater(mx, my, 26);
                    burnZones.push({ x: mx, y: my, r: 62, dps: 44, life: 5.0 });
                    mobs.forEach(m => { if (Math.hypot(m.x - mx, m.y - my) <= 95) damageMob(m, 185 + mapIdx * 35, 'magic', null); });
                }
                showBanner('☄ METEOR YAĞMURU İSABET ETTİ!', '#f97316', 2.2);
                renderDock();
                return;
            }

            const col = Math.floor(cx / TILE), row = Math.floor(cy / TILE);
            if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

            const existing = towers.find(t => t.col === col && t.row === row);
            if (existing) { selTower = existing; renderDock(); return; }

            if (pathSet.has(col + ',' + row)) {
                selTower = null; statusMsg = 'Yol üzerine kule kurulamaz — kenardaki taş karelere tıkla!'; renderDock(); return;
            }

            const def = TOWERS[buildType];
            if (gold < def.cost) { statusMsg = def.name + ' için ' + def.cost + 'g gerekli!'; renderDock(); return; }

            gold -= def.cost;
            const t = {
                id: Math.random().toString(36).slice(2),
                type: def.id, name: def.name, col, row,
                x: col * TILE + TILE / 2, y: row * TILE + TILE / 2,
                lvl: 1, evo: null, invested: def.cost,
                range: def.range, dmg: def.dmg, rate: def.rate,
                splash: def.splash || 0, slow: def.slow || 0, slowDur: def.slowDur || 2.6, frostDot: 0,
                chain: def.chain || 0, bounce: 0, cluster: 0,
                crit: 0, freeze: 0, shred: 0, burn: 0, stun: 0, multi: def.multi || 1,
                airBonus: 1, ramp: false, color: def.color, prio: 'first',
                cd: 0, angle: 0, recoil: 0, kills: 0, totalDmg: 0, beamTargetId: null, beamRamp: 1
            };
            towers.push(t);
            selTower = t;
            if (t.type === 'barracks') spawnBarracksSoldiers(t);
            addShockwave(t.x, t.y, 44, t.color, 2.5);
            addFx(t.x, t.y, t.color, 14, 0.9);
            if (SFX().drop) SFX().drop();
            statusMsg = def.name + ' kuruldu! Sağ panelden yükselt veya Lv3 sonrası EVRİM seç.';
            renderDock();
            pushHud();
        }

        // ---- INTERACTIVE "EVRİMLEŞSİN Mİ?" MODAL OVERLAY ----
        let evoModalEl = null;
        function closeEvoModal() {
            if (evoModalEl && evoModalEl.parentNode) evoModalEl.parentNode.removeChild(evoModalEl);
            evoModalEl = null;
        }
        function openEvoModal(tower) {
            if (!tower || tower.lvl < 3 || tower.evo) return;
            closeEvoModal();
            const host = canvas.parentNode;
            if (!host) return;
            const bDef = TOWERS[tower.type];
            const el = document.createElement('div');
            el.id = 'tdEvoModal';
            el.style.cssText = 'position:absolute;inset:0;z-index:40;background:rgba(5,9,20,0.82);backdrop-filter:blur(7px);display:flex;align-items:center;justify-content:center;padding:16px;';
            const cards = Object.entries(bDef.evos).map(([k, ev]) => {
                const canAfford = gold >= ev.cost;
                return `
                    <div style="background:#0f172a;border:2px solid ${ev.color};border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;text-align:left;box-shadow:0 0 24px ${ev.color}33;">
                        <div>
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                                <strong style="color:${ev.color};font-size:0.98rem;">★ ${ev.name}</strong>
                                <span class="mono" style="color:#fbbf24;font-weight:800;font-size:0.86rem;">${ev.cost}g</span>
                            </div>
                            <p style="font-size:0.78rem;color:#cbd5e1;line-height:1.5;margin:0;">${ev.desc}</p>
                        </div>
                        <button type="button" class="st-btn ${canAfford ? 'st-btn-go' : ''}" data-modal-evo="${k}" ${canAfford ? '' : 'disabled'} style="width:100%;padding:9px;font-size:0.82rem;${canAfford ? 'background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#050914;border:none;font-weight:800;' : ''}">
                            ${canAfford ? ('★ Evrimleştir (' + ev.cost + 'g)') : ('Yetersiz Altın (' + ev.cost + 'g gerekli)')}
                        </button>
                    </div>
                `;
            }).join('');
            el.innerHTML = `
                <div style="max-width:560px;width:100%;background:#0c1324;border:2px solid #fbbf24;border-radius:18px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,0.75);text-align:center;">
                    <div class="mono" style="font-size:0.7rem;color:#fbbf24;letter-spacing:0.08em;margin-bottom:4px;">★ TIER-4 EVRİM AÇILDI • MEVCUT ALTIN: ${gold}g</div>
                    <h3 style="font-family:'Space Grotesk',sans-serif;font-size:1.25rem;color:#ffffff;margin-bottom:4px;">${tower.name} (Lv3) Evrimleşsin mi?</h3>
                    <p style="font-size:0.8rem;color:#94a3b8;margin-bottom:14px;">İki farklı özel evrim dalından birini seçerek kulene eşsiz güçler kazandır:</p>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:14px;">${cards}</div>
                    <button type="button" class="st-btn" id="tdEvoLaterBtn" style="padding:8px 18px;font-size:0.8rem;">Hayır, Şimdilik Lv3 Kalsın (Sonra Evrimleştir)</button>
                </div>
            `;
            el.querySelectorAll('[data-modal-evo]').forEach(btn => {
                btn.onclick = () => {
                    selTower = tower;
                    evolveSelected(btn.dataset.modalEvo);
                    closeEvoModal();
                };
            });
            el.querySelector('#tdEvoLaterBtn').onclick = () => closeEvoModal();
            host.appendChild(el);
            evoModalEl = el;
        }

        function upgradeSelected() {
            if (!selTower || selTower.lvl >= 3) return;
            const cost = Math.round(TOWERS[selTower.type].cost * (selTower.lvl === 1 ? 0.85 : 1.35));
            if (gold < cost) { statusMsg = 'Yükseltme için ' + cost + 'g gerekli!'; renderDock(); return; }
            gold -= cost; selTower.invested += cost; selTower.lvl++;
            selTower.dmg = Math.round(selTower.dmg * 1.48);
            selTower.range = Math.round(selTower.range + 16);
            selTower.rate = Math.max(0.12, +(selTower.rate * 0.88).toFixed(2));
            if (selTower.chain) selTower.chain++;
            if (selTower.type === 'missile' && selTower.lvl === 3) selTower.multi = 3;
            if (selTower.type === 'barracks') spawnBarracksSoldiers(selTower);
            addShockwave(selTower.x, selTower.y, 54, '#fbbf24', 3);
            addFx(selTower.x, selTower.y, '#fbbf24', 18, 1.1);
            addFloat(selTower.x, selTower.y - 22, 'LEVEL ' + selTower.lvl + '!', '#fbbf24');
            if (SFX().bonus) SFX().bonus();
            renderDock(); pushHud();
            if (selTower.lvl === 3 && !selTower.evo) {
                statusMsg = selTower.name + ' Lv3 oldu! Evrimleşsin mi?';
                openEvoModal(selTower);
            }
        }

        function evolveSelected(evoKey) {
            if (!selTower || selTower.lvl < 3 || selTower.evo) return;
            const ev = TOWERS[selTower.type].evos[evoKey];
            if (!ev) return;
            if (gold < ev.cost) { statusMsg = ev.name + ' için ' + ev.cost + 'g gerekli!'; renderDock(); return; }
            gold -= ev.cost; selTower.invested += ev.cost; selTower.evo = evoKey;
            selTower.name = ev.name; selTower.color = ev.color;
            selTower.range = ev.range; selTower.dmg = ev.dmg; selTower.rate = ev.rate;
            selTower.splash = ev.splash || 0; selTower.slow = ev.slow || 0;
            selTower.slowDur = ev.slowDur || 2.8; selTower.frostDot = ev.frostDot || 0;
            selTower.bounce = ev.bounce || 0; selTower.cluster = ev.cluster || 0;
            selTower.freeze = ev.freeze || 0; selTower.shred = ev.shred || 0;
            selTower.burn = ev.burn || 0; selTower.stun = ev.stun || 0;
            selTower.chain = ev.chain || 0; selTower.crit = ev.crit || 0;
            selTower.multi = ev.multi || 1; selTower.airBonus = ev.airBonus || 1; selTower.ramp = !!ev.ramp;
            if (selTower.type === 'barracks') spawnBarracksSoldiers(selTower);
            shakeT = 0.3;
            addExplosion(selTower.x, selTower.y, 95, ev.color);
            addFloat(selTower.x, selTower.y - 26, '★ EVRİM: ' + ev.name.toUpperCase(), ev.color);
            showBanner('★ EVRİM TAMAMLANDI: ' + ev.name.toUpperCase() + '!', ev.color, 2.8);
            if (SFX().clear) SFX().clear(3);
            renderDock(); pushHud();
        }

        function sellSelected() {
            if (!selTower) return;
            const ref = Math.round(selTower.invested * 0.75);
            gold += ref;
            soldiers = soldiers.filter(s => s.towerId !== selTower.id);
            towers = towers.filter(t => t !== selTower);
            addFloat(selTower.x, selTower.y - 10, '+' + ref + 'g', '#34d399');
            selTower = null;
            renderDock(); pushHud();
        }

        function updatePlaying(dt) {
            if (paused || over) return;
            const step = dt * speedMul;
            if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
            if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
            if (meteorCd > 0) meteorCd = Math.max(0, meteorCd - step);
            if (freezeCd > 0) freezeCd = Math.max(0, freezeCd - step);
            if (ultCd > 0) ultCd = Math.max(0, ultCd - step);

            // Spawn overlapping simultaneous multi-mob packs!
            if (waveActive && spawnQueue.length > 0) {
                spawnCd -= step;
                if (spawnCd <= 0) {
                    const nxt = spawnQueue.shift();
                    if (nxt.types && nxt.types.length) {
                        nxt.types.forEach(tp => spawnMob(tp, nxt.scale, 0));
                    } else if (nxt.type) {
                        spawnMob(nxt.type, nxt.scale, 0);
                    }
                    spawnCd = nxt.gap;
                }
            }

            // Update Crescent Bomber Jet (Hilal rotası!)
            if (activeJet) {
                const prevX = activeJet.x, prevY = activeJet.y;
                activeJet.t += step * 0.26;
                const u = 1 - activeJet.t, t = activeJet.t;
                activeJet.x = u * u * activeJet.p0.x + 2 * u * t * activeJet.p1.x + t * t * activeJet.p2.x;
                activeJet.y = u * u * activeJet.p0.y + 2 * u * t * activeJet.p1.y + t * t * activeJet.p2.y;
                activeJet.angle = Math.atan2(activeJet.y - prevY, activeJet.x - prevX);
                // Wingtip contrails
                if (Math.random() < 0.75) {
                    particles.push({ x: activeJet.x, y: activeJet.y, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, life: 0.65, maxLife: 0.65, col: 'rgba(226,232,240,0.7)', sz: 3 });
                }
                // Drop missiles along the crescent path onto mobs/road!
                activeJet.dropCd -= step;
                if (activeJet.dropCd <= 0 && activeJet.missilesLeft > 0 && activeJet.t > 0.12 && activeJet.t < 0.88) {
                    activeJet.dropCd = 0.24;
                    activeJet.missilesLeft--;
                    const tgt = mobs.find(m => m.hp > 0) || null;
                    const roadPt = nearestRoadPoint(activeJet.x, activeJet.y);
                    projs.push({
                        x: activeJet.x, y: activeJet.y,
                        target: tgt || { x: roadPt.x + (Math.random() - 0.5) * 40, y: roadPt.y + (Math.random() - 0.5) * 40, hp: 1, dummy: true },
                        spd: 420, dmg: 135 + wave * 18, col: '#fb923c', kind: 'missile', splash: 92, burn: 24, homing: true, isJetMissile: true
                    });
                    if (SFX().shoot) SFX().shoot();
                }
                if (activeJet.t >= 1.05) activeJet = null;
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
            craters.forEach(c => c.life -= step);
            craters = craters.filter(c => c.life > 0);

            // Update Mobs (20 classes + summoners + bosses!)
            mobs.forEach(m => {
                if (m.hp <= 0) return;
                m.walkPhase += step * (m.spd / 10);
                if (m.slowT > 0) {
                    m.slowT -= step;
                    if (m.frostDotDps > 0 && !m.frostImm) {
                        m.hp -= m.frostDotDps * step;
                        if (m.hp <= 0) { damageMob(m, 1, 'magic', null); return; }
                    }
                } else {
                    m.frostDotDps = 0;
                }
                if (m.freezeT > 0) m.freezeT -= step;
                if (m.shredT > 0) m.shredT -= step;
                if (m.regen && m.hp < m.maxHp) m.hp = Math.min(m.maxHp, m.hp + m.regen * step);

                // Healer pulse
                if (m.heals && m.freezeT <= 0) {
                    m.healCd -= step;
                    if (m.healCd <= 0) {
                        m.healCd = 3.2;
                        addShockwave(m.x, m.y, 90, '#2dd4bf', 2);
                        mobs.forEach(a => { if (a.hp > 0 && Math.hypot(a.x - m.x, a.y - m.y) <= 95) a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * 0.14)); });
                    }
                }
                // Summoner / Boss Overlapping Minion Spawner!
                if (m.spawns && m.freezeT <= 0) {
                    m.spawnMinionCd -= step;
                    if (m.spawnMinionCd <= 0) {
                        m.spawnMinionCd = m.boss ? 4.4 : 5.5;
                        const cnt = m.boss ? 3 : 2;
                        addShockwave(m.x, m.y, 58, '#a855f7', 3);
                        for (let k = 0; k < cnt; k++) {
                            spawnMob(m.spawns, m.scale * 0.72, Math.max(0, m.wp - 1), m.x + (Math.random() - 0.5) * 28, m.y + (Math.random() - 0.5) * 24);
                        }
                    }
                }
                // BOSS EMP DISRUPTER PULSE (briefly jams nearby towers!)
                if (m.boss && m.freezeT <= 0) {
                    m.empCd -= step;
                    if (m.empCd <= 0) {
                        m.empCd = m.revived ? 6.0 : 8.0;
                        addShockwave(m.x, m.y, 185, '#ef4444', 5);
                        addFx(m.x, m.y, '#ef4444', 20, 1.3);
                        let jammed = 0;
                        towers.forEach(tw => {
                            if (Math.hypot(tw.x - m.x, tw.y - m.y) <= 185) { tw.jamT = 1.8; jammed++; }
                        });
                        if (jammed > 0) showBanner('⚡ ' + m.name + ' EMP ŞOKU! ' + jammed + ' KULE 1.8sn SERSEMLEDİ!', '#ef4444', 2.4);
                    }
                }
                // Phantom blink
                if (m.phases && m.freezeT <= 0) {
                    m.phaseCd -= step;
                    if (m.phaseCd <= 0) {
                        m.phaseCd = 4.0;
                        const wp = waypoints[m.wp];
                        if (wp) {
                            const dx = wp.x - m.x, dy = wp.y - m.y, d = Math.hypot(dx, dy) || 1;
                            const jmp = Math.min(d, 42);
                            m.x += (dx / d) * jmp; m.y += (dy / d) * jmp;
                            addFx(m.x, m.y, '#818cf8', 8, 0.7);
                        }
                    }
                }

                if (m.engagedBy && (m.engagedBy.deadCd > 0 || m.engagedBy.hp <= 0)) m.engagedBy = null;
                if (m.freezeT > 0 || (m.engagedBy && !m.flying)) return;

                const wp = waypoints[m.wp];
                if (!wp) {
                    lives = Math.max(0, lives - m.lives);
                    m.hp = 0; shakeT = 0.3;
                    if (SFX().hit) SFX().hit();
                    if (lives <= 0) {
                        over = true;
                        if (SFX().gameover) SFX().gameover();
                        statusMsg = 'Kale düştü! Mod veya strateji değiştirip tekrar dene.';
                    }
                    pushHud(); return;
                }
                const sp = m.spd * (m.slowT > 0 && !m.frostImm ? (1 - m.slowAmt) : 1);
                const dx = wp.x - m.x, dy = wp.y - m.y, d = Math.hypot(dx, dy);
                if (d <= sp * step + 2) { m.x = wp.x; m.y = wp.y; m.wp++; }
                else { m.x += (dx / d) * sp * step; m.y += (dy / d) * sp * step; }
            });
            mobs = mobs.filter(m => m.hp > 0);

            // Update Playable Hero
            if (hero) {
                if (hero.deadCd > 0) {
                    hero.deadCd -= step;
                    if (hero.deadCd <= 0) hero.hp = hero.maxHp;
                } else {
                    if (hero.swing > 0) hero.swing = Math.max(0, hero.swing - step * 4);
                    if (hero.cd > 0) hero.cd -= step;
                    if (hero.hp < hero.maxHp) hero.hp = Math.min(hero.maxHp, hero.hp + 10 * step);
                    const dx = hero.tx - hero.x, dy = hero.ty - hero.y, d = Math.hypot(dx, dy);
                    if (d > 5) { hero.x += (dx / d) * hero.spd * step; hero.y += (dy / d) * hero.spd * step; }
                    if (hero.cd <= 0) {
                        const tgt = mobs.find(m => m.hp > 0 && (!hero.melee || !m.flying) && Math.hypot(m.x - hero.x, m.y - hero.y) <= hero.range);
                        if (tgt) {
                            hero.cd = hero.rate; hero.swing = 1;
                            if (hero.melee) {
                                damageMob(tgt, hero.dmg, 'melee', null);
                                addFx(tgt.x, tgt.y, hero.col, 6, 0.8);
                                hero.hp -= tgt.boss ? 28 : 9;
                                if (hero.hp <= 0) { hero.deadCd = 8; addFx(hero.x, hero.y, hero.col, 18, 1); }
                            } else {
                                const isCrit = Math.random() < hero.crit;
                                projs.push({ x: hero.x, y: hero.y, target: tgt, spd: 520, dmg: isCrit ? hero.dmg * 2 : hero.dmg, isCrit, col: hero.col, kind: 'arrow', splash: hero.splash });
                            }
                        }
                    }
                }
            }

            // Update Barracks Soldiers
            soldiers.forEach(s => {
                if (s.deadCd > 0) { s.deadCd -= step; if (s.deadCd <= 0) { s.hp = s.maxHp; s.x = s.rx; s.y = s.ry; } return; }
                if (s.stunT > 0) { s.stunT -= step; return; }
                if (s.swing > 0) s.swing = Math.max(0, s.swing - step * 4);
                if (s.cd > 0) s.cd -= step;
                if (s.evo === 'paladin' && s.hp < s.maxHp) s.hp = Math.min(s.maxHp, s.hp + 16 * step);

                if (!s.target || s.target.hp <= 0 || Math.hypot(s.target.x - s.rx, s.target.y - s.ry) > 80) {
                    if (s.target && s.target.engagedBy === s) s.target.engagedBy = null;
                    s.target = mobs.find(m => !m.flying && m.hp > 0 && (!m.engagedBy || m.engagedBy === s) && Math.hypot(m.x - s.rx, m.y - s.ry) <= 72) || null;
                    if (s.target) s.target.engagedBy = s;
                }
                const dx = (s.target ? s.target.x - 10 : s.rx) - s.x;
                const dy = (s.target ? s.target.y : s.ry) - s.y;
                const d = Math.hypot(dx, dy);
                if (d > 4) { s.x += (dx / d) * 80 * step; s.y += (dy / d) * 80 * step; }
                if (s.target && d < 24 && s.cd <= 0) {
                    s.cd = s.rate; s.swing = 1;
                    const isCrit = s.evo === 'assassin' && Math.random() < 0.38;
                    const tRef = towers.find(t => t.id === s.towerId);
                    damageMob(s.target, isCrit ? s.dmg * 2.2 : s.dmg, 'melee', tRef);
                    s.hp -= s.target.boss ? 34 : 11;
                    if (s.hp <= 0) {
                        if (s.target.engagedBy === s) s.target.engagedBy = null;
                        s.target = null; s.deadCd = 6.2;
                    }
                }
            });

            // Update Towers
            beams = [];
            towers.forEach(t => {
                if (t.jamT > 0) { t.jamT -= step; return; }
                if (t.type === 'barracks') return;
                if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - step * 5);
                if (t.cd > 0) t.cd -= step;

                if (t.ramp) {
                    let tgt = mobs.find(m => m.id === t.beamTargetId && m.hp > 0 && Math.hypot(m.x - t.x, m.y - t.y) <= t.range);
                    if (!tgt) { tgt = pickTarget(t); t.beamTargetId = tgt ? tgt.id : null; t.beamRamp = 1; }
                    if (tgt) {
                        t.angle = Math.atan2(tgt.y - t.y, tgt.x - t.x);
                        t.beamRamp = Math.min(4.0, t.beamRamp + step * 0.7);
                        beams.push({ x1: t.x, y1: t.y, x2: tgt.x, y2: tgt.y, col: t.color, w: 2.5 + t.beamRamp * 1.6, kind: 'laser' });
                        if (t.cd <= 0) { t.cd = t.rate; damageMob(tgt, t.dmg * t.beamRamp, 'tesla', t); addFx(tgt.x, tgt.y, t.color, 2, 0.5); }
                    }
                    return;
                }

                if (t.cd > 0) return;
                const tgt = pickTarget(t);
                if (!tgt) return;

                t.angle = Math.atan2(tgt.y - t.y, tgt.x - t.x);
                t.cd = t.rate; t.recoil = 1;

                if (t.type === 'tesla') {
                    let cur = tgt, hitIds = [tgt.id];
                    beams.push({ x1: t.x, y1: t.y, x2: tgt.x, y2: tgt.y, col: t.color, w: 3.5, kind: 'lightning' });
                    damageMob(tgt, t.dmg, 'tesla', t);
                    for (let c = 1; c < (t.chain || 3); c++) {
                        const nxt = mobs.find(m => m.hp > 0 && !hitIds.includes(m.id) && Math.hypot(m.x - cur.x, m.y - cur.y) <= 135);
                        if (!nxt) break;
                        hitIds.push(nxt.id);
                        beams.push({ x1: cur.x, y1: cur.y, x2: nxt.x, y2: nxt.y, col: t.color, w: 2.5, kind: 'lightning' });
                        damageMob(nxt, Math.round(t.dmg * 0.84), 'tesla', t);
                        cur = nxt;
                    }
                    if (SFX().shoot) SFX().shoot();
                } else if (t.type === 'missile') {
                    const used = [];
                    for (let k = 0; k < t.multi; k++) {
                        const mt = pickTarget(t, used) || tgt;
                        used.push(mt.id);
                        projs.push({
                            x: t.x + Math.cos(t.angle) * 14, y: t.y + Math.sin(t.angle) * 14,
                            target: mt, spd: t.evo === 'icbm' ? 280 : 370,
                            dmg: t.dmg * (mt.flying ? t.airBonus : 1), col: t.color, kind: 'missile',
                            splash: t.splash, burn: t.burn, stun: t.stun, tower: t, homing: true
                        });
                    }
                    if (SFX().shoot) SFX().shoot();
                } else if (t.type === 'archer' && t.multi > 1) {
                    // TWIN ARCHER EVO: 2x archers firing simultaneously at 2 targets!
                    const used = [];
                    for (let k = 0; k < t.multi; k++) {
                        const mt = pickTarget(t, used) || tgt;
                        used.push(mt.id);
                        const isCrit = t.crit && Math.random() < t.crit;
                        const off = (k === 0 ? -7 : 7);
                        addTracer(t.x + off, t.y, mt.x, mt.y, isCrit ? '#fbbf24' : t.color, 1.8);
                        projs.push({
                            x: t.x + off, y: t.y, target: mt, spd: 620,
                            dmg: Math.round(t.dmg * (isCrit ? 2.2 : 1)),
                            isCrit, col: t.color, kind: 'arrow', splash: 0, tower: t
                        });
                    }
                } else {
                    const isCrit = t.crit && Math.random() < t.crit;
                    if (t.evo === 'ricochet') addTracer(t.x, t.y, tgt.x, tgt.y, '#fbbf24', 2.4);
                    else if (t.type === 'archer') addTracer(t.x, t.y, tgt.x, tgt.y, t.color, 1.4);
                    projs.push({
                        x: t.x + Math.cos(t.angle) * 16, y: t.y + Math.sin(t.angle) * 16,
                        target: tgt, spd: t.evo === 'ricochet' ? 680 : (t.type === 'cannon' ? 320 : 520),
                        dmg: Math.round(t.dmg * (tgt.flying ? t.airBonus : 1) * (isCrit ? 2.4 : 1)),
                        isCrit, col: t.color, kind: t.type,
                        splash: t.splash, slow: t.slow, slowDur: t.slowDur || 2.6, frostDot: t.frostDot || 0,
                        bounce: t.bounce || 0, hitIds: [], cluster: t.cluster || 0,
                        freeze: t.freeze, shred: t.shred, burn: t.burn, tower: t
                    });
                }
            });

            // Projectiles + Missile Smoke Trails + Shockwave Explosions!
            projs.forEach(p => {
                if (!p.target || (!p.target.dummy && p.target.hp <= 0)) { p.dead = true; return; }
                const dx = p.target.x - p.x, dy = p.target.y - p.y, d = Math.hypot(dx, dy);
                if (p.kind === 'missile' && Math.random() < 0.75) {
                    particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, life: 0.4, maxLife: 0.4, col: '#cbd5e1', sz: 2.5 });
                }
                if (d <= p.spd * step + 8) {
                    p.dead = true;
                    const hitList = p.splash > 0
                        ? mobs.filter(m => Math.hypot(m.x - p.target.x, m.y - p.target.y) <= p.splash)
                        : (p.target.dummy ? [] : [p.target]);
                    hitList.forEach(m => {
                        damageMob(m, p.dmg, p.kind, p.tower);
                        if (p.slow && !m.frostImm) {
                            m.slowT = Math.max(m.slowT, p.slowDur || 2.6);
                            m.slowAmt = Math.max(m.slowAmt, p.slow);
                            if (p.frostDot) m.frostDotDps = Math.max(m.frostDotDps || 0, p.frostDot);
                        }
                        if (p.freeze && !m.boss && !m.frostImm) m.freezeT = Math.max(m.freezeT, p.freeze);
                        if (p.stun && !m.boss) m.freezeT = Math.max(m.freezeT, p.stun);
                        if (p.shred) m.shredT = Math.max(m.shredT, p.slowDur || 4.5);
                    });
                    // RICOCHET BOUNCING ARROWS (Seken Ok Ustası!)
                    if (p.bounce > 0 && p.target && !p.target.dummy) {
                        const visited = (p.hitIds || []).concat(p.target.id);
                        const nxt = mobs.find(m => m.hp > 0 && !visited.includes(m.id) && Math.hypot(m.x - p.target.x, m.y - p.target.y) <= 155);
                        if (nxt) {
                            addTracer(p.target.x, p.target.y, nxt.x, nxt.y, '#fde047', 2.6);
                            projs.push({
                                x: p.target.x, y: p.target.y, target: nxt, spd: 700,
                                dmg: Math.round(p.dmg * 0.85), col: '#fbbf24', kind: 'arrow',
                                splash: 0, bounce: p.bounce - 1, hitIds: visited, tower: p.tower
                            });
                        }
                    }
                    // CLUSTER SUB-BOMBLETS (Misket Bombası Topu!)
                    if (p.cluster > 0) {
                        for (let c = 0; c < p.cluster; c++) {
                            const ang = (c / p.cluster) * Math.PI * 2 + Math.random() * 0.5;
                            const bx = p.target.x + Math.cos(ang) * 44, by = p.target.y + Math.sin(ang) * 44;
                            addExplosion(bx, by, 48, '#fb923c');
                            mobs.forEach(m => { if (Math.hypot(m.x - bx, m.y - by) <= 52) damageMob(m, Math.round(p.dmg * 0.55), 'cannon', p.tower); });
                        }
                    }
                    if (p.burn) burnZones.push({ x: p.target.x, y: p.target.y, r: 62, dps: p.burn, life: 4.8 });
                    if (p.splash >= 55) {
                        addExplosion(p.target.x, p.target.y, p.splash, p.col);
                        if (p.kind === 'missile' || p.splash > 85) { addCrater(p.target.x, p.target.y, 20); shakeT = Math.max(shakeT, 0.16); }
                    }
                    if (p.isCrit) {
                        addCritBurst(p.target.x, p.target.y, '#fbbf24');
                        addFloat(p.target.x, p.target.y - 18, 'KRİTİK ' + p.dmg + '!', '#fbbf24');
                    }
                    addFx(p.target.x, p.target.y, p.col, p.splash ? 16 : 6, p.splash ? 1.25 : 0.8);
                } else {
                    p.x += (dx / d) * p.spd * step; p.y += (dy / d) * p.spd * step;
                }
            });
            projs = projs.filter(p => !p.dead);

            // Particles, Explosions, Tracers, CritBursts, Shockwaves, Snow, Floats
            particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; });
            particles = particles.filter(pt => pt.life > 0);
            explosions.forEach(ex => { ex.life -= dt; });
            explosions = explosions.filter(ex => ex.life > 0);
            tracers.forEach(tr => { tr.life -= dt; });
            tracers = tracers.filter(tr => tr.life > 0);
            critBursts.forEach(cb => { cb.life -= dt; });
            critBursts = critBursts.filter(cb => cb.life > 0);
            shockwaves.forEach(sw => { sw.life -= dt; sw.r = sw.maxR * (1 - sw.life / sw.maxLife); });
            shockwaves = shockwaves.filter(sw => sw.life > 0);
            snowFlakes.forEach(sf => { sf.x += sf.vx * dt; sf.y += sf.vy * dt; sf.life -= dt; });
            snowFlakes = snowFlakes.filter(sf => sf.life > 0);
            floatTexts.forEach(ft => { ft.y -= 28 * dt; ft.life -= dt; });
            floatTexts = floatTexts.filter(ft => ft.life > 0);

            // Wave Cleared
            if (waveActive && spawnQueue.length === 0 && mobs.length === 0) {
                waveActive = false;
                const map = MAPS[mapIdx], mode = MODES[modeId];
                const bonus = 45 + wave * 12 + mapIdx * 12;
                gold += bonus; score += Math.round((220 + wave * 55) * mode.scoreMul);

                if (!mode.endless && wave >= map.waves) {
                    victory = true; over = true;
                    const stars = lives >= Math.round(mode.lives * 0.8) ? 3 : (lives >= Math.round(mode.lives * 0.45) ? 2 : 1);
                    saveStar(mapIdx, stars);
                    saveUnlocked(mapIdx + 2);
                    if (window.ArcadeEngine && window.ArcadeEngine.saveBest) window.ArcadeEngine.saveBest('6', score);
                    if (SFX().clear) SFX().clear(3);
                    showBanner('★ ' + map.name.toUpperCase() + ' FETHEDİLDİ! ' + '★'.repeat(stars), '#fbbf24', 6);
                } else {
                    statusMsg = 'Dalga ' + wave + ' temizlendi! (+' + bonus + 'g) ✈ Uçak: ' + Math.max(1, nextJetWave - wave) + ' dalga sonra';
                    if (autoWave) setTimeout(() => { if (screen === 'playing' && !over && !paused && !waveActive) startWave(); }, 950);
                }
                renderDock(); pushHud();
            }
        }

        // ---- CANVAS SCREEN RENDERERS ----
        function drawTitleScreen() {
            const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.65);
            bg.addColorStop(0, '#2a122e'); bg.addColorStop(0.55, '#11182c'); bg.addColorStop(1, '#050812');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

            // Rotating glowing dungeon runes
            ctx.save(); ctx.translate(W / 2, H / 2 - 20);
            ctx.strokeStyle = 'rgba(249,115,22,0.22)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 210, animT * 0.4, animT * 0.4 + 4.8); ctx.stroke();
            ctx.strokeStyle = 'rgba(56,189,248,0.25)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 175, -animT * 0.6, -animT * 0.6 + 4.2); ctx.stroke();
            ctx.restore();

            // Rising embers
            embers.forEach(e => {
                e.y += e.vy * 0.016; e.x += e.vx * 0.016;
                if (e.y < -10) { e.y = H + 10; e.x = Math.random() * W; }
                ctx.fillStyle = e.col; ctx.globalAlpha = 0.7;
                ctx.beginPath(); ctx.arc(e.x, e.y, e.sz, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;

            // Flying decorative jet silhouette in background!
            D.drawBomberJet2D(ctx, { x: ((animT * 130) % (W + 180)) - 90, y: 115 + Math.sin(animT * 1.5) * 28, angle: Math.cos(animT * 1.5) * 0.18 }, animT);

            // Title Emblem
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 14px "JetBrains Mono", monospace';
            ctx.fillText('DUNGEON RAMPAGE EDITION • 8 ZİNDAN • 30 MOB • GERÇEKÇİ AURA & HİLAL UÇAK', W / 2, 185);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px "Space Grotesk", sans-serif';
            ctx.fillText('KALE SAVUNMA 2D', W / 2, 246);
            ctx.fillStyle = '#f97316'; ctx.font = 'bold 26px "Space Grotesk", sans-serif';
            ctx.fillText('ZİNDAN AKINI & EVRİM', W / 2, 286);

            // Big Glowing OYNA Button directly on Canvas!
            const bx = W / 2 - 145, by = 335, bw = 290, bh = 68;
            const pulse = 1 + Math.sin(animT * 4) * 0.03;
            ctx.save(); ctx.translate(W / 2, by + bh / 2); ctx.scale(pulse, pulse);
            const btnG = ctx.createLinearGradient(-145, 0, 145, 0);
            btnG.addColorStop(0, '#f97316'); btnG.addColorStop(1, '#ef4444');
            ctx.fillStyle = btnG;
            ctx.beginPath(); ctx.roundRect(-145, -34, 290, 68, 16); ctx.fill();
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px "Space Grotesk", sans-serif';
            ctx.fillText('⚔  OYNA  →', 0, 9);
            ctx.restore();

            ctx.fillStyle = '#94a3b8'; ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
            ctx.fillText('Normal • Zor • Impossible • Endless  |  6 Kule (Füze Dahil) • 12 Evrim • 3 Kahraman', W / 2, 456);
        }

        function drawMapSelectScreen() {
            // Illustrated Dungeon Overworld Map!
            const bg = ctx.createLinearGradient(0, 0, W, H);
            bg.addColorStop(0, '#171528'); bg.addColorStop(0.5, '#1c1824'); bg.addColorStop(1, '#26101b');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

            // Subtle parchment/stone grid
            ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
            for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
            for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

            ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px "Space Grotesk", sans-serif'; ctx.textAlign = 'left';
            ctx.fillText('ZİNDAN HARİTASI — BÖLÜM SEÇ (1 – 8)', 28, 46);
            ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
            ctx.fillText('Bir zindan kalesine tıkla, sağ panelden Zorluk Modu ve Kahraman seçip Savaşa Başla!', 28, 70);

            // Connecting Dungeon Trail between the 8 chapters
            ctx.save();
            ctx.strokeStyle = 'rgba(251,191,36,0.35)'; ctx.lineWidth = 6; ctx.setLineDash([12, 10]);
            ctx.beginPath();
            MAPS.forEach((m, i) => i === 0 ? ctx.moveTo(m.nodeX, m.nodeY) : ctx.lineTo(m.nodeX, m.nodeY));
            ctx.stroke(); ctx.setLineDash([]);
            ctx.restore();

            const unlocked = freeUnlockAll ? 8 : getUnlocked();
            const starsMap = getStars();

            MAPS.forEach((m, i) => {
                const locked = i >= unlocked;
                const sel = i === mapIdx;
                ctx.save(); ctx.translate(m.nodeX, m.nodeY);
                if (sel) {
                    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5;
                    ctx.beginPath(); ctx.arc(0, 0, 38 + Math.sin(animT * 6) * 3, 0, Math.PI * 2); ctx.stroke();
                }
                ctx.fillStyle = locked ? '#1e293b' : m.bg1;
                ctx.strokeStyle = locked ? '#475569' : m.accent;
                ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                // Mini Castle Icon inside node
                ctx.fillStyle = locked ? '#475569' : '#e2e8f0';
                ctx.fillRect(-12, -6, 24, 16);
                ctx.fillRect(-15, -12, 8, 22); ctx.fillRect(7, -12, 8, 22);
                ctx.fillStyle = locked ? '#94a3b8' : m.accent;
                ctx.font = 'bold 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
                ctx.fillText(locked ? '🔒' : ('B' + (i + 1)), 0, 5);

                // Label + Stars
                ctx.fillStyle = sel ? '#fbbf24' : '#f8fafc';
                ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
                ctx.fillText(m.name, 0, 48);
                ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
                ctx.fillText(m.waves + ' Dalga', 0, 62);
                if (starsMap[i]) {
                    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 13px sans-serif';
                    ctx.fillText('★'.repeat(starsMap[i]), 0, -37);
                }
                ctx.restore();
            });

            // Selected Chapter Preview Banner at bottom of canvas
            const sm = MAPS[mapIdx];
            ctx.fillStyle = 'rgba(12,19,36,0.88)';
            ctx.strokeStyle = sm.accent; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(28, H - 102, W - 56, 78, 14); ctx.fill(); ctx.stroke();
            ctx.textAlign = 'left';
            ctx.fillStyle = sm.accent; ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(sm.code + '  •  ' + sm.waves + ' DALGA  •  FİNAL BOSS: ' + MOBS[sm.boss].name, 48, H - 74);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px "Space Grotesk", sans-serif';
            ctx.fillText(sm.name + ' — ' + sm.subtitle, 48, H - 44);
        }

        function drawPlayingScreen() {
            ctx.save();
            if (shakeT > 0) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);

            // 1. Baked Dungeon Terrain
            ctx.drawImage(mapCache, 0, 0);

            // 2. Flickering Dungeon Torches + Animated Spawn Portal & Castle Protective Auras!
            if (waypoints.length) {
                D.drawRealisticAura(ctx, waypoints[0].x, waypoints[0].y, 44, '#ef4444', animT, true);
                const ep = waypoints[waypoints.length - 1];
                D.drawRealisticAura(ctx, ep.x, ep.y, 46, MAPS[mapIdx].accent, animT, true);
            }
            torches.forEach(tc => {
                const fl = 32 + Math.sin(animT * 11 + tc.phase) * 7;
                const g = ctx.createRadialGradient(tc.x, tc.y, 2, tc.x, tc.y, fl);
                g.addColorStop(0, 'rgba(253,224,71,0.9)');
                g.addColorStop(0.35, 'rgba(249,115,22,0.36)');
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(tc.x, tc.y, fl, 0, Math.PI * 2); ctx.fill();
            });
            // Atmospheric floating biome motes across the battlefield
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            embers.forEach((e, idx) => {
                if (idx >= 28) return;
                e.y += e.vy * 0.012; e.x += e.vx * 0.012;
                if (e.y < -8) { e.y = H + 8; e.x = Math.random() * W; }
                ctx.fillStyle = MAPS[mapIdx].ambientCol || e.col;
                ctx.globalAlpha = 0.42;
                ctx.beginPath(); ctx.arc(e.x, e.y, e.sz * 0.85, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();

            // 3. Scorch Craters & Burn Zones
            craters.forEach(cr => {
                ctx.fillStyle = 'rgba(15,10,10,' + Math.min(0.45, cr.life * 0.04) + ')';
                ctx.beginPath(); ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2); ctx.fill();
            });
            burnZones.forEach(z => {
                ctx.fillStyle = 'rgba(249,115,22,0.30)';
                ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = 'rgba(251,146,60,0.75)'; ctx.lineWidth = 2; ctx.stroke();
            });

            // 4. Hover placement / Meteor / Hero move preview
            if (hoverTile && !over) {
                const { c, r } = hoverTile;
                const cx = c * TILE + TILE / 2, cy = r * TILE + TILE / 2;
                if (activeAction === 'meteor') {
                    ctx.fillStyle = 'rgba(249,115,22,0.22)'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.arc(cx, cy, 95, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                } else if (activeAction === 'moveHero') {
                    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
                } else {
                    const blocked = pathSet.has(c + ',' + r) || towers.some(t => t.col === c && t.row === r);
                    const def = TOWERS[buildType];
                    ctx.fillStyle = blocked ? 'rgba(239,68,68,0.25)' : 'rgba(56,189,248,0.2)';
                    ctx.fillRect(c * TILE + 2, r * TILE + 2, TILE - 4, TILE - 4);
                    if (!blocked) {
                        ctx.strokeStyle = def.color + '88'; ctx.lineWidth = 1.6;
                        ctx.beginPath(); ctx.arc(cx, cy, def.range, 0, Math.PI * 2); ctx.stroke();
                    }
                }
            }

            if (selTower) {
                ctx.fillStyle = 'rgba(56,189,248,0.08)'; ctx.strokeStyle = selTower.color; ctx.lineWidth = 2;
                ctx.setLineDash([6, 6]);
                ctx.beginPath(); ctx.arc(selTower.x, selTower.y, selTower.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.setLineDash([]);
            }

            // 5. Entities
            towers.forEach(t => {
                D.drawTower2D(ctx, t, animT);
                if (t.jamT > 0) {
                    ctx.save();
                    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.arc(t.x, t.y, 24, 0, Math.PI * 2); ctx.stroke();
                    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
                    ctx.fillText('⚡EMP', t.x, t.y - 24);
                    ctx.restore();
                }
            });
            soldiers.forEach(s => {
                if (s.deadCd > 0) return;
                ctx.save(); ctx.translate(s.x, s.y);
                ctx.fillStyle = s.evo === 'paladin' ? '#facc15' : (s.evo === 'assassin' ? '#f43f5e' : '#3b82f6');
                ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f8fafc'; ctx.fillRect(-4, -5, 8, 3);
                ctx.fillStyle = '#0f172a'; ctx.fillRect(-8, -13, 16, 3);
                ctx.fillStyle = '#34d399'; ctx.fillRect(-8, -13, 16 * Math.max(0, s.hp / s.maxHp), 3);
                ctx.restore();
            });
            D.drawHero2D(ctx, hero, animT);
            mobs.filter(m => !m.flying).forEach(m => D.drawMob2D(ctx, m, animT));
            mobs.filter(m => m.flying).forEach(m => D.drawMob2D(ctx, m, animT));

            // 6. Additive Lightning, Beams, Sniper/Archer Tracers & Target Lock Reticles!
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            tracers.forEach(tr => {
                ctx.globalAlpha = tr.life / tr.maxLife;
                ctx.strokeStyle = tr.col; ctx.lineWidth = tr.w;
                ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
            });
            beams.forEach(b => {
                ctx.globalAlpha = 1;
                ctx.strokeStyle = b.col; ctx.lineWidth = b.w + 4;
                ctx.beginPath();
                if (b.kind === 'lightning') {
                    const mx1 = b.x1 + (b.x2 - b.x1) * 0.35 + (Math.random() - 0.5) * 24;
                    const my1 = b.y1 + (b.y2 - b.y1) * 0.35 + (Math.random() - 0.5) * 24;
                    const mx2 = b.x1 + (b.x2 - b.x1) * 0.70 + (Math.random() - 0.5) * 24;
                    const my2 = b.y1 + (b.y2 - b.y1) * 0.70 + (Math.random() - 0.5) * 24;
                    ctx.moveTo(b.x1, b.y1); ctx.lineTo(mx1, my1); ctx.lineTo(mx2, my2); ctx.lineTo(b.x2, b.y2); ctx.stroke();
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();
                } else {
                    ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0; ctx.stroke();
                }
            });
            ctx.restore();

            // 7. Projectiles, Missiles & Bomber Target Lock Reticles
            projs.forEach(p => {
                if (p.isJetMissile && p.target) {
                    ctx.strokeStyle = 'rgba(239,68,68,0.75)'; ctx.lineWidth = 1.6;
                    ctx.beginPath(); ctx.arc(p.target.x, p.target.y, 16, 0, Math.PI * 2); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(p.target.x - 20, p.target.y); ctx.lineTo(p.target.x + 20, p.target.y); ctx.moveTo(p.target.x, p.target.y - 20); ctx.lineTo(p.target.x, p.target.y + 20); ctx.stroke();
                }
                ctx.fillStyle = p.col;
                if (p.kind === 'missile') {
                    ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2); ctx.fill();
                } else {
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 'cannon' ? 5.8 : 4, 0, Math.PI * 2); ctx.fill();
                }
            });

            // 8. Crescent Bomber Jet (flies above everything!)
            if (activeJet) D.drawBomberJet2D(ctx, activeJet, animT);

            // 9. Additive Layered Fireball Explosions, Crit Starbursts, Shockwaves, Particles, Snow, Floats
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            explosions.forEach(ex => {
                const prog = 1 - ex.life / ex.maxLife;
                const rad = ex.r * (0.35 + prog * 0.8);
                const g = ctx.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, rad);
                g.addColorStop(0, 'rgba(255,255,255,' + (0.9 * (1 - prog)) + ')');
                g.addColorStop(0.35, ex.col + 'cc');
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(ex.x, ex.y, rad, 0, Math.PI * 2); ctx.fill();
            });
            critBursts.forEach(cb => {
                const a = cb.life / cb.maxLife;
                ctx.globalAlpha = a;
                ctx.strokeStyle = cb.col; ctx.lineWidth = 3;
                const s = 18 * (1.2 - a * 0.5);
                ctx.beginPath();
                ctx.moveTo(cb.x - s, cb.y - s); ctx.lineTo(cb.x + s, cb.y + s);
                ctx.moveTo(cb.x + s, cb.y - s); ctx.lineTo(cb.x - s, cb.y + s);
                ctx.stroke();
            });
            shockwaves.forEach(sw => {
                ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
                ctx.strokeStyle = sw.col; ctx.lineWidth = sw.lw;
                ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
            });
            particles.forEach(pt => {
                ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
                ctx.fillStyle = pt.col;
                ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();
            ctx.globalAlpha = 1;
            snowFlakes.forEach(sf => {
                ctx.globalAlpha = Math.min(0.85, sf.life);
                ctx.fillStyle = '#e0f2fe';
                ctx.beginPath(); ctx.arc(sf.x, sf.y, sf.sz, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
            floatTexts.forEach(ft => {
                ctx.globalAlpha = Math.max(0, ft.life);
                ctx.fillStyle = ft.col; ctx.font = 'bold 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
                ctx.fillText(ft.text, ft.x, ft.y);
            });
            ctx.globalAlpha = 1;

            // 10. Top Canvas HUD Pill + Active Boss Health Bar + Dramatic Event Banner
            const map = MAPS[mapIdx], mode = MODES[modeId];
            ctx.fillStyle = 'rgba(5,9,20,0.78)';
            ctx.beginPath(); ctx.roundRect(10, 10, 320, 28, 8); ctx.fill();
            ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'left';
            ctx.fillText(map.name + ' [' + mode.name + '] • Dalga ' + wave + '/' + (mode.endless ? '∞' : map.waves), 20, 28);

            const activeBoss = mobs.find(m => m.boss && m.hp > 0);
            if (activeBoss) {
                const bx = W / 2 - 200, bw = 400;
                ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.fillRect(bx, 44, bw, 22);
                ctx.fillStyle = activeBoss.revived ? '#fbbf24' : activeBoss.col;
                ctx.fillRect(bx + 2, 46, (bw - 4) * Math.max(0, activeBoss.hp / activeBoss.maxHp), 18);
                ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
                ctx.fillText(activeBoss.name + (activeBoss.revived ? ' [FAZ 2 DİRİLDİ!]' : ' [FAZ 1]') + '  ' + activeBoss.hp + '/' + activeBoss.maxHp, W / 2, 59);
            }

            if (bannerTimer > 0) {
                ctx.globalAlpha = Math.min(1, bannerTimer);
                ctx.fillStyle = 'rgba(5,9,20,0.88)'; ctx.strokeStyle = bannerCol; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.roundRect(W / 2 - 270, H - 56, 540, 38, 10); ctx.fill(); ctx.stroke();
                ctx.fillStyle = bannerCol; ctx.font = 'bold 13px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(bannerText, W / 2, H - 32);
                ctx.globalAlpha = 1;
            }
            ctx.restore();
        }

        function pushHud() {
            const best = (window.ArcadeEngine && window.ArcadeEngine.saveBest) ? window.ArcadeEngine.saveBest('6', score) : score;
            if (window.ArcadeEngine && window.ArcadeEngine.emitHud) {
                const mode = MODES[modeId];
                window.ArcadeEngine.emitHud({
                    score, best,
                    extra1Label: 'ALTIN / CAN',
                    extra1Val: gold + 'g • ♥' + lives,
                    extra2Label: 'MOD / DALGA',
                    extra2Val: mode.name + ' • ' + wave + '/' + (mode.endless ? '∞' : MAPS[mapIdx].waves),
                    paused, over,
                    overText: (victory ? 'ZAFER! ' : 'KALE DÜŞTÜ • ') + 'Skor: ' + score + ' • ' + totalKills + ' Mob'
                });
            }
        }

        // ---- RIGHT-SIDE ZERO-SCROLL COMMAND COCKPIT RENDERER ----
        function renderDock() {
            if (screen === 'title') {
                const stars = Object.values(getStars()).reduce((a, b) => a + b, 0);
                dockEl.innerHTML = `
                    <div class="td-side-head">
                        <strong style="color:#fbbf24;font-size:1.05rem;">KALE SAVUNMA 2D</strong>
                        <span class="mono" style="font-size:0.7rem;color:#38bdf8;">ZİNDAN AKINI</span>
                    </div>
                    <p style="font-size:0.8rem;color:#94a3b8;line-height:1.5;margin:8px 0 12px;">
                        Dungeon Rampage atmosferinde 8 zindan bölümü, <strong>30 benzersiz auralı 2D mob</strong>, kalabalık sürüler, <strong>dirilen 4 dev Boss</strong> ve 2–3 dalgada bir <strong>hilal rotasında füze atan bombardıman uçağı</strong>!
                    </p>
                    <button type="button" class="st-btn st-btn-go" id="tdPlayMainBtn" style="width:100%;padding:13px;font-size:0.95rem;margin-bottom:8px;">⚔ OYNA — BÖLÜM SEÇ →</button>
                    <button type="button" class="st-btn" id="tdQuickEndlessBtn" style="width:100%;padding:10px;border-color:#a855f7;color:#c084fc;margin-bottom:12px;">∞ Hızlı Sonsuz Mod (Endless)</button>
                    <div class="td-stat-box">
                        <div><span>TOPLAM YILDIZ</span><strong style="color:#fbbf24;">★ ${stars} / 24</strong></div>
                        <div><span>AÇIK ZİNDAN</span><strong style="color:#34d399;">${getUnlocked()} / 8</strong></div>
                    </div>
                    <div style="font-size:0.74rem;color:#94a3b8;margin-top:12px;line-height:1.55;">
                        <strong style="color:#f8fafc;">YENİ ÖZELLİKLER:</strong><br>
                        • 6 Kule (yeni <strong>Füze Kulesi</strong> dahil) + 12 Tier-4 Evrim<br>
                        • 3 Oynanabilir Seviye Atlayan Kahraman<br>
                        • Normal / Zor / Impossible / Endless<br>
                        • Tek ekrana sığan sıfır-kaydırma kokpit
                    </div>
                `;
                dockEl.querySelector('#tdPlayMainBtn').onclick = () => { screen = 'mapselect'; renderDock(); };
                dockEl.querySelector('#tdQuickEndlessBtn').onclick = () => { modeId = 'endless'; screen = 'mapselect'; renderDock(); };
                return;
            }

            if (screen === 'mapselect') {
                const sm = MAPS[mapIdx];
                const modeBtns = Object.values(MODES).map(m => `
                    <button type="button" class="st-pill ${modeId === m.id ? 'st-pill-on' : ''}" data-mode="${m.id}" style="border-color:${m.col}88;${modeId === m.id ? 'background:' + m.col + '28;color:' + m.col + ';' : ''}">${m.name}</button>
                `).join('');
                const heroBtns = Object.values(HEROES).map(h => `
                    <button type="button" class="st-shop-card ${heroId === h.id ? 'sel' : ''}" data-hero="${h.id}" style="padding:7px 9px;border-left:3px solid ${h.col};">
                        <strong style="font-size:0.78rem;color:${h.col};">${h.name}</strong>
                        <small style="font-size:0.66rem;color:#94a3b8;">${h.title} • Ulti: ${h.ultName}</small>
                    </button>
                `).join('');
                dockEl.innerHTML = `
                    <div class="td-side-head">
                        <strong style="color:${sm.accent};">${sm.code}: ${sm.name}</strong>
                        <button type="button" class="st-pill" id="tdBackTitleBtn">← Menü</button>
                    </div>
                    <div style="font-size:0.74rem;color:#cbd5e1;margin:4px 0 8px;">
                        ${sm.waves} Dalga • Boss: <strong style="color:#fbbf24;">${MOBS[sm.boss].name}</strong>
                    </div>
                    <div class="st-sub" style="margin:6px 0 5px;">OYUN MODU SEÇ</div>
                    <div class="st-traits" style="gap:5px;">${modeBtns}</div>
                    <div style="font-size:0.71rem;color:#94a3b8;margin:5px 0 8px;">${MODES[modeId].desc}</div>
                    <div class="st-sub" style="margin:6px 0 5px;">2D KAHRAMAN SEÇ</div>
                    <div style="display:grid;gap:6px;margin-bottom:10px;">${heroBtns}</div>
                    <button type="button" class="st-btn st-btn-go" id="tdLaunchMapBtn" style="width:100%;padding:12px;font-size:0.92rem;margin-bottom:7px;">⚔ SAVAŞA BAŞLA!</button>
                    <button type="button" class="st-btn" id="tdUnlockAllBtn" style="width:100%;font-size:0.72rem;padding:6px;">${freeUnlockAll ? '🔓 Tüm 8 Zindan Açık' : '🔓 Tüm 8 Bölümü Serbest Aç'}</button>
                `;
                dockEl.querySelector('#tdBackTitleBtn').onclick = () => { screen = 'title'; renderDock(); };
                dockEl.querySelector('#tdLaunchMapBtn').onclick = startMatch;
                dockEl.querySelector('#tdUnlockAllBtn').onclick = () => { freeUnlockAll = !freeUnlockAll; renderDock(); };
                dockEl.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { modeId = b.dataset.mode; renderDock(); });
                dockEl.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { heroId = b.dataset.hero; renderDock(); });
                return;
            }

            // PLAYING SIDEBAR (COMPACT ZERO-SCROLL COCKPIT!)
            const map = MAPS[mapIdx], mode = MODES[modeId], hDef = HEROES[heroId];
            const towerGrid = Object.values(TOWERS).map(t => `
                <button type="button" class="td-tower-btn ${buildType === t.id ? 'sel' : ''}" data-bt="${t.id}" style="border-top:2.5px solid ${t.color};">
                    <div style="display:flex;justify-content:space-between;width:100%;">
                        <strong>${t.short}</strong>
                        <span class="mono" style="color:#fbbf24;">${t.cost}g</span>
                    </div>
                    <small>${t.desc}</small>
                </button>
            `).join('');

            let inspectHtml = `<div style="font-size:0.73rem;color:#94a3b8;padding:8px;background:rgba(15,23,42,0.7);border-radius:9px;">${statusMsg}</div>`;
            if (selTower) {
                const bDef = TOWERS[selTower.type];
                const upCost = selTower.lvl < 3 ? Math.round(bDef.cost * (selTower.lvl === 1 ? 0.85 : 1.35)) : 0;
                const minEvoCost = Math.min(...Object.values(bDef.evos).map(e => e.cost));
                let primaryActionBtn = '';
                if (selTower.lvl < 3) {
                    primaryActionBtn = `<button type="button" class="st-btn st-btn-go" id="tdUpBtn" style="flex:1;padding:6px;font-size:0.73rem;">Yükselt Lv${selTower.lvl + 1} (${upCost}g)</button>`;
                } else if (!selTower.evo) {
                    primaryActionBtn = `<button type="button" class="st-btn" id="tdOpenEvoBtn" style="flex:1;padding:7px;font-size:0.75rem;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#050914;border:none;font-weight:800;">★ EVRİMLEŞTİR? (${minEvoCost}g+)</button>`;
                } else {
                    primaryActionBtn = `<span class="mono" style="flex:1;text-align:center;font-size:0.7rem;color:#fbbf24;padding:6px 4px;border:1px solid rgba(251,191,36,0.4);border-radius:8px;">★ EVRİM TAMAMLANDI</span>`;
                }
                inspectHtml = `
                    <div style="padding:8px;border-radius:10px;background:rgba(15,23,42,0.92);border:1px solid ${selTower.color};">
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;margin-bottom:5px;">
                            <strong style="color:${selTower.color};">${selTower.name} ${selTower.evo ? '★' : ('Lv' + selTower.lvl)}</strong>
                            <span class="mono" style="font-size:0.68rem;color:#94a3b8;">DMG ${selTower.dmg} • ${selTower.kills} Kill</span>
                        </div>
                        <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                            ${primaryActionBtn}
                            <button type="button" class="st-btn st-btn-warn" id="tdSellBtn" style="padding:6px 9px;font-size:0.73rem;">Sat +${Math.round(selTower.invested * 0.75)}g</button>
                        </div>
                    </div>
                `;
            }

            dockEl.innerHTML = `
                <div class="td-stat-box">
                    <div><span>ALTIN</span><strong style="color:#fbbf24;">${gold}g</strong></div>
                    <div><span>CAN</span><strong style="color:#f43f5e;">♥ ${lives}</strong></div>
                    <div><span>DALGA</span><strong style="color:#38bdf8;">${wave}/${mode.endless ? '∞' : map.waves}</strong></div>
                    <div><span>SKOR</span><strong style="color:#34d399;">${score}</strong></div>
                </div>
                <div style="display:flex;gap:5px;margin:7px 0;">
                    <button type="button" class="st-btn st-btn-go" id="tdWaveBtn" style="flex:1;padding:8px;font-size:0.8rem;" ${waveActive || (!mode.endless && wave >= map.waves) ? 'disabled' : ''}>▶ Dalga ${wave + 1}</button>
                    <button type="button" class="st-btn" id="tdSpdBtn" style="padding:7px 9px;font-size:0.76rem;">${speedMul}x</button>
                    <button type="button" class="st-btn" id="tdAutoBtn" style="padding:7px 9px;font-size:0.74rem;${autoWave ? 'border-color:#34d399;color:#34d399;' : ''}">Oto</button>
                    <button type="button" class="st-btn" id="tdMapMenuBtn" style="padding:7px 9px;font-size:0.74rem;">Harita</button>
                </div>
                <div class="st-sub" style="margin:5px 0 4px;">6 KULE İNŞA ET (LV3 SONRASI EVRİM)</div>
                <div class="td-tower-grid">${towerGrid}</div>
                <div class="st-sub" style="margin:7px 0 4px;">YETENEKLER &amp; KAHRAMAN (✈ Uçak: ${Math.max(1, nextJetWave - wave)} dalga)</div>
                <div class="td-skill-grid">
                    <button type="button" class="st-btn" id="tdMeteorBtn" ${meteorCd > 0 ? 'disabled' : ''} style="padding:6px;font-size:0.71rem;border-color:#f97316;color:#fb923c;">☄ Meteor ${meteorCd > 0 ? Math.ceil(meteorCd) + 's' : (activeAction === 'meteor' ? 'TIKLA' : '')}</button>
                    <button type="button" class="st-btn" id="tdFreezeBtn" ${freezeCd > 0 ? 'disabled' : ''} style="padding:6px;font-size:0.71rem;border-color:#38bdf8;color:#7dd3fc;">❄ Buzul ${freezeCd > 0 ? Math.ceil(freezeCd) + 's' : ''}</button>
                    <button type="button" class="st-btn" id="tdUltBtn" ${ultCd > 0 ? 'disabled' : ''} style="padding:6px;font-size:0.71rem;border-color:${hDef.col};color:${hDef.col};">⚡ Ulti ${ultCd > 0 ? Math.ceil(ultCd) + 's' : ''}</button>
                    <button type="button" class="st-btn" id="tdHeroMoveBtn" style="padding:6px;font-size:0.71rem;${activeAction === 'moveHero' ? 'border-color:#fbbf24;color:#fbbf24;' : ''}">🧭 Taşı Lv${hero ? hero.lvl : 1}</button>
                </div>
                <div style="margin-top:7px;">${inspectHtml}</div>
            `;

            dockEl.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { buildType = b.dataset.bt; activeAction = null; selTower = null; renderDock(); });
            const up = dockEl.querySelector('#tdUpBtn'); if (up) up.onclick = upgradeSelected;
            const openEvo = dockEl.querySelector('#tdOpenEvoBtn'); if (openEvo) openEvo.onclick = () => openEvoModal(selTower);
            const sell = dockEl.querySelector('#tdSellBtn'); if (sell) sell.onclick = sellSelected;
            dockEl.querySelector('#tdWaveBtn').onclick = startWave;
            dockEl.querySelector('#tdSpdBtn').onclick = () => { speedMul = speedMul === 1 ? 2 : (speedMul === 2 ? 3 : (speedMul === 3 ? 4 : 1)); renderDock(); };
            dockEl.querySelector('#tdAutoBtn').onclick = () => { autoWave = !autoWave; renderDock(); };
            dockEl.querySelector('#tdMapMenuBtn').onclick = () => { closeEvoModal(); screen = 'mapselect'; over = false; paused = false; renderDock(); pushHud(); };
            dockEl.querySelector('#tdMeteorBtn').onclick = () => { if (meteorCd <= 0) { activeAction = activeAction === 'meteor' ? null : 'meteor'; renderDock(); } };
            dockEl.querySelector('#tdFreezeBtn').onclick = castFreezeSkill;
            dockEl.querySelector('#tdUltBtn').onclick = triggerHeroUlt;
            dockEl.querySelector('#tdHeroMoveBtn').onclick = () => { activeAction = activeAction === 'moveHero' ? null : 'moveHero'; renderDock(); };
        }

        function canvasCoords(e) {
            const rect = canvas.getBoundingClientRect();
            return { x: (e.clientX - rect.left) * (W / rect.width), y: (e.clientY - rect.top) * (H / rect.height) };
        }

        function onCanvasClick(e) {
            const p = canvasCoords(e);
            if (screen === 'title') {
                if (p.x >= W / 2 - 155 && p.x <= W / 2 + 155 && p.y >= 325 && p.y <= 415) {
                    screen = 'mapselect';
                    if (SFX().powerup) SFX().powerup();
                    renderDock();
                }
                return;
            }
            if (screen === 'mapselect') {
                const unlocked = freeUnlockAll ? 8 : getUnlocked();
                MAPS.forEach((m, i) => {
                    if (i < unlocked && Math.hypot(p.x - m.nodeX, p.y - m.nodeY) <= 38) {
                        mapIdx = i;
                        if (SFX().eat) SFX().eat();
                        renderDock();
                    }
                });
                return;
            }
            placeOrSelect(p.x, p.y);
        }

        function onCanvasContextMenu(e) {
            if (screen !== 'playing' || !hero) return;
            e.preventDefault();
            const p = canvasCoords(e);
            hero.tx = p.x; hero.ty = p.y;
            addShockwave(p.x, p.y, 26, hero.col, 2);
        }

        function onCanvasMove(e) {
            const p = canvasCoords(e);
            hoverTile = { c: Math.floor(p.x / TILE), r: Math.floor(p.y / TILE) };
        }
        function onCanvasLeave() { hoverTile = null; }

        canvas.addEventListener('click', onCanvasClick);
        canvas.addEventListener('contextmenu', onCanvasContextMenu);
        canvas.addEventListener('mousemove', onCanvasMove);
        canvas.addEventListener('mouseleave', onCanvasLeave);

        let dockTimer = 0;
        function loop(ts) {
            const dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000);
            lastTs = ts;
            animT += dt;
            if (screen === 'title') drawTitleScreen();
            else if (screen === 'mapselect') drawMapSelectScreen();
            else {
                updatePlaying(dt);
                drawPlayingScreen();
                dockTimer += dt;
                if (dockTimer > 0.55) { dockTimer = 0; renderDock(); }
            }
            rafId = requestAnimationFrame(loop);
        }

        renderDock();
        pushHud();
        rafId = requestAnimationFrame(loop);

        return {
            stop() {
                closeEvoModal();
                cancelAnimationFrame(rafId);
                canvas.removeEventListener('click', onCanvasClick);
                canvas.removeEventListener('contextmenu', onCanvasContextMenu);
                canvas.removeEventListener('mousemove', onCanvasMove);
                canvas.removeEventListener('mouseleave', onCanvasLeave);
            },
            input(act) {
                if (act === 'pause' && screen === 'playing' && !over) { paused = !paused; pushHud(); }
                if (act === 'restart' && screen === 'playing') { closeEvoModal(); startMatch(); }
            }
        };
    }

    if (window.ArcadeEngine && window.ArcadeEngine.registerStrategy) {
        window.ArcadeEngine.registerStrategy({
            id: '6',
            loginCode: 'Oyun6',
            tag: '2D ZİNDAN KULE SAVUNMA • 8 BÖLÜM & 30 MOB',
            title: 'Kale Savunma 2D: Zindan Akını',
            desc: 'Dungeon Rampage harita seçimi, Normal/Zor/Impossible/Endless, 6 kule (Füze Kulesi) + 12 evrim, 30 auralı mob, 4 dirilen Boss ve hilal bombardıman uçağı!',
            controls: 'OYNA -> Zindan & Mod & Kahraman seç -> Sağ tıkla Kahramanı yönlendir',
            accent: '#f97316',
            factory: createDungeonTD
        });
    }
})();
