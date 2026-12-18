/* ============================================================================
   OYUN 5: SİBER ARENA 2D — TFT TARZI OTO-SAVAŞ (AUTO-BATTLER)
   - Özel çizim 2D illüstrasyonlu 12 benzersiz şampiyon (miğfer, kalkan, yay, asa, pelerin)
   - 5 Sinerji (Kalkan, Nişancı, Büyücü, Suikastçı arka-saf sıçraması, Destek şifa)
   - 3-of-a-kind otomatik ★★ / ★★★ evrimi + Eşya (Item) kuşanma sistemi
   - 12 Tur, altın faizi, seviye atlama (maks 7 birim) ve dev Boss savaşları
   ============================================================================ */
(function () {
    'use strict';

    const W = 900, H = 520;
    const COLS = 6, ROWS = 4;
    const CELL_W = 122, CELL_H = 104;
    const GRID_X = Math.floor((W - COLS * CELL_W) / 2);
    const GRID_Y = 58;

    const CHAMPS = [
        { id: 'knight',   name: 'Demir Şövalye',  trait: 'Kalkan',    cost: 1, hp: 580, atk: 42, range: 1, spd: 0.85, col: '#60a5fa', role: 'shield',   spell: 'Kalkan Duvarı' },
        { id: 'archer',   name: 'Siber Okçu',     trait: 'Nişancı',   cost: 1, hp: 360, atk: 54, range: 4, spd: 1.05, col: '#34d399', role: 'bow',      spell: 'Çift Ok' },
        { id: 'pyro',     name: 'Ateş Büyücüsü',  trait: 'Büyücü',    cost: 1, hp: 350, atk: 46, range: 3, spd: 0.90, col: '#f97316', role: 'mage',     spell: 'Ateş Topu (AoE)' },
        { id: 'ninja',    name: 'Gölge Ninja',    trait: 'Suikastçı', cost: 2, hp: 410, atk: 68, range: 1, spd: 1.22, col: '#e879f9', role: 'assassin', spell: 'Gölge Darbesi' },
        { id: 'paladin',  name: 'Aegis Paladin',  trait: 'Kalkan',    cost: 2, hp: 720, atk: 48, range: 1, spd: 0.82, col: '#fbbf24', role: 'paladin',  spell: 'Kutsal Kalkan' },
        { id: 'cleric',   name: 'Işık Rahibesi',  trait: 'Destek',    cost: 2, hp: 420, atk: 36, range: 3, spd: 0.95, col: '#2dd4bf', role: 'healer',   spell: 'Takım Şifası' },
        { id: 'cryo',     name: 'Buz Kahini',     trait: 'Büyücü',    cost: 2, hp: 430, atk: 52, range: 3, spd: 0.92, col: '#38bdf8', role: 'mage',     spell: 'Buzul Patlaması' },
        { id: 'sniper',   name: 'Plazma Keskin',  trait: 'Nişancı',   cost: 3, hp: 430, atk: 84, range: 5, spd: 1.12, col: '#22d3ee', role: 'sniper',   spell: 'Kritik Raylı Atış' },
        { id: 'phantom',  name: 'Kızıl Hayalet',  trait: 'Suikastçı', cost: 3, hp: 490, atk: 90, range: 1, spd: 1.32, col: '#f43f5e', role: 'assassin', spell: 'Ölümcül Kesik' },
        { id: 'golem',    name: 'Titanyum Golem', trait: 'Kalkan',    cost: 3, hp: 960, atk: 62, range: 1, spd: 0.72, col: '#94a3b8', role: 'golem',    spell: 'Deprem Dalga' },
        { id: 'storm',    name: 'Fırtına Lordu',  trait: 'Büyücü',    cost: 4, hp: 560, atk: 78, range: 4, spd: 1.00, col: '#a855f7', role: 'mage',     spell: 'Zincir Yıldırım' },
        { id: 'mech',     name: 'Meka Topçu',     trait: 'Nişancı',   cost: 4, hp: 620, atk: 96, range: 5, spd: 1.18, col: '#f59e0b', role: 'mech',     spell: 'Roket Yaylımı' }
    ];

    const ITEMS = [
        { id: 'sword', name: 'Güç Kılıcı',    short: '⚔ +30 ATK', col: '#f97316', atk: 30, hp: 0,   ap: 0,    spd: 0 },
        { id: 'armor', name: 'Yaşam Zırhı',   short: '🛡 +280 HP', col: '#60a5fa', atk: 0,  hp: 280, ap: 0,    spd: 0 },
        { id: 'staff', name: 'Büyü Asası',    short: '✦ +45% AP', col: '#a855f7', atk: 10, hp: 0,   ap: 0.45, spd: 0 },
        { id: 'core',  name: 'Hız Çekirdeği', short: '⚡ +35% Hız', col: '#34d399', atk: 8,  hp: 0,   ap: 0,    spd: 0.35 }
    ];

    function createTFT2D(canvas, dockEl) {
        const ctx = canvas.getContext('2d');
        canvas.width = W;
        canvas.height = H;

        let round = 1, hp = 100, gold = 14, level = 3, xp = 0, score = 0;
        let phase = 'prep'; // 'prep' | 'combat'
        let paused = false, over = false;
        let board = [];   // player units on rows 2..3
        let bench = [];   // max 6
        let shop = [];    // 5 cards
        let bag = [ITEMS[0], ITEMS[1]]; // starter items!
        let selBench = -1, selBoard = null, selItemIdx = -1;

        let actors = [], projs = [], fx = [], floats = [];
        let animT = 0, lastTs = 0, rafId = 0;
        let statusMsg = 'Mağazadan şampiyon al, yedekten arenaya koy ve Eşya kuşan!';

        const SFX = () => (window.ArcadeEngine && window.ArcadeEngine.sfx) || {};

        function tileCenter(c, r) {
            return { x: GRID_X + c * CELL_W + CELL_W / 2, y: GRID_Y + r * CELL_H + CELL_H / 2 };
        }

        function calcTraits(list) {
            const counts = {};
            const uniq = new Set();
            list.forEach(u => {
                if (!uniq.has(u.def.id)) { uniq.add(u.def.id); counts[u.def.trait] = (counts[u.def.trait] || 0) + 1; }
            });
            return counts;
        }

        function rollShop(free) {
            if (!free) {
                if (gold < 2 || phase !== 'prep') return;
                gold -= 2;
            }
            const maxCost = level <= 3 ? 2 : (level <= 5 ? 3 : 4);
            const pool = CHAMPS.filter(c => c.cost <= maxCost);
            shop = [];
            for (let i = 0; i < 5; i++) shop.push(pool[Math.floor(Math.random() * pool.length)]);
            if (!free && SFX().eat) SFX().eat();
            renderDock();
            pushHud();
        }

        function checkStarMerge() {
            let merged = true;
            while (merged) {
                merged = false;
                const all = [...board.map(u => ({ loc: 'board', u })), ...bench.map(u => ({ loc: 'bench', u }))];
                const groups = {};
                all.forEach(item => {
                    if (item.u.star >= 3) return;
                    const key = item.u.def.id + '_' + item.u.star;
                    (groups[key] = groups[key] || []).push(item);
                });
                for (const key in groups) {
                    if (groups[key].length >= 3) {
                        const three = groups[key].slice(0, 3);
                        const keeper = three.find(x => x.loc === 'board') || three[0];
                        keeper.u.star++;
                        three.forEach(x => {
                            if (x === keeper) return;
                            if (x.u.items && x.u.items.length) keeper.u.items.push(...x.u.items.slice(0, 3 - keeper.u.items.length));
                            if (x.loc === 'board') board = board.filter(b => b !== x.u);
                            else bench = bench.filter(b => b !== x.u);
                        });
                        if (SFX().clear) SFX().clear(2);
                        statusMsg = '★ EVRİM! ' + keeper.u.def.name + ' ' + '★'.repeat(keeper.u.star) + ' oldu!';
                        merged = true;
                        break;
                    }
                }
            }
        }

        function buyShop(idx) {
            if (phase !== 'prep' || over) return;
            const c = shop[idx];
            if (!c) return;
            if (gold < c.cost) { statusMsg = 'Yetersiz altın! (' + c.cost + 'g gerekli)'; renderDock(); return; }
            if (bench.length >= 6 && board.length >= level) { statusMsg = 'Yedek kulübesi ve arena dolu!'; renderDock(); return; }
            gold -= c.cost;
            shop[idx] = null;
            const unit = { uid: Math.random().toString(36).slice(2), def: c, star: 1, col: 0, row: 2, items: [] };
            if (board.length < level) {
                // Auto-place in first free slot
                outer: for (let r = 2; r < ROWS; r++) {
                    for (let col = 0; col < COLS; col++) {
                        if (!board.some(b => b.col === col && b.row === r)) { unit.col = col; unit.row = r; break outer; }
                    }
                }
                board.push(unit);
            } else {
                bench.push(unit);
            }
            if (SFX().drop) SFX().drop();
            checkStarMerge();
            renderDock();
            pushHud();
        }

        function buyXp() {
            if (phase !== 'prep' || level >= 7 || gold < 4) return;
            gold -= 4; xp += 4;
            const need = level * 4;
            if (xp >= need) { xp -= need; level++; if (SFX().powerup) SFX().powerup(); statusMsg = 'Seviye ' + level + '! Arenada artık ' + level + ' şampiyon olabilir.'; }
            renderDock();
            pushHud();
        }

        function makeCombatActor(u, team, col, row, extraScale) {
            const sm = u.star === 1 ? 1 : (u.star === 2 ? 1.8 : 3.1);
            const sc = (extraScale || 1) * sm;
            let bonusHp = 0, bonusAtk = 0, bonusAp = 0, bonusSpd = 0;
            (u.items || []).forEach(it => { bonusHp += it.hp; bonusAtk += it.atk; bonusAp += it.ap; bonusSpd += it.spd; });
            const p = tileCenter(col, row);
            const maxHp = Math.round(u.def.hp * sc + bonusHp);
            return {
                id: Math.random().toString(36).slice(2),
                team, def: u.def, star: u.star, items: u.items || [],
                x: p.x, y: p.y, col, row,
                hp: maxHp, maxHp, shield: 0,
                atk: Math.round(u.def.atk * sc + bonusAtk),
                ap: 1 + bonusAp,
                spd: u.def.spd * (1 + bonusSpd),
                range: u.def.range * CELL_W * 0.92,
                mana: 20, maxMana: 100, cd: 0.25 + Math.random() * 0.3,
                lunge: 0, hurt: 0, crit: 0.1
            };
        }

        function startCombat() {
            if (phase !== 'prep' || over) return;
            if (board.length === 0) { statusMsg = 'Arenaya en az 1 şampiyon yerleştir!'; renderDock(); return; }
            phase = 'combat';
            selBench = -1; selBoard = null; selItemIdx = -1;
            actors = []; projs = []; fx = []; floats = [];

            const traits = calcTraits(board);
            const tankBonus = (traits.Kalkan || 0) >= 3 ? 520 : ((traits.Kalkan || 0) >= 2 ? 240 : 0);
            const spdBonus = (traits['Nişancı'] || 0) >= 3 ? 0.65 : ((traits['Nişancı'] || 0) >= 2 ? 0.30 : 0);
            const apBonus = (traits['Büyücü'] || 0) >= 3 ? 0.95 : ((traits['Büyücü'] || 0) >= 2 ? 0.42 : 0);
            const critBonus = (traits['Suikastçı'] || 0) >= 2 ? 0.50 : ((traits['Suikastçı'] || 0) >= 1 ? 0.22 : 0);

            board.forEach(u => {
                const a = makeCombatActor(u, 'player', u.col, u.row, 1);
                if (a.def.trait === 'Kalkan' || tankBonus >= 520) a.shield += tankBonus;
                if (a.def.trait === 'Nişancı') a.spd *= (1 + spdBonus);
                if (a.def.trait === 'Büyücü') a.ap += apBonus;
                if (a.def.trait === 'Suikastçı') { a.crit += critBonus; a.y = GRID_Y + CELL_H * 0.55; } // Backline jump!
                actors.push(a);
            });

            // Build Enemy Wave (Escalating + Bosses on rounds 4, 8, 12)
            const enemyCnt = Math.min(7, 2 + Math.floor(round * 0.55));
            const isBossRound = round % 4 === 0;
            const eScale = 0.78 + round * 0.14;
            for (let i = 0; i < enemyCnt; i++) {
                const pool = CHAMPS.filter(c => c.cost <= Math.min(4, 1 + Math.floor(round / 3)));
                const def = pool[Math.floor(Math.random() * pool.length)];
                const ec = (i * 2 + (i >= 3 ? 1 : 0)) % COLS;
                const er = i < 3 ? 1 : 0;
                const eStar = (isBossRound && i === 0) ? 3 : (round >= 6 && i < 2 ? 2 : 1);
                const ea = makeCombatActor({ def, star: eStar, items: [] }, 'enemy', ec, er, eScale);
                if (isBossRound && i === 0) { ea.maxHp = Math.round(ea.maxHp * 1.45); ea.hp = ea.maxHp; ea.isBoss = true; }
                actors.push(ea);
            }

            statusMsg = 'Tur ' + round + '/12 Savaşı Başladı!' + (isBossRound ? ' (★ BOSS TURU!)' : '');
            if (SFX().powerup) SFX().powerup();
            renderDock();
            pushHud();
        }

        function addFx(x, y, col, n) {
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, sp = 35 + Math.random() * 110;
                fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.3, col, sz: 2.5 + Math.random() * 3 });
            }
        }
        function addFloat(x, y, txt, col) { floats.push({ x, y, txt, col, life: 0.85 }); }

        function applyDmg(target, amount, col, isCrit) {
            if (!target || target.hp <= 0) return;
            let d = Math.max(1, Math.round(amount));
            if (target.shield > 0) {
                const abs = Math.min(target.shield, d);
                target.shield -= abs;
                d -= abs;
            }
            target.hp -= d;
            target.hurt = 0.25;
            addFloat(target.x, target.y - 26, (isCrit ? '✦' : '') + Math.round(amount), isCrit ? '#fbbf24' : col);
            if (target.hp <= 0) addFx(target.x, target.y, target.def.col, 16);
        }

        function castSpell(a, foes, allies) {
            a.mana = 0;
            addFloat(a.x, a.y - 40, a.def.spell.toUpperCase(), a.def.col);
            addFx(a.x, a.y, a.def.col, 14);
            if (a.def.trait === 'Kalkan') {
                a.shield += Math.round(240 * a.star * a.ap);
            } else if (a.def.trait === 'Destek') {
                allies.forEach(al => {
                    if (al.hp > 0) {
                        const h = Math.round(170 * a.star * a.ap);
                        al.hp = Math.min(al.maxHp, al.hp + h);
                        addFloat(al.x, al.y - 22, '+' + h, '#34d399');
                    }
                });
            } else if (a.def.trait === 'Büyücü') {
                const sorted = foes.filter(f => f.hp > 0).slice(0, 3);
                sorted.forEach(f => {
                    applyDmg(f, a.atk * 1.9 * a.ap, a.def.col, true);
                    addFx(f.x, f.y, a.def.col, 12);
                });
            } else {
                const tgt = foes.find(f => f.hp > 0);
                if (tgt) applyDmg(tgt, a.atk * 2.4 * a.ap, '#fbbf24', true);
            }
        }

        function update(dt) {
            animT += dt;
            if (paused || over || phase !== 'combat') return;

            const pAlive = actors.filter(a => a.team === 'player' && a.hp > 0);
            const eAlive = actors.filter(a => a.team === 'enemy' && a.hp > 0);

            if (pAlive.length === 0 || eAlive.length === 0) {
                phase = 'prep';
                const won = pAlive.length > 0;
                const interest = Math.min(5, Math.floor(gold / 10));
                if (won) {
                    const reward = 6 + interest + (round % 4 === 0 ? 4 : 0);
                    gold += reward;
                    score += 180 * round;
                    if (round % 2 === 0 && bag.length < 6) {
                        const drop = ITEMS[Math.floor(Math.random() * ITEMS.length)];
                        bag.push(drop);
                        statusMsg = 'ZAFER! +' + reward + 'g + Yeni Eşya: ' + drop.name + '!';
                    } else {
                        statusMsg = 'Tur ' + round + ' ZAFER! (+' + reward + 'g, faiz: +' + interest + 'g)';
                    }
                    if (SFX().bonus) SFX().bonus();
                    if (round >= 12) {
                        over = true;
                        score += hp * 30;
                        if (SFX().clear) SFX().clear(3);
                        statusMsg = '12 TUR ŞAMPİYONLUĞU! Arenayı fethettin!';
                    } else {
                        round++;
                        rollShop(true);
                    }
                } else {
                    const dmg = 10 + eAlive.length * 4;
                    hp = Math.max(0, hp - dmg);
                    gold += 5 + interest;
                    if (SFX().hit) SFX().hit();
                    if (hp <= 0) {
                        over = true;
                        if (SFX().gameover) SFX().gameover();
                        statusMsg = 'Arena HP tükendi! Tur ' + round + ' seviyesinde elendin.';
                    } else {
                        statusMsg = 'Tur kaybedildi (-' + dmg + ' HP). Takımını güçlendir!';
                        rollShop(true);
                    }
                }
                renderDock();
                pushHud();
                return;
            }

            actors.forEach(a => {
                if (a.hp <= 0) return;
                if (a.lunge > 0) a.lunge = Math.max(0, a.lunge - dt * 5);
                if (a.hurt > 0) a.hurt = Math.max(0, a.hurt - dt * 4);
                a.cd -= dt;

                const foes = a.team === 'player' ? eAlive : pAlive;
                const allies = a.team === 'player' ? pAlive : eAlive;
                let tgt = null, bestD = 1e9;
                foes.forEach(f => {
                    const d = Math.hypot(f.x - a.x, f.y - a.y);
                    if (d < bestD) { bestD = d; tgt = f; }
                });
                if (!tgt) return;

                if (bestD > a.range) {
                    const dx = tgt.x - a.x, dy = tgt.y - a.y;
                    a.x += (dx / bestD) * 95 * dt;
                    a.y += (dy / bestD) * 95 * dt;
                } else if (a.cd <= 0) {
                    a.cd = 1 / a.spd;
                    a.lunge = 1;
                    a.mana += 24;
                    if (a.mana >= a.maxMana) {
                        castSpell(a, foes, allies);
                    } else if (a.def.range > 1) {
                        projs.push({ x: a.x, y: a.y, tgt, dmg: a.atk, crit: Math.random() < a.crit, col: a.def.col });
                    } else {
                        const isCrit = Math.random() < a.crit;
                        applyDmg(tgt, isCrit ? a.atk * 1.75 : a.atk, '#f8fafc', isCrit);
                    }
                }
            });

            projs.forEach(p => {
                if (!p.tgt || p.tgt.hp <= 0) { p.dead = true; return; }
                const dx = p.tgt.x - p.x, dy = p.tgt.y - p.y, d = Math.hypot(dx, dy);
                if (d <= 440 * dt + 8) {
                    p.dead = true;
                    applyDmg(p.tgt, p.crit ? p.dmg * 1.75 : p.dmg, p.col, p.crit);
                    addFx(p.tgt.x, p.tgt.y, p.col, 6);
                } else {
                    p.x += (dx / d) * 440 * dt;
                    p.y += (dy / d) * 440 * dt;
                }
            });
            projs = projs.filter(p => !p.dead);
            fx.forEach(f => { f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; });
            fx = fx.filter(f => f.life > 0);
            floats.forEach(f => { f.y -= 32 * dt; f.life -= dt; });
            floats = floats.filter(f => f.life > 0);
        }

        // ---- 2D ILLUSTRATED CHAMPION RENDERER ----
        function drawChamp2D(x, y, def, star, team, hpRatio, manaRatio, shield, items, lunge, hurt, isBoss) {
            ctx.save();
            const bob = Math.sin(animT * 5 + x * 0.05) * 2.5;
            const sc = (star === 1 ? 1 : (star === 2 ? 1.15 : 1.32)) * (isBoss ? 1.2 : 1);
            ctx.translate(x, y + bob - lunge * 6);
            ctx.scale(sc, sc);

            // Ground shadow & Star Aura
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath(); ctx.ellipse(0, 22, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
            if (star >= 2) {
                ctx.strokeStyle = star === 3 ? '#fbbf24' : '#cbd5e1';
                ctx.lineWidth = star === 3 ? 2.8 : 1.8;
                ctx.beginPath(); ctx.ellipse(0, 20, 23, 9, 0, 0, Math.PI * 2); ctx.stroke();
            }

            // Team base ring
            ctx.strokeStyle = team === 'player' ? '#38bdf8' : '#f43f5e';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(0, 20, 17, 6.5, 0, 0, Math.PI * 2); ctx.stroke();

            // Cloak / Body Torso
            ctx.fillStyle = hurt > 0 ? '#ffffff' : def.col;
            ctx.beginPath();
            ctx.moveTo(-12, 16); ctx.lineTo(-9, -4); ctx.lineTo(9, -4); ctx.lineTo(12, 16); ctx.closePath();
            ctx.fill();

            // Head & Role-Specific 2D Gear
            ctx.fillStyle = '#fde68a';
            ctx.beginPath(); ctx.arc(0, -10, 8.5, 0, Math.PI * 2); ctx.fill();

            if (def.role === 'shield' || def.role === 'paladin' || def.role === 'golem') {
                // Steel/Gold Helmet + Kite Shield
                ctx.fillStyle = def.role === 'paladin' ? '#facc15' : '#64748b';
                ctx.beginPath(); ctx.arc(0, -12, 9.5, Math.PI, 0); ctx.fill();
                ctx.fillStyle = '#0f172a'; ctx.fillRect(-6, -12, 12, 3);
                // Kite Shield
                ctx.fillStyle = def.col;
                ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(9, -4); ctx.lineTo(20, -2); ctx.lineTo(18, 13); ctx.lineTo(11, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
            } else if (def.role === 'mage' || def.role === 'healer') {
                // Wizard Pointed Hat or Cleric Halo + Glowing Staff
                if (def.role === 'mage') {
                    ctx.fillStyle = '#1e1b4b';
                    ctx.beginPath(); ctx.moveTo(-13, -14); ctx.lineTo(0, -30); ctx.lineTo(13, -14); ctx.closePath(); ctx.fill();
                } else {
                    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.ellipse(0, -22, 9, 3, 0, 0, Math.PI * 2); ctx.stroke();
                }
                // Staff
                ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(13, 16); ctx.lineTo(15, -16); ctx.stroke();
                ctx.fillStyle = def.col;
                ctx.beginPath(); ctx.arc(15, -18, 5, 0, Math.PI * 2); ctx.fill();
            } else if (def.role === 'bow' || def.role === 'sniper' || def.role === 'mech') {
                // Tactical Visor + Bow / Sniper Rifle
                ctx.fillStyle = '#0f172a'; ctx.fillRect(-7, -13, 14, 4);
                ctx.fillStyle = '#38bdf8'; ctx.fillRect(-5, -12, 10, 2);
                if (def.role === 'bow') {
                    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.4;
                    ctx.beginPath(); ctx.arc(11, 2, 11, -1.2, 1.2); ctx.stroke();
                } else {
                    ctx.fillStyle = '#334155'; ctx.fillRect(6, -2, 20, 5);
                    ctx.fillStyle = def.col; ctx.fillRect(16, -1, 10, 2.5);
                }
            } else {
                // Assassin Hood + Twin Daggers
                ctx.fillStyle = '#1e1b4b';
                ctx.beginPath(); ctx.arc(0, -11, 10, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
                ctx.fillStyle = '#f43f5e'; ctx.fillRect(-4, -12, 3, 2); ctx.fillRect(2, -12, 3, 2);
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-20, -6); ctx.moveTo(12, 4); ctx.lineTo(20, -6); ctx.stroke();
            }

            // Shield Aura Bubble
            if (shield > 0) {
                ctx.strokeStyle = 'rgba(96,165,250,0.85)'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
            }

            ctx.restore();

            // Bars & Stars (unscaled for crispness)
            const bw = 48;
            ctx.fillStyle = 'rgba(0,0,0,0.8)';
            ctx.fillRect(x - bw / 2, y - 40, bw, 6);
            ctx.fillStyle = team === 'player' ? '#34d399' : '#f43f5e';
            ctx.fillRect(x - bw / 2, y - 40, bw * Math.max(0, hpRatio), 6);
            // Mana bar
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(x - bw / 2, y - 33, bw, 3.5);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(x - bw / 2, y - 33, bw * Math.min(1, manaRatio), 3.5);

            // Stars & Name
            ctx.fillStyle = star === 3 ? '#fbbf24' : (star === 2 ? '#e2e8f0' : '#94a3b8');
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('★'.repeat(star), x, y - 44);

            // Equipped item dots
            if (items && items.length) {
                items.forEach((it, i) => {
                    ctx.fillStyle = it.col;
                    ctx.fillRect(x - 15 + i * 11, y + 25, 8, 8);
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
                    ctx.strokeRect(x - 15 + i * 11, y + 25, 8, 8);
                });
            }
        }

        function draw() {
            // Illustrated Arena Background
            const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.65);
            bg.addColorStop(0, '#162038');
            bg.addColorStop(1, '#070c18');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            // Outer Arena Stone Frame
            ctx.strokeStyle = 'rgba(56,189,248,0.28)';
            ctx.lineWidth = 3;
            ctx.strokeRect(GRID_X - 10, GRID_Y - 10, COLS * CELL_W + 20, ROWS * CELL_H + 20);

            // Tactical Grid Tiles
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const tx = GRID_X + c * CELL_W, ty = GRID_Y + r * CELL_H;
                    const isPlayer = r >= 2;
                    ctx.fillStyle = isPlayer
                        ? ((c + r) % 2 === 0 ? 'rgba(56,189,248,0.09)' : 'rgba(56,189,248,0.05)')
                        : ((c + r) % 2 === 0 ? 'rgba(244,63,94,0.08)' : 'rgba(244,63,94,0.04)');
                    ctx.fillRect(tx + 3, ty + 3, CELL_W - 6, CELL_H - 6);
                    ctx.strokeStyle = isPlayer ? 'rgba(56,189,248,0.22)' : 'rgba(244,63,94,0.18)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(tx + 3, ty + 3, CELL_W - 6, CELL_H - 6);

                    if (selBoard && selBoard.col === c && selBoard.row === r) {
                        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
                        ctx.strokeRect(tx + 4, ty + 4, CELL_W - 8, CELL_H - 8);
                    }
                }
            }

            // Center Battlefield Divider
            ctx.strokeStyle = 'rgba(248,250,252,0.2)';
            ctx.setLineDash([8, 8]);
            ctx.beginPath();
            ctx.moveTo(GRID_X, GRID_Y + 2 * CELL_H);
            ctx.lineTo(GRID_X + COLS * CELL_W, GRID_Y + 2 * CELL_H);
            ctx.stroke();
            ctx.setLineDash([]);

            // Top Banner
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 14px "Space Grotesk", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('TUR ' + round + '/12  •  ' + (phase === 'prep' ? 'HAZIRLIK AŞAMASI' : 'SAVAŞ DEVAM EDİYOR'), GRID_X, 34);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#38bdf8';
            ctx.fillText('ARENA: ' + board.length + '/' + level + ' ŞAMPİYON', GRID_X + COLS * CELL_W, 34);

            // Units
            if (phase === 'prep') {
                board.forEach(u => {
                    const p = tileCenter(u.col, u.row);
                    drawChamp2D(p.x, p.y, u.def, u.star, 'player', 1, 0.25, 0, u.items, 0, 0, false);
                });
            } else {
                actors.filter(a => a.hp > 0).forEach(a => {
                    drawChamp2D(a.x, a.y, a.def, a.star, a.team, a.hp / a.maxHp, a.mana / a.maxMana, a.shield, a.items, a.lunge, a.hurt, a.isBoss);
                });
            }

            // Projectiles, FX, Floats
            projs.forEach(p => {
                ctx.fillStyle = p.col;
                ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
            });
            fx.forEach(f => {
                ctx.globalAlpha = Math.max(0, f.life);
                ctx.fillStyle = f.col;
                ctx.beginPath(); ctx.arc(f.x, f.y, f.sz, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
            floats.forEach(f => {
                ctx.globalAlpha = Math.max(0, f.life);
                ctx.fillStyle = f.col;
                ctx.font = 'bold 12px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(f.txt, f.x, f.y);
            });
            ctx.globalAlpha = 1;
        }

        function onCanvasClick(e) {
            if (phase !== 'prep' || over) return;
            const rect = canvas.getBoundingClientRect();
            const cx = (e.clientX - rect.left) * (W / rect.width);
            const cy = (e.clientY - rect.top) * (H / rect.height);
            const col = Math.floor((cx - GRID_X) / CELL_W);
            const row = Math.floor((cy - GRID_Y) / CELL_H);
            if (col < 0 || col >= COLS || row < 2 || row >= ROWS) return;

            const existing = board.find(u => u.col === col && u.row === row);

            // Equip selected item onto champion
            if (selItemIdx >= 0 && existing) {
                if (existing.items.length >= 3) { statusMsg = existing.def.name + ' en fazla 3 eşya taşıyabilir!'; renderDock(); return; }
                const it = bag.splice(selItemIdx, 1)[0];
                existing.items.push(it);
                selItemIdx = -1;
                if (SFX().bonus) SFX().bonus();
                statusMsg = it.name + ' -> ' + existing.def.name + ' kuşandı!';
                renderDock();
                return;
            }

            // Move from bench
            if (selBench >= 0) {
                const bu = bench[selBench];
                if (existing) {
                    bench[selBench] = existing;
                    board = board.filter(b => b !== existing);
                    bu.col = col; bu.row = row; board.push(bu);
                } else if (board.length < level) {
                    bench.splice(selBench, 1);
                    bu.col = col; bu.row = row; board.push(bu);
                } else {
                    statusMsg = 'Arena limiti (' + level + ') dolu! Önce Seviye Atla veya bir şampiyonu sat.';
                }
                selBench = -1;
                renderDock();
                return;
            }

            // Move on board
            if (selBoard) {
                if (existing && existing !== selBoard) {
                    const tc = selBoard.col, tr = selBoard.row;
                    selBoard.col = col; selBoard.row = row;
                    existing.col = tc; existing.row = tr;
                } else if (!existing) {
                    selBoard.col = col; selBoard.row = row;
                }
                selBoard = null;
                renderDock();
                return;
            }

            if (existing) { selBoard = existing; statusMsg = existing.def.name + ' seçildi (Başka kareye taşı veya Sat).'; renderDock(); }
        }

        function pushHud() {
            const best = (window.ArcadeEngine && window.ArcadeEngine.saveBest) ? window.ArcadeEngine.saveBest('5', score) : score;
            if (window.ArcadeEngine && window.ArcadeEngine.emitHud) {
                window.ArcadeEngine.emitHud({
                    score, best,
                    extra1Label: 'ALTIN / CAN',
                    extra1Val: gold + 'g • ♥' + hp,
                    extra2Label: 'TUR / SEVİYE',
                    extra2Val: round + '/12 • Lv' + level,
                    paused, over,
                    overText: 'Skor: ' + score + ' • Tur ' + round + '/12'
                });
            }
        }

        function renderDock() {
            const tr = calcTraits(board);
            const traitDefs = [
                { k: 'Kalkan', need: 2, info: '2+: Kalkan' },
                { k: 'Nişancı', need: 2, info: '2+: +Hız' },
                { k: 'Büyücü', need: 2, info: '2+: +AP' },
                { k: 'Suikastçı', need: 1, info: 'Arka Saf +Kritik' },
                { k: 'Destek', need: 1, info: 'Takım Şifası' }
            ];
            const traitsHtml = traitDefs.map(t => {
                const cnt = tr[t.k] || 0;
                return `<span class="st-pill ${cnt >= t.need ? 'st-pill-on' : ''}">${t.k} (${cnt}) • ${t.info}</span>`;
            }).join('');

            const bagHtml = bag.length ? bag.map((it, i) => `
                <button type="button" class="st-pill ${selItemIdx === i ? 'st-pill-on' : ''}" data-item="${i}" style="border-color:${it.col};color:${it.col};">${it.name} (${it.short})</button>
            `).join('') : '<span style="font-size:0.75rem;color:#64748b;">Her 2 turda yeni eşya düşer.</span>';

            const benchHtml = Array.from({ length: 6 }).map((_, i) => {
                const u = bench[i];
                return u
                    ? `<button type="button" class="st-slot ${selBench === i ? 'sel' : ''}" data-bench="${i}" style="border-top:2px solid ${u.def.col};"><strong>${u.def.name}</strong><small>${'★'.repeat(u.star)} • ${u.def.trait}</small></button>`
                    : `<div class="st-slot" style="opacity:0.35;">Boş</div>`;
            }).join('');

            const shopHtml = shop.map((c, i) => c
                ? `<button type="button" class="st-shop-card" data-buy="${i}" style="border-top:3px solid ${c.col};">
                        <div style="display:flex;justify-content:space-between;width:100%;font-size:0.78rem;"><strong>${c.name}</strong><span class="mono" style="color:#fbbf24;">${c.cost}g</span></div>
                        <small style="color:${c.col};font-size:0.68rem;">${c.trait} • ${c.spell}</small>
                   </button>`
                : `<div class="st-shop-card sold">ALINDI</div>`
            ).join('');

            dockEl.innerHTML = `
                <div class="st-bar">
                    <div class="st-note">${statusMsg}</div>
                    <div style="display:flex;gap:7px;flex-wrap:wrap;">
                        <button type="button" class="st-btn" id="tftRollBtn" ${phase !== 'prep' ? 'disabled' : ''}>Yenile (2g)</button>
                        <button type="button" class="st-btn" id="tftXpBtn" ${phase !== 'prep' || level >= 7 ? 'disabled' : ''}>XP Al (4g • Lv${level})</button>
                        ${selBoard ? `<button type="button" class="st-btn st-btn-warn" id="tftSellBtn">Seçiliyi Sat (+${selBoard.def.cost * selBoard.star}g)</button>` : ''}
                        <button type="button" class="st-btn st-btn-go" id="tftFightBtn" ${phase !== 'prep' ? 'disabled' : ''}>Savaşı Başlat (Tur ${round})</button>
                    </div>
                </div>
                <div class="st-sub">AKTİF SİNERJİLER</div>
                <div class="st-traits">${traitsHtml}</div>
                <div class="st-sub">EŞYA ÇANTASI (EŞYAYI SEÇ → ARENADAKİ ŞAMPİYONA TIKLA)</div>
                <div class="st-traits">${bagHtml}</div>
                <div class="st-sub">YEDEK KULÜBESİ (6)</div>
                <div class="st-bench">${benchHtml}</div>
                <div class="st-sub">ŞAMPİYON MAĞAZASI (3 AYNI ŞAMPİYON = OTOMATİK ★★ / ★★★)</div>
                <div class="st-shop">${shopHtml}</div>
            `;

            dockEl.querySelector('#tftRollBtn').onclick = () => rollShop(false);
            dockEl.querySelector('#tftXpBtn').onclick = buyXp;
            dockEl.querySelector('#tftFightBtn').onclick = startCombat;
            const sellBtn = dockEl.querySelector('#tftSellBtn');
            if (sellBtn) sellBtn.onclick = () => {
                if (!selBoard) return;
                gold += selBoard.def.cost * selBoard.star;
                if (selBoard.items && selBoard.items.length) bag.push(...selBoard.items);
                board = board.filter(b => b !== selBoard);
                selBoard = null;
                renderDock(); pushHud();
            };
            dockEl.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buyShop(parseInt(b.dataset.buy, 10)));
            dockEl.querySelectorAll('[data-bench]').forEach(b => b.onclick = () => { selBench = parseInt(b.dataset.bench, 10); selItemIdx = -1; selBoard = null; renderDock(); });
            dockEl.querySelectorAll('[data-item]').forEach(b => b.onclick = () => { selItemIdx = parseInt(b.dataset.item, 10); selBench = -1; statusMsg = 'Eşya seçildi! Arenadaki bir şampiyona tıkla.'; renderDock(); });
        }

        function reset() {
            round = 1; hp = 100; gold = 14; level = 3; xp = 0; score = 0;
            phase = 'prep'; paused = false; over = false;
            board = []; bench = []; bag = [ITEMS[0], ITEMS[1]];
            selBench = -1; selBoard = null; selItemIdx = -1;
            rollShop(true);
            renderDock(); pushHud();
        }

        canvas.addEventListener('click', onCanvasClick);
        function loop(ts) {
            const dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000);
            lastTs = ts;
            update(dt);
            draw();
            rafId = requestAnimationFrame(loop);
        }

        reset();
        rafId = requestAnimationFrame(loop);

        return {
            stop() { cancelAnimationFrame(rafId); canvas.removeEventListener('click', onCanvasClick); },
            input(act) {
                if (act === 'pause' && !over) { paused = !paused; pushHud(); }
                if (act === 'restart') reset();
            }
        };
    }

    if (window.ArcadeEngine && window.ArcadeEngine.registerStrategy) {
        window.ArcadeEngine.registerStrategy({
            id: '5',
            loginCode: 'Oyun5',
            tag: '2D TFT OTO-SAVAŞ • SİNERJİ & EŞYA',
            title: 'Siber Arena 2D (TFT Oto-Savaş)',
            desc: 'Özel çizim 12 farklı 2D şampiyon, 5 sinerji, ★★/★★★ evrimi, eşya kuşanma sistemi, arka safa sıçrayan suikastçılar ve 12 turluk Boss mücadelesi!',
            controls: 'Mağazadan şampiyon al • Arenaya yerleştir • Eşya kuşan ve Savaşı Başlat',
            accent: '#a855f7',
            factory: createTFT2D
        });
    }
})();
