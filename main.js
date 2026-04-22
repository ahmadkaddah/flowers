const flowerContainer = document.getElementById('flower-container');
const dynamicText = document.getElementById('dynamic-text');
const dynamicQuote = document.getElementById('dynamic-quote');
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');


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
    "\"الوردة لا تفكر في منافسة الوردة المجاورة لها، هي فقط تفتّح\"",
    "\"العطر دائماً ما يلتصق باليد التي تقدم الورود\"",
    "\"في ملامحكِ يولد الورد، وفي عينيكِ يزهر الكون\"",
    "\"بعض البشر كالورد، حضورهم حياة وغيابهم ذبول\""
];

const colorThemes = [
    { p1: '#ff4d6d', p2: '#c9184a', center: '#ffb703' },
    { p1: '#7b2cbf', p2: '#5a189a', center: '#ffea00' },
    { p1: '#fb8500', p2: '#ffb703', center: '#ffffff' },
    { p1: '#4cc9f0', p2: '#4361ee', center: '#f72585' },
    { p1: '#ffafcc', p2: '#ffc8dd', center: '#fb6f92' },
    { p1: '#00f5d4', p2: '#00bbf9', center: '#fee440' }
];

const petalShapes = [
    "M0 0 Q-10 -30 0 -40 Q10 -30 0 0",
    "M0 0 C-15 -10 -15 -35 0 -40 C15 -35 15 -10 0 0",
    "M0 0 Q-5 -25 0 -40 Q5 -25 0 0",
    "M0 0 C-10 -5 -15 -30 0 -40 C15 -30 10 -5 0 0"
];

function getPersonalizedMessage() {
    const urlParams = new URLSearchParams(window.location.search);
    const name = urlParams.get('name');
    const baseMsg = messages[Math.floor(Math.random() * messages.length)];
    return name ? `${baseMsg} يا ${name}` : baseMsg;
}

let particles = [];
let sparkles = [];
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

class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = Math.random() * 4 + 2;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
        this.color = '#ffffff';
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1;
        this.life -= this.decay;
    }
    draw() {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.life})`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#fff';
        ctx.fill();
        ctx.restore();
    }
}

function createSparkleBurst() {
    const x = canvas.width / 2;
    const y = canvas.height / 2.5;
    for (let i = 0; i < 40; i++) {
        sparkles.push(new Sparkle(x, y));
    }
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

    sparkles = sparkles.filter(s => s.life > 0);
    sparkles.forEach(s => { s.update(); s.draw(); });

    requestAnimationFrame(animate);
}


function randomizeBouquet() {
    const theme = colorThemes[Math.floor(Math.random() * colorThemes.length)];
    const shape = petalShapes[Math.floor(Math.random() * petalShapes.length)];

    document.documentElement.style.setProperty('--petal-primary', theme.p1);
    document.documentElement.style.setProperty('--petal-secondary', theme.p2);
    document.documentElement.style.setProperty('--center-color', theme.center);

    document.querySelectorAll('.petal').forEach(p => p.setAttribute('d', shape));

    dynamicText.textContent = getPersonalizedMessage();
    dynamicQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

function replayAnimation() {
    flowerContainer.classList.remove('animate');
    void flowerContainer.offsetWidth;

    createSparkleBurst();
    randomizeBouquet();

    flowerContainer.classList.add('animate');
}


flowerContainer.addEventListener('click', replayAnimation);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
animate();
randomizeBouquet();

if (!isMobile) {
    document.addEventListener('mousemove', (e) => {
        const moveX = (e.clientX - window.innerWidth / 2) * 0.005;
        const moveY = (e.clientY - window.innerHeight / 2) * 0.005;
        flowerContainer.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
}