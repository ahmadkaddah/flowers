const flowerContainer = document.getElementById('flower-container');
const dynamicText = document.getElementById('dynamic-text');
const dynamicQuote = document.getElementById('dynamic-quote');
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
const shareBtn = document.getElementById('share-btn');
const saveBtn = document.getElementById('save-btn');
const toast = document.getElementById('toast');

const messages = [
    "باقة من أعماق قلبي",
    "جمال الروح في زهرة",
    "سحر الورود يهديكِ السلام",
    "ألوان الفرح في دربك",
    "من أجل من نحب",
    "لروحكِ التي تشبه الياسمين",
    "أنتِ الربيع في كل الفصول",
    "إشراقة أمل في غصن أخضر",
    "هدية من بساتين الود",
    "أنتِ القصيدة والورد قافيتها",
    "لمن جعل حياتي بستاناً"
];

const quotes = [
    "\"الزهور هي لغة الحب التي لا تحتاج لمترجم\"",
    "\"كن كالزهرة، تنشر عطرها حتى لمن يسحقها\"",
    "\"الجمال ليس شيئاً نراه، بل هو شيء نشعر به في قلوبنا\"",
    "\"أنتِ الجميلة والزهور تكملكِ\"",
    "\"كأنكِ خُلقتِ من رقة الورد\"",
    "\"أينما زرعك الله، أزهر\"",
    "\"القلوب الطيبة كالزهور، لها عطر يفوح حتى بعد رحيلها\"",
    "\"الوردة لا تفكر في منافسة الوردة المجاورة لها، هي فقط تتفتح\"",
    "\"العطر دائماً ما يلتصق باليد التي تقدم الورود\"",
    "\"في ملامحكِ يولد الورد، وفي عينيكِ يزهر الكون\"",
    "\"بعض البشر كالورد، حضورهم حياة وغيابهم ذبول\""
];

const colorThemes = [
    { p1: '#ff4d6d', p2: '#c9184a', center: '#ffb703', glow: 'rgba(255,77,109,0.5)' },
    { p1: '#7b2cbf', p2: '#5a189a', center: '#ffea00', glow: 'rgba(123,44,191,0.5)' },
    { p1: '#fb8500', p2: '#ffb703', center: '#ffffff', glow: 'rgba(251,133,0,0.5)' },
    { p1: '#4cc9f0', p2: '#4361ee', center: '#f72585', glow: 'rgba(76,201,240,0.5)' },
    { p1: '#ffafcc', p2: '#ffc8dd', center: '#fb6f92', glow: 'rgba(255,175,204,0.5)' },
    { p1: '#00f5d4', p2: '#00bbf9', center: '#fee440', glow: 'rgba(0,245,212,0.5)' }
];

const flowerTypes = [
    {
        name: 'classic',
        counts: [5, 5, 5],
        shape: (i, total) => {
            const angle = (360 / total) * i;
            return { d: "M0 0 Q-10 -30 0 -42 Q10 -30 0 0", rotate: angle };
        },
        centerR: [3, 4, 3]
    },
    {
        name: 'rose',
        counts: [8, 8, 8],
        shape: (i, total) => {
            const angle = (360 / total) * i;
            return { d: "M0 0 C-14 -8 -14 -32 0 -38 C14 -32 14 -8 0 0", rotate: angle };
        },
        centerR: [4, 5, 4]
    },
    {
        name: 'daisy',
        counts: [12, 12, 12],
        shape: (i, total) => {
            const angle = (360 / total) * i;
            return { d: "M0 0 Q-4 -20 0 -38 Q4 -20 0 0", rotate: angle };
        },
        centerR: [5, 6, 5]
    },
    {
        name: 'cherry',
        counts: [5, 6, 5],
        shape: (i, total) => {
            const angle = (360 / total) * i;
            return { d: "M0 0 C-12 -5 -16 -28 0 -36 C16 -28 12 -5 0 0", rotate: angle };
        },
        centerR: [3, 4, 3]
    }
];

const urlParams = new URLSearchParams(window.location.search);
const urlName = urlParams.get('name');
const urlMsg = urlParams.get('msg');
const urlTheme = urlParams.get('theme') !== null ? parseInt(urlParams.get('theme')) : null;
const urlFlower = urlParams.get('flower') !== null ? parseInt(urlParams.get('flower')) : null;

let currentThemeIndex = urlTheme !== null ? urlTheme : 0;
let currentFlowerType = urlFlower !== null ? urlFlower : 0;

function buildPetals(flowerTypeIndex) {
    const type = flowerTypes[flowerTypeIndex];
    const flowerHeads = document.querySelectorAll('.flower-head');

    flowerHeads.forEach((head, fi) => {
        const petalsGroup = head.querySelector('.petals');
        petalsGroup.innerHTML = '';
        const count = type.counts[fi];
        for (let i = 0; i < count; i++) {
            const { d, rotate } = type.shape(i, count);
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('class', 'petal');
            path.setAttribute('d', d);
            path.style.setProperty('--rotate', `${rotate}deg`);
            petalsGroup.appendChild(path);
        }
        const center = head.querySelector('.flower-center');
        center.setAttribute('r', type.centerR[fi]);
    });
}

function getDisplayText() {
    if (urlMsg) return urlMsg;
    const base = messages[Math.floor(Math.random() * messages.length)];
    return urlName ? `${base} يا ${urlName}` : base;
}

