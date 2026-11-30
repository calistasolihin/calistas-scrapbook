/**
 * Single-Section Scroll Animation — Envelope Reveal
 * Pure Vanilla JavaScript — Zero frameworks, zero external dependencies.
 */

// ==========================================================================
// CONFIGURATION (All tunable values centralized)
// ==========================================================================
const CONFIG = {
    envelope: {
        widthVw: 38.8,
        centerPercent: 49.3,
        topVh: 6.0,
        dropPercent: 10.0, // Envelope group moves down by 10% of its height from Frame A to B
        mobileWidthVw: 82.0,
        mobileTopVh: 8.0,
        frontOpacity: 0.88 // 85-90% opacity
    },
    items: {
        message: {
            selector: '.item-message',
            widthPercent: 85.0, // relative to envelope width
            rotationDeg: 0,     // 0deg because warm-message.png is already pre-tilted at -9deg
            start: 0.00,
            end: 0.60,
            frameA: { x: 49.0, y: 60.0 }, // Center % (x, y)
            frameB: { x: 47.0, y: 37.0 }
        },
        card: {
            selector: '.item-card',
            widthPercent: 50.0,
            rotationDeg: 0,     // 0deg because bussiness-card.png is already pre-tilted at -14deg
            start: 0.10,
            end: 0.70,
            frameA: { x: 29.0, y: 44.0 },
            frameB: { x: 0.0, y: 22.0 }
        },
        photo: {
            selector: '.item-photo',
            widthPercent: 46.0,
            rotationDeg: 0,     // 0deg because profile-photo.png is already pre-tilted at +14deg
            start: 0.20,
            end: 0.90,
            frameA: { x: 72.0, y: 70.0 },
            frameB: { x: 96.0, y: 14.0 }
        },
        flower: {
            selector: '.item-flower',
            widthPercent: 27.0,
            rotationDeg: 0,     // 0deg
            start: 0.30,
            end: 1.00,
            frameA: { x: 55.0, y: 80.0 },
            frameB: { x: 79.0, y: 50.0 }
        }
    }
};

// ==========================================================================
// EASING & MATH UTILITIES
// ==========================================================================

/**
 * Standard easeOutCubic curve
 */
function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

/**
 * Linear interpolation
 */
function lerp(a, b, t) {
    return a + (b - a) * t;
}

/**
 * Clamp a number between min and max
 */
function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

// ==========================================================================
// SCROLL ENGINE INITIALIZATION
// ==========================================================================

(function () {
    'use strict';

    const scrollSection = document.querySelector('.scroll-section');
    const envelopeGroup = document.getElementById('envelopeGroup');
    const backEnvelopeImg = document.querySelector('.back-envelope');

    if (!scrollSection || !envelopeGroup || !backEnvelopeImg) return;

    // Cache elements and data attributes
    const itemEntries = Object.keys(CONFIG.items).map(key => {
        const itemCfg = CONFIG.items[key];
        const el = document.querySelector(itemCfg.selector);
        
        // Allow data attributes to override start/end if present on element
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

    let envelopeMetrics = {
        width: 0,
        height: 0
    };

    let itemMetrics = new Map();

    /**
     * Measure current rendered pixel dimensions of envelope and all items
     */
    function measureLayout() {
        envelopeMetrics.width = envelopeGroup.offsetWidth;
        envelopeMetrics.height = envelopeGroup.offsetHeight;

        // If back image hasn't loaded yet, estimate using aspect ratio 1560x1806
        if (envelopeMetrics.height <= 0 && envelopeMetrics.width > 0) {
            envelopeMetrics.height = envelopeMetrics.width * (1806 / 1560);
        }

        itemEntries.forEach(entry => {
            let w = entry.el.offsetWidth;
            let h = entry.el.offsetHeight;
            if (w <= 0) {
                w = envelopeMetrics.width * (entry.config.widthPercent / 100);
            }
            if (h <= 0) {
                h = w * (entry.config.aspect || (580 / 748));
            }
            itemMetrics.set(entry.key, { width: w, height: h });
        });
    }

    /**
     * Render a specific progress value (p in [0, 1])
     */
    function render(p) {
        p = clamp(p, 0, 1);
        const envW = envelopeMetrics.width;
        const envH = envelopeMetrics.height;

        if (envW <= 0 || envH <= 0) return;

        // 1. Envelope Group Drop (moves down by 10% of height from Frame A to B)
        const groupEased = easeOutCubic(p);
        const groupDropY = groupEased * (CONFIG.envelope.dropPercent / 100) * envH;
        envelopeGroup.style.transform = `translate3d(0, ${groupDropY.toFixed(2)}px, 0)`;

        // 2. Individual Item Interpolations
        itemEntries.forEach(entry => {
            const cfg = entry.config;
            const dims = itemMetrics.get(entry.key) || { width: 0, height: 0 };
            const itemW = dims.width || entry.el.offsetWidth;
            const itemH = dims.height || entry.el.offsetHeight;

            // Compute local item progress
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
            } else {
                cx = lerp(cfg.frameA.x, cfg.frameB.x, easedT);
                cy = lerp(cfg.frameA.y, cfg.frameB.y, easedT);
            }

            // Convert center percentage to top-left translation offset
            const tx = (cx / 100) * envW - (itemW / 2);
            const ty = (cy / 100) * envH - (itemH / 2);

            // If rotation is applied, append rotate(...)
            const rot = cfg.rotationDeg !== 0 ? ` rotate(${cfg.rotationDeg}deg)` : '';
            entry.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)${rot}`;
        });
    }

    // Check prefers-reduced-motion: if enabled, render Frame B without scroll pinning
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
        window.addEventListener('load', () => {
            measureLayout();
            render(1.0);
        });
        measureLayout();
        render(1.0);
        return;
    }

    let ticking = false;

    /**
     * Calculate global scroll progress p inside the 300vh section
     */
    function updateOnScroll() {
        const rect = scrollSection.getBoundingClientRect();
        const totalScrollable = scrollSection.offsetHeight - window.innerHeight;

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

    // Attach listeners
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', () => {
        measureLayout();
        updateOnScroll();
    });

    // Initial measurement & first frame render
    if (backEnvelopeImg.complete) {
        measureLayout();
        updateOnScroll();
    } else {
        backEnvelopeImg.addEventListener('load', () => {
            measureLayout();
            updateOnScroll();
        });
    }
})();
