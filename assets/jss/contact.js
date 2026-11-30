/**
 * Contact Section Scroll Animation — Envelope Reveal
 * Centralized CONFIG and pure Vanilla JS
 */

const CONTACT_CONFIG = {
    envelope: {
        widthVw: 38.8,
        centerPercent: 49.3,
        topVh: 6.0,
        dropPercent: 10.0, // Envelope group moves down by 10% of its height from Frame A to B
        mobileWidthVw: 82.0,
        mobileTopVh: 8.0,
        frontOpacity: 0.88
    },
    items: {
        message: {
            selector: '#contact .item-message',
            widthPercent: 85.0,
            aspect: 1308 / 1566,
            rotationDeg: 0, // PNG already pre-tilted at -9deg
            start: 0.00,
            end: 0.60,
            frameA: { x: 49.0, y: 60.0 }, // Center % (x, y)
            frameB: { x: 47.0, y: 37.0 }
        },
        card: {
            selector: '#contact .item-card',
            widthPercent: 50.0,
            aspect: 580 / 748,
            rotationDeg: 0, // PNG already pre-tilted at -14deg
            start: 0.10,
            end: 0.70,
            frameA: { x: 29.0, y: 44.0 },
            frameB: { x: 0.0, y: 22.0 }
        },
        photo: {
            selector: '#contact .item-photo',
            widthPercent: 46.0,
            aspect: 914 / 832,
            rotationDeg: 0, // PNG already pre-tilted at +14deg
            start: 0.20,
            end: 0.90,
            frameA: { x: 70.0, y: 70.0 },
            frameB: { x: 94.0, y: 14.0 }
        },
        flower: {
            selector: '#contact .item-flower',
            widthPercent: 27.0,
            aspect: 558 / 572,
            rotationDeg: 0,
            start: 0.30,
            end: 1.00,
            frameA: { x: 55.0, y: 80.0 },
            frameB: { x: 79.0, y: 50.0 }
        }
    }
};

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