let particles = [];
let sparkles = [];
let mousePetals = [];
const isMobile = window.innerWidth < 768;

class PetalParticle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.size = Math.random() * 6 + 3;
        this.speedY = Math.random() * 0.8 + 0.4;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 1.2;
        this.opacity = Math.random() * 0.4 + 0.2;
        this.color = getComputedStyle(document.documentElement).getPropertyValue('--petal-primary').trim();
    }
    update() {
        this.y += this.speedY;
        this.x += Math.sin(this.y * 0.01) * 0.3 + this.speedX;
        this.rotation += this.rotationSpeed;
        if (this.y > canvas.height + 20) this.reset();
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

class MousePetal {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 7 + 4;
        this.vx = (Math.random() - 0.5) * 2.5;
        this.vy = -(Math.random() * 2 + 1);
        this.gravity = 0.08;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 4;
        this.life = 1.0;
        this.decay = Math.random() * 0.018 + 0.012;
        this.color = getComputedStyle(document.documentElement).getPropertyValue('--petal-primary').trim();
    }
    update() {
        this.x += this.vx;
        this.vy += this.gravity;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.life -= this.decay;
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life * 0.85;
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(this.size, -this.size, 0, this.size * 2.2);
        ctx.quadraticCurveTo(-this.size, -this.size, 0, 0);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
    }
}

class Sparkle {
    constructor(x, y) {
        this.x = x; this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = Math.random() * 4 + 2;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
    }
    update() {
        this.x += this.vx; this.y += this.vy;
        this.vy += 0.1; this.life -= this.decay;
    }
    draw() {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${this.life})`;
        ctx.shadowBlur = 15; ctx.shadowColor = '#fff';
        ctx.fill(); ctx.restore();
    }
}

function createSparkleBurst() {
    const x = canvas.width / 2;
    const y = canvas.height / 2.5;
    for (let i = 0; i < 40; i++) sparkles.push(new Sparkle(x, y));
}

function initParticles() {
    particles = Array.from({ length: isMobile ? 15 : 30 }, () => new PetalParticle());
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    mousePetals = mousePetals.filter(p => p.life > 0);
    mousePetals.forEach(p => { p.update(); p.draw(); });
    sparkles = sparkles.filter(s => s.life > 0);
    sparkles.forEach(s => { s.update(); s.draw(); });
    requestAnimationFrame(animate);
}

function applyTheme(themeIndex) {
    const theme = colorThemes[themeIndex];
    document.documentElement.style.setProperty('--petal-primary', theme.p1);
    document.documentElement.style.setProperty('--petal-secondary', theme.p2);
    document.documentElement.style.setProperty('--center-color', theme.center);
    document.documentElement.style.setProperty('--petal-glow', theme.glow);
}

function randomizeBouquet() {
    if (urlTheme === null) {
        currentThemeIndex = Math.floor(Math.random() * colorThemes.length);
    }
    if (urlFlower === null) {
        currentFlowerType = Math.floor(Math.random() * flowerTypes.length);
    }

    applyTheme(currentThemeIndex);
    buildPetals(currentFlowerType);

    dynamicText.textContent = getDisplayText();
    dynamicQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

function replayAnimation() {
    flowerContainer.classList.remove('animate');
    void flowerContainer.offsetWidth;
    createSparkleBurst();
    randomizeBouquet();
    flowerContainer.classList.add('animate');
}

function showToast(msg = 'تم نسخ الرابط ✓') {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

shareBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const params = new URLSearchParams();
    params.set('theme', currentThemeIndex);
    params.set('flower', currentFlowerType);
    const link = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

    if (navigator.share) {
        navigator.share({ title: 'باقة أزهار مبرمجة', url: link }).catch(() => {});
    } else {
        navigator.clipboard.writeText(link).then(() => showToast()).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = link;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast();
        });
    }
});

flowerContainer.addEventListener('click', replayAnimation);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
animate();
randomizeBouquet();
flowerContainer.classList.add('animate');

if (!isMobile) {
    let lastMouseX = 0, lastMouseY = 0, mouseThrottle = 0;
    document.addEventListener('mousemove', (e) => {
        const moveX = (e.clientX - window.innerWidth / 2) * 0.005;
        const moveY = (e.clientY - window.innerHeight / 2) * 0.005;
        flowerContainer.style.transform = `translate(${moveX}px, ${moveY}px)`;

        const now = Date.now();
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (now - mouseThrottle > 40 && dist > 8) {
            mousePetals.push(new MousePetal(e.clientX, e.clientY));
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
            mouseThrottle = now;
        }
    });
}

saveBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    showToast('جاري التحضير... ⏳');
    saveBtn.disabled = true;

    const topActions = document.querySelector('.top-actions');
    const hint = document.querySelector('.hint');
    topActions.style.display = 'none';
    hint.style.display = 'none';

    try {
        const el = document.getElementById('flower-container');
        const captureCanvas = await html2canvas(el, {
            backgroundColor: '#0d0d1a',
            scale: 2,
            useCORS: true,
            logging: false,
            ignoreElements: (node) => node.id === 'particles-canvas'
        });

        const link = document.createElement('a');
        link.download = 'bouquet-gift.png';
        link.href = captureCanvas.toDataURL('image/png');
        link.click();
        showToast('تم الحفظ ✓');
    } catch {
        showToast('حدث خطأ، حاول مجدداً');
    } finally {
        topActions.style.display = '';
        hint.style.display = '';
        saveBtn.disabled = false;
    }
});
