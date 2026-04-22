const nameInput = document.getElementById('recipient-name');
const msgInput = document.getElementById('custom-message');
const msgCount = document.getElementById('msg-count');
const linkText = document.getElementById('link-text');
const copyBtn = document.getElementById('copy-btn');
const previewBtn = document.getElementById('preview-btn');
const toast = document.getElementById('toast');

let selectedTheme = 0;
let selectedFlowerType = 0;

function buildLink() {
    const base = window.location.origin + window.location.pathname.replace('gift.html', 'index.html');
    const params = new URLSearchParams();
    const name = nameInput.value.trim();
    const msg = msgInput.value.trim();
    if (name) params.set('name', name);
    if (msg) params.set('msg', msg);
    params.set('theme', selectedTheme);
    params.set('flower', selectedFlowerType);
    return `${base}?${params.toString()}`;
}

function updatePreview() {
    const link = buildLink();
    linkText.textContent = link;
    previewBtn.href = link;
}

document.querySelectorAll('.theme-swatch').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.theme-swatch').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTheme = parseInt(btn.dataset.theme);
        updatePreview();
    });
});

document.querySelectorAll('.flower-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.flower-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedFlowerType = parseInt(btn.dataset.type);
        updatePreview();
    });
});

nameInput.addEventListener('input', updatePreview);
msgInput.addEventListener('input', () => {
    msgCount.textContent = msgInput.value.length;
    updatePreview();
});

copyBtn.addEventListener('click', () => {
    const link = buildLink();
    navigator.clipboard.writeText(link).then(() => showToast()).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = link;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast();
    });
});

function showToast() {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

const canvas = document.getElementById('particles-canvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
    const dots = Array.from({ length: 20 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3 + 1,
        vy: Math.random() * 0.4 + 0.2,
        opacity: Math.random() * 0.3 + 0.1
    }));
    function drawDots() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        dots.forEach(d => {
            d.y -= d.vy;
            if (d.y < -10) { d.y = canvas.height + 10; d.x = Math.random() * canvas.width; }
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,77,109,${d.opacity})`;
            ctx.fill();
        });
        requestAnimationFrame(drawDots);
    }
    drawDots();
}

updatePreview();
