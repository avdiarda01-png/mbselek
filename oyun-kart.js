/* ============================================================================
   OYUN 7: GÖLGE DÜELLOSU 2D — TAKTİK KART STRATEJİ & 6 BOSS
   - Özel çizim 2D Kahraman + 6 benzersiz animasyonlu 2D Boss (Ejderha, Golem, İmparator)
   - Kılıç kesiği, ateş topu, yıldırım, kalkan kubbesi ve zehir 2D savaş efektleri
   - 16 farklı taktik kart, Boss sonrası 3 karttan deste kurma + Pasif Kalıntılar (Relics)
   ============================================================================ */
(function () {
    'use strict';

    const W = 900, H = 430;

    const CARD_POOL = [
        { id: 'strike',    name: 'Siber Kılıç',      cost: 1, type: 'atk',   col: '#ef4444', icon: '⚔', dmg: 9,  desc: '9 Hasar ver.' },
        { id: 'shield',    name: 'Aegis Kalkanı',    cost: 1, type: 'def',   col: '#38bdf8', icon: '🛡', blk: 9,  desc: '9 Kalkan kazan.' },
        { id: 'heavy',     name: 'Plazma Darbesi',   cost: 2, type: 'atk',   col: '#f97316', icon: '🔥', dmg: 20, desc: '20 Ağır hasar ver.' },
        { id: 'twin',      name: 'Çift Kesik',       cost: 1, type: 'atk',   col: '#f43f5e', icon: '⚡', dmg: 6, hits: 2, desc: '2 kez 6 hasar ver (Güç 2x işler).' },
        { id: 'fortress',  name: 'Demir Kale',       cost: 2, type: 'def',   col: '#60a5fa', icon: '🏰', blk: 19, desc: '19 Kalkan kazan.' },
        { id: 'venom',     name: 'Zehirli Hançer',   cost: 1, type: 'skill', col: '#22c55e', icon: '☠', dmg: 5, poison: 5, desc: '5 Hasar + 5 Zehir uygula.' },
        { id: 'weaken',    name: 'Kör Edici Işık',   cost: 1, type: 'skill', col: '#eab308', icon: '✦', blk: 5, weak: 2, desc: '5 Kalkan + Düşmana 2 tur Zayıflatma (-%30 hasar).' },
        { id: 'vamp',      name: 'Kan Emici',        cost: 2, type: 'atk',   col: '#ec4899', icon: '🩸', dmg: 13, heal: 8, desc: '13 Hasar ver ve 8 Can yenile.' },
        { id: 'surge',     name: 'Aşırı Yükleme',    cost: 0, type: 'skill', col: '#a855f7', icon: '🔋', mana: 2, draw: 1, desc: '+2 Mana kazan ve 1 kart çek.' },
        { id: 'rage',      name: 'Savaş Öfkesi',     cost: 1, type: 'power', col: '#fb923c', icon: '💪', str: 4, desc: 'Savaş boyunca tüm saldırılara +4 Güç.' },
        { id: 'nova',      name: 'Yıldırım Patlaması',cost: 2, type: 'atk',  col: '#c084fc', icon: '🌩', dmg: 16, draw: 1, desc: '16 Hasar ver ve 1 kart çek.' },
        { id: 'execute',   name: 'Gölge İnfazı',     cost: 2, type: 'atk',   col: '#be123c', icon: '💀', dmg: 14, exec: true, desc: '14 Hasar (Boss %50 HP altındaysa 28!).' },
        { id: 'bash',      name: 'Kalkan Ezici',     cost: 1, type: 'atk',   col: '#0ea5e9', icon: '🔨', blkDmg: true, desc: 'Mevcut Kalkanın kadar Hasar ver!' },
        { id: 'meditate',  name: 'Kristal Şifa',     cost: 1, type: 'skill', col: '#34d399', icon: '💚', heal: 14, blk: 6, desc: '14 Can yenile ve 6 Kalkan kazan.' },
        { id: 'catalyst',  name: 'Zehir Katalizörü', cost: 1, type: 'skill', col: '#16a34a', icon: '🧪', dblPoison: true, desc: 'Düşmandaki Zehir miktarını İKİYE katla!' },
        { id: 'meteor',    name: 'Kıyamet Meteoru',  cost: 3, type: 'atk',   col: '#f59e0b', icon: '☄', dmg: 38, desc: '38 Devasa hasar ver!' }
    ];

    const BOSSES = [
        { name: 'Siber Muhafız',     role: 'sentinel', hp: 72,  col: '#38bdf8', moves: [{ t: 'atk', v: 10 }, { t: 'defAtk', b: 9, v: 7 }, { t: 'atk', v: 13 }] },
        { name: 'Plazma Büyücüsü',   role: 'lich',     hp: 96,  col: '#a855f7', moves: [{ t: 'atk', v: 12 }, { t: 'poison', v: 4, d: 8 }, { t: 'atk', v: 17 }] },
        { name: 'Demir Golem',       role: 'golem',    hp: 128, col: '#94a3b8', moves: [{ t: 'defAtk', b: 14, v: 9 }, { t: 'atk', v: 20 }, { t: 'defAtk', b: 16, v: 12 }] },
        { name: 'Gölge Suikastçı',   role: 'assassin', hp: 145, col: '#f43f5e', moves: [{ t: 'multi', v: 7, n: 3 }, { t: 'poison', v: 5, d: 10 }, { t: 'atk', v: 22 }] },
        { name: 'Ateş Ejderhası',    role: 'dragon',   hp: 185, col: '#f97316', moves: [{ t: 'atk', v: 21 }, { t: 'defAtk', b: 16, v: 15 }, { t: 'multi', v: 9, n: 3 }] },
        { name: 'Kuantum İmparatoru',role: 'emperor',  hp: 240, col: '#fbbf24', moves: [{ t: 'multi', v: 10, n: 3 }, { t: 'defAtk', b: 20, v: 18 }, { t: 'atk', v: 30 }] }
    ];

    const RELICS = [
        { id: 'iron',  name: 'Demir Tılsım',    desc: 'Her tur başında +5 Kalkan' },
        { id: 'flame', name: 'Alev Yüzüğü',     desc: 'Her savaşta +3 Güç ile başla' },
        { id: 'blood', name: 'Kan Taşı',        desc: 'Boss yenince +18 Can yenile' },
        { id: 'mana',  name: 'Kuantum Çekirdek',desc: 'Maksimum Mana +1 (4 Mana!)' },
        { id: 'quill', name: 'Bilge Tüyü',      desc: 'Her tur +1 ekstra kart çek' }
    ];

    function createCardDuel2D(canvas, dockEl) {
        const ctx = canvas.getContext('2d');
        canvas.width = W;
        canvas.height = H;

        let bossIdx = 0, score = 0, paused = false, over = false;
        let hero = { hp: 85, maxHp: 85, blk: 0, mana: 3, maxMana: 3, str: 0, poison: 0, lunge: 0, hurt: 0 };
        let boss = { hp: 72, maxHp: 72, blk: 0, poison: 0, weak: 0, moveIdx: 0, lunge: 0, hurt: 0 };
        let deck = [], drawPile = [], hand = [], discard = [], relics = [];
        let rewardChoices = null;
        let fx = [], floats = [], slashes = [];
        let animT = 0, shakeT = 0, lastTs = 0, rafId = 0;
        let statusMsg = 'Kartlarını oynayarak 6 benzersiz 2D Boss\'u alt et!';

        const SFX = () => (window.ArcadeEngine && window.ArcadeEngine.sfx) || {};

        function shuffle(arr) {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
            }
            return a;
        }

        function addFx(x, y, col, n) {
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, sp = 45 + Math.random() * 140;
                fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5 + Math.random() * 0.35, col, sz: 3 + Math.random() * 3.5 });
            }
        }
        function addFloat(x, y, txt, col) { floats.push({ x, y, txt, col, life: 1.0 }); }
        function addSlash(x1, y1, x2, y2, col) { slashes.push({ x1, y1, x2, y2, col, life: 0.35 }); }

        function drawCards(n) {
            for (let i = 0; i < n; i++) {
                if (hand.length >= 8) break;
                if (drawPile.length === 0) {
                    if (discard.length === 0) break;
                    drawPile = shuffle(discard);
                    discard = [];
                }
                hand.push(drawPile.pop());
            }
        }

        function startBattle(idx) {
            bossIdx = idx;
            const bDef = BOSSES[bossIdx];
            boss = { hp: bDef.hp, maxHp: bDef.hp, blk: 0, poison: 0, weak: 0, moveIdx: 0, lunge: 0, hurt: 0 };
            hero.str = relics.some(r => r.id === 'flame') ? 3 : 0;
            hero.poison = 0;
            hero.maxMana = relics.some(r => r.id === 'mana') ? 4 : 3;
            drawPile = shuffle(deck);
            hand = []; discard = [];
            rewardChoices = null;
            startPlayerTurn();
        }

        function startPlayerTurn() {
            hero.blk = relics.some(r => r.id === 'iron') ? 5 : 0;
            hero.mana = hero.maxMana;
            if (hero.poison > 0) {
                hero.hp = Math.max(0, hero.hp - hero.poison);
                addFloat(220, 175, '-' + hero.poison + ' Zehir', '#22c55e');
                hero.poison = Math.max(0, hero.poison - 1);
            }
            const drawCnt = 5 + (relics.some(r => r.id === 'quill') ? 1 : 0);
            drawCards(drawCnt);
            statusMsg = BOSSES[bossIdx].name + ' karşısında! Mana: ' + hero.mana + '/' + hero.maxMana;
            renderDock();
            pushHud();
        }

        function dealBossDmg(amount, col) {
            let d = Math.max(0, Math.round(amount));
            if (boss.blk > 0) {
                const abs = Math.min(boss.blk, d);
                boss.blk -= abs; d -= abs;
            }
            boss.hp = Math.max(0, boss.hp - d);
            boss.hurt = 0.3;
            shakeT = 0.16;
            addSlash(635, 165, 725, 255, col || '#ef4444');
            addFx(680, 210, col || '#ef4444', 14);
            addFloat(680, 155, '-' + Math.round(amount), col || '#ef4444');
        }

        function playCard(idx) {
            if (over || rewardChoices) return;
            const c = hand[idx];
            if (!c) return;
            if (hero.mana < c.cost) { statusMsg = 'Yetersiz Mana! Turu Bitir butonuna bas.'; renderDock(); return; }

            hero.mana -= c.cost;
            hand.splice(idx, 1);
            discard.push(c);
            hero.lunge = 1;

            if (c.dmg || c.blkDmg) {
                const hits = c.hits || 1;
                for (let h = 0; h < hits; h++) {
                    let base = c.blkDmg ? hero.blk : c.dmg;
                    if (c.exec && boss.hp <= boss.maxHp * 0.5) base *= 2;
                    dealBossDmg(base + hero.str, c.col);
                }
                if (SFX().hit) SFX().hit();
            }
            if (c.blk) {
                hero.blk += c.blk;
                addFx(220, 220, '#38bdf8', 10);
                addFloat(220, 160, '+' + c.blk + ' Kalkan', '#38bdf8');
                if (SFX().drop) SFX().drop();
            }
            if (c.heal) {
                hero.hp = Math.min(hero.maxHp, hero.hp + c.heal);
                addFx(220, 220, '#34d399', 10);
                addFloat(220, 145, '+' + c.heal + ' Can', '#34d399');
            }
            if (c.poison) { boss.poison += c.poison; addFloat(680, 130, '+' + c.poison + ' Zehir', '#22c55e'); }
            if (c.dblPoison && boss.poison > 0) { boss.poison *= 2; addFloat(680, 130, 'ZEHİR x2!', '#22c55e'); }
            if (c.weak) { boss.weak += c.weak; addFloat(680, 130, 'ZAYIFLATILDI', '#eab308'); }
            if (c.str) { hero.str += c.str; addFloat(220, 145, '+' + c.str + ' GÜÇ', '#fb923c'); }
            if (c.mana) { hero.mana += c.mana; addFloat(220, 145, '+' + c.mana + ' MANA', '#a855f7'); }
            if (c.draw) drawCards(c.draw);

            if (boss.hp <= 0) {
                onBossDefeated();
                return;
            }
            renderDock();
            pushHud();
        }

        function onBossDefeated() {
            score += 300 * (bossIdx + 1);
            if (SFX().clear) SFX().clear(3);
            if (relics.some(r => r.id === 'blood')) hero.hp = Math.min(hero.maxHp, hero.hp + 18);
            hero.hp = Math.min(hero.maxHp, hero.hp + 14);

            if (bossIdx >= BOSSES.length - 1) {
                over = true;
                score += hero.hp * 25;
                statusMsg = 'TÜM 6 BOSS YENİLDİ! Gölge Düellosu Şampiyonusun!';
                renderDock(); pushHud();
                return;
            }

            // Grant a new relic + 3 card reward choices
            const availRelics = RELICS.filter(r => !relics.some(x => x.id === r.id));
            if (availRelics.length) relics.push(availRelics[Math.floor(Math.random() * availRelics.length)]);
            rewardChoices = shuffle(CARD_POOL.slice(2)).slice(0, 3);
            statusMsg = BOSSES[bossIdx].name + ' yenildi! Destene eklemek için 1 kart seç.';
            renderDock();
            pushHud();
        }

        function endTurn() {
            if (over || rewardChoices) return;
            discard.push(...hand);
            hand = [];

            // Boss poison tick
            if (boss.poison > 0) {
                boss.hp = Math.max(0, boss.hp - boss.poison);
                addFloat(680, 150, '-' + boss.poison + ' Zehir', '#22c55e');
                boss.poison = Math.max(0, boss.poison - 1);
                if (boss.hp <= 0) { onBossDefeated(); return; }
            }

            // Boss Action
            const bDef = BOSSES[bossIdx];
            const mv = bDef.moves[boss.moveIdx % bDef.moves.length];
            boss.moveIdx++;
            boss.blk = 0;
            boss.lunge = 1;
            const wMul = boss.weak > 0 ? 0.7 : 1;
            if (boss.weak > 0) boss.weak--;

            const hitHero = (raw) => {
                let d = Math.max(1, Math.round(raw * wMul));
                if (hero.blk > 0) {
                    const abs = Math.min(hero.blk, d);
                    hero.blk -= abs; d -= abs;
                }
                hero.hp = Math.max(0, hero.hp - d);
                hero.hurt = 0.35;
                shakeT = 0.22;
                addSlash(265, 175, 175, 255, bDef.col);
                addFx(220, 220, bDef.col, 14);
                addFloat(220, 165, d > 0 ? ('-' + d) : 'BLOK!', d > 0 ? '#ef4444' : '#38bdf8');
            };

            if (mv.t === 'atk') hitHero(mv.v);
            else if (mv.t === 'defAtk') { boss.blk += mv.b; hitHero(mv.v); }
            else if (mv.t === 'multi') { for (let k = 0; k < mv.n; k++) hitHero(mv.v); }
            else if (mv.t === 'poison') { hitHero(mv.d); hero.poison += mv.v; }

            if (SFX().hit) SFX().hit();
            if (hero.hp <= 0) {
                over = true;
                if (SFX().gameover) SFX().gameover();
                statusMsg = 'Kahraman düştü! Boss ' + (bossIdx + 1) + '/6 seviyesinde elendin.';
                renderDock(); pushHud();
                return;
            }
            startPlayerTurn();
        }

        // ---- 2D ILLUSTRATED HERO & 6 BOSS RENDERERS ----
        function drawHero2D(x, y) {
            ctx.save();
            const bob = Math.sin(animT * 3.5) * 4;
            ctx.translate(x + hero.lunge * 28, y + bob);
            // Ground shadow
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath(); ctx.ellipse(0, 68, 42, 13, 0, 0, Math.PI * 2); ctx.fill();
            // Flowing Cyan Cape
            ctx.fillStyle = '#0284c7';
            ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(-52 - Math.sin(animT * 5) * 6, 56); ctx.lineTo(-4, 52); ctx.closePath(); ctx.fill();
            // Armored Torso
            ctx.fillStyle = hero.hurt > 0 ? '#ffffff' : '#1e293b';
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
            ctx.fillRect(-20, -20, 40, 62); ctx.strokeRect(-20, -20, 40, 62);
            // Glowing Chest Core
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(0, 4, 8, 0, Math.PI * 2); ctx.fill();
            // Helmet & Visor
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.arc(0, -36, 18, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#38bdf8'; ctx.fillRect(-10, -40, 22, 6);
            // Glowing Cyber Blade
            ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(22, 8); ctx.lineTo(58, -32); ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(22, 8); ctx.lineTo(58, -32); ctx.stroke();
            // Shield Dome
            if (hero.blk > 0) {
                ctx.strokeStyle = 'rgba(56,189,248,0.85)'; ctx.lineWidth = 3;
                ctx.fillStyle = 'rgba(56,189,248,0.12)';
                ctx.beginPath(); ctx.arc(0, 6, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
        }

        function drawBoss2D(x, y, def) {
            ctx.save();
            const bob = Math.sin(animT * 3 + 1) * 5;
            ctx.translate(x - boss.lunge * 28, y + bob);
            // Ground shadow
            ctx.fillStyle = 'rgba(0,0,0,0.48)';
            ctx.beginPath(); ctx.ellipse(0, 74, 56, 16, 0, 0, Math.PI * 2); ctx.fill();

            if (def.role === 'dragon') {
                // Flapping Dragon Wings
                const wy = Math.sin(animT * 6) * 20;
                ctx.fillStyle = '#9a3412';
                ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-78, -58 + wy); ctx.lineTo(-42, 24); ctx.closePath(); ctx.fill();
                ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(78, -58 + wy); ctx.lineTo(42, 24); ctx.closePath(); ctx.fill();
                ctx.fillStyle = boss.hurt > 0 ? '#ffffff' : '#ea580c';
                ctx.beginPath(); ctx.ellipse(0, 4, 34, 46, 0, 0, Math.PI * 2); ctx.fill();
                // Horns & Fiery Eyes
                ctx.fillStyle = '#fde047';
                ctx.beginPath(); ctx.moveTo(-18, -34); ctx.lineTo(-32, -62); ctx.lineTo(-6, -40); ctx.fill();
                ctx.beginPath(); ctx.moveTo(18, -34); ctx.lineTo(32, -62); ctx.lineTo(6, -40); ctx.fill();
                ctx.fillStyle = '#fef08a'; ctx.fillRect(-14, -24, 9, 6); ctx.fillRect(5, -24, 9, 6);
            } else if (def.role === 'emperor') {
                // Rotating Runic Halo
                ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(0, -6, 62, animT, animT + 4.8); ctx.stroke();
                ctx.fillStyle = boss.hurt > 0 ? '#ffffff' : '#1e1b4b';
                ctx.beginPath(); ctx.moveTo(-36, 56); ctx.lineTo(-24, -36); ctx.lineTo(24, -36); ctx.lineTo(36, 56); ctx.closePath(); ctx.fill();
                // Crown
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath(); ctx.moveTo(-22, -38); ctx.lineTo(-16, -64); ctx.lineTo(0, -48); ctx.lineTo(16, -64); ctx.lineTo(22, -38); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#fde047'; ctx.fillRect(-13, -24, 9, 5); ctx.fillRect(4, -24, 9, 5);
            } else if (def.role === 'golem') {
                ctx.fillStyle = boss.hurt > 0 ? '#ffffff' : '#475569';
                ctx.fillRect(-40, -34, 80, 88);
                ctx.fillStyle = '#f97316';
                ctx.beginPath(); ctx.arc(0, 8, 16, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fef08a'; ctx.fillRect(-16, -20, 10, 6); ctx.fillRect(6, -20, 10, 6);
            } else {
                // Sentinel / Lich / Assassin
                ctx.fillStyle = boss.hurt > 0 ? '#ffffff' : '#1e293b';
                ctx.strokeStyle = def.col; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(0, 6, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = def.col;
                ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(0, -56); ctx.lineTo(24, -22); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, -10, 9, 5); ctx.fillRect(5, -10, 9, 5);
            }

            if (boss.blk > 0) {
                ctx.strokeStyle = 'rgba(148,163,184,0.85)'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(0, 4, 70, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
        }

        function draw() {
            ctx.save();
            if (shakeT > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);

            // Colosseum Backdrop
            const bg = ctx.createLinearGradient(0, 0, 0, H);
            bg.addColorStop(0, '#0b1024');
            bg.addColorStop(0.68, '#171d3a');
            bg.addColorStop(1, '#090d1a');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            // Glowing Moon / Portal in center background
            const moon = ctx.createRadialGradient(W / 2, 145, 10, W / 2, 145, 120);
            moon.addColorStop(0, BOSSES[bossIdx].col + '44');
            moon.addColorStop(1, 'transparent');
            ctx.fillStyle = moon;
            ctx.beginPath(); ctx.arc(W / 2, 145, 120, 0, Math.PI * 2); ctx.fill();

            // Arena Floor Horizon
            ctx.fillStyle = '#131b30';
            ctx.fillRect(0, 290, W, H - 290);
            ctx.strokeStyle = 'rgba(56,189,248,0.28)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 290); ctx.lineTo(W, 290); ctx.stroke();

            // Characters
            drawHero2D(220, 232);
            drawBoss2D(680, 224, BOSSES[bossIdx]);

            // Hero HP & Status Bar
            ctx.fillStyle = '#0f172a'; ctx.fillRect(110, 325, 220, 18);
            ctx.fillStyle = '#34d399'; ctx.fillRect(110, 325, 220 * (hero.hp / hero.maxHp), 18);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
            ctx.fillText('KAHRAMAN  ♥ ' + hero.hp + '/' + hero.maxHp + (hero.blk ? '  🛡' + hero.blk : '') + (hero.str ? '  💪+' + hero.str : ''), 220, 338);

            // Boss HP & Intent Banner
            const bDef = BOSSES[bossIdx];
            ctx.fillStyle = '#0f172a'; ctx.fillRect(560, 325, 240, 18);
            ctx.fillStyle = bDef.col; ctx.fillRect(560, 325, 240 * (boss.hp / boss.maxHp), 18);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(bDef.name + '  ♥ ' + boss.hp + '/' + boss.maxHp + (boss.blk ? ' 🛡' + boss.blk : '') + (boss.poison ? ' ☠' + boss.poison : ''), 680, 338);

            // Boss Next Intent Box
            const mv = bDef.moves[boss.moveIdx % bDef.moves.length];
            const intentTxt = mv.t === 'atk' ? ('⚔ Saldırı: ' + mv.v)
                : (mv.t === 'defAtk' ? ('🛡+' + mv.b + ' & ⚔' + mv.v)
                : (mv.t === 'multi' ? ('⚔ Çoklu: ' + mv.v + '×' + mv.n) : ('☠ Zehir ' + mv.v + ' & ⚔' + mv.d)));
            ctx.fillStyle = 'rgba(239,68,68,0.2)';
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5;
            ctx.fillRect(595, 58, 170, 30); ctx.strokeRect(595, 58, 170, 30);
            ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText('NİYET: ' + intentTxt, 680, 77);

            // Stage Banner
            ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 15px "Space Grotesk", sans-serif'; ctx.textAlign = 'left';
            ctx.fillText('BOSS ' + (bossIdx + 1) + '/6  •  MANA: ' + '◆'.repeat(hero.mana) + '◇'.repeat(Math.max(0, hero.maxMana - hero.mana)), 24, 34);

            // Slashes, FX, Floats
            slashes.forEach(s => {
                ctx.globalAlpha = s.life / 0.35;
                ctx.strokeStyle = s.col; ctx.lineWidth = 6;
                ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
            });
            ctx.globalAlpha = 1;
            fx.forEach(f => {
                ctx.globalAlpha = Math.max(0, f.life);
                ctx.fillStyle = f.col;
                ctx.beginPath(); ctx.arc(f.x, f.y, f.sz, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
            floats.forEach(f => {
                ctx.globalAlpha = Math.max(0, f.life);
                ctx.fillStyle = f.col; ctx.font = 'bold 14px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
                ctx.fillText(f.txt, f.x, f.y);
            });
            ctx.globalAlpha = 1;
            ctx.restore();
        }

        function pushHud() {
            const best = (window.ArcadeEngine && window.ArcadeEngine.saveBest) ? window.ArcadeEngine.saveBest('7', score) : score;
            if (window.ArcadeEngine && window.ArcadeEngine.emitHud) {
                window.ArcadeEngine.emitHud({
                    score, best,
                    extra1Label: 'CAN / MANA',
                    extra1Val: '♥' + hero.hp + ' • ◆' + hero.mana + '/' + hero.maxMana,
                    extra2Label: 'BOSS / DESTE',
                    extra2Val: (bossIdx + 1) + '/6 • ' + deck.length + ' Kart',
                    paused, over,
                    overText: 'Skor: ' + score + ' • Boss ' + (bossIdx + 1) + '/6'
                });
            }
        }

        function renderDock() {
            const relicsHtml = relics.length
                ? relics.map(r => `<span class="st-pill st-pill-on" title="${r.desc}">★ ${r.name}: ${r.desc}</span>`).join('')
                : '<span style="font-size:0.75rem;color:#64748b;">Her Boss zaferinden sonra pasif Kalıntı (Relic) kazanırsın.</span>';

            let bodyHtml = '';
            if (rewardChoices) {
                bodyHtml = `
                    <div class="st-sub" style="color:#fbbf24;">★ BOSS ÖDÜLÜ: DESTENE EKLEMEK İÇİN 1 KART SEÇ</div>
                    <div class="st-shop" style="grid-template-columns:repeat(3,minmax(0,1fr));">
                        ${rewardChoices.map((c, i) => `
                            <button type="button" class="st-shop-card" data-rew="${i}" style="border-top:3px solid ${c.col};">
                                <div style="display:flex;justify-content:space-between;width:100%;"><strong>${c.icon} ${c.name}</strong><span class="mono" style="color:#38bdf8;">${c.cost} Mana</span></div>
                                <small style="color:#cbd5e1;font-size:0.74rem;">${c.desc}</small>
                            </button>
                        `).join('')}
                    </div>
                `;
            } else {
                bodyHtml = `
                    <div class="st-sub">ELİNDEKİ KARTLAR (${hand.length}) • ÇEKİLECEK: ${drawPile.length} • ATILAN: ${discard.length}</div>
                    <div class="st-shop">
                        ${hand.map((c, i) => `
                            <button type="button" class="st-shop-card" data-card="${i}" ${hero.mana < c.cost ? 'style="opacity:0.45;border-top:3px solid ' + c.col + ';"' : 'style="border-top:3px solid ' + c.col + ';"'}>
                                <div style="display:flex;justify-content:space-between;width:100%;font-size:0.8rem;"><strong>${c.icon} ${c.name}</strong><span class="mono" style="color:#38bdf8;">${c.cost}M</span></div>
                                <small style="color:#cbd5e1;font-size:0.71rem;">${c.desc}</small>
                            </button>
                        `).join('')}
                    </div>
                `;
            }

            dockEl.innerHTML = `
                <div class="st-bar">
                    <div class="st-note">${statusMsg}</div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="st-btn st-btn-go" id="cardEndTurnBtn" ${rewardChoices || over ? 'disabled' : ''}>Turu Bitir →</button>
                    </div>
                </div>
                <div class="st-sub">PASİF KALINTILAR (RELICS)</div>
                <div class="st-traits">${relicsHtml}</div>
                ${bodyHtml}
            `;

            const endBtn = dockEl.querySelector('#cardEndTurnBtn');
            if (endBtn) endBtn.onclick = endTurn;
            dockEl.querySelectorAll('[data-card]').forEach(b => b.onclick = () => playCard(parseInt(b.dataset.card, 10)));
            dockEl.querySelectorAll('[data-rew]').forEach(b => b.onclick = () => {
                const chosen = rewardChoices[parseInt(b.dataset.rew, 10)];
                if (chosen) deck.push(chosen);
                startBattle(bossIdx + 1);
            });
        }

        function reset() {
            score = 0; paused = false; over = false;
            hero = { hp: 85, maxHp: 85, blk: 0, mana: 3, maxMana: 3, str: 0, poison: 0, lunge: 0, hurt: 0 };
            relics = [];
            deck = [
                CARD_POOL[0], CARD_POOL[0], CARD_POOL[0], CARD_POOL[0],
                CARD_POOL[1], CARD_POOL[1], CARD_POOL[1],
                CARD_POOL[2], CARD_POOL[5], CARD_POOL[8]
            ];
            startBattle(0);
        }

        function loop(ts) {
            const dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000);
            lastTs = ts;
            animT += dt;
            if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
            if (hero.lunge > 0) hero.lunge = Math.max(0, hero.lunge - dt * 5);
            if (hero.hurt > 0) hero.hurt = Math.max(0, hero.hurt - dt * 4);
            if (boss.lunge > 0) boss.lunge = Math.max(0, boss.lunge - dt * 5);
            if (boss.hurt > 0) boss.hurt = Math.max(0, boss.hurt - dt * 4);
            fx.forEach(f => { f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; });
            fx = fx.filter(f => f.life > 0);
            floats.forEach(f => { f.y -= 30 * dt; f.life -= dt; });
            floats = floats.filter(f => f.life > 0);
            slashes.forEach(s => { s.life -= dt; });
            slashes = slashes.filter(s => s.life > 0);
            draw();
            rafId = requestAnimationFrame(loop);
        }

        reset();
        rafId = requestAnimationFrame(loop);

        return {
            stop() { cancelAnimationFrame(rafId); },
            input(act) {
                if (act === 'pause' && !over) { paused = !paused; pushHud(); }
                if (act === 'restart') reset();
            }
        };
    }

    if (window.ArcadeEngine && window.ArcadeEngine.registerStrategy) {
        window.ArcadeEngine.registerStrategy({
            id: '7',
            loginCode: 'Oyun7',
            tag: '2D TAKTİK KART • 6 BOSS & KALINTILAR',
            title: 'Gölge Düellosu 2D (Taktik Kart)',
            desc: 'Özel çizim 2D Kahraman ve 6 benzersiz Boss (Ateş Ejderhası, Demir Golem, Kuantum İmparatoru), 16 taktik kart, pasif Kalıntılar ve kılıç/büyü efektleri!',
            controls: 'Elindeki kartlara tıkla • Boss niyetini takip et • Zafer sonrası yeni kart seç',
            accent: '#f43f5e',
            factory: createCardDuel2D
        });
    }
})();
