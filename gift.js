/* =========================================================
   flowers v2 — Gift Creator with Live Preview & QR Code
   ========================================================= */

(function () {
    'use strict';

    const CFG = window.FlowersConfig;
    const Bouquet = window.FlowersBouquet;
    const QR = window.PasskeyQR;

    const state = {
        themeIdx: 0,
        flowerIdx: 0,
        skyId: 'night',
        occ: 'general',
        currentQrSvg: ''
    };

    const el = {
        nameInput: document.getElementById('recipient-name'),
        fromInput: document.getElementById('sender-name'),
        occSelect: document.getElementById('occasion-select'),
        suggestionsRow: document.getElementById('suggestions-row'),
        msgInput: document.getElementById('custom-message'),
        msgCount: document.getElementById('msg-count'),
        themePicker: document.getElementById('theme-picker'),
        flowerPicker: document.getElementById('flower-type-picker'),
        skyPicker: document.getElementById('sky-picker'),

        previewSvg: document.getElementById('live-preview-svg'),
        prevTo: document.getElementById('prev-to'),
        prevMsg: document.getElementById('prev-msg'),
        prevFrom: document.getElementById('prev-from'),

        linkText: document.getElementById('link-text'),
        copyBtn: document.getElementById('copy-btn'),
        whatsappBtn: document.getElementById('whatsapp-btn'),
        previewBtn: document.getElementById('preview-btn'),
        qrGiftBtn: document.getElementById('qr-gift-btn'),

        qrModal: document.getElementById('gift-qr-modal'),
        closeQrModal: document.getElementById('close-qr-modal'),
        qrContainer: document.getElementById('gift-qr-container'),
        downloadQrBtn: document.getElementById('download-gift-qr'),

        toast: document.getElementById('toast'),
        canvas: document.getElementById('particles-canvas')
    };

    function showToast(msg = 'تم نسخ الرابط ✓') {
        el.toast.textContent = msg;
        el.toast.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => el.toast.classList.remove('show'), 2400);
    }

    function getCurrentLink() {
        return CFG.buildGiftUrl({
            name: el.nameInput.value.trim(),
            from: el.fromInput.value.trim(),
            msg: el.msgInput.value.trim(),
            occ: state.occ,
            theme: state.themeIdx,
            flower: state.flowerIdx,
            sky: state.skyId
        });
    }

    function updateLivePreview() {
        const theme = CFG.colorThemes[state.themeIdx];
        const sky = CFG.skyThemes.find(s => s.id === state.skyId) || CFG.skyThemes[0];

        document.documentElement.style.setProperty('--petal-primary', theme.p1);
        document.documentElement.style.setProperty('--petal-secondary', theme.p2);
        document.documentElement.style.setProperty('--petal-glow', theme.glow);
        document.documentElement.style.setProperty('--bg-1', sky.bg1);
        document.documentElement.style.setProperty('--bg-2', sky.bg2);

        Bouquet.render(el.previewSvg, state.themeIdx, state.flowerIdx, {
            static: true,
            gradId: 'miniPetalGrad',
            ribbonGradId: 'miniRibbonGrad'
        });

        const name = el.nameInput.value.trim();
        const from = el.fromInput.value.trim();
        const msg = el.msgInput.value.trim();

        if (name) {
            el.prevTo.textContent = `إلى: ${name}`;
            el.prevTo.classList.remove('hidden');
        } else {
            el.prevTo.classList.add('hidden');
        }

        el.prevMsg.textContent = msg || (name ? `باقة ورد خاصة لك يا ${name}` : 'لكِ أجمل الباقات');

        if (from) {
            el.prevFrom.textContent = `— بكل حب، ${from}`;
            el.prevFrom.classList.remove('hidden');
        } else {
            el.prevFrom.classList.add('hidden');
        }

        const link = getCurrentLink();
        el.linkText.textContent = link;
        el.previewBtn.href = link;

        const waText = name
            ? `أرسلت لك باقة زهور خاصة يا ${name} 💐✨\n${link}`
            : `أرسلت لك باقة زهور خاصة 💐✨\n${link}`;
        el.whatsappBtn.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
    }

    function renderOccasionSuggestions() {
        el.suggestionsRow.innerHTML = '';
        const occData = CFG.occasions[state.occ] || CFG.occasions.general;
        occData.suggestions.forEach(text => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'sug-chip';
            chip.textContent = text;
            chip.addEventListener('click', () => {
                el.msgInput.value = text;
                el.msgCount.textContent = text.length;
                updateLivePreview();
            });
            el.suggestionsRow.appendChild(chip);
        });
    }

    function buildControls() {
        // Occasions dropdown
        for (const [key, data] of Object.entries(CFG.occasions)) {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = data.label;
            el.occSelect.appendChild(opt);
        }
        renderOccasionSuggestions();

        // Color themes
        CFG.colorThemes.forEach((theme, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'theme-swatch' + (idx === 0 ? ' active' : '');
            btn.style.background = `linear-gradient(135deg, ${theme.p1}, ${theme.p2})`;
            btn.title = theme.name;
            btn.addEventListener('click', () => {
                el.themePicker.querySelectorAll('.theme-swatch').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.themeIdx = idx;
                updateLivePreview();
            });
            el.themePicker.appendChild(btn);
        });

        // Flower types
        CFG.flowerTypes.forEach((ft, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'picker-btn' + (idx === 0 ? ' active' : '');
            btn.title = ft.name;
            btn.textContent = `${ft.icon} ${ft.name}`;
            btn.addEventListener('click', () => {
                el.flowerPicker.querySelectorAll('.picker-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.flowerIdx = idx;
                updateLivePreview();
            });
            el.flowerPicker.appendChild(btn);
        });

        // Sky themes
        CFG.skyThemes.forEach((sky, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'picker-btn' + (idx === 0 ? ' active' : '');
            btn.textContent = `${sky.icon} ${sky.name}`;
            btn.addEventListener('click', () => {
                el.skyPicker.querySelectorAll('.picker-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.skyId = sky.id;
                updateLivePreview();
            });
            el.skyPicker.appendChild(btn);
        });
    }

    /* ---------------- Events ---------------- */
    el.occSelect.addEventListener('change', () => {
        state.occ = el.occSelect.value;
        renderOccasionSuggestions();
        updateLivePreview();
    });

    el.nameInput.addEventListener('input', updateLivePreview);
    el.fromInput.addEventListener('input', updateLivePreview);
    el.msgInput.addEventListener('input', () => {
        el.msgCount.textContent = el.msgInput.value.length;
        updateLivePreview();
    });

    el.copyBtn.addEventListener('click', () => {
        const link = getCurrentLink();
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(link).then(() => showToast());
        } else {
            const ta = document.createElement('textarea');
            ta.value = link;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showToast();
        }
    });

    el.qrGiftBtn.addEventListener('click', () => {
        const link = getCurrentLink();
        const svg = QR.generateSVG(link, 220);
        state.currentQrSvg = svg || '';
        el.qrContainer.innerHTML = svg || '<p style="color:#111;font-size:13px">الرسالة طويلة جداً لرمز QR، جرّب تقصيرها قليلاً</p>';
        el.qrModal.classList.remove('hidden');
    });

    el.closeQrModal.addEventListener('click', () => el.qrModal.classList.add('hidden'));
    el.qrModal.addEventListener('click', e => {
        if (e.target === el.qrModal) el.qrModal.classList.add('hidden');
    });

    el.downloadQrBtn.addEventListener('click', () => {
        if (!state.currentQrSvg) return;
        const blob = new Blob([state.currentQrSvg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'flowers-gift-qr.svg';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('تم تحميل رمز QR ✓');
    });

    // Subtle floating dots background
    if (el.canvas) {
        const ctx = el.canvas.getContext('2d');
        const resize = () => {
            el.canvas.width = window.innerWidth;
            el.canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);
        const dots = Array.from({ length: 22 }, () => ({
            x: Math.random() * el.canvas.width,
            y: Math.random() * el.canvas.height,
            r: Math.random() * 2.5 + 1,
            vy: Math.random() * 0.35 + 0.15,
            op: Math.random() * 0.3 + 0.1
        }));
        (function loop() {
            ctx.clearRect(0, 0, el.canvas.width, el.canvas.height);
            const col = CFG.colorThemes[state.themeIdx].p1;
            dots.forEach(d => {
                d.y -= d.vy;
                if (d.y < -10) { d.y = el.canvas.height + 10; d.x = Math.random() * el.canvas.width; }
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
                ctx.fillStyle = col;
                ctx.globalAlpha = d.op;
                ctx.fill();
            });
            ctx.globalAlpha = 1;
            requestAnimationFrame(loop);
        })();
    }

    buildControls();
    updateLivePreview();
})();
