/* =========================================================
   flowers v2 — Shared Configuration, Themes, Flowers & Occasions
   ========================================================= */

window.FlowersConfig = {
    colorThemes: [
        { name: 'وردي قرمزي', p1: '#ff4d6d', p2: '#c9184a', center: '#ffb703', glow: 'rgba(255,77,109,0.55)', ribbon: '#ff758f' },
        { name: 'بنفسجي ملكي', p1: '#9d4edd', p2: '#5a189a', center: '#ffea00', glow: 'rgba(157,78,221,0.55)', ribbon: '#c77dff' },
        { name: 'غروب ذهبي', p1: '#fb8500', p2: '#ffb703', center: '#fff8e7', glow: 'rgba(251,133,0,0.55)', ribbon: '#ffd166' },
        { name: 'أزرق سماوي', p1: '#4cc9f0', p2: '#4361ee', center: '#f72585', glow: 'rgba(76,201,240,0.55)', ribbon: '#72efdd' },
        { name: 'زهري حالم', p1: '#ffafcc', p2: '#fb6f92', center: '#fff1a8', glow: 'rgba(255,175,204,0.55)', ribbon: '#ffc8dd' },
        { name: 'فيروزي ساحر', p1: '#00f5d4', p2: '#00bbf9', center: '#fee440', glow: 'rgba(0,245,212,0.55)', ribbon: '#9bf6ff' },
        { name: 'أبيض لؤلؤي', p1: '#f8fafc', p2: '#cbd5e1', center: '#fbbf24', glow: 'rgba(248,250,252,0.5)', ribbon: '#e2e8f0' },
        { name: 'ذهبي شمسي', p1: '#facc15', p2: '#ea580c', center: '#451a03', glow: 'rgba(250,204,21,0.55)', ribbon: '#fde047' }
    ],

    skyThemes: [
        { id: 'night', name: 'ليل ساحر', icon: '🌙', bg1: '#1a1a2e', bg2: '#05050a', cardBg1: '#1e1b3a', cardBg2: '#080812' },
        { id: 'sunset', name: 'غروب دافئ', icon: '🌅', bg1: '#3b1530', bg2: '#120814', cardBg1: '#471838', cardBg2: '#140916' },
        { id: 'dawn', name: 'فجر ناعم', icon: '✨', bg1: '#112a3d', bg2: '#06101a', cardBg1: '#15344d', cardBg2: '#071320' }
    ],

    flowerTypes: [
        {
            id: 'classic',
            name: 'كلاسيكية',
            icon: '🌸',
            counts: [5, 5, 6, 5, 5],
            centerR: [3, 3.5, 4.2, 3.5, 3],
            shape: (i, total) => ({
                d: 'M0 0 Q-9 -24 0 -34 Q9 -24 0 0',
                rotate: (360 / total) * i
            })
        },
        {
            id: 'rose',
            name: 'وردة',
            icon: '🌹',
            counts: [8, 8, 9, 8, 8],
            centerR: [3.5, 4, 4.8, 4, 3.5],
            shape: (i, total) => ({
                d: 'M0 0 C-12 -7 -12 -26 0 -32 C12 -26 12 -7 0 0',
                rotate: (360 / total) * i
            })
        },
        {
            id: 'daisy',
            name: 'أقحوان',
            icon: '🌼',
            counts: [10, 12, 12, 12, 10],
            centerR: [4.5, 5, 5.8, 5, 4.5],
            shape: (i, total) => ({
                d: 'M0 0 Q-3.5 -17 0 -32 Q3.5 -17 0 0',
                rotate: (360 / total) * i
            })
        },
        {
            id: 'cherry',
            name: 'كرز',
            icon: '🌺',
            counts: [5, 5, 6, 5, 5],
            centerR: [2.8, 3.2, 3.8, 3.2, 2.8],
            shape: (i, total) => ({
                d: 'M0 0 C-10 -4 -14 -24 0 -30 C14 -24 10 -4 0 0',
                rotate: (360 / total) * i
            })
        },
        {
            id: 'tulip',
            name: 'توليب',
            icon: '🌷',
            counts: [5, 5, 5, 5, 5],
            centerR: [2.2, 2.5, 3, 2.5, 2.2],
            shape: (i, total) => {
                const angles = [-32, -16, 0, 16, 32];
                return {
                    d: 'M0 0 C-10 -12 -9 -32 0 -36 C9 -32 10 -12 0 0',
                    rotate: angles[i % angles.length]
                };
            }
        },
        {
            id: 'sunflower',
            name: 'عباد الشمس',
            icon: '🌻',
            counts: [12, 14, 16, 14, 12],
            centerR: [6, 6.8, 7.8, 6.8, 6],
            shape: (i, total) => ({
                d: 'M0 0 Q-4.5 -16 0 -31 Q4.5 -16 0 0',
                rotate: (360 / total) * i
            })
        }
    ],

    occasions: {
        general: {
            label: 'هدية عامة 🌸',
            suggestions: [
                'باقة ورد لروحك الجميلة التي تشبه الربيع',
                'لكِ أجمل الباقات وأصدق الأمنيات بالسعادة',
                'أينما حللتِ، يُزهر المكان بوجودك'
            ]
        },
        birthday: {
            label: 'عيد ميلاد 🎂',
            suggestions: [
                'كل عام وأنتِ بألف خير، وعام جديد مليء بالفرح والورد!',
                'عيد ميلاد سعيد! أتمنى لكِ عاماً يُزهر فيه كل ما تتمنينه',
                'في يوم ميلادك، أهديكِ باقة من الفرح لا تذبل أبداً'
            ]
        },
        love: {
            label: 'محبة ومودة ❤️',
            suggestions: [
                'أنتِ القصيدة والورد قافيتها، دمتِ لي نبضاً وجمالاً',
                'لأنكِ أجمل ما في أيامي، هذه الباقة لكِ من القلب',
                'في عينيكِ يزهر الكون، وفي حضوركِ يطيب العمر'
            ]
        },
        thanks: {
            label: 'شكر وتقدير 🤍',
            suggestions: [
                'شكراً من القلب على كل ما تقدمه، وجودك يصنع فرقاً كبيراً',
                'باقة امتنان وتقدير لشخص لا يُقدّر بثمن',
                'ممتن لك دائماً، جعل الله أيامك كلها كعطر الورد'
            ]
        },
        graduation: {
            label: 'تخرج ونجاح 🎓',
            suggestions: [
                'ألف مبروك التخرج والنجاح! فخور بك وبإنجازك الرائع',
                'قطفتِ ثمرة تعبكِ، ومن نجاح إلى نجاح أكبر بإذن الله',
                'مبارك لك هذا التميز، مستقبلك مشرق كأجمل الباقات'
            ]
        },
        getwell: {
            label: 'تمنيات بالشفاء 🌿',
            suggestions: [
                'ألف سلامة عليك، أتمنى لك شفاءً عاجلاً وعافية دائمة',
                'طهور إن شاء الله، عودتك بخير هي أجمل ما ننتظره',
                'باقة ورد ودعاء صادق بأن تعود إليك العافية قريباً'
            ]
        }
    },

    messages: [
        'باقة من أعماق قلبي',
        'جمال الروح في زهرة',
        'سحر الورود يهديكِ السلام',
        'ألوان الفرح في دربك',
        'من أجل من نحب',
        'لروحكِ التي تشبه الياسمين',
        'أنتِ الربيع في كل الفصول',
        'إشراقة أمل في غصن أخضر',
        'هدية من بساتين الود',
        'أنتِ القصيدة والورد قافيتها',
        'لمن جعل حياتي بستاناً'
    ],

    quotes: [
        '«الزهور هي لغة الحب التي لا تحتاج لمترجم»',
        '«كن كالزهرة، تنشر عطرها أينما كانت»',
        '«الجمال ليس شيئاً نراه، بل هو شيء نشعر به في قلوبنا»',
        '«أينما زرعك الله، أزهر»',
        '«القلوب الطيبة كالزهور، لها عطر يفوح حتى بعد رحيلها»',
        '«الوردة لا تنافس الوردة المجاورة لها، هي فقط تتفتح»',
        '«العطر دائماً ما يلتصق باليد التي تقدم الورود»',
        '«بعض البشر كالورد، حضورهم حياة وغيابهم ذبول»'
    ],

    clampIndex(val, len, fallback = 0) {
        const n = parseInt(val, 10);
        if (Number.isNaN(n) || n < 0 || n >= len) return fallback;
        return n;
    },

    buildGiftUrl({ name, from, msg, occ, theme, flower, sky }) {
        const url = new URL('index.html', window.location.href);
        const params = new URLSearchParams();
        if (name) params.set('name', name);
        if (from) params.set('from', from);
        if (msg) params.set('msg', msg);
        if (occ && occ !== 'general') params.set('occ', occ);
        params.set('theme', String(theme));
        params.set('flower', String(flower));
        if (sky && sky !== 'night') params.set('sky', sky);
        url.search = params.toString();
        return url.toString();
    }
};
