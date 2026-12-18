/* ============================================================================
   GELİŞMİŞ STRATEJİ OYUN MOTORU (OYUN 5, OYUN 6, OYUN 7)
   Oyun 5: Siber Arena: Oto-Savaş (TFT Tarzı Auto-Battler)
   Oyun 6: Kule Savunma: 8 Haritalı Kampanya (8-Stage Tower Defense)
   Oyun 7: Gölge Düellosu (Taktik Kart & Deste Kurma Stratejisi)
   ============================================================================ */
(function () {
    'use strict';

    function getBest(key) {
        try { return parseInt(localStorage.getItem('as_arcade_best_' + key) || '0', 10) || 0; } catch (e) { return 0; }
    }
    function saveBest(key, score) {
        const prev = getBest(key);
        if (score > prev) {
            try { localStorage.setItem('as_arcade_best_' + key, String(score)); } catch (e) {}
            return score;
        }
        return prev;
    }

    // Lightweight shared synth tone
    let sCtx = null;
    function beep(freq, dur, type, vol) {
        if (window.ArcadeEngine && !window.ArcadeEngine.isSoundOn()) return;
        try {
            if (!sCtx) { const C = window.AudioContext || window.webkitAudioContext; if (C) sCtx = new C(); }
            if (!sCtx) return;
            if (sCtx.state === 'suspended') sCtx.resume().catch(() => {});
            const o = sCtx.createOscillator(), g = sCtx.createGain();
            o.type = type || 'triangle';
            o.frequency.setValueAtTime(freq, sCtx.currentTime);
            g.gain.setValueAtTime(vol || 0.08, sCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, sCtx.currentTime + dur);
            o.connect(g); g.connect(sCtx.destination);
            o.start(); o.stop(sCtx.currentTime + dur);
        } catch (e) {}
    }

    // ========================================================================
    // GAME 5: SİBER ARENA: OTO-SAVAŞ (TFT TARZI AUTO-BATTLER)
    // ========================================================================
    function createTftGame(canvas, dockEl, onHud) {
        const ctx = canvas.getContext('2d');
        const COLS = 5, ROWS = 4, CW = 112, CH = 96;
        canvas.width = COLS * CW;   // 560
        canvas.height = ROWS * CH;  // 384

        const UNITS = [
            { id: 'titan',  name: 'Demir Kalkan', cost: 1, trait: 'Kalkan',    hp: 340, atk: 24, rng: 1.4, spd: 1.0, color: '#38bdf8', skill: 'Zırh Darbesi' },
            { id: 'sniper', name: 'Lazer Keskin', cost: 1, trait: 'Nişancı',   hp: 210, atk: 34, rng: 4.5, spd: 1.15, color: '#34d399', skill: 'Delici Atış' },
            { id: 'spark',  name: 'Plazma Büyücü',cost: 2, trait: 'Büyücü',    hp: 230, atk: 28, rng: 3.6, spd: 1.0, color: '#a855f7', skill: 'Plazma Alanı' },
            { id: 'shade',  name: 'Gölge Bıçak',  cost: 2, trait: 'Suikastçı', hp: 250, atk: 38, rng: 1.4, spd: 1.25, color: '#f43f5e', skill: 'Kritik Sıçrama' },
            { id: 'aegis',  name: 'Kuvars Muhafız',cost: 2,trait: 'Kalkan',    hp: 460, atk: 28, rng: 1.4, spd: 0.95, color: '#0ea5e9', skill: 'Takım Kalkanı' },
            { id: 'volt',   name: 'Volt Okçu',    cost: 3, trait: 'Nişancı',   hp: 270, atk: 46, rng: 4.8, spd: 1.25, color: '#10b981', skill: 'Çift Yıldırım' },
            { id: 'nova',   name: 'Süpernova',    cost: 3, trait: 'Büyücü',    hp: 290, atk: 42, rng: 3.8, spd: 1.05, color: '#c084fc', skill: 'Süpernova AoE' },
            { id: 'reaper', name: 'Siber Kabus',  cost: 3, trait: 'Suikastçı', hp: 320, atk: 54, rng: 1.5, spd: 1.35, color: '#fb7185', skill: 'Gölge İnfaz' }
        ];

        let playerHp = 100, gold = 10, level = 3, round = 1, score = 0;
        let phase = 'prep'; // 'prep' | 'combat' | 'over' | 'win'
        let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null)); // rows 2,3 = player
        let bench = Array(6).fill(null);
        let shop = [];
        let selected = null; // { loc: 'bench'|'board', i, r, c }
        let combatUnits = [], projectiles = [], floatTexts = [];
        let uidSeq = 1, rafId = 0, lastTs = 0, combatTickAcc = 0, statusNote = 'Kahraman al, alt 2 sıraya diz ve Savaşı Başlat!';

        function mkUnit(tplId, star) {
            const t = UNITS.find(u => u.id === tplId);
            const mult = star === 3 ? 3.1 : (star === 2 ? 1.8 : 1);
            return {
                uid: uidSeq++, id: t.id, name: t.name, cost: t.cost, trait: t.trait, star: star || 1,
                maxHp: Math.round(t.hp * mult), atk: Math.round(t.atk * mult),
                rng: t.rng, spd: t.spd, color: t.color, skill: t.skill
            };
        }

        function rollShop(free) {
            if (phase !== 'prep') return;
            if (!free) {
                if (gold < 2) { statusNote = 'Mağaza yenilemek için 2 Altın gerekir!'; renderDock(); return; }
                gold -= 2;
            }
            shop = [];
            for (let i = 0; i < 5; i++) {
                const pool = UNITS.filter(u => u.cost <= (round >= 4 ? 3 : 2));
                shop.push(pool[Math.floor(Math.random() * pool.length)]);
            }
            beep(460, 0.06, 'sine', 0.07);
            updateHud();
            renderDock();
        }

        function countBoardUnits() {
            let n = 0;
            for (let r = 2; r < 4; r++) for (let c = 0; c < COLS; c++) if (board[r][c]) n++;
            return n;
        }

        function computeTraits() {
            const uniqueById = new Map();
            for (let r = 2; r < 4; r++) {
                for (let c = 0; c < COLS; c++) {
                    const u = board[r][c];
                    if (u && !uniqueById.has(u.id)) uniqueById.set(u.id, u.trait);
                }
            }
            const counts = { Kalkan: 0, Nişancı: 0, Büyücü: 0, Suikastçı: 0 };
            uniqueById.forEach(tr => { counts[tr] = (counts[tr] || 0) + 1; });
            return counts;
        }

        function checkAutoStarUp() {
            let merged = true;
            while (merged) {
                merged = false;
                const all = [];
                for (let r = 2; r < 4; r++) for (let c = 0; c < COLS; c++) if (board[r][c]) all.push({ loc: 'board', r, c, u: board[r][c] });
                for (let i = 0; i < bench.length; i++) if (bench[i]) all.push({ loc: 'bench', i, u: bench[i] });

                const groups = {};
                all.forEach(item => {
                    if (item.u.star >= 3) return;
                    const k = item.u.id + '_' + item.u.star;
                    if (!groups[k]) groups[k] = [];
                    groups[k].push(item);
                });

                for (const k in groups) {
                    if (groups[k].length >= 3) {
                        const three = groups[k].slice(0, 3);
                        const keeper = three[0];
                        const upgraded = mkUnit(keeper.u.id, keeper.u.star + 1);
                        if (keeper.loc === 'board') board[keeper.r][keeper.c] = upgraded;
                        else bench[keeper.i] = upgraded;
                        for (let j = 1; j < 3; j++) {
                            if (three[j].loc === 'board') board[three[j].r][three[j].c] = null;
                            else bench[three[j].i] = null;
                        }
                        statusNote = `★ YILDIZ YÜKSELTME! ${upgraded.name} artık ${'★'.repeat(upgraded.star)} oldu!`;
                        beep(660, 0.1, 'triangle', 0.11);
                        setTimeout(() => beep(990, 0.14, 'triangle', 0.11), 80);
                        merged = true;
                        break;
                    }
                }
            }
        }

        function buyShop(idx) {
            if (phase !== 'prep') return;
            const tpl = shop[idx];
            if (!tpl) return;
            if (gold < tpl.cost) { statusNote = 'Yetersiz altın!'; renderDock(); return; }
            const emptyBench = bench.findIndex(x => x === null);
            if (emptyBench === -1 && countBoardUnits() >= level) {
                statusNote = 'Kulübe dolu! Birim sat veya seviye atla.';
                renderDock();
                return;
            }
            gold -= tpl.cost;
            shop[idx] = null;
            const u = mkUnit(tpl.id, 1);
            if (emptyBench !== -1) bench[emptyBench] = u;
            else {
                outer: for (let r = 2; r < 4; r++) for (let c = 0; c < COLS; c++) if (!board[r][c]) { board[r][c] = u; break outer; }
            }
            beep(520, 0.06, 'triangle', 0.09);
            checkAutoStarUp();
            updateHud();
            renderDock();
        }

        function buyLevel() {
            if (phase !== 'prep') return;
            if (level >= 6) { statusNote = 'Maksimum birim limiti (6) doldu!'; renderDock(); return; }
            if (gold < 4) { statusNote = 'Seviye atlamak için 4 Altın gerekir!'; renderDock(); return; }
            gold -= 4;
            level++;
            statusNote = `Seviye ${level}! Artık sahaya ${level} kahraman dizebilirsin.`;
            beep(720, 0.11, 'sine', 0.1);
            updateHud();
            renderDock();
        }

        function sellSelected() {
            if (phase !== 'prep' || !selected) return;
            let u = null;
            if (selected.loc === 'bench') { u = bench[selected.i]; bench[selected.i] = null; }
            else { u = board[selected.r][selected.c]; board[selected.r][selected.c] = null; }
            if (u) {
                const refund = Math.max(1, u.cost * (u.star === 3 ? 5 : (u.star === 2 ? 2 : 1)));
                gold += refund;
                statusNote = `${u.name} satıldı (+${refund} Altın).`;
                beep(380, 0.07, 'sine', 0.08);
            }
            selected = null;
            updateHud();
            renderDock();
        }

        function startCombat() {
            if (phase !== 'prep') return;
            if (countBoardUnits() === 0) {
                // Auto-deploy from bench if player forgot
                for (let i = 0; i < bench.length && countBoardUnits() < level; i++) {
                    if (bench[i]) {
                        outer: for (let r = 2; r < 4; r++) for (let c = 0; c < COLS; c++) if (!board[r][c]) { board[r][c] = bench[i]; bench[i] = null; break outer; }
                    }
                }
            }
            if (countBoardUnits() === 0) { statusNote = 'Savaşmak için en az 1 kahraman almalısın!'; renderDock(); return; }

            selected = null;
            phase = 'combat';
            combatUnits = [];
            projectiles = [];
            floatTexts = [];
            const traits = computeTraits();

            // Spawn player team
            for (let r = 2; r < 4; r++) {
                for (let c = 0; c < COLS; c++) {
                    const u = board[r][c];
                    if (!u) continue;
                    const armor = traits.Kalkan >= 4 ? 0.45 : (traits.Kalkan >= 2 ? 0.22 : 0);
                    const spdMult = traits['Nişancı'] >= 4 ? 1.55 : (traits['Nişancı'] >= 2 ? 1.25 : 1);
                    const apMult = traits['Büyücü'] >= 4 ? 1.75 : (traits['Büyücü'] >= 2 ? 1.35 : 1);
                    const critCh = traits['Suikastçı'] >= 4 ? 0.55 : (traits['Suikastçı'] >= 2 ? 0.28 : 0.05);
                    combatUnits.push({
                        team: 'player', name: u.name, star: u.star, trait: u.trait, color: u.color,
                        x: c * CW + CW / 2, y: r * CH + CH / 2,
                        hp: u.maxHp, maxHp: u.maxHp, mana: 0, maxMana: 100,
                        atk: u.atk, rng: u.rng * 95, spd: u.spd * spdMult, armor, apMult, critCh, atkCd: 0
                    });
                }
            }

            // Spawn enemy wave for current round (1..10)
            const enemyCount = Math.min(6, 1 + Math.ceil(round * 0.6));
            const isBossRound = (round === 5 || round === 10);
            for (let i = 0; i < enemyCount; i++) {
                const tpl = UNITS[(round + i * 2) % UNITS.length];
                const star = round >= 8 ? 2 : 1;
                const scale = 0.78 + round * 0.16;
                const isBoss = isBossRound && i === 0;
                const hp = Math.round(tpl.hp * scale * (isBoss ? 2.4 : 1));
                const atk = Math.round(tpl.atk * scale * (isBoss ? 1.5 : 1));
                const r = i < 3 ? 1 : 0;
                const c = (i % 5);
                combatUnits.push({
                    team: 'enemy', name: isBoss ? (round === 10 ? 'Kıyamet Titanı' : 'Bölüm Boss') : tpl.name,
                    star: isBoss ? 3 : star, trait: tpl.trait, color: isBoss ? '#fbbf24' : '#ef4444',
                    x: c * CW + CW / 2, y: r * CH + CH / 2,
                    hp, maxHp: hp, mana: 0, maxMana: 100,
                    atk, rng: tpl.rng * 90, spd: tpl.spd, armor: isBoss ? 0.25 : 0.05, apMult: 1.2, critCh: 0.1, atkCd: 0
                });
            }

            statusNote = `Tur ${round} / 10 Savaşı Başladı!`;
            beep(340, 0.1, 'sawtooth', 0.09);
            updateHud();
            renderDock();
        }

        function stepCombat(dt) {
            const players = combatUnits.filter(u => u.team === 'player' && u.hp > 0);
            const enemies = combatUnits.filter(u => u.team === 'enemy' && u.hp > 0);

            if (!enemies.length || !players.length) {
                const won = enemies.length === 0;
                if (won) {
                    const interest = Math.min(5, Math.floor(gold / 10));
                    const reward = 5 + Math.min(4, round) + interest;
                    gold += reward;
                    score += 100 * round + players.length * 25;
                    if (round >= 10) {
                        phase = 'win';
                        score += 1000;
                        statusNote = 'ZAFER! 10 Turu ve Kıyamet Titanını Yendin!';
                        beep(880, 0.25, 'triangle', 0.12);
                    } else {
                        round++;
                        phase = 'prep';
                        statusNote = `Tur Kazanıldı! +${reward} Altın (Faiz: +${interest}). Yeni tur için güçlen!`;
                        rollShop(true);
                        beep(660, 0.14, 'triangle', 0.1);
                    }
                } else {
                    const dmg = 10 + enemies.length * 6;
                    playerHp = Math.max(0, playerHp - dmg);
                    const interest = Math.min(5, Math.floor(gold / 10));
                    gold += 5 + interest;
                    if (playerHp <= 0) {
                        phase = 'over';
                        statusNote = `Mağlubiyet! Tur ${round}'de elendin.`;
                        beep(150, 0.3, 'sawtooth', 0.11);
                    } else {
                        round++;
                        phase = 'prep';
                        statusNote = `Tur Kaybedildi (−${dmg} Can). +${5 + interest} Altın ile kadronu güncelle!`;
                        rollShop(true);
                    }
                }
                updateHud();
                renderDock();
                return;
            }

            combatUnits.forEach(u => {
                if (u.hp <= 0) return;
                const foes = u.team === 'player' ? enemies : players;
                // Find nearest target
                let target = null, bestD = 1e9;
                foes.forEach(f => {
                    const d = Math.hypot(f.x - u.x, f.y - u.y);
                    if (d < bestD) { bestD = d; target = f; }
                });
                if (!target) return;

                if (bestD > u.rng) {
                    const spdPx = 78 * dt;
                    u.x += ((target.x - u.x) / bestD) * spdPx;
                    u.y += ((target.y - u.y) / bestD) * spdPx;
                } else {
                    u.atkCd -= dt * u.spd;
                    if (u.atkCd <= 0) {
                        u.atkCd = 0.85;
                        u.mana += 28;
                        let dmg = u.atk;
                        let isSkill = false;
                        if (u.mana >= u.maxMana) {
                            u.mana = 0;
                            dmg = Math.round(u.atk * 2.1 * u.apMult);
                            isSkill = true;
                            floatTexts.push({ x: u.x, y: u.y - 26, txt: 'YETENEK!', color: '#fbbf24', life: 0.9 });
                            beep(560, 0.07, 'triangle', 0.06);
                        }
                        if (Math.random() < u.critCh) {
                            dmg = Math.round(dmg * 1.85);
                            floatTexts.push({ x: target.x, y: target.y - 30, txt: 'KRİTİK!', color: '#fb7185', life: 0.7 });
                        }
                        const finalDmg = Math.max(4, Math.round(dmg * (1 - target.armor)));
                        target.hp -= finalDmg;
                        floatTexts.push({ x: target.x + (Math.random() - 0.5) * 16, y: target.y - 16, txt: '-' + finalDmg, color: isSkill ? '#fbbf24' : '#f8fafc', life: 0.75 });
                        projectiles.push({ x: u.x, y: u.y, tx: target.x, ty: target.y, color: isSkill ? '#fbbf24' : u.color, life: 0.22 });
                    }
                }
            });
        }

        function draw() {
            ctx.fillStyle = '#070c18';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw 4x5 Tactical Grid
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const isPlayerZone = r >= 2;
                    ctx.fillStyle = isPlayerZone ? 'rgba(56, 189, 248, 0.07)' : 'rgba(239, 68, 68, 0.06)';
                    ctx.fillRect(c * CW + 4, r * CH + 4, CW - 8, CH - 8);
                    ctx.strokeStyle = (selected && selected.loc === 'board' && selected.r === r && selected.c === c)
                        ? '#fbbf24' : (isPlayerZone ? 'rgba(56, 189, 248, 0.24)' : 'rgba(239, 68, 68, 0.2)');
                    ctx.lineWidth = (selected && selected.loc === 'board' && selected.r === r && selected.c === c) ? 2.5 : 1;
                    ctx.strokeRect(c * CW + 4, r * CH + 4, CW - 8, CH - 8);
                }
            }

            // Center divider line
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
            ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(0, 2 * CH); ctx.lineTo(canvas.width, 2 * CH); ctx.stroke();
            ctx.setLineDash([]);

            if (phase === 'prep') {
                // Draw static player units on board
                for (let r = 2; r < 4; r++) {
                    for (let c = 0; c < COLS; c++) {
                        const u = board[r][c];
                        if (!u) continue;
                        drawUnitToken(c * CW + CW / 2, r * CH + CH / 2, u.name, u.star, u.color, 1, 0, true);
                    }
                }
                ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
                ctx.font = '700 12px JetBrains Mono, monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`DÜŞMAN BÖLGESİ — TUR ${round} / 10 (${round === 5 || round === 10 ? 'BOSS TURU!' : 'HAZIRLIK'})`, canvas.width / 2, CH);
            } else {
                // Draw live combat projectiles & units
                projectiles.forEach(p => {
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.tx, p.ty); ctx.stroke();
                });
                combatUnits.forEach(u => {
                    if (u.hp <= 0) return;
                    drawUnitToken(u.x, u.y, u.name, u.star, u.color, Math.max(0, u.hp / u.maxHp), u.mana / u.maxMana, u.team === 'player');
                });
                floatTexts.forEach(f => {
                    ctx.globalAlpha = Math.max(0, f.life);
                    ctx.fillStyle = f.color;
                    ctx.font = '800 13px JetBrains Mono, monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText(f.txt, f.x, f.y);
                    ctx.globalAlpha = 1;
                });
            }
        }

        function drawUnitToken(x, y, name, star, color, hpPct, manaPct, isPlayer) {
            ctx.fillStyle = color;
            ctx.shadowColor = color; ctx.shadowBlur = star > 1 ? 14 : 6;
            ctx.beginPath(); ctx.arc(x, y, 22 + star * 2, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = isPlayer ? '#ffffff' : '#090b10';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Stars
            ctx.fillStyle = '#fbbf24';
            ctx.font = '700 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('★'.repeat(star), x, y - 27);

            // Short label
            ctx.fillStyle = '#050914';
            ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
            ctx.fillText(name.split(' ')[0].slice(0, 6), x, y + 3);

            // HP bar + Mana bar
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(x - 24, y + 26, 48, 6);
            ctx.fillStyle = isPlayer ? '#34d399' : '#ef4444';
            ctx.fillRect(x - 24, y + 26, 48 * hpPct, 6);
            if (manaPct > 0) {
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(x - 24, y + 33, 48 * Math.min(1, manaPct), 3);
            }
        }

        function onCanvasClick(e) {
            if (phase !== 'prep') return;
            const rect = canvas.getBoundingClientRect();
            const c = Math.floor((((e.clientX - rect.left) / rect.width) * canvas.width) / CW);
            const r = Math.floor((((e.clientY - rect.top) / rect.height) * canvas.height) / CH);
            if (r < 2 || r >= ROWS || c < 0 || c >= COLS) return;

            if (!selected) {
                if (board[r][c]) { selected = { loc: 'board', r, c }; statusNote = `${board[r][c].name} seçildi — başka bir kareye tıkla veya Sat.`; renderDock(); }
                return;
            }
            if (selected.loc === 'board' && selected.r === r && selected.c === c) { selected = null; renderDock(); return; }

            if (selected.loc === 'bench') {
                const u = bench[selected.i];
                const existing = board[r][c];
                if (!existing && countBoardUnits() >= level) {
                    statusNote = `Sahada en fazla ${level} birim olabilir! Önce Seviye Atla (4 Altın).`;
                    selected = null; renderDock(); return;
                }
                board[r][c] = u;
                bench[selected.i] = existing;
            } else {
                const tmp = board[r][c];
                board[r][c] = board[selected.r][selected.c];
                board[selected.r][selected.c] = tmp;
            }
            selected = null;
            beep(420, 0.05, 'sine', 0.07);
            updateHud();
            renderDock();
        }
        canvas.addEventListener('click', onCanvasClick);

        function updateHud() {
            const best = saveBest('5', score);
            onHud({
                score, best,
                extra1Label: 'CAN / ALTIN', extra1Val: `${playerHp} HP • ${gold}G`,
                extra2Label: 'TUR / LİMİT', extra2Val: `Tur ${round}/10 • ${countBoardUnits()}/${level} Birim`,
                paused: false,
                over: phase === 'over' || phase === 'win',
                overText: statusNote + ' • Skor: ' + score
            });
        }

        function renderDock() {
            const tr = computeTraits();
            const traitHtml = Object.keys(tr).map(k => {
                const cnt = tr[k];
                const active = cnt >= 2;
                return `<span class="st-pill ${active ? 'st-pill-on' : ''}">${k}: ${cnt}/2${cnt >= 4 ? ' (MAX!)' : ''}</span>`;
            }).join('');

            const benchHtml = bench.map((u, i) => {
                const sel = selected && selected.loc === 'bench' && selected.i === i;
                return `<button type="button" class="st-slot ${sel ? 'sel' : ''}" data-bench="${i}">
                    ${u ? `<b style="color:${u.color};">${'★'.repeat(u.star)} ${u.name.split(' ')[0]}</b><small>${u.trait}</small>` : '<span style="opacity:0.35;">Boş</span>'}
                </button>`;
            }).join('');

            const shopHtml = shop.map((u, i) => {
                if (!u) return `<div class="st-shop-card sold">ALINDI</div>`;
                return `<button type="button" class="st-shop-card" data-buy="${i}" style="border-top:3px solid ${u.color};">
                    <div style="display:flex; justify-content:space-between; width:100%; font-size:0.7rem;"><span>${u.trait}</span><b style="color:#fbbf24;">${u.cost}G</b></div>
                    <strong style="font-size:0.82rem; color:#f8fafc;">${u.name}</strong>
                    <small style="font-size:0.68rem; color:#94a3b8;">HP:${u.hp} • ATK:${u.atk}</small>
                </button>`;
            }).join('');

            dockEl.innerHTML = `
                <div class="st-bar">
                    <div class="st-note">${statusNote}</div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="st-btn st-btn-go" id="tftFightBtn" ${phase !== 'prep' ? 'disabled' : ''}>⚔ Savaşı Başlat (Tur ${round})</button>
                        <button type="button" class="st-btn" id="tftRollBtn" ${phase !== 'prep' ? 'disabled' : ''}>Yenile (2G)</button>
                        <button type="button" class="st-btn" id="tftLvlBtn" ${phase !== 'prep' ? 'disabled' : ''}>Seviye +1 (4G)</button>
                        <button type="button" class="st-btn st-btn-warn" id="tftSellBtn" ${!selected || phase !== 'prep' ? 'disabled' : ''}>Seçiliyi Sat</button>
                    </div>
                </div>
                <div class="st-traits">${traitHtml}</div>
                <div class="st-sub">YEDEK KULÜBESİ (Tıkla -> Alt 2 Sıraya Yerleştir)</div>
                <div class="st-bench">${benchHtml}</div>
                <div class="st-sub">MAĞAZA (Aynı 3 Kahraman = Otomatik ★★ Yıldız!)</div>
                <div class="st-shop">${shopHtml}</div>
            `;

            dockEl.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => buyShop(Number(b.dataset.buy))));
            dockEl.querySelectorAll('[data-bench]').forEach(b => b.addEventListener('click', () => {
                if (phase !== 'prep') return;
                const idx = Number(b.dataset.bench);
                if (!selected) {
                    if (bench[idx]) { selected = { loc: 'bench', i: idx }; statusNote = `${bench[idx].name} seçildi — sahadaki mavi bir kareye tıkla!`; renderDock(); }
                } else if (selected.loc === 'bench' && selected.i === idx) {
                    selected = null; renderDock();
                } else if (selected.loc === 'bench') {
                    const tmp = bench[idx]; bench[idx] = bench[selected.i]; bench[selected.i] = tmp; selected = null; renderDock();
                } else {
                    const tmp = bench[idx]; bench[idx] = board[selected.r][selected.c]; board[selected.r][selected.c] = tmp; selected = null; updateHud(); renderDock();
                }
            }));
            const fb = document.getElementById('tftFightBtn'); if (fb) fb.addEventListener('click', startCombat);
            const rb = document.getElementById('tftRollBtn');  if (rb) rb.addEventListener('click', () => rollShop(false));
            const lb = document.getElementById('tftLvlBtn');   if (lb) lb.addEventListener('click', buyLevel);
            const sb = document.getElementById('tftSellBtn');  if (sb) sb.addEventListener('click', sellSelected);
        }

        function reset() {
            playerHp = 100; gold = 10; level = 3; round = 1; score = 0; phase = 'prep'; selected = null;
            board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
            bench = Array(6).fill(null);
            // Starter champion on board so player can immediately play or buy more
            board[3][2] = mkUnit('titan', 1);
            statusNote = 'Hazır! Mağazadan kahraman al, mavi alana diz ve Savaşı Başlat!';
            rollShop(true);
            updateHud();
            renderDock();
        }

        function loop(ts) {
            const dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000);
            lastTs = ts;
            if (phase === 'combat') {
                stepCombat(dt);
                for (let i = projectiles.length - 1; i >= 0; i--) { projectiles[i].life -= dt; if (projectiles[i].life <= 0) projectiles.splice(i, 1); }
                for (let i = floatTexts.length - 1; i >= 0; i--) { floatTexts[i].y -= 28 * dt; floatTexts[i].life -= dt; if (floatTexts[i].life <= 0) floatTexts.splice(i, 1); }
            }
            draw();
            rafId = requestAnimationFrame(loop);
        }

        reset();
        rafId = requestAnimationFrame(loop);
        return {
            id: '5',
            input: (act) => { if (act === 'restart') reset(); },
            stop: () => { cancelAnimationFrame(rafId); canvas.removeEventListener('click', onCanvasClick); dockEl.innerHTML = ''; }
        };
    }

    // ========================================================================
    // GAME 6: KULE SAVUNMA — 8 HARİTALI KAMPANYA (TOWER DEFENSE)
    // ========================================================================
    function createTdGame(canvas, dockEl, onHud) {
        const ctx = canvas.getContext('2d');
        const COLS = 12, ROWS = 8, CELL = 52;
        canvas.width = COLS * CELL;   // 624
        canvas.height = ROWS * CELL;  // 416

        // 8 Distinct Campaign Maps with custom winding paths!
        const MAPS = [
            { name: '1. Siber Geçit',      waves: 4, startGold: 160, path: [[0,2],[4,2],[4,6],[9,6],[9,2],[11,2]] },
            { name: '2. Çift Kıvrım',      waves: 5, startGold: 175, path: [[0,1],[10,1],[10,4],[2,4],[2,6],[11,6]] },
            { name: '3. Labirent Hattı',   waves: 5, startGold: 190, path: [[0,6],[2,6],[2,1],[6,1],[6,6],[9,6],[9,2],[11,2]] },
            { name: '4. Yılan Vadisi',     waves: 6, startGold: 205, path: [[0,1],[3,1],[3,6],[6,6],[6,1],[9,1],[9,6],[11,6]] },
            { name: '5. Kuşatma Çemberi',  waves: 6, startGold: 220, path: [[0,4],[2,4],[2,1],[9,1],[9,6],[4,6],[4,3],[11,3]] },
            { name: '6. Zırhlı Koridor',   waves: 7, startGold: 240, path: [[0,0],[5,0],[5,7],[1,7],[1,3],[8,3],[8,6],[11,6]] },
            { name: '7. Plazma Köprüsü',   waves: 7, startGold: 260, path: [[0,7],[3,7],[3,2],[7,2],[7,7],[10,7],[10,1],[11,1]] },
            { name: '8. Kıyamet Kalesi',   waves: 8, startGold: 300, path: [[0,1],[10,1],[10,3],[1,3],[1,5],[10,5],[10,7],[11,7]] }
        ];

        const TOWERS = [
            { id: 'laser',  name: 'Lazer',  cost: 50,  rng: 135, dmg: 18, cd: 0.42, color: '#38bdf8', desc: 'Hızlı tek hedef' },
            { id: 'frost',  name: 'Buz',    cost: 70,  rng: 125, dmg: 10, cd: 0.72, color: '#22d3ee', desc: '%45 Yavaşlatır' },
            { id: 'cannon', name: 'Topçu',  cost: 95,  rng: 145, dmg: 38, cd: 1.25, color: '#f97316', desc: 'Patlayıcı Alan (AoE)' },
            { id: 'tesla',  name: 'Tesla',  cost: 120, rng: 140, dmg: 26, cd: 0.88, color: '#a855f7', desc: '3 Hedefe Yıldırım' }
        ];

        let mapIdx = 0;
        let unlockedMap = 0;
        try { unlockedMap = Math.max(0, Math.min(7, parseInt(localStorage.getItem('as_td_unlocked') || '0', 10) || 0)); } catch (e) {}

        let gold = 160, lives = 20, wave = 0, score = 0, speedMult = 1;
        let towers = [], enemies = [], shots = [], spawnQueue = [], spawnTimer = 0;
        let selectedType = 'laser', selectedTower = null, pathCells = new Set();
        let over = false, mapCleared = false, rafId = 0, lastTs = 0, note = 'Kule seç, koyu karelere tıkla ve Dalga Başlat!';

        function buildPathSet(pts) {
            pathCells = new Set();
            for (let i = 0; i < pts.length - 1; i++) {
                let [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
                while (x1 !== x2 || y1 !== y2) {
                    pathCells.add(x1 + ',' + y1);
                    if (x1 < x2) x1++; else if (x1 > x2) x1--;
                    else if (y1 < y2) y1++; else if (y1 > y2) y1--;
                }
                pathCells.add(x2 + ',' + y2);
            }
        }

        function loadMap(idx) {
            mapIdx = Math.max(0, Math.min(MAPS.length - 1, idx));
            const m = MAPS[mapIdx];
            buildPathSet(m.path);
            gold = m.startGold; lives = 20; wave = 0;
            towers = []; enemies = []; shots = []; spawnQueue = [];
            selectedTower = null; over = false; mapCleared = false;
            note = `${m.name} hazır! Kulelerini yerleştir ve Dalga 1'i başlat.`;
            updateHud();
            renderDock();
        }

        function startNextWave() {
            if (over || mapCleared) return;
            const m = MAPS[mapIdx];
            if (spawnQueue.length > 0 || enemies.length > 0) { note = 'Mevcut dalga bitmeden yenisi başlatılamaz!'; renderDock(); return; }
            if (wave >= m.waves) return;
            wave++;
            const count = 6 + wave * 3 + mapIdx * 2;
            const isFinalWave = (wave === m.waves);
            for (let i = 0; i < count; i++) {
                let kind = 'norm';
                if (isFinalWave && i === count - 1) kind = 'boss';
                else if (wave >= 2 && i % 4 === 0) kind = 'fast';
                else if (wave >= 3 && i % 5 === 0) kind = 'tank';
                spawnQueue.push(kind);
            }
            spawnTimer = 0.2;
            note = `Dalga ${wave} / ${m.waves} geliyor! (${isFinalWave ? 'BOSS DALGASI!' : count + ' Düşman'})`;
            beep(360, 0.09, 'square', 0.07);
            updateHud();
            renderDock();
        }

        function spawnEnemy(kind) {
            const m = MAPS[mapIdx];
            const [sx, sy] = m.path[0];
            const mult = 1 + mapIdx * 0.26 + wave * 0.22;
            const cfg = {
                norm: { hp: 55,  spd: 62, gold: 12, color: '#ef4444', r: 11 },
                fast: { hp: 38,  spd: 98, gold: 14, color: '#fbbf24', r: 9  },
                tank: { hp: 145, spd: 42, gold: 22, color: '#64748b', r: 14 },
                boss: { hp: 520, spd: 36, gold: 80, color: '#ec4899', r: 18 }
            }[kind];
            enemies.push({
                kind, x: sx * CELL + CELL / 2, y: sy * CELL + CELL / 2, wp: 1,
                hp: Math.round(cfg.hp * mult), maxHp: Math.round(cfg.hp * mult),
                spd: cfg.spd, gold: cfg.gold, color: cfg.color, r: cfg.r, slow: 0
            });
        }

        function update(dt) {
            const m = MAPS[mapIdx];
            if (spawnQueue.length > 0) {
                spawnTimer -= dt;
                if (spawnTimer <= 0) {
                    spawnEnemy(spawnQueue.shift());
                    spawnTimer = 0.65;
                }
            }

            // Move enemies along waypoints
            for (let i = enemies.length - 1; i >= 0; i--) {
                const e = enemies[i];
                if (e.slow > 0) e.slow -= dt;
                const [tx, ty] = m.path[e.wp];
                const gx = tx * CELL + CELL / 2, gy = ty * CELL + CELL / 2;
                const dx = gx - e.x, dy = gy - e.y, dist = Math.hypot(dx, dy);
                const spd = e.spd * (e.slow > 0 ? 0.52 : 1) * dt;
                if (dist <= spd) {
                    e.x = gx; e.y = gy; e.wp++;
                    if (e.wp >= m.path.length) {
                        lives -= (e.kind === 'boss' ? 5 : 1);
                        enemies.splice(i, 1);
                        beep(150, 0.14, 'sawtooth', 0.1);
                        if (lives <= 0) { lives = 0; over = true; note = 'Üs Düştü! Yeniden dene.'; renderDock(); }
                        updateHud();
                    }
                } else {
                    e.x += (dx / dist) * spd;
                    e.y += (dy / dist) * spd;
                }
            }

            // Towers fire
            towers.forEach(t => {
                t.timer -= dt;
                if (t.timer > 0) return;
                const inRange = enemies.filter(e => Math.hypot(e.x - t.x, e.y - t.y) <= t.rng);
                if (!inRange.length) return;
                // Target enemy furthest along path
                inRange.sort((a, b) => b.wp - a.wp);
                const mainTgt = inRange[0];
                t.timer = t.cd;

                if (t.id === 'cannon') {
                    // Splash AoE
                    enemies.forEach(e => {
                        if (Math.hypot(e.x - mainTgt.x, e.y - mainTgt.y) <= 68) e.hp -= t.dmg;
                    });
                    shots.push({ x: t.x, y: t.y, tx: mainTgt.x, ty: mainTgt.y, color: t.color, aoe: 68, life: 0.18 });
                } else if (t.id === 'tesla') {
                    // Chain up to 3 targets
                    const chain = inRange.slice(0, 3);
                    chain.forEach(e => {
                        e.hp -= t.dmg;
                        shots.push({ x: t.x, y: t.y, tx: e.x, ty: e.y, color: t.color, life: 0.14 });
                    });
                } else {
                    mainTgt.hp -= t.dmg;
                    if (t.id === 'frost') mainTgt.slow = 2.2;
                    shots.push({ x: t.x, y: t.y, tx: mainTgt.x, ty: mainTgt.y, color: t.color, life: 0.12 });
                }
            });

            // Remove dead enemies
            let killed = false;
            for (let i = enemies.length - 1; i >= 0; i--) {
                if (enemies[i].hp <= 0) {
                    gold += enemies[i].gold;
                    score += enemies[i].gold * 3;
                    enemies.splice(i, 1);
                    killed = true;
                }
            }
            if (killed) {
                beep(620, 0.04, 'triangle', 0.05);
                updateHud();
            }

            // Check wave/map completion
            if (wave > 0 && spawnQueue.length === 0 && enemies.length === 0 && !over && !mapCleared) {
                if (wave >= m.waves) {
                    mapCleared = true;
                    score += 300 + lives * 15;
                    if (mapIdx + 1 > unlockedMap && mapIdx + 1 < MAPS.length) {
                        unlockedMap = mapIdx + 1;
                        try { localStorage.setItem('as_td_unlocked', String(unlockedMap)); } catch (e) {}
                    }
                    note = mapIdx === MAPS.length - 1
                        ? 'TEBRİKLER! 8 Bölümlük Tüm Kampanyayı Tamamladın!'
                        : `${m.name} Temizlendi! Bölüm ${mapIdx + 2} kilidi açıldı!`;
                    beep(840, 0.2, 'triangle', 0.12);
                    updateHud();
                    renderDock();
                } else if (note.includes('geliyor')) {
                    gold += 25;
                    note = `Dalga ${wave} temizlendi (+25 Altın). Kulelerini yükseltip Dalga ${wave + 1}'i başlat!`;
                    updateHud();
                    renderDock();
                }
            }

            for (let i = shots.length - 1; i >= 0; i--) { shots[i].life -= dt; if (shots[i].life <= 0) shots.splice(i, 1); }
        }

        function draw() {
            ctx.fillStyle = '#070c18';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Grid & Path tiles
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const isPath = pathCells.has(c + ',' + r);
                    ctx.fillStyle = isPath ? '#1e293b' : '#0d1527';
                    ctx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
                }
            }

            // Path center line
            const m = MAPS[mapIdx];
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            m.path.forEach(([x, y], i) => {
                const px = x * CELL + CELL / 2, py = y * CELL + CELL / 2;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            });
            ctx.stroke();

            // Towers
            towers.forEach(t => {
                if (selectedTower === t) {
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
                    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath(); ctx.arc(t.x, t.y, t.rng, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                }
                ctx.fillStyle = t.color;
                ctx.beginPath(); ctx.roundRect(t.x - 16, t.y - 16, 32, 32, 8); ctx.fill();
                ctx.fillStyle = '#050914';
                ctx.font = '800 10px JetBrains Mono, monospace';
                ctx.textAlign = 'center';
                ctx.fillText('L' + t.lvl, t.x, t.y + 4);
            });

            // Shots
            shots.forEach(s => {
                ctx.strokeStyle = s.color;
                ctx.lineWidth = 2.6;
                ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.tx, s.ty); ctx.stroke();
                if (s.aoe) {
                    ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
                    ctx.beginPath(); ctx.arc(s.tx, s.ty, s.aoe * 0.6, 0, Math.PI * 2); ctx.fill();
                }
            });

            // Enemies
            enemies.forEach(e => {
                ctx.fillStyle = e.slow > 0 ? '#22d3ee' : e.color;
                ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(e.x - 14, e.y - e.r - 8, 28, 4);
                ctx.fillStyle = '#34d399';
                ctx.fillRect(e.x - 14, e.y - e.r - 8, 28 * Math.max(0, e.hp / e.maxHp), 4);
            });
        }

        function onCanvasClick(e) {
            if (over) return;
            const rect = canvas.getBoundingClientRect();
            const c = Math.floor((((e.clientX - rect.left) / rect.width) * canvas.width) / CELL);
            const r = Math.floor((((e.clientY - rect.top) / rect.height) * canvas.height) / CELL);
            if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;

            const existing = towers.find(t => t.c === c && t.r === r);
            if (existing) {
                selectedTower = existing;
                note = `${existing.name} (Lv.${existing.lvl}) seçildi — Yükselt (${existing.upCost}G) veya Sat.`;
                renderDock();
                return;
            }
            if (pathCells.has(c + ',' + r)) { note = 'Yol üzerine kule kurulamaz; koyu karelere tıklayın!'; renderDock(); return; }

            const tpl = TOWERS.find(x => x.id === selectedType);
            if (gold < tpl.cost) { note = `${tpl.name} için ${tpl.cost} Altın gerekir!`; renderDock(); return; }
            gold -= tpl.cost;
            const nt = {
                id: tpl.id, name: tpl.name, c, r, x: c * CELL + CELL / 2, y: r * CELL + CELL / 2,
                lvl: 1, rng: tpl.rng, dmg: tpl.dmg, cd: tpl.cd, color: tpl.color,
                spent: tpl.cost, upCost: Math.round(tpl.cost * 0.85), timer: 0
            };
            towers.push(nt);
            selectedTower = nt;
            beep(500, 0.06, 'triangle', 0.08);
            updateHud();
            renderDock();
        }
        canvas.addEventListener('click', onCanvasClick);

        function updateHud() {
            const best = saveBest('6', score);
            const m = MAPS[mapIdx];
            onHud({
                score, best,
                extra1Label: 'CAN / ALTIN', extra1Val: `♥ ${lives} • ${gold}G`,
                extra2Label: 'HARİTA / DALGA', extra2Val: `${m.name.split('.')[0]}/8 • Dalga ${wave}/${m.waves}`,
                paused: false, over,
                overText: `${m.name} Savunması Düştü! Skor: ${score}`
            });
        }

        function renderDock() {
            const mapsHtml = MAPS.map((m, i) => {
                const locked = i > unlockedMap;
                return `<button type="button" class="st-pill ${i === mapIdx ? 'st-pill-on' : ''}" data-map="${i}" ${locked ? 'disabled style="opacity:0.4;"' : ''}>${locked ? '🔒 ' : ''}${m.name}</button>`;
            }).join('');

            const towersHtml = TOWERS.map(t => `
                <button type="button" class="st-shop-card ${selectedType === t.id ? 'sel' : ''}" data-tw="${t.id}" style="border-top:3px solid ${t.color};">
                    <div style="display:flex; justify-content:space-between; width:100%; font-size:0.72rem;"><strong style="color:${t.color};">${t.name}</strong><b style="color:#fbbf24;">${t.cost}G</b></div>
                    <small style="font-size:0.69rem; color:#94a3b8;">${t.desc}</small>
                </button>
            `).join('');

            const upBtn = selectedTower && selectedTower.lvl < 3
                ? `<button type="button" class="st-btn st-btn-go" id="tdUpBtn">Yükselt Lv.${selectedTower.lvl + 1} (${selectedTower.upCost}G)</button>` : '';
            const sellBtn = selectedTower
                ? `<button type="button" class="st-btn st-btn-warn" id="tdSellBtn">Kuleyi Sat (+${Math.round(selectedTower.spent * 0.7)}G)</button>` : '';
            const nextMapBtn = mapCleared && mapIdx < MAPS.length - 1
                ? `<button type="button" class="st-btn st-btn-go" id="tdNextMapBtn">Sonraki Harita (${MAPS[mapIdx + 1].name}) →</button>` : '';

            dockEl.innerHTML = `
                <div class="st-bar">
                    <div class="st-note">${note}</div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        ${nextMapBtn}
                        <button type="button" class="st-btn st-btn-go" id="tdWaveBtn">▶ Dalga Başlat (${wave}/${MAPS[mapIdx].waves})</button>
                        <button type="button" class="st-btn" id="tdSpdBtn">Hız: ${speedMult}x</button>
                        ${upBtn}${sellBtn}
                    </div>
                </div>
                <div class="st-sub">8 BÖLÜMLÜK HARİTA KAMPANYASI</div>
                <div class="st-traits">${mapsHtml}</div>
                <div class="st-sub">KULE SEÇ (Koyu Karelere Tıkla Kur)</div>
                <div class="st-shop" style="grid-template-columns:repeat(4,minmax(0,1fr));">${towersHtml}</div>
            `;

            dockEl.querySelectorAll('[data-map]').forEach(b => b.addEventListener('click', () => loadMap(Number(b.dataset.map))));
            dockEl.querySelectorAll('[data-tw]').forEach(b => b.addEventListener('click', () => { selectedType = b.dataset.tw; selectedTower = null; renderDock(); }));
            const wb = document.getElementById('tdWaveBtn'); if (wb) wb.addEventListener('click', startNextWave);
            const sb = document.getElementById('tdSpdBtn');  if (sb) sb.addEventListener('click', () => { speedMult = speedMult === 1 ? 2 : 1; renderDock(); });
            const nb = document.getElementById('tdNextMapBtn'); if (nb) nb.addEventListener('click', () => loadMap(mapIdx + 1));
            const ub = document.getElementById('tdUpBtn');
            if (ub && selectedTower) ub.addEventListener('click', () => {
                if (gold < selectedTower.upCost) { note = 'Yükseltme için altın yetersiz!'; renderDock(); return; }
                gold -= selectedTower.upCost;
                selectedTower.spent += selectedTower.upCost;
                selectedTower.lvl++;
                selectedTower.dmg = Math.round(selectedTower.dmg * 1.55);
                selectedTower.rng += 18;
                selectedTower.upCost = Math.round(selectedTower.upCost * 1.45);
                beep(740, 0.1, 'triangle', 0.1);
                updateHud(); renderDock();
            });
            const slb = document.getElementById('tdSellBtn');
            if (slb && selectedTower) slb.addEventListener('click', () => {
                gold += Math.round(selectedTower.spent * 0.7);
                towers = towers.filter(t => t !== selectedTower);
                selectedTower = null;
                updateHud(); renderDock();
            });
        }

        function loop(ts) {
            const dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000) * speedMult;
            lastTs = ts;
            if (!over) update(dt);
            draw();
            rafId = requestAnimationFrame(loop);
        }

        loadMap(0);
        rafId = requestAnimationFrame(loop);
        return {
            id: '6',
            input: (act) => { if (act === 'restart') loadMap(mapIdx); },
            stop: () => { cancelAnimationFrame(rafId); canvas.removeEventListener('click', onCanvasClick); dockEl.innerHTML = ''; }
        };
    }

    // ========================================================================
    // GAME 7: GÖLGE DÜELLOSU — TAKTİK KART & DESTE KURMA STRATEJİSİ
    // ========================================================================
    function createCardGame(canvas, dockEl, onHud) {
        const ctx = canvas.getContext('2d');
        canvas.width = 620;
        canvas.height = 290;

        const CARDS = [
            { id: 'strike',  name: 'Lazer Darbesi',   cost: 1, type: 'Saldırı', color: '#ef4444', desc: '10 Hasar verir.', dmg: 10 },
            { id: 'heavy',   name: 'Ağır Çekiç',      cost: 2, type: 'Saldırı', color: '#dc2626', desc: '24 Hasar verir.', dmg: 24 },
            { id: 'shield',  name: 'Kalkan Duvarı',   cost: 1, type: 'Savunma', color: '#38bdf8', desc: '+10 Zırh kazan.', blk: 10 },
            { id: 'fort',    name: 'Aegis Bariyeri',  cost: 2, type: 'Savunma', color: '#0284c7', desc: '+22 Zırh kazan.', blk: 22 },
            { id: 'poison',  name: 'Zehirli Bıçak',   cost: 1, type: 'Zehir',   color: '#34d399', desc: '6 Hasar + 4 Zehir.', dmg: 6, psn: 4 },
            { id: 'twin',    name: 'Çifte Atış',      cost: 1, type: 'Saldırı', color: '#f97316', desc: '2×7 Hasar verir.', dmg: 14 },
            { id: 'vamp',    name: 'Vampirik Emme',   cost: 2, type: 'Özel',    color: '#ec4899', desc: '14 Hasar + 8 Can yenile.', dmg: 14, heal: 8 },
            { id: 'core',    name: 'Enerji Çekirdeği',cost: 0, type: 'Enerji',  color: '#fbbf24', desc: '+2 Mana & 1 Kart çek.', mana: 2, draw: 1 },
            { id: 'buff',    name: 'Güç Yükseltici',  cost: 1, type: 'Destek',  color: '#a855f7', desc: 'Tüm saldırılar +4 güçlenir.', str: 4 },
            { id: 'nova',    name: 'Süpernova',       cost: 3, type: 'Nihai',   color: '#f59e0b', desc: '38 Hasar + 6 Zehir!', dmg: 38, psn: 6 }
        ];

        const BOSSES = [
            { name: '1. Siber Muhafız',    hp: 55,  atk: 9,  color: '#38bdf8' },
            { name: '2. Plazma Büyücüsü',  hp: 80,  atk: 13, color: '#a855f7' },
            { name: '3. Demir Golem',      hp: 115, atk: 16, color: '#f97316' },
            { name: '4. Gölge Suikastçı',  hp: 145, atk: 20, color: '#f43f5e' },
            { name: '5. Kuantum İmparator',hp: 210, atk: 25, color: '#fbbf24' }
        ];

        let stage = 0, pHp = 75, pMaxHp = 75, pBlk = 0, pMana = 3, pStr = 0, score = 0;
        let eHp = 55, eMaxHp = 55, eBlk = 0, ePsn = 0, intent = { type: 'atk', val: 9 };
        let deck = [], drawPile = [], discardPile = [], hand = [], rewardChoices = [];
        let state = 'play'; // 'play' | 'reward' | 'win' | 'over'
        let logMsg = 'Kartlarını akıllıca seç — rakibin sonraki hamlesi yukarıda görünür!';

        function shuffle(arr) {
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }

        function drawCards(n) {
            for (let i = 0; i < n; i++) {
                if (!drawPile.length) {
                    if (!discardPile.length) break;
                    drawPile = shuffle(discardPile.splice(0));
                }
                if (hand.length < 7) hand.push(drawPile.pop());
            }
        }

        function rollIntent() {
            const b = BOSSES[stage];
            const r = Math.random();
            if (r < 0.62) intent = { type: 'atk', val: b.atk + Math.floor(Math.random() * 5) };
            else if (r < 0.85) intent = { type: 'def', val: 10 + stage * 4 };
            else intent = { type: 'heavy', val: Math.round(b.atk * 1.45) };
        }

        function startStage(s) {
            stage = s;
            const b = BOSSES[stage];
            eHp = b.hp; eMaxHp = b.hp; eBlk = 0; ePsn = 0;
            pBlk = 0; pMana = 3; pStr = 0;
            drawPile = shuffle(deck.slice());
            discardPile = []; hand = []; rewardChoices = [];
            state = 'play';
            drawCards(5);
            rollIntent();
            logMsg = `${b.name} ile düello başladı!`;
            updateHud(); renderDock(); drawScene();
        }

        function playCard(idx) {
            if (state !== 'play') return;
            const c = hand[idx];
            if (!c) return;
            if (pMana < c.cost) { logMsg = `${c.name} için ${c.cost} Mana gerekir!`; renderDock(); return; }
            pMana -= c.cost;
            hand.splice(idx, 1);
            discardPile.push(c);

            if (c.dmg) {
                let raw = c.dmg + pStr;
                const absorbed = Math.min(eBlk, raw);
                eBlk -= absorbed;
                eHp = Math.max(0, eHp - (raw - absorbed));
                beep(540, 0.08, 'sawtooth', 0.08);
            }
            if (c.blk) { pBlk += c.blk; beep(400, 0.07, 'sine', 0.08); }
            if (c.psn) { ePsn += c.psn; }
            if (c.heal) { pHp = Math.min(pMaxHp, pHp + c.heal); }
            if (c.mana) { pMana += c.mana; beep(780, 0.08, 'triangle', 0.09); }
            if (c.draw) { drawCards(c.draw); }
            if (c.str) { pStr += c.str; }
            logMsg = `${c.name} oynandı!`;

            if (eHp <= 0) {
                score += 250 * (stage + 1);
                pHp = Math.min(pMaxHp, pHp + 18);
                if (stage >= BOSSES.length - 1) {
                    state = 'win';
                    score += 1000;
                    logMsg = 'EFSANEVİ ZAFER! Tüm 5 Boss yenildi!';
                    beep(880, 0.25, 'triangle', 0.12);
                } else {
                    state = 'reward';
                    rewardChoices = shuffle(CARDS.filter(x => x.id !== 'strike' && x.id !== 'shield')).slice(0, 3);
                    logMsg = `${BOSSES[stage].name} yenildi (+18 Can)! Destene 1 yeni kart seç:`;
                    beep(700, 0.14, 'triangle', 0.11);
                }
            }
            updateHud(); renderDock(); drawScene();
        }

        function endTurn() {
            if (state !== 'play') return;
            discardPile.push(...hand.splice(0));

            // Enemy poison tick
            if (ePsn > 0) {
                eHp = Math.max(0, eHp - ePsn);
                ePsn = Math.max(0, ePsn - 1);
                if (eHp <= 0) { playCard(-1); return; }
            }

            // Enemy executes intent
            eBlk = 0;
            if (intent.type === 'def') {
                eBlk += intent.val;
                logMsg = `${BOSSES[stage].name} +${intent.val} Zırh kuşandı!`;
            } else {
                const blocked = Math.min(pBlk, intent.val);
                const hit = intent.val - blocked;
                pHp = Math.max(0, pHp - hit);
                logMsg = `${BOSSES[stage].name} ${intent.val} vurdu (${blocked} engellendi, −${hit} Can)!`;
                beep(170, 0.12, 'sawtooth', 0.1);
            }

            if (pHp <= 0) {
                state = 'over';
                logMsg = `${BOSSES[stage].name} karşısında yenildin!`;
                beep(130, 0.25, 'sawtooth', 0.11);
            } else {
                pBlk = 0;
                pMana = 3;
                drawCards(5);
                rollIntent();
            }
            updateHud(); renderDock(); drawScene();
        }

        function drawScene() {
            ctx.fillStyle = '#070c18';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Subtle arena glow
            const b = BOSSES[stage];
            ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
            ctx.beginPath(); ctx.arc(140, 155, 92, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
            ctx.beginPath(); ctx.arc(480, 155, 92, 0, Math.PI * 2); ctx.fill();

            // Player Fighter
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.roundRect(96, 100, 88, 88, 18); ctx.fill();
            ctx.fillStyle = '#050914'; ctx.font = '800 18px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('AS', 140, 150);
            ctx.fillStyle = '#f8fafc'; ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
            ctx.fillText('SEN' + (pStr > 0 ? ` (+${pStr} Güç)` : ''), 140, 212);
            // Player HP bar
            ctx.fillStyle = '#1e293b'; ctx.fillRect(72, 224, 136, 14);
            ctx.fillStyle = '#34d399'; ctx.fillRect(72, 224, 136 * (pHp / pMaxHp), 14);
            ctx.fillStyle = '#050914'; ctx.font = '800 10px JetBrains Mono, monospace';
            ctx.fillText(`${pHp}/${pMaxHp} HP` + (pBlk > 0 ? ` • ${pBlk} Zırh` : ''), 140, 235);

            // Enemy Boss Fighter
            ctx.fillStyle = b.color;
            ctx.beginPath(); ctx.roundRect(436, 100, 88, 88, 18); ctx.fill();
            ctx.fillStyle = '#050914'; ctx.font = '800 16px Space Grotesk, sans-serif';
            ctx.fillText('BOSS', 480, 150);
            ctx.fillStyle = '#f8fafc'; ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
            ctx.fillText(b.name, 480, 212);
            // Enemy HP bar
            ctx.fillStyle = '#1e293b'; ctx.fillRect(412, 224, 136, 14);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(412, 224, 136 * (eHp / eMaxHp), 14);
            ctx.fillStyle = '#f8fafc'; ctx.font = '800 10px JetBrains Mono, monospace';
            ctx.fillText(`${eHp}/${eMaxHp} HP` + (eBlk > 0 ? ` • ${eBlk}Z` : '') + (ePsn > 0 ? ` • ${ePsn}Zehir` : ''), 480, 235);

            // Enemy Intent Badge above Boss
            const intentTxt = intent.type === 'def' ? `NİYET: +${intent.val} ZIRH` : `NİYET: ${intent.val} SALDIRI!`;
            ctx.fillStyle = intent.type === 'def' ? '#0284c7' : '#dc2626';
            ctx.beginPath(); ctx.roundRect(396, 46, 168, 28, 8); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = '700 11px JetBrains Mono, monospace';
            ctx.fillText(intentTxt, 480, 64);

            // Center VS + Mana orb
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.arc(310, 144, 28, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#050914'; ctx.font = '800 14px JetBrains Mono, monospace';
            ctx.fillText(pMana + ' M', 310, 149);
            ctx.fillStyle = '#94a3b8'; ctx.font = '700 10px JetBrains Mono, monospace';
            ctx.fillText(`DESTE:${drawPile.length} • ATILAN:${discardPile.length}`, 310, 194);
        }

        function updateHud() {
            const best = saveBest('7', score);
            onHud({
                score, best,
                extra1Label: 'MANA / ZIRH', extra1Val: `${pMana} Mana • ${pBlk} Zırh`,
                extra2Label: 'AŞAMA', extra2Val: `Boss ${stage + 1}/5 (Deste: ${deck.length})`,
                paused: false,
                over: state === 'over' || state === 'win',
                overText: logMsg + ' • Skor: ' + score
            });
        }

        function renderDock() {
            if (state === 'reward') {
                dockEl.innerHTML = `
                    <div class="st-bar"><div class="st-note" style="color:#34d399;">${logMsg}</div></div>
                    <div class="st-shop" style="grid-template-columns:repeat(3,minmax(0,1fr));">
                        ${rewardChoices.map((c, i) => `
                            <button type="button" class="st-shop-card" data-rew="${i}" style="border-top:3px solid ${c.color};">
                                <div style="display:flex; justify-content:space-between; width:100%; font-size:0.7rem;"><span>${c.type}</span><b style="color:#fbbf24;">${c.cost} Mana</b></div>
                                <strong style="color:#f8fafc; font-size:0.86rem;">+ ${c.name}</strong>
                                <small style="color:#94a3b8; font-size:0.72rem;">${c.desc}</small>
                            </button>
                        `).join('')}
                    </div>
                `;
                dockEl.querySelectorAll('[data-rew]').forEach(b => b.addEventListener('click', () => {
                    deck.push(rewardChoices[Number(b.dataset.rew)]);
                    startStage(stage + 1);
                }));
                return;
            }

            const cardsHtml = hand.map((c, i) => `
                <button type="button" class="st-shop-card ${pMana < c.cost ? 'sold' : ''}" data-card="${i}" style="border-top:3px solid ${c.color};">
                    <div style="display:flex; justify-content:space-between; width:100%; font-size:0.7rem;"><span style="color:${c.color};">${c.type}</span><b style="color:#fbbf24;">${c.cost}M</b></div>
                    <strong style="color:#f8fafc; font-size:0.84rem;">${c.name}</strong>
                    <small style="color:#94a3b8; font-size:0.71rem;">${c.desc}</small>
                </button>
            `).join('');

            dockEl.innerHTML = `
                <div class="st-bar">
                    <div class="st-note">${logMsg}</div>
                    <button type="button" class="st-btn st-btn-go" id="cardEndTurnBtn" ${state !== 'play' ? 'disabled' : ''}>Turu Bitir (Rakip Hamlesi) →</button>
                </div>
                <div class="st-sub">ELİNDEKİ KARTLAR (Oynamak İçin Tıkla)</div>
                <div class="st-shop">${cardsHtml || '<div class="st-shop-card sold">Elde kart kalmadı — Turu Bitir!</div>'}</div>
            `;

            dockEl.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => playCard(Number(b.dataset.card))));
            const eb = document.getElementById('cardEndTurnBtn');
            if (eb) eb.addEventListener('click', endTurn);
        }

        function reset() {
            pHp = 75; pMaxHp = 75; score = 0;
            deck = [
                CARDS[0], CARDS[0], CARDS[0], CARDS[2], CARDS[2], CARDS[2],
                CARDS[1], CARDS[4], CARDS[5], CARDS[7]
            ];
            startStage(0);
        }

        reset();
        return {
            id: '7',
            input: (act) => { if (act === 'restart') reset(); },
            stop: () => { dockEl.innerHTML = ''; }
        };
    }

    // Register 3 Advanced Strategy Games into ArcadeEngine
    window.STRATEGY_GAMES = [
        {
            id: '5',
            loginCode: 'Oyun5',
            isStrategy: true,
            tag: 'TFT TARZI OTO-SAVAŞ • SİNERJİ & ★★★',
            title: 'Siber Arena: Oto-Savaş (TFT)',
            desc: '4×5 taktik tahtada kahraman satın al, aynı 3 birimle otomatik ★★/★★★ yıldız yükselt, 4 sinerji kur ve 10 turluk Boss savaşını kazan!',
            controls: 'Tıkla-Al • Yedekten Sahaya Yerleştir • Altın Faizi & Sinerji Yönetimi',
            accent: '#f43f5e',
            factory: createTftGame
        },
        {
            id: '6',
            loginCode: 'Oyun6',
            isStrategy: true,
            tag: '8 HARİTALI KAMPANYA • 4 KULE & YÜKSELTME',
            title: 'Kule Savunma: 8 Bölüm (Tower Defense)',
            desc: '8 farklı kıvrımlı haritada Lazer, Buz (Yavaşlatıcı), Topçu (Alan) ve Tesla (Zincirleme) kuleleri kur, Lv.3\'e yükselt ve Boss dalgalarını durdur!',
            controls: 'Kule Seç → Koyu Karelere Tıkla Kur • Kuleye Tıkla Yükselt/Sat • 1x/2x Hız',
            accent: '#f97316',
            factory: createTdGame
        },
        {
            id: '7',
            loginCode: 'Oyun7',
            isStrategy: true,
            tag: 'TAKTİK KART & DESTE KURMA • 5 BOSS',
            title: 'Gölge Düellosu (Kart Strateji)',
            desc: 'Rakibin niyetini önceden oku, mana/zırh/zehir komboları kur ve her galibiyette 3 ödül kartından 1\'ini seçip desteni güçlendirerek 5 Boss\'u yen!',
            controls: 'Kartlara Tıkla Oyna • Turu Bitir • Zafer Sonrası Yeni Kart Seç',
            accent: '#c084fc',
            factory: createCardGame
        }
    ];

    if (Array.isArray(window.ARCADE_GAMES)) {
        window.ARCADE_GAMES.push(...window.STRATEGY_GAMES);
    }

    // Wrap ArcadeEngine.start to support strategy dockEl seamlessly
    if (window.ArcadeEngine) {
        const origStart = window.ArcadeEngine.start.bind(window.ArcadeEngine);
        let stratInstance = null;
        const origStop = window.ArcadeEngine.stop.bind(window.ArcadeEngine);
        const origInput = window.ArcadeEngine.input.bind(window.ArcadeEngine);

        window.ArcadeEngine.stop = function () {
            origStop();
            if (stratInstance && stratInstance.stop) stratInstance.stop();
            stratInstance = null;
        };
        window.ArcadeEngine.input = function (act, down) {
            if (stratInstance && stratInstance.input) stratInstance.input(act, down);
            else origInput(act, down);
        };
        window.ArcadeEngine.startStrategy = function (gameId, canvas, dockEl, onHud) {
            this.stop();
            const meta = window.STRATEGY_GAMES.find(g => g.id === String(gameId));
            if (!meta) return origStart(gameId, canvas, onHud);
            stratInstance = meta.factory(canvas, dockEl, onHud);
            return meta;
        };
    }
})();
