/**
 * Calista's Scrapbook — Mobile Orientation Notice & Landscape Responsive Controller
 *
 * 1. Displays a non-dismissible rotate-phone notice when opened on a mobile device in portrait.
 *    Automatically hides once the user rotates their phone into landscape orientation.
 * 2. Scales the interactive Scrapbook Builder stage proportionally on short landscape phone
 *    screens so all folders, stickers, canvas, and controls stay crisp and organized.
 */
(function () {
    'use strict';

    const SCRAPBOOK_BASE_W = 1280;
    const SCRAPBOOK_BASE_H = 720;
    const EXPERIENCE_BASE_W = 1440;
    const EXPERIENCE_BASE_H = 750;
    const LANDSCAPE_NAV_H = 44;

    function isTouchMobileViewport() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const minDim = Math.min(w, h);
        const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        return (w <= 900 && h > w) || (coarse && minDim <= 600 && h > w);
    }

    function updateOrientationAndLayout() {
        const overlay = document.getElementById('rotatePhoneOverlay');
        const portraitMobile = isTouchMobileViewport();

        document.body.classList.toggle('is-mobile-portrait', portraitMobile);
        if (overlay) {
            overlay.setAttribute('aria-hidden', String(!portraitMobile));
        }

        // Scale the 16:9 Scrapbook Builder stage cleanly on landscape mobile viewports
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isLandscapeMobile = vw > vh && vh <= 560;

        const scrapbookStage = document.querySelector('.scrapbook-builder-stage');
        if (scrapbookStage) {
            if (isLandscapeMobile) {
                const scale = Math.min(vw / SCRAPBOOK_BASE_W, vh / SCRAPBOOK_BASE_H);
                scrapbookStage.classList.add('is-landscape-scaled');
                scrapbookStage.style.transform = `scale(${scale.toFixed(4)})`;
            } else {
                scrapbookStage.classList.remove('is-landscape-scaled');
                scrapbookStage.style.transform = '';
            }
        }

        // Scale the 2880x1500 Experience stage to full viewport width on landscape mobile
        // so the entire section is large, crisp, and fills the screen edge-to-edge without overlap
        const experienceSection = document.getElementById('experience');
        const experienceStage = document.querySelector('.experience-stage');
        if (experienceStage) {
            if (isLandscapeMobile) {
                const scale = vw / EXPERIENCE_BASE_W;
                const scaledH = Math.ceil(EXPERIENCE_BASE_H * scale);
                experienceStage.classList.add('is-landscape-scaled');
                experienceStage.style.transform = `scale(${scale.toFixed(4)})`;
                if (experienceSection) {
                    experienceSection.style.height = `${Math.max(vh, scaledH + LANDSCAPE_NAV_H)}px`;
                }
            } else {
                experienceStage.classList.remove('is-landscape-scaled');
                experienceStage.style.transform = '';
                if (experienceSection) {
                    experienceSection.style.height = '';
                }
            }
        }
    }

    function handleOrientationChange() {
        updateOrientationAndLayout();
        // Re-measure after mobile browser finishes orientation bar animation
        setTimeout(() => {
            updateOrientationAndLayout();
            window.dispatchEvent(new Event('resize'));
        }, 180);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateOrientationAndLayout);
    } else {
        updateOrientationAndLayout();
    }

    window.addEventListener('resize', updateOrientationAndLayout, { passive: true });
    window.addEventListener('orientationchange', handleOrientationChange);

    if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
        window.screen.orientation.addEventListener('change', handleOrientationChange);
    }
})();
