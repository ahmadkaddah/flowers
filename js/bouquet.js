/* =========================================================
   flowers v2 — 5-Flower SVG Bouquet Builder (Animated & Preview)
   ========================================================= */

window.FlowersBouquet = (function () {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    // 5 harmoniously arranged flowers around center (120, 175)
    const LAYOUT = [
        {
            cls: 'f1', stem: 'M120 172 Q88 128 58 84',
            leaf: 'M86 132 Q66 124 72 112 Q82 121 86 132', leafOrigin: '86px 132px',
            hx: 58, hy: 84, rot: -16, stemDelay: 0.0, headDelay: 1.5
        },
        {
            cls: 'f2', stem: 'M120 172 Q100 118 86 58',
            leaf: 'M102 118 Q84 110 90 98 Q99 107 102 118', leafOrigin: '102px 118px',
            hx: 86, hy: 58, rot: -7, stemDelay: 0.2, headDelay: 1.75
        },
        {
            cls: 'f3', stem: 'M120 172 Q120 105 120 42',
            leaf: 'M120 112 Q138 104 132 92 Q124 102 120 112', leafOrigin: '120px 112px',
            hx: 120, hy: 42, rot: 0, stemDelay: 0.35, headDelay: 2.0
        },
        {
            cls: 'f4', stem: 'M120 172 Q140 118 154 60',
            leaf: 'M138 120 Q156 112 150 100 Q141 109 138 120', leafOrigin: '138px 120px',
            hx: 154, hy: 60, rot: 7, stemDelay: 0.5, headDelay: 2.25
        },
        {
            cls: 'f5', stem: 'M120 172 Q152 128 182 86',
            leaf: 'M154 134 Q174 126 168 114 Q158 123 154 134', leafOrigin: '154px 134px',
            hx: 182, hy: 86, rot: 16, stemDelay: 0.65, headDelay: 2.5
        }
    ];

    function el(tag, attrs = {}) {
        const node = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) {
            node.setAttribute(k, String(v));
        }
        return node;
    }

    /**
     * Render a 5-flower bouquet into any <svg> element.
     * Uses explicit hex colors in <linearGradient> so SVG-to-Canvas PNG export is 100% faithful!
     */
    function render(svgEl, themeIndex, flowerTypeIndex, options = {}) {
        const cfg = window.FlowersConfig;
        const theme = cfg.colorThemes[cfg.clampIndex(themeIndex, cfg.colorThemes.length, 0)];
        const type = cfg.flowerTypes[cfg.clampIndex(flowerTypeIndex, cfg.flowerTypes.length, 0)];
        const gradId = options.gradId || 'petalGradient';
        const ribbonGradId = options.ribbonGradId || 'ribbonGradient';
        const isStatic = Boolean(options.static);

        svgEl.setAttribute('viewBox', '0 0 240 205');
        svgEl.innerHTML = '';

        // Defs with explicit hex colors
        const defs = el('defs');
        const pGrad = el('linearGradient', { id: gradId, x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
        pGrad.appendChild(el('stop', { offset: '0%', 'stop-color': theme.p1 }));
        pGrad.appendChild(el('stop', { offset: '100%', 'stop-color': theme.p2 }));
        defs.appendChild(pGrad);

        const rGrad = el('linearGradient', { id: ribbonGradId, x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
        rGrad.appendChild(el('stop', { offset: '0%', 'stop-color': theme.ribbon || theme.p1 }));
        rGrad.appendChild(el('stop', { offset: '100%', 'stop-color': theme.p2 }));
        defs.appendChild(rGrad);

        svgEl.appendChild(defs);

        const bouquetG = el('g', { class: isStatic ? 'bouquet-static' : 'bouquet' });

        // Render 5 flower units
        LAYOUT.forEach((f, fi) => {
            const unit = el('g', { class: `flower-unit ${f.cls}` });

            const stem = el('path', {
                class: 'stem',
                d: f.stem,
                stroke: '#22543d',
                'stroke-width': '3.2',
                fill: 'none',
                'stroke-linecap': 'round'
            });
            if (!isStatic) {
                stem.style.setProperty('--stem-delay', `${f.stemDelay}s`);
            }
            unit.appendChild(stem);

            const leaf = el('path', {
                class: 'leaf',
                d: f.leaf,
                fill: '#2f855a'
            });
            if (!isStatic) {
                leaf.style.setProperty('--leaf-delay', `${(f.stemDelay + 0.95).toFixed(2)}s`);
                leaf.style.transformOrigin = f.leafOrigin;
            }
            unit.appendChild(leaf);

            const head = el('g', {
                class: 'flower-head',
                transform: `translate(${f.hx}, ${f.hy}) rotate(${f.rot})`
            });

            const petalsG = el('g', { class: 'petals' });
            const count = type.counts[fi] || 5;
            for (let i = 0; i < count; i++) {
                const { d, rotate } = type.shape(i, count);
                const petal = el('path', {
                    class: 'petal',
                    d,
                    fill: `url(#${gradId})`,
                    stroke: theme.p2,
                    'stroke-width': '0.55'
                });
                if (isStatic) {
                    petal.setAttribute('transform', `rotate(${rotate})`);
                    petal.style.opacity = '1';
                } else {
                    petal.style.setProperty('--rotate', `${rotate}deg`);
                    // Smooth, properly staggered delay for ANY petal count (5, 8, 12, 16...)
                    const stepDelay = (i * (0.55 / Math.max(count, 1))).toFixed(2);
                    petal.style.setProperty('--petal-delay', `${(f.headDelay + parseFloat(stepDelay)).toFixed(2)}s`);
                }
                petalsG.appendChild(petal);
            }
            head.appendChild(petalsG);

            const center = el('circle', {
                class: 'flower-center',
                cx: '0',
                cy: '0',
                r: type.centerR[fi] || 3.5,
                fill: theme.center
            });
            if (!isStatic) {
                center.style.setProperty('--center-delay', `${(f.headDelay + 0.65).toFixed(2)}s`);
            } else {
                center.style.opacity = '1';
            }
            head.appendChild(center);

            unit.appendChild(head);
            bouquetG.appendChild(unit);
        });

        // Elegant Bouquet Ribbon & Bow at the base (120, 166)
        const ribbonG = el('g', { class: isStatic ? 'ribbon-static' : 'ribbon-group' });
        // Flowing ribbon tails
        ribbonG.appendChild(el('path', {
            d: 'M116 172 Q105 186 98 198 L106 196 Q112 186 119 175 Z',
            fill: `url(#${ribbonGradId})`,
            opacity: '0.92'
        }));
        ribbonG.appendChild(el('path', {
            d: 'M124 172 Q135 186 142 198 L134 196 Q128 186 121 175 Z',
            fill: `url(#${ribbonGradId})`,
            opacity: '0.92'
        }));
        // Left & right bow loops
        ribbonG.appendChild(el('path', {
            d: 'M120 168 C104 156 94 166 104 176 C110 180 116 174 120 170 Z',
            fill: `url(#${ribbonGradId})`
        }));
        ribbonG.appendChild(el('path', {
            d: 'M120 168 C136 156 146 166 136 176 C130 180 124 174 120 170 Z',
            fill: `url(#${ribbonGradId})`
        }));
        // Wrap band & knot
        ribbonG.appendChild(el('rect', {
            x: '112', y: '164', width: '16', height: '10', rx: '4',
            fill: theme.p2
        }));
        ribbonG.appendChild(el('circle', {
            cx: '120', cy: '169', r: '4.5',
            fill: theme.ribbon || theme.p1
        }));

        bouquetG.appendChild(ribbonG);
        svgEl.appendChild(bouquetG);
    }

    return { render };
})();
