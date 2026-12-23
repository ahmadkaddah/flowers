/* =========================================================
   flowers v2 — Main Animated Bouquet, Envelope & PNG Card
   ========================================================= */

(function () {
    'use strict';

    const CFG = window.FlowersConfig;
    const Bouquet = window.FlowersBouquet;
    const AudioFX = window.FlowersAudio;

    const el = {
        body: document.body,
        canvas: document.getElementById('particles-canvas'),
        flowerContainer: document.getElementById('flower-container'),
        flowerSvg: document.getElementById('flower-svg'),
        dynamicText: document.getElementById('dynamic-text'),
        dynamicQuote: document.getElementById('dynamic-quote'),
        giftMetaBadges: document.getElementById('gift-meta-badges'),
        badgeTo: document.getElementById('badge-to'),
        badgeOcc: document.getElementById('badge-occ'),
        fromSignature: document.getElementById('from-signature'),

        envelopeOverlay: document.getElementById('envelope-overlay'),
        envOccasion: document.getElementById('env-occasion'),
        envTitle: document.getElementById('env-title'),
        envFrom: document.getElementById('env-from'),
        openEnvelopeBtn: document.getElementById('open-envelope-btn'),

        shareBtn: document.getElementById('share-btn'),
        saveBtn: document.getElementById('save-btn'),
        soundBtn: document.getElementById('sound-btn'),
        soundLabel: document.getElementById('sound-label'),
        toast: document.getElementById('toast'),

        dockThemes: document.getElementById('dock-themes'),
        dockFlowers: document.getElementById('dock-flowers'),
        dockSkies: document.getElementById('dock-skies')
    };

    const ctx = el.canvas.getContext('2d');

    // Parse & sanitize URL parameters safely
    const params = new URLSearchParams(window.location.search);
    const giftState = {
        name: (params.get('name') || '').trim(),
        from: (params.get('from') || '').trim(),
        msg: (params.get('msg') || '').trim(),
        occ: CFG.occasions[params.get('occ')] ? params.get('occ') : 'general',
        hasUrlTheme: params.get('theme') !== null,
        hasUrlFlower: params.get('flower') !== null,
        themeIdx: params.get('theme') !== null ? CFG.clampIndex(params.get('theme'), CFG.colorThemes.length, 0) : 0,
        flowerIdx: params.get('flower') !== null ? CFG.clampIndex(params.get('flower'), CFG.flowerTypes.length, 0) : 0,
        skyId: CFG.skyThemes.some(s => s.id === params.get('sky')) ? params.get('sky') : 'night'
    };

    const isGiftLink = Boolean(giftState.name || giftState.from || giftState.msg);
    const isMobile = window.innerWidth < 768;

    let particles = [];
    let fireflies = [];
    let mousePetals = [];
    let sparkles = [];

    /* ---------------- Theme & Sky Application ---------------- */
    function applySky(skyId) {
        const sky = CFG.skyThemes.find(s => s.id === skyId) || CFG.skyThemes[0];
        giftState.skyId = sky.id;
        document.documentElement.style.setProperty('--bg-1', sky.bg1);
        document.documentElement.style.setProperty('--bg-2', sky.bg2);
        el.dockSkies.querySelectorAll('.dock-icon-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.sky === sky.id);
        });
    }

    function applyTheme(idx) {
        giftState.themeIdx = CFG.clampIndex(idx, CFG.colorThemes.length, 0);
        const theme = CFG.colorThemes[giftState.themeIdx];
        document.documentElement.style.setProperty('--petal-primary', theme.p1);
        document.documentElement.style.setProperty('--petal-secondary', theme.p2);
        document.documentElement.style.setProperty('--center-color', theme.center);
        document.documentElement.style.setProperty('--petal-glow', theme.glow);

        // Immediately update all falling petals to match new theme!
        particles.forEach(p => { p.color = theme.p1; });

        el.dockThemes.querySelectorAll('.dock-swatch').forEach(b => {
            b.classList.toggle('active', Number(b.dataset.theme) === giftState.themeIdx);
        });
    }

    function updateFlowerDock() {
        el.dockFlowers.querySelectorAll('.dock-icon-btn').forEach(b => {
            b.classList.toggle('active', Number(b.dataset.flower) === giftState.flowerIdx);
        });
    }

    /* ---------------- Display Texts (Fixes name + msg bug!) ---------------- */
    function updateDisplayTexts(pickRandomMsg = false) {
        // Show recipient & occasion badges clearly even when a custom message is present
        const showTo = Boolean(giftState.name);
        const showOcc = giftState.occ !== 'general';
        el.giftMetaBadges.classList.toggle('hidden', !showTo && !showOcc);

        if (showTo) {
            el.badgeTo.textContent = `إلى: ${giftState.name}`;
            el.badgeTo.classList.remove('hidden');
        } else {
            el.badgeTo.classList.add('hidden');
        }

        if (showOcc) {
            el.badgeOcc.textContent = CFG.occasions[giftState.occ].label;
            el.badgeOcc.classList.remove('hidden');
        } else {
            el.badgeOcc.classList.add('hidden');
        }

        if (giftState.msg) {
            el.dynamicText.textContent = giftState.msg;
        } else if (pickRandomMsg || !el.dynamicText.textContent) {
            const pool = giftState.occ !== 'general'
                ? CFG.occasions[giftState.occ].suggestions
                : CFG.messages;
            const base = pool[Math.floor(Math.random() * pool.length)];
            el.dynamicText.textContent = giftState.name && giftState.occ === 'general'
                ? `${base} يا ${giftState.name}`
                : base;
        }

        el.dynamicQuote.textContent = CFG.quotes[Math.floor(Math.random() * CFG.quotes.length)];

        if (giftState.from) {
            el.fromSignature.textContent = `— بكل حب، ${giftState.from}`;
            el.fromSignature.classList.remove('hidden');
        } else {
            el.fromSignature.classList.add('hidden');
        }
    }

    /* ---------------- Bouquet Render & Replay ---------------- */
    function renderBouquet(replay = true) {
        applyTheme(giftState.themeIdx);
        applySky(giftState.skyId);
        updateFlowerDock();
        Bouquet.render(el.flowerSvg, giftState.themeIdx, giftState.flowerIdx);

        if (replay) {
            el.flowerContainer.classList.remove('animate');
            void el.flowerContainer.offsetWidth;
            el.flowerContainer.classList.add('animate');
            createSparkleBurst();
            AudioFX.playBloomChime();
        }
    }

    function replayRandomOrFixed() {
        if (!giftState.hasUrlTheme) {
            giftState.themeIdx = Math.floor(Math.random() * CFG.colorThemes.length);
        }
        if (!giftState.hasUrlFlower) {
            giftState.flowerIdx = Math.floor(Math.random() * CFG.flowerTypes.length);
        }
        updateDisplayTexts(true);
        renderBouquet(true);
    }

    /* ---------------- Ambient Particles, Fireflies & Sparkles ---------------- */
    class PetalParticle {
        constructor() { this.reset(true); }
        reset(initial = false) {
            this.x = Math.random() * el.canvas.width;
            this.y = initial ? Math.random() * el.canvas.height : -20;
            this.size = Math.random() * 5.5 + 3;
            this.speedY = Math.random() * 0.75 + 0.35;
            this.speedX = (Math.random() - 0.5) * 0.45;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 1.1;
            this.opacity = Math.random() * 0.35 + 0.18;
            this.color = CFG.colorThemes[giftState.themeIdx].p1;
        }
        update() {
            this.y += this.speedY;
            this.x += Math.sin(this.y * 0.012) * 0.35 + this.speedX;
            this.rotation += this.rotationSpeed;
            if (this.y > el.canvas.height + 20) this.reset(false);
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(this.size, -this.size, 0, this.size * 2);
            ctx.quadraticCurveTo(-this.size, -this.size, 0, 0);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.fill();
            ctx.restore();
        }
    }

    class Firefly {
        constructor() {
            this.x = Math.random() * el.canvas.width;
            this.y = Math.random() * el.canvas.height;
            this.r = Math.random() * 2.2 + 1;
            this.phase = Math.random() * Math.PI * 2;
            this.vx = (Math.random() - 0.5) * 0.35;
            this.vy = (Math.random() - 0.5) * 0.35;
        }
        update() {
            this.phase += 0.03;
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0) this.x = el.canvas.width;
            if (this.x > el.canvas.width) this.x = 0;
            if (this.y < 0) this.y = el.canvas.height;
            if (this.y > el.canvas.height) this.y = 0;
        }
        draw() {
            const alpha = (Math.sin(this.phase) * 0.5 + 0.5) * 0.65;
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 240, 175, ${alpha})`;
            ctx.shadowBlur = 12;
            ctx.shadowColor = '#ffd166';
            ctx.fill();
            ctx.restore();
        }
    }

    class MousePetal {
        constructor(x, y) {
            this.x = x; this.y = y;
            this.size = Math.random() * 6 + 3.5;
            this.vx = (Math.random() - 0.5) * 2.2;
            this.vy = -(Math.random() * 1.8 + 0.8);
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 4;
            this.life = 1;
            this.color = CFG.colorThemes[giftState.themeIdx].p1;
        }
        update() {
            this.x += this.vx;
            this.vy += 0.07;
            this.y += this.vy;
            this.rotation += this.rotationSpeed;
            this.life -= 0.018;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.life * 0.85);
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(this.size, -this.size, 0, this.size * 2);
            ctx.quadraticCurveTo(-this.size, -this.size, 0, 0);
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.restore();
        }
    }

    class Sparkle {
        constructor(x, y) {
            this.x = x; this.y = y;
            const a = Math.random() * Math.PI * 2;
            const sp = Math.random() * 7 + 2;
            this.vx = Math.cos(a) * sp;
            this.vy = Math.sin(a) * sp;
            this.size = Math.random() * 3.5 + 1.5;
            this.life = 1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.09;
            this.life -= 0.018;
        }
        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${Math.max(0, this.life)})`;
            ctx.shadowBlur = 12;
            ctx.shadowColor = '#ffffff';
            ctx.fill();
            ctx.restore();
        }
    }

    function createSparkleBurst() {
        const x = el.canvas.width / 2;
        const y = el.canvas.height * 0.36;
        for (let i = 0; i < 36; i++) sparkles.push(new Sparkle(x, y));
    }

    function resizeCanvas() {
        el.canvas.width = window.innerWidth;
        el.canvas.height = window.innerHeight;
        particles = Array.from({ length: isMobile ? 14 : 26 }, () => new PetalParticle());
        fireflies = Array.from({ length: isMobile ? 10 : 20 }, () => new Firefly());
    }

    function animateCanvas() {
        ctx.clearRect(0, 0, el.canvas.width, el.canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        fireflies.forEach(f => { f.update(); f.draw(); });
        mousePetals = mousePetals.filter(p => p.life > 0);
        mousePetals.forEach(p => { p.update(); p.draw(); });
        sparkles = sparkles.filter(s => s.life > 0);
        sparkles.forEach(s => { s.update(); s.draw(); });
        requestAnimationFrame(animateCanvas);
    }

    /* ---------------- Build Floating Customizer Dock ---------------- */
    function buildCustomizerDock() {
        CFG.colorThemes.forEach((theme, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dock-swatch';
            btn.dataset.theme = idx;
            btn.title = theme.name;
            btn.style.background = `linear-gradient(135deg, ${theme.p1}, ${theme.p2})`;
            btn.addEventListener('click', e => {
                e.stopPropagation();
                giftState.themeIdx = idx;
                giftState.hasUrlTheme = true;
                AudioFX.playSparkleNote();
                renderBouquet(true);
            });
            el.dockThemes.appendChild(btn);
        });

        CFG.flowerTypes.forEach((ft, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dock-icon-btn';
            btn.dataset.flower = idx;
            btn.title = ft.name;
            btn.textContent = ft.icon;
            btn.addEventListener('click', e => {
                e.stopPropagation();
                giftState.flowerIdx = idx;
                giftState.hasUrlFlower = true;
                AudioFX.playSparkleNote();
                renderBouquet(true);
            });
            el.dockFlowers.appendChild(btn);
        });

        CFG.skyThemes.forEach(sky => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dock-icon-btn';
            btn.dataset.sky = sky.id;
            btn.title = sky.name;
            btn.textContent = sky.icon;
            btn.addEventListener('click', e => {
                e.stopPropagation();
                applySky(sky.id);
                AudioFX.playSparkleNote();
            });
            el.dockSkies.appendChild(btn);
        });
    }

    /* ---------------- Native High-Res Greeting Card PNG Export (1080x1350) ---------------- */
    function wrapText(c, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let curY = y;
        for (let i = 0; i < words.length; i++) {
            const test = line ? line + ' ' + words[i] : words[i];
            if (c.measureText(test).width > maxWidth && line) {
                c.fillText(line, x, curY);
                line = words[i];
                curY += lineHeight;
            } else {
                line = test;
            }
        }
        if (line) c.fillText(line, x, curY);
        return curY;
    }

    async function exportGreetingCardPNG() {
        el.saveBtn.disabled = true;
        showToast('جاري تجهيز بطاقة الهدية... ✨');

        try {
            const W = 1080, H = 1350;
            const outCanvas = document.createElement('canvas');
            outCanvas.width = W;
            outCanvas.height = H;
            const c = outCanvas.getContext('2d');

            const sky = CFG.skyThemes.find(s => s.id === giftState.skyId) || CFG.skyThemes[0];
            const theme = CFG.colorThemes[giftState.themeIdx];

            // 1. Rich Sky Gradient
            const bgGrad = c.createRadialGradient(W / 2, H * 0.38, 60, W / 2, H / 2, H * 0.78);
            bgGrad.addColorStop(0, sky.cardBg1);
            bgGrad.addColorStop(1, sky.cardBg2);
            c.fillStyle = bgGrad;
            c.fillRect(0, 0, W, H);

            // 2. Soft Floral Aura Glow
            const aura = c.createRadialGradient(W / 2, H * 0.36, 10, W / 2, H * 0.36, 360);
            aura.addColorStop(0, theme.glow);
            aura.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = aura;
            c.fillRect(0, 0, W, H);

            // 3. Decorative Stars & Fireflies
            for (let i = 0; i < 60; i++) {
                const sx = Math.random() * W;
                const sy = Math.random() * H;
                const sr = Math.random() * 2.2 + 0.8;
                c.beginPath();
                c.arc(sx, sy, sr, 0, Math.PI * 2);
                c.fillStyle = i % 5 === 0 ? 'rgba(255, 224, 130, 0.55)' : 'rgba(255,255,255,0.28)';
                c.fill();
            }

            // 4. Elegant Inner Greeting Card Frame
            c.strokeStyle = 'rgba(255,255,255,0.16)';
            c.lineWidth = 2;
            c.strokeRect(48, 48, W - 96, H - 96);

            // 5. Render Static Explicit-Color SVG Bouquet to Image
            const tempSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            tempSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            tempSvg.setAttribute('width', '760');
            tempSvg.setAttribute('height', '650');
            Bouquet.render(tempSvg, giftState.themeIdx, giftState.flowerIdx, {
                static: true,
                gradId: 'expPetalGrad',
                ribbonGradId: 'expRibbonGrad'
            });
            const svgStr = new XMLSerializer().serializeToString(tempSvg);
            const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
            const svgUrl = URL.createObjectURL(svgBlob);

            await new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => {
                    c.drawImage(img, (W - 760) / 2, 110, 760, 650);
                    URL.revokeObjectURL(svgUrl);
                    resolve();
                };
                img.onerror = reject;
                img.src = svgUrl;
            });

            // 6. Arabic Calligraphy Text
            c.direction = 'rtl';
            c.textAlign = 'center';

            let cursorY = 835;
            if (giftState.name) {
                c.font = '600 32px Cairo, sans-serif';
                c.fillStyle = theme.p1;
                c.fillText(`إلى: ${giftState.name}`, W / 2, cursorY);
                cursorY += 68;
            }

            c.font = '700 54px Amiri, serif';
            c.fillStyle = '#ffffff';
            cursorY = wrapText(c, el.dynamicText.textContent, W / 2, cursorY, W - 180, 72) + 64;

            c.font = 'italic 34px Amiri, serif';
            c.fillStyle = 'rgba(255,255,255,0.82)';
            cursorY = wrapText(c, el.dynamicQuote.textContent, W / 2, cursorY, W - 200, 50) + 62;

            if (giftState.from) {
                c.font = '600 30px Cairo, sans-serif';
                c.fillStyle = theme.p1;
                c.fillText(`— بكل حب، ${giftState.from}`, W / 2, Math.min(cursorY, H - 110));
            }

            const a = document.createElement('a');
            a.download = giftState.name ? `bouquet-${giftState.name}.png` : 'bouquet-gift.png';
            a.href = outCanvas.toDataURL('image/png');
            document.body.appendChild(a);
            a.click();
            a.remove();
            showToast('تم حفظ بطاقة الهدية بنجاح ✓');
        } catch {
            showToast('حدث خطأ أثناء الحفظ');
        } finally {
            el.saveBtn.disabled = false;
        }
    }

    /* ---------------- Toast & Share ---------------- */
    function showToast(msg) {
        el.toast.textContent = msg;
        el.toast.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => el.toast.classList.remove('show'), 2500);
    }

    function handleShare(e) {
        e.stopPropagation();
        const link = CFG.buildGiftUrl({
            name: giftState.name,
            from: giftState.from,
            msg: giftState.msg,
            occ: giftState.occ,
            theme: giftState.themeIdx,
            flower: giftState.flowerIdx,
            sky: giftState.skyId
        });

        if (navigator.share) {
            navigator.share({ title: 'باقة أزهار مبرمجة 💐', url: link }).catch(() => {});
        } else if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(link).then(() => showToast('تم نسخ رابط الباقة ✓'));
        } else {
            const ta = document.createElement('textarea');
            ta.value = link;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showToast('تم نسخ رابط الباقة ✓');
        }
    }

    /* ---------------- Envelope Reveal ---------------- */
    function setupEnvelopeIfGift() {
        if (!isGiftLink) return false;

        applyTheme(giftState.themeIdx);
        applySky(giftState.skyId);

        el.envOccasion.textContent = CFG.occasions[giftState.occ].label;
        el.envTitle.textContent = giftState.name
            ? `باقة زهور خاصة لك يا ${giftState.name}`
            : 'لديك باقة زهور خاصة!';
        el.envFrom.textContent = giftState.from
            ? `مُرسلة بكل محبة من ${giftState.from}`
            : 'انقر لفتح الباقة ومشاهدة رسالتك';

        el.envelopeOverlay.classList.remove('hidden');

        el.openEnvelopeBtn.addEventListener('click', () => {
            el.envelopeOverlay.classList.add('opening');
            setTimeout(() => el.envelopeOverlay.classList.add('hidden'), 600);
            renderBouquet(true);
        });
        return true;
    }

    /* ---------------- Events & Init ---------------- */
    el.shareBtn.addEventListener('click', handleShare);
    el.saveBtn.addEventListener('click', e => {
        e.stopPropagation();
        exportGreetingCardPNG();
    });

    el.soundBtn.addEventListener('click', e => {
        e.stopPropagation();
        const on = AudioFX.toggle();
        el.soundBtn.classList.toggle('active', on);
        el.soundBtn.firstChild.textContent = on ? '🔊 ' : '🔇 ';
    });

    el.flowerContainer.addEventListener('click', replayRandomOrFixed);
    window.addEventListener('resize', resizeCanvas);

    if (!isMobile) {
        let lastX = 0, lastY = 0, throttle = 0;
        document.addEventListener('mousemove', e => {
            const mx = (e.clientX - window.innerWidth / 2) * 0.005;
            const my = (e.clientY - window.innerHeight / 2) * 0.005;
            el.flowerContainer.style.transform = `translate(${mx}px, ${my}px)`;

            const now = Date.now();
            if (now - throttle > 45 && Math.hypot(e.clientX - lastX, e.clientY - lastY) > 10) {
                mousePetals.push(new MousePetal(e.clientX, e.clientY));
                lastX = e.clientX;
                lastY = e.clientY;
                throttle = now;
            }
        });
    }

    buildCustomizerDock();
    resizeCanvas();
    animateCanvas();
    updateDisplayTexts(true);

    const waitingForEnvelope = setupEnvelopeIfGift();
    if (!waitingForEnvelope) {
        renderBouquet(true);
    }

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
})();
