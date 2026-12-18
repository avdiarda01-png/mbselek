/* ============================================================================
   GİZLİ OYUN MERKEZİ MOTORU — 4 DETAYLI 60 FPS OYUN + WEB AUDIO SYNTH
   Oyun 1: Neon Sinyal Yılanı (Cyber Snake)
   Oyun 2: Uzay Savunma (Star Interceptor)
   Oyun 3: Kuantum 2048 (Quantum 2048)
   Oyun 4: Siber Bloklar (Cyber Tetris)
   ============================================================================ */
(function () {
    'use strict';

    // ------------------------------------------------------------------------
    // 1. PROCEDURAL WEB AUDIO SYNTHESIZER (Zero external files, instant SFX)
    // ------------------------------------------------------------------------
    let audioCtx = null;
    let soundEnabled = true;

    function getCtx() {
        if (!soundEnabled) return null;
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return audioCtx;
    }

    function playTone(freq, dur, type, vol, slideTo) {
        const ctx = getCtx();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type || 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), ctx.currentTime + dur);
            gain.gain.setValueAtTime(vol || 0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        } catch (e) {}
    }

    const SFX = {
        eat: () => { playTone(520, 0.08, 'triangle', 0.12, 840); },
        bonus: () => { playTone(660, 0.09, 'sine', 0.13); setTimeout(() => playTone(990, 0.14, 'triangle', 0.12), 75); },
        shoot: () => { playTone(880, 0.07, 'square', 0.06, 260); },
        hit: () => { playTone(170, 0.14, 'sawtooth', 0.12, 55); },
        powerup: () => { playTone(440, 0.08, 'sine', 0.1); setTimeout(() => playTone(660, 0.08, 'sine', 0.1), 70); setTimeout(() => playTone(880, 0.14, 'triangle', 0.12), 140); },
        merge: (lvl) => { playTone(280 + Math.min(lvl, 10) * 55, 0.09, 'triangle', 0.1); },
        drop: () => { playTone(210, 0.06, 'sine', 0.08, 120); },
        clear: (lines) => {
            const base = 420 + lines * 70;
            playTone(base, 0.1, 'triangle', 0.12);
            setTimeout(() => playTone(base * 1.25, 0.12, 'triangle', 0.12), 80);
            if (lines >= 3) setTimeout(() => playTone(base * 1.5, 0.18, 'sine', 0.13), 160);
        },
        gameover: () => { playTone(320, 0.18, 'sawtooth', 0.11, 140); setTimeout(() => playTone(160, 0.3, 'sawtooth', 0.11, 70), 170); }
    };

    // High score persistence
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

    // Shared active game controller
    let activeGame = null;
    let hudCallback = null;

    function emitHud(data) {
        if (hudCallback) hudCallback(data);
    }

    // ------------------------------------------------------------------------
    // GAME 1: NEON SİNYAL YILANI (CYBER SNAKE)
    // ------------------------------------------------------------------------
    function createSnakeGame(canvas) {
        const ctx = canvas.getContext('2d');
        const COLS = 24, ROWS = 24;
        canvas.width = 576;
        canvas.height = 576;
        const CELL = 24;

        let snake = [], dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
        let food = null, golden = null, obstacles = [], particles = [];
        let score = 0, combo = 1, comboTimer = 0, speedMs = 128;
        let paused = false, over = false, rafId = 0, lastTick = 0, goldenTicks = 0;

        function spawnParticles(gx, gy, color, count) {
            for (let i = 0; i < count; i++) {
                const a = Math.random() * Math.PI * 2;
                const sp = 1.2 + Math.random() * 3.4;
                particles.push({ x: gx * CELL + 12, y: gy * CELL + 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
            }
        }

        function isOccupied(x, y) {
            if (snake.some(s => s.x === x && s.y === y)) return true;
            if (obstacles.some(o => o.x === x && o.y === y)) return true;
            if (food && food.x === x && food.y === y) return true;
            if (golden && golden.x === x && golden.y === y) return true;
            return false;
        }

        function freeCell() {
            for (let t = 0; t < 200; t++) {
                const x = Math.floor(Math.random() * COLS);
                const y = Math.floor(Math.random() * ROWS);
                if (!isOccupied(x, y)) return { x, y };
            }
            return { x: 0, y: 0 };
        }

        function addObstacle() {
            for (let t = 0; t < 80; t++) {
                const c = freeCell();
                // Keep safe radius around snake head
                const head = snake[0];
                if (Math.abs(c.x - head.x) + Math.abs(c.y - head.y) > 6) {
                    obstacles.push(c);
                    return;
                }
            }
        }

        function reset() {
            snake = [{ x: 10, y: 12 }, { x: 9, y: 12 }, { x: 8, y: 12 }, { x: 7, y: 12 }];
            dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
            obstacles = []; particles = []; golden = null; goldenTicks = 0;
            score = 0; combo = 1; comboTimer = 0; speedMs = 128;
            paused = false; over = false; lastTick = performance.now();
            food = freeCell();
            updateHud();
        }

        function updateHud() {
            const best = saveBest('1', score);
            const lvl = Math.min(10, 1 + Math.floor(score / 80));
            emitHud({
                score, best,
                extra1Label: 'KOMBO', extra1Val: 'x' + combo,
                extra2Label: 'SEVİYE', extra2Val: lvl + ' (Engel: ' + obstacles.length + ')',
                paused, over,
                overText: 'Sinyal Hattı Kesildi! Skor: ' + score
            });
        }

        function step() {
            dir = nextDir;
            const head = { x: (snake[0].x + dir.x + COLS) % COLS, y: (snake[0].y + dir.y + ROWS) % ROWS };
            if (snake.some(s => s.x === head.x && s.y === head.y) || obstacles.some(o => o.x === head.x && o.y === head.y)) {
                over = true;
                spawnParticles(snake[0].x, snake[0].y, '#ef4444', 24);
                SFX.gameover();
                updateHud();
                return;
            }
            snake.unshift(head);

            if (comboTimer > 0) { comboTimer--; if (comboTimer === 0) combo = 1; }
            if (golden) { goldenTicks--; if (goldenTicks <= 0) golden = null; }

            if (food && head.x === food.x && head.y === food.y) {
                score += 10 * combo;
                combo = Math.min(5, combo + 1);
                comboTimer = 28;
                speedMs = Math.max(62, 128 - Math.floor(score / 45) * 4);
                spawnParticles(food.x, food.y, '#38bdf8', 14);
                SFX.eat();
                food = freeCell();
                if (score >= 40 && obstacles.length < 14 && score % 60 === 0) addObstacle();
                if (!golden && Math.random() < 0.35) { golden = freeCell(); goldenTicks = 42; }
                updateHud();
            } else if (golden && head.x === golden.x && head.y === golden.y) {
                score += 35 * combo;
                spawnParticles(golden.x, golden.y, '#f59e0b', 22);
                SFX.bonus();
                golden = null;
                updateHud();
            } else {
                snake.pop();
            }
        }

        function draw(now) {
            ctx.fillStyle = '#070c18';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Subtle grid
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
            ctx.lineWidth = 1;
            for (let i = 0; i <= COLS; i++) {
                ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(canvas.width, i * CELL); ctx.stroke();
            }

            // Obstacles
            obstacles.forEach(o => {
                ctx.fillStyle = '#334155';
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 1.5;
                ctx.fillRect(o.x * CELL + 2, o.y * CELL + 2, CELL - 4, CELL - 4);
                ctx.strokeRect(o.x * CELL + 2, o.y * CELL + 2, CELL - 4, CELL - 4);
            });

            // Normal Food (pulsing cyan data node)
            if (food) {
                const pulse = 7 + Math.sin(now * 0.008) * 1.8;
                ctx.fillStyle = '#38bdf8';
                ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.arc(food.x * CELL + 12, food.y * CELL + 12, pulse, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            // Golden Bonus Packet
            if (golden) {
                const pulse = 8 + Math.sin(now * 0.015) * 2;
                ctx.fillStyle = '#fbbf24';
                ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.arc(golden.x * CELL + 12, golden.y * CELL + 12, pulse, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            // Snake body (detailed 2D scales + glowing head with eyes)
            for (let i = snake.length - 1; i >= 0; i--) {
                const s = snake[i];
                const isHead = i === 0;
                const alpha = Math.max(0.4, 1 - (i / (snake.length + 8)));
                const px = s.x * CELL, py = s.y * CELL;
                ctx.fillStyle = isHead ? '#34d399' : `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
                if (isHead) { ctx.shadowColor = '#34d399'; ctx.shadowBlur = 14; }
                ctx.beginPath();
                ctx.roundRect(px + 2, py + 2, CELL - 4, CELL - 4, isHead ? 8 : 6);
                ctx.fill();
                ctx.shadowBlur = 0;
                if (!isHead) {
                    ctx.fillStyle = 'rgba(255,255,255,0.16)';
                    ctx.fillRect(px + 7, py + 6, CELL - 14, 3);
                } else {
                    // Directional glowing eyes
                    const ex1 = dir.x === 1 ? px + 15 : (dir.x === -1 ? px + 5 : px + 6);
                    const ey1 = dir.y === 1 ? py + 15 : (dir.y === -1 ? py + 5 : py + 6);
                    const ex2 = dir.x === 1 ? px + 15 : (dir.x === -1 ? px + 5 : px + 14);
                    const ey2 = dir.y === 1 ? py + 15 : (dir.y === -1 ? py + 5 : py + 14);
                    ctx.fillStyle = '#050914';
                    ctx.beginPath(); ctx.arc(ex1, ey1, 2.6, 0, Math.PI * 2); ctx.arc(ex2, ey2, 2.6, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#fef08a';
                    ctx.beginPath(); ctx.arc(ex1, ey1, 1.2, 0, Math.PI * 2); ctx.arc(ex2, ey2, 1.2, 0, Math.PI * 2); ctx.fill();
                }
            }

            // Particles
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx; p.y += p.vy; p.life -= 0.04;
                if (p.life <= 0) { particles.splice(i, 1); continue; }
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
                ctx.globalAlpha = 1;
            }
        }

        function loop(now) {
            if (!paused && !over && now - lastTick >= speedMs) {
                step();
                lastTick = now;
            }
            draw(now);
            rafId = requestAnimationFrame(loop);
        }

        function handleInput(action) {
            if (action === 'pause') { paused = !paused; updateHud(); return; }
            if (action === 'restart') { reset(); return; }
            if (over || paused) return;
            if (action === 'up' && dir.y !== 1) nextDir = { x: 0, y: -1 };
            if (action === 'down' && dir.y !== -1) nextDir = { x: 0, y: 1 };
            if (action === 'left' && dir.x !== 1) nextDir = { x: -1, y: 0 };
            if (action === 'right' && dir.x !== -1) nextDir = { x: 1, y: 0 };
        }

        reset();
        rafId = requestAnimationFrame(loop);
        return {
            id: '1',
            input: handleInput,
            stop: () => cancelAnimationFrame(rafId)
        };
    }

    // ------------------------------------------------------------------------
    // GAME 2: UZAY SAVUNMA (STAR INTERCEPTOR — 60 FPS ARCADE SHOOTER)
    // ------------------------------------------------------------------------
    function createShooterGame(canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = 576;
        canvas.height = 600;
        const W = canvas.width, H = canvas.height;

        let ship = { x: W / 2, y: H - 56, vx: 0, hp: 3, shield: 0, rapid: 0 };
        let keys = { left: false, right: false, fire: false };
        let bullets = [], enemies = [], eBullets = [], powerups = [], particles = [], stars = [];
        let score = 0, wave = 1, fireCd = 0, spawnCd = 0, shake = 0;
        let paused = false, over = false, rafId = 0;

        for (let i = 0; i < 65; i++) {
            stars.push({ x: Math.random() * W, y: Math.random() * H, s: 0.8 + Math.random() * 2, v: 0.6 + Math.random() * 2.2 });
        }

        function boom(x, y, color, count) {
            for (let i = 0; i < count; i++) {
                const a = Math.random() * Math.PI * 2;
                const sp = 1 + Math.random() * 4.2;
                particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
            }
        }

        function updateHud() {
            const best = saveBest('2', score);
            emitHud({
                score, best,
                extra1Label: 'CAN / KALKAN', extra1Val: '♥'.repeat(Math.max(0, ship.hp)) + (ship.shield > 0 ? ' +KALKAN' : ''),
                extra2Label: 'DALGA', extra2Val: 'Dalga ' + wave + (ship.rapid > 0 ? ' • ÇİFT LAZER' : ''),
                paused, over,
                overText: 'Gemi İmha Oldu! Dalga ' + wave + ' • Skor: ' + score
            });
        }

        function reset() {
            ship = { x: W / 2, y: H - 56, vx: 0, hp: 3, shield: 0, rapid: 0 };
            bullets = []; enemies = []; eBullets = []; powerups = []; particles = [];
            score = 0; wave = 1; fireCd = 0; spawnCd = 20; shake = 0;
            paused = false; over = false;
            updateHud();
        }

        function spawnEnemy() {
            const isBoss = (score > 0 && score % 350 === 0 && !enemies.some(e => e.type === 'boss'));
            if (isBoss) {
                enemies.push({ x: W / 2, y: -40, w: 74, h: 42, hp: 12 + wave * 3, maxHp: 12 + wave * 3, vx: 2.1, vy: 0.5, type: 'boss', shootCd: 45 });
                return;
            }
            const r = Math.random();
            const type = r < 0.22 ? 'tank' : (r < 0.55 ? 'zig' : 'scout');
            const w = type === 'tank' ? 42 : 30;
            enemies.push({
                x: 34 + Math.random() * (W - 68),
                y: -30,
                w, h: type === 'tank' ? 34 : 26,
                hp: type === 'tank' ? 3 : 1,
                maxHp: type === 'tank' ? 3 : 1,
                vx: type === 'zig' ? (Math.random() < 0.5 ? -2.2 : 2.2) : 0,
                vy: (type === 'scout' ? 2.1 : 1.35) + wave * 0.18,
                type,
                shootCd: 55 + Math.floor(Math.random() * 65)
            });
        }

        function update() {
            if (keys.left) ship.x -= 6.2;
            if (keys.right) ship.x += 6.2;
            ship.x = Math.max(26, Math.min(W - 26, ship.x));

            if (ship.rapid > 0) ship.rapid--;
            if (ship.shield > 0) ship.shield--;
            if (shake > 0) shake--;

            // Auto-fire on hold or continuous rapid fire
            if (fireCd > 0) fireCd--;
            if ((keys.fire || true) && fireCd === 0) {
                const cd = ship.rapid > 0 ? 7 : 13;
                fireCd = cd;
                if (ship.rapid > 0) {
                    bullets.push({ x: ship.x - 10, y: ship.y - 18, vy: -10.5 });
                    bullets.push({ x: ship.x + 10, y: ship.y - 18, vy: -10.5 });
                } else {
                    bullets.push({ x: ship.x, y: ship.y - 20, vy: -10.5 });
                }
                if (keys.fire) SFX.shoot();
            }

            // Spawn waves
            wave = 1 + Math.floor(score / 180);
            if (--spawnCd <= 0) {
                spawnEnemy();
                spawnCd = Math.max(18, 52 - wave * 4);
            }

            // Bullets
            for (let i = bullets.length - 1; i >= 0; i--) {
                bullets[i].y += bullets[i].vy;
                if (bullets[i].y < -20) bullets.splice(i, 1);
            }

            // Enemies
            for (let i = enemies.length - 1; i >= 0; i--) {
                const e = enemies[i];
                e.x += e.vx;
                e.y += e.vy;
                if (e.type === 'boss' && e.y > 95) e.vy = 0;
                if (e.x < e.w / 2 + 8 || e.x > W - e.w / 2 - 8) e.vx *= -1;

                if (--e.shootCd <= 0 && e.y > 10 && e.y < H - 150) {
                    eBullets.push({ x: e.x, y: e.y + e.h / 2, vy: 4.2 + wave * 0.2 });
                    e.shootCd = e.type === 'boss' ? 34 : 95;
                }

                // Bullet collisions
                let dead = false;
                for (let b = bullets.length - 1; b >= 0; b--) {
                    const bl = bullets[b];
                    if (Math.abs(bl.x - e.x) < e.w / 2 + 4 && Math.abs(bl.y - e.y) < e.h / 2 + 8) {
                        bullets.splice(b, 1);
                        e.hp--;
                        boom(bl.x, bl.y, '#38bdf8', 5);
                        if (e.hp <= 0) {
                            dead = true;
                            score += e.type === 'boss' ? 150 : (e.type === 'tank' ? 30 : 15);
                            boom(e.x, e.y, e.type === 'boss' ? '#fbbf24' : '#f97316', e.type === 'boss' ? 32 : 14);
                            shake = e.type === 'boss' ? 12 : 4;
                            SFX.hit();
                            if (Math.random() < 0.16 || e.type === 'boss') {
                                powerups.push({ x: e.x, y: e.y, vy: 2.2, kind: Math.random() < 0.5 ? 'rapid' : 'shield' });
                            }
                            updateHud();
                            break;
                        }
                    }
                }
                if (dead) { enemies.splice(i, 1); continue; }

                // Ship collision or escape
                if (Math.abs(e.x - ship.x) < e.w / 2 + 16 && Math.abs(e.y - ship.y) < e.h / 2 + 16) {
                    enemies.splice(i, 1);
                    damageShip();
                    continue;
                }
                if (e.y > H + 40) enemies.splice(i, 1);
            }

            // Enemy bullets
            for (let i = eBullets.length - 1; i >= 0; i--) {
                const eb = eBullets[i];
                eb.y += eb.vy;
                if (Math.abs(eb.x - ship.x) < 18 && Math.abs(eb.y - ship.y) < 18) {
                    eBullets.splice(i, 1);
                    damageShip();
                    continue;
                }
                if (eb.y > H + 20) eBullets.splice(i, 1);
            }

            // Powerups
            for (let i = powerups.length - 1; i >= 0; i--) {
                const p = powerups[i];
                p.y += p.vy;
                if (Math.abs(p.x - ship.x) < 26 && Math.abs(p.y - ship.y) < 26) {
                    if (p.kind === 'rapid') ship.rapid = 420;
                    else ship.shield = 420;
                    SFX.powerup();
                    powerups.splice(i, 1);
                    updateHud();
                    continue;
                }
                if (p.y > H + 20) powerups.splice(i, 1);
            }
        }

        function damageShip() {
            if (ship.shield > 0) {
                ship.shield = 0;
                boom(ship.x, ship.y, '#38bdf8', 16);
                shake = 8;
                updateHud();
                return;
            }
            ship.hp--;
            shake = 12;
            boom(ship.x, ship.y, '#ef4444', 20);
            if (ship.hp <= 0) {
                over = true;
                SFX.gameover();
            } else {
                SFX.hit();
            }
            updateHud();
        }

        function draw() {
            ctx.save();
            if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

            ctx.fillStyle = '#050814';
            ctx.fillRect(0, 0, W, H);

            // Parallax stars
            stars.forEach(s => {
                if (!paused && !over) { s.y += s.v; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
                ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
                ctx.fillRect(s.x, s.y, s.s, s.s);
            });

            // Powerups
            powerups.forEach(p => {
                ctx.fillStyle = p.kind === 'rapid' ? '#f59e0b' : '#38bdf8';
                ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#06101f'; ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
                ctx.fillText(p.kind === 'rapid' ? 'L' : 'K', p.x, p.y + 4);
            });

            // Player bullets
            ctx.fillStyle = ship.rapid > 0 ? '#fbbf24' : '#38bdf8';
            bullets.forEach(b => ctx.fillRect(b.x - 2, b.y - 9, 4, 15));

            // Enemy bullets
            ctx.fillStyle = '#fb7185';
            eBullets.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill(); });

            // Enemies
            enemies.forEach(e => {
                ctx.fillStyle = e.type === 'boss' ? '#eab308' : (e.type === 'tank' ? '#a855f7' : '#ef4444');
                ctx.beginPath();
                ctx.moveTo(e.x, e.y + e.h / 2);
                ctx.lineTo(e.x - e.w / 2, e.y - e.h / 2);
                ctx.lineTo(e.x + e.w / 2, e.y - e.h / 2);
                ctx.closePath();
                ctx.fill();
                if (e.maxHp > 1) {
                    ctx.fillStyle = '#1e293b';
                    ctx.fillRect(e.x - e.w / 2, e.y - e.h / 2 - 8, e.w, 4);
                    ctx.fillStyle = '#34d399';
                    ctx.fillRect(e.x - e.w / 2, e.y - e.h / 2 - 8, e.w * (e.hp / e.maxHp), 4);
                }
            });

            // Player Ship
            if (!over) {
                ctx.fillStyle = '#38bdf8';
                ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.moveTo(ship.x, ship.y - 22);
                ctx.lineTo(ship.x - 20, ship.y + 16);
                ctx.lineTo(ship.x, ship.y + 8);
                ctx.lineTo(ship.x + 20, ship.y + 16);
                ctx.closePath();
                ctx.fill();
                ctx.shadowBlur = 0;

                if (ship.shield > 0) {
                    ctx.strokeStyle = '#38bdf8';
                    ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.arc(ship.x, ship.y, 28, 0, Math.PI * 2); ctx.stroke();
                }
            }

            // Particles
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx; p.y += p.vy; p.life -= 0.035;
                if (p.life <= 0) { particles.splice(i, 1); continue; }
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
                ctx.globalAlpha = 1;
            }
            ctx.restore();
        }

        function loop() {
            if (!paused && !over) update();
            draw();
            rafId = requestAnimationFrame(loop);
        }

        function handleInput(action, isDown) {
            if (action === 'pause') { paused = !paused; updateHud(); return; }
            if (action === 'restart') { reset(); return; }
            if (action === 'left') keys.left = isDown !== false;
            if (action === 'right') keys.right = isDown !== false;
            if (action === 'action' || action === 'up') keys.fire = isDown !== false;
        }

        // Pointer drag support directly on canvas for smooth mobile play!
        function onPointerMove(e) {
            if (paused || over) return;
            const rect = canvas.getBoundingClientRect();
            const px = ((e.clientX - rect.left) / rect.width) * W;
            if (e.buttons > 0 || e.pointerType === 'touch') {
                ship.x = Math.max(26, Math.min(W - 26, px));
            }
        }
        canvas.addEventListener('pointermove', onPointerMove);

        reset();
        rafId = requestAnimationFrame(loop);
        return {
            id: '2',
            input: handleInput,
            stop: () => { cancelAnimationFrame(rafId); canvas.removeEventListener('pointermove', onPointerMove); }
        };
    }

    // ------------------------------------------------------------------------
    // GAME 3: KUANTUM 2048 (QUANTUM 2048 WITH UNDO + SWIPE + HARMONIC SFX)
    // ------------------------------------------------------------------------
    function create2048Game(canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = 520;
        canvas.height = 520;
        const SIZE = 4, PAD = 14, CELL = (520 - PAD * 5) / 4;

        const COLORS = {
            0: ['#11192c', '#64748b'],
            2: ['#1e293b', '#f8fafc'],
            4: ['#1e3a5f', '#e0f2fe'],
            8: ['#0284c7', '#ffffff'],
            16: ['#2563eb', '#ffffff'],
            32: ['#4f46e5', '#ffffff'],
            64: ['#7c3aed', '#ffffff'],
            128: ['#d97706', '#ffffff'],
            256: ['#ea580c', '#ffffff'],
            512: ['#dc2626', '#ffffff'],
            1024: ['#059669', '#ffffff'],
            2048: ['#fbbf24', '#090b10']
        };

        let board = [], prevBoard = null, prevScore = 0;
        let score = 0, moves = 0, maxTile = 2, over = false, paused = false;

        function addRandom() {
            const empty = [];
            for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (board[r][c] === 0) empty.push([r, c]);
            if (!empty.length) return;
            const [r, c] = empty[Math.floor(Math.random() * empty.length)];
            board[r][c] = Math.random() < 0.9 ? 2 : 4;
        }

        function canMove() {
            for (let r = 0; r < SIZE; r++) {
                for (let c = 0; c < SIZE; c++) {
                    if (board[r][c] === 0) return true;
                    if (c < SIZE - 1 && board[r][c] === board[r][c + 1]) return true;
                    if (r < SIZE - 1 && board[r][c] === board[r + 1][c]) return true;
                }
            }
            return false;
        }

        function updateHud() {
            const best = saveBest('3', score);
            emitHud({
                score, best,
                extra1Label: 'EN BÜYÜK TAŞ', extra1Val: String(maxTile),
                extra2Label: 'HAMLE', extra2Val: moves + ' (Geri Al: C)',
                paused, over,
                overText: 'Hamle Kalmadı! En Büyük Taş: ' + maxTile + ' • Skor: ' + score
            });
        }

        function draw() {
            ctx.fillStyle = '#090f1e';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            for (let r = 0; r < SIZE; r++) {
                for (let c = 0; c < SIZE; c++) {
                    const val = board[r][c];
                    const [bg, fg] = COLORS[val] || ['#f43f5e', '#ffffff'];
                    const x = PAD + c * (CELL + PAD);
                    const y = PAD + r * (CELL + PAD);

                    ctx.fillStyle = bg;
                    if (val >= 128) { ctx.shadowColor = bg; ctx.shadowBlur = 12; }
                    ctx.beginPath();
                    ctx.roundRect(x, y, CELL, CELL, 14);
                    ctx.fill();
                    ctx.shadowBlur = 0;

                    if (val > 0) {
                        ctx.fillStyle = fg;
                        const fs = val >= 1024 ? 30 : (val >= 128 ? 36 : 42);
                        ctx.font = `800 ${fs}px Space Grotesk, sans-serif`;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(String(val), x + CELL / 2, y + CELL / 2 + 2);
                    }
                }
            }
        }

        function slideLine(line) {
            const nz = line.filter(v => v !== 0);
            let gained = 0, mergedMax = 0;
            for (let i = 0; i < nz.length - 1; i++) {
                if (nz[i] === nz[i + 1]) {
                    nz[i] *= 2;
                    gained += nz[i];
                    if (nz[i] > mergedMax) mergedMax = nz[i];
                    nz.splice(i + 1, 1);
                }
            }
            while (nz.length < SIZE) nz.push(0);
            return { line: nz, gained, mergedMax };
        }

        function move(dir) {
            if (over || paused) return;
            const snapshot = board.map(row => row.slice());
            const oldScore = score;
            let moved = false, totalGain = 0, topMerge = 0;

            if (dir === 'left' || dir === 'right') {
                for (let r = 0; r < SIZE; r++) {
                    let row = board[r].slice();
                    if (dir === 'right') row.reverse();
                    const res = slideLine(row);
                    if (dir === 'right') res.line.reverse();
                    if (res.line.some((v, i) => v !== board[r][i])) moved = true;
                    board[r] = res.line;
                    totalGain += res.gained;
                    if (res.mergedMax > topMerge) topMerge = res.mergedMax;
                }
            } else {
                for (let c = 0; c < SIZE; c++) {
                    let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
                    if (dir === 'down') col.reverse();
                    const res = slideLine(col);
                    if (dir === 'down') res.line.reverse();
                    for (let r = 0; r < SIZE; r++) {
                        if (board[r][c] !== res.line[r]) moved = true;
                        board[r][c] = res.line[r];
                    }
                    totalGain += res.gained;
                    if (res.mergedMax > topMerge) topMerge = res.mergedMax;
                }
            }

            if (moved) {
                prevBoard = snapshot; prevScore = oldScore;
                score += totalGain; moves++;
                if (topMerge > maxTile) maxTile = topMerge;
                if (topMerge > 0) SFX.merge(Math.log2(topMerge));
                else SFX.drop();
                addRandom();
                if (!canMove()) { over = true; SFX.gameover(); }
                updateHud();
                draw();
            }
        }

        function reset() {
            board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
            prevBoard = null; prevScore = 0; score = 0; moves = 0; maxTile = 2; over = false; paused = false;
            addRandom(); addRandom();
            updateHud();
            draw();
        }

        // Touch swipe support on canvas
        let sx = 0, sy = 0;
        function onTouchStart(e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
        function onTouchEnd(e) {
            const dx = e.changedTouches[0].clientX - sx;
            const dy = e.changedTouches[0].clientY - sy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
            if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
            else move(dy > 0 ? 'down' : 'up');
        }
        canvas.addEventListener('touchstart', onTouchStart, { passive: true });
        canvas.addEventListener('touchend', onTouchEnd, { passive: true });

        function handleInput(action, isDown) {
            if (isDown === false) return;
            if (action === 'restart') { reset(); return; }
            if (action === 'pause') { paused = !paused; updateHud(); return; }
            if (action === 'action' || action === 'hold') {
                if (prevBoard) { board = prevBoard; score = prevScore; prevBoard = null; over = false; updateHud(); draw(); }
                return;
            }
            if (['up', 'down', 'left', 'right'].includes(action)) move(action);
        }

        reset();
        return {
            id: '3',
            input: handleInput,
            stop: () => {
                canvas.removeEventListener('touchstart', onTouchStart);
                canvas.removeEventListener('touchend', onTouchEnd);
            }
        };
    }

    // ------------------------------------------------------------------------
    // GAME 4: SİBER BLOKLAR (CYBER TETRIS — GHOST PIECE + HOLD + NEXT QUEUE)
    // ------------------------------------------------------------------------
    function createTetrisGame(canvas) {
        const ctx = canvas.getContext('2d');
        const COLS = 10, ROWS = 20, CELL = 28;
        canvas.width = COLS * CELL + 152; // 432px (280 board + 152 side HUD)
        canvas.height = ROWS * CELL;      // 560px

        const SHAPES = {
            I: { m: [[1, 1, 1, 1]], c: '#22d3ee' },
            O: { m: [[1, 1], [1, 1]], c: '#fbbf24' },
            T: { m: [[0, 1, 0], [1, 1, 1]], c: '#a855f7' },
            S: { m: [[0, 1, 1], [1, 1, 0]], c: '#34d399' },
            Z: { m: [[1, 1, 0], [0, 1, 1]], c: '#ef4444' },
            J: { m: [[1, 0, 0], [1, 1, 1]], c: '#3b82f6' },
            L: { m: [[0, 0, 1], [1, 1, 1]], c: '#f97316' }
        };
        const KEYS = Object.keys(SHAPES);

        let grid = [], bag = [], cur = null, nextKey = null, holdKey = null, holdUsed = false;
        let score = 0, lines = 0, level = 1, dropMs = 680, lastDrop = 0;
        let paused = false, over = false, rafId = 0;

        function pullBag() {
            if (!bag.length) {
                bag = KEYS.slice();
                for (let i = bag.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [bag[i], bag[j]] = [bag[j], bag[i]];
                }
            }
            return bag.pop();
        }

        function spawn(forcedKey) {
            const k = forcedKey || nextKey || pullBag();
            if (!forcedKey) nextKey = pullBag();
            const s = SHAPES[k];
            cur = {
                k,
                m: s.m.map(r => r.slice()),
                c: s.c,
                x: Math.floor((COLS - s.m[0].length) / 2),
                y: 0
            };
            holdUsed = false;
            if (collides(cur.m, cur.x, cur.y)) {
                over = true;
                SFX.gameover();
                updateHud();
            }
        }

        function collides(mat, ox, oy) {
            for (let r = 0; r < mat.length; r++) {
                for (let c = 0; c < mat[r].length; c++) {
                    if (!mat[r][c]) continue;
                    const nx = ox + c, ny = oy + r;
                    if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
                    if (ny >= 0 && grid[ny][nx]) return true;
                }
            }
            return false;
        }

        function rotateMat(mat) {
            return mat[0].map((_, i) => mat.map(row => row[i]).reverse());
        }

        function lockPiece() {
            for (let r = 0; r < cur.m.length; r++) {
                for (let c = 0; c < cur.m[r].length; c++) {
                    if (cur.m[r][c] && cur.y + r >= 0) grid[cur.y + r][cur.x + c] = cur.c;
                }
            }
            let cleared = 0;
            for (let r = ROWS - 1; r >= 0; r--) {
                if (grid[r].every(cell => cell !== 0)) {
                    grid.splice(r, 1);
                    grid.unshift(Array(COLS).fill(0));
                    cleared++;
                    r++;
                }
            }
            if (cleared > 0) {
                const pts = [0, 100, 300, 500, 800][cleared] || 800;
                score += pts * level;
                lines += cleared;
                level = 1 + Math.floor(lines / 8);
                dropMs = Math.max(95, 680 - (level - 1) * 58);
                SFX.clear(cleared);
            } else {
                SFX.drop();
            }
            spawn();
            updateHud();
        }

        function updateHud() {
            const best = saveBest('4', score);
            emitHud({
                score, best,
                extra1Label: 'SATIR', extra1Val: String(lines),
                extra2Label: 'SEVİYE', extra2Val: level + ' (Tut: C • Bırak: Space)',
                paused, over,
                overText: 'Bloklar Tepeye Ulaştı! Satır: ' + lines + ' • Skor: ' + score
            });
        }

        function reset() {
            grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
            bag = []; holdKey = null; holdUsed = false; nextKey = pullBag();
            score = 0; lines = 0; level = 1; dropMs = 680; lastDrop = performance.now();
            paused = false; over = false;
            spawn();
            updateHud();
        }

        function drawMiniPiece(key, ox, oy) {
            if (!key) return;
            const s = SHAPES[key];
            const sz = 20;
            s.m.forEach((row, r) => row.forEach((v, c) => {
                if (!v) return;
                ctx.fillStyle = s.c;
                ctx.beginPath();
                ctx.roundRect(ox + c * sz, oy + r * sz, sz - 2, sz - 2, 4);
                ctx.fill();
            }));
        }

        function draw() {
            ctx.fillStyle = '#070c18';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Board background
            ctx.fillStyle = '#0b1224';
            ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

            // Grid lines
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
            ctx.lineWidth = 1;
            for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke(); }
            for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke(); }

            // Placed blocks
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    if (!grid[r][c]) continue;
                    ctx.fillStyle = grid[r][c];
                    ctx.beginPath();
                    ctx.roundRect(c * CELL + 1.5, r * CELL + 1.5, CELL - 3, CELL - 3, 5);
                    ctx.fill();
                }
            }

            if (cur && !over) {
                // Ghost piece drop preview
                let gy = cur.y;
                while (!collides(cur.m, cur.x, gy + 1)) gy++;
                ctx.strokeStyle = cur.c;
                ctx.globalAlpha = 0.32;
                ctx.lineWidth = 1.6;
                cur.m.forEach((row, r) => row.forEach((v, c) => {
                    if (v) ctx.strokeRect((cur.x + c) * CELL + 3, (gy + r) * CELL + 3, CELL - 6, CELL - 6);
                }));
                ctx.globalAlpha = 1;

                // Active piece
                ctx.fillStyle = cur.c;
                cur.m.forEach((row, r) => row.forEach((v, c) => {
                    if (!v) return;
                    ctx.beginPath();
                    ctx.roundRect((cur.x + c) * CELL + 1.5, (cur.y + r) * CELL + 1.5, CELL - 3, CELL - 3, 5);
                    ctx.fill();
                }));
            }

            // Side panel (Next + Hold)
            const sx = COLS * CELL + 16;
            ctx.fillStyle = '#94a3b8';
            ctx.font = '700 11px JetBrains Mono, monospace';
            ctx.textAlign = 'left';
            ctx.fillText('SIRADAKİ', sx, 28);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(sx, 38, 120, 88);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.strokeRect(sx, 38, 120, 88);
            drawMiniPiece(nextKey, sx + 22, 62);

            ctx.fillStyle = '#94a3b8';
            ctx.fillText('BEKLET (C)', sx, 160);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(sx, 170, 120, 88);
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
            ctx.strokeRect(sx, 170, 120, 88);
            drawMiniPiece(holdKey, sx + 22, 194);
        }

        function loop(now) {
            if (!paused && !over && now - lastDrop >= dropMs) {
                if (!collides(cur.m, cur.x, cur.y + 1)) cur.y++;
                else lockPiece();
                lastDrop = now;
            }
            draw();
            rafId = requestAnimationFrame(loop);
        }

        function handleInput(action, isDown) {
            if (isDown === false) return;
            if (action === 'pause') { paused = !paused; updateHud(); return; }
            if (action === 'restart') { reset(); return; }
            if (paused || over || !cur) return;

            if (action === 'left' && !collides(cur.m, cur.x - 1, cur.y)) cur.x--;
            if (action === 'right' && !collides(cur.m, cur.x + 1, cur.y)) cur.x++;
            if (action === 'down') {
                if (!collides(cur.m, cur.x, cur.y + 1)) { cur.y++; score += 1; updateHud(); }
                else lockPiece();
            }
            if (action === 'up') {
                const rot = rotateMat(cur.m);
                const kicks = [0, -1, 1, -2, 2];
                for (const k of kicks) {
                    if (!collides(rot, cur.x + k, cur.y)) { cur.m = rot; cur.x += k; break; }
                }
            }
            if (action === 'action') { // Hard Drop (Space)
                while (!collides(cur.m, cur.x, cur.y + 1)) { cur.y++; score += 2; }
                lockPiece();
            }
            if (action === 'hold' && !holdUsed) {
                const curK = cur.k;
                if (holdKey) spawn(holdKey);
                else spawn();
                holdKey = curK;
                holdUsed = true;
            }
        }

        reset();
        rafId = requestAnimationFrame(loop);
        return {
            id: '4',
            input: handleInput,
            stop: () => cancelAnimationFrame(rafId)
        };
    }

    // ------------------------------------------------------------------------
    // PUBLIC ARCADE API
    // ------------------------------------------------------------------------
    window.ARCADE_GAMES = [
        {
            id: '1',
            loginCode: 'Oyun1',
            tag: 'KLASİK REFLEKS • KOMBO SİSTEMİ',
            title: 'Neon Sinyal Yılanı',
            desc: 'Siber devre matrisinde veri paketlerini topla, altın bonuslarla kombo katla ve dinamik beliren kırmızı engellerden kaç!',
            controls: 'Yön Tuşları / WASD • Duraklat: P • Mobilde Alt Tuşlar',
            accent: '#34d399',
            factory: createSnakeGame
        },
        {
            id: '2',
            loginCode: 'Oyun2',
            tag: '60 FPS UZAY AKSİYONU • BOSS DALGALARI',
            title: 'Uzay Savunma (Star Interceptor)',
            desc: 'Gelen düşman filolarını ve dev Boss gemilerini yok et; Çift Lazer (L) ve Kalkan (K) güçlendirmelerini toplayıp dalgaları aş!',
            controls: 'Sol/Sağ veya Parmağınla Kaydır • Otomatik + Boşluk Ateş',
            accent: '#38bdf8',
            factory: createShooterGame
        },
        {
            id: '3',
            loginCode: 'Oyun3',
            tag: 'STRATEJİ BULMACASI • GERİ AL DESTEKLİ',
            title: 'Kuantum 2048',
            desc: 'Sayı taşlarını birleştirerek 2048 hedefine ulaş. Yanlış hamlede C tuşuyla 1 adım geri al, mobilde kaydırarak oyna!',
            controls: 'Yön Tuşları / WASD veya Kaydır • Geri Al: C / Aksiyon',
            accent: '#a855f7',
            factory: create2048Game
        },
        {
            id: '4',
            loginCode: 'Oyun4',
            tag: 'EFSANE PUZZLE • HAYALET ÖNİZLEME & HOLD',
            title: 'Siber Bloklar (Tetris)',
            desc: '7-bag adil parça sistemi, Hayalet Düşüş Önizlemesi, Parça Bekletme (Hold) ve Hızlı Düşüş (Space) ile tam donanımlı Tetris!',
            controls: 'Sol/Sağ: Hareket • Yukarı: Döndür • Boşluk: Hızlı Bırak • C: Beklet',
            accent: '#f59e0b',
            factory: createTetrisGame
        }
    ];

    window.ArcadeEngine = {
        registerStrategy(meta) {
            const idx = window.ARCADE_GAMES.findIndex(g => g.id === String(meta.id));
            if (idx >= 0) window.ARCADE_GAMES[idx] = meta;
            else window.ARCADE_GAMES.push(meta);
            window.ARCADE_GAMES.sort((a, b) => Number(a.id) - Number(b.id));
        },
        start(gameId, canvas, onHud) {
            this.stop();
            hudCallback = onHud;
            const meta = window.ARCADE_GAMES.find(g => g.id === String(gameId));
            if (!meta) return null;
            activeGame = meta.factory(canvas);
            return meta;
        },
        startStrategy(gameId, canvas, dockEl, onHud) {
            this.stop();
            hudCallback = onHud;
            const meta = window.ARCADE_GAMES.find(g => g.id === String(gameId));
            if (!meta) return null;
            activeGame = meta.factory(canvas, dockEl);
            return meta;
        },
        stop() {
            if (activeGame && activeGame.stop) activeGame.stop();
            activeGame = null;
        },
        input(action, isDown) {
            if (activeGame && activeGame.input) activeGame.input(action, isDown);
        },
        toggleSound() {
            soundEnabled = !soundEnabled;
            return soundEnabled;
        },
        isSoundOn: () => soundEnabled,
        getBest,
        saveBest,
        emitHud,
        sfx: SFX
    };
})();