(function initContactScroll() {
    'use strict';

    function setup() {
        const contactSection = document.getElementById('contact');
        const envelopeGroup = document.getElementById('envelopeGroup');
        const backEnvelopeImg = document.querySelector('#contact .back-envelope');

        if (!contactSection || !envelopeGroup || !backEnvelopeImg) return;

        const itemEntries = Object.keys(CONTACT_CONFIG.items).map(key => {
            const itemCfg = CONTACT_CONFIG.items[key];
            const el = document.querySelector(itemCfg.selector);

            const start = el && el.hasAttribute('data-start')
                ? parseFloat(el.getAttribute('data-start'))
                : itemCfg.start;
            const end = el && el.hasAttribute('data-end')
                ? parseFloat(el.getAttribute('data-end'))
                : itemCfg.end;

            return {
                key,
                config: itemCfg,
                el,
                start,
                end
            };
        }).filter(entry => entry.el !== null);

        let envelopeMetrics = { width: 0, height: 0 };
        let itemMetrics = new Map();

        function measureLayout() {
            envelopeMetrics.width = envelopeGroup.offsetWidth;
            envelopeMetrics.height = envelopeGroup.offsetHeight;

            if (envelopeMetrics.width <= 0) {
                const isMobilePortrait = window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
                const isMobileLandscape = window.innerWidth > window.innerHeight && window.innerHeight <= 560;
                if (isMobileLandscape) {
                    envelopeMetrics.width = Math.min(window.innerWidth * 0.56, window.innerHeight * 0.90);
                } else {
                    const widthVw = isMobilePortrait ? CONTACT_CONFIG.envelope.mobileWidthVw : CONTACT_CONFIG.envelope.widthVw;
                    envelopeMetrics.width = window.innerWidth * (widthVw / 100);
                }
            }

            if (envelopeMetrics.height <= 0) {
                envelopeMetrics.height = envelopeMetrics.width * (1806 / 1560);
            }

            itemEntries.forEach(entry => {
                let w = entry.el.offsetWidth;
                let h = entry.el.offsetHeight;

                if (w <= 0) {
                    w = envelopeMetrics.width * (entry.config.widthPercent / 100);
                }
                if (h <= 0) {
                    h = w * entry.config.aspect;
                }

                itemMetrics.set(entry.key, { width: w, height: h });
            });
        }

        function render(p) {
            p = clamp(p, 0, 1);
            const envW = envelopeMetrics.width;
            const envH = envelopeMetrics.height;

            if (envW <= 0 || envH <= 0) return;

            // 1. Envelope Group Drop (moves down by 10% of height from Frame A to B)
            const groupEased = easeOutCubic(p);
            const groupDropY = groupEased * (CONTACT_CONFIG.envelope.dropPercent / 100) * envH;
            envelopeGroup.style.transform = `translate3d(0, ${groupDropY.toFixed(2)}px, 0)`;

            // 2. Individual Item Interpolations
            itemEntries.forEach(entry => {
                const cfg = entry.config;
                const dims = itemMetrics.get(entry.key) || { width: 0, height: 0 };
                const itemW = dims.width || (envW * (cfg.widthPercent / 100));
                const itemH = dims.height || (itemW * cfg.aspect);

                const rawProgress = (p - entry.start) / (entry.end - entry.start);
                const clampedProgress = clamp(rawProgress, 0, 1);
                const easedT = easeOutCubic(clampedProgress);

                let cx, cy;
                if (entry.key === 'card') {
                    // Card path: Lift vertically out of the envelope pocket first, then arc smoothly to the left
                    // so the card never penetrates or cuts through the envelope's left side seam while inside.
                    const tyProgress = clamp(clampedProgress / 0.55, 0, 1);
                    const easedY = easeOutCubic(tyProgress);
                    cy = lerp(cfg.frameA.y, cfg.frameB.y, easedY);

                    const txProgress = clamp((clampedProgress - 0.40) / 0.60, 0, 1);
                    const easedX = easeOutCubic(txProgress);
                    cx = lerp(cfg.frameA.x, cfg.frameB.x, easedX);
                } else if (entry.key === 'photo') {
                    // Photo path: Lift vertically out of the envelope pocket first, then arc smoothly to the right
                    // so the photo never penetrates or cuts through the envelope's right side seam while inside.
                    const tyProgress = clamp(clampedProgress / 0.55, 0, 1);
                    const easedY = easeOutCubic(tyProgress);
                    cy = lerp(cfg.frameA.y, cfg.frameB.y, easedY);

                    const txProgress = clamp((clampedProgress - 0.40) / 0.60, 0, 1);
                    const easedX = easeOutCubic(txProgress);
                    cx = lerp(cfg.frameA.x, cfg.frameB.x, easedX);
                } else {
                    cx = lerp(cfg.frameA.x, cfg.frameB.x, easedT);
                    cy = lerp(cfg.frameA.y, cfg.frameB.y, easedT);
                }

                const tx = (cx / 100) * envW - (itemW / 2);
                const ty = (cy / 100) * envH - (itemH / 2);

                const rot = cfg.rotationDeg !== 0 ? ` rotate(${cfg.rotationDeg}deg)` : '';
                entry.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)${rot}`;
            });
        }

        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (motionQuery.matches) {
            measureLayout();
            render(1.0);
            return;
        }

        let ticking = false;

        function updateOnScroll() {
            const rect = contactSection.getBoundingClientRect();
            const totalScrollable = contactSection.offsetHeight - window.innerHeight;

            let p = 0;
            if (totalScrollable > 0) {
                p = (-rect.top) / totalScrollable;
            }

            render(p);
            ticking = false;
        }

        function onScroll() {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(updateOnScroll);
            }
        }

        function onResize() {
            measureLayout();
            onScroll();
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('load', () => {
            measureLayout();
            updateOnScroll();
        });

        // Run immediately
        measureLayout();
        updateOnScroll();

        if (backEnvelopeImg.complete) {
            measureLayout();
            updateOnScroll();
        } else {
            backEnvelopeImg.addEventListener('load', () => {
                measureLayout();
                updateOnScroll();
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();
