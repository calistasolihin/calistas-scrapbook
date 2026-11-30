// ==========================================================================
// HOME SECTION: SOUND MANAGER & INTERACTIONS
// ==========================================================================

// Global Sound Manager (controls audio across all sections)
window.soundManager = (function () {
    const STORAGE_KEY = 'calista_sound_enabled';
    let enabled = localStorage.getItem(STORAGE_KEY) !== 'false';
    let sharedCtx = null;
    let lastClickTime = 0;

    function getAudioContext() {
        try {
            if (!sharedCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) {
                    sharedCtx = new AudioContext();
                }
            }
            if (sharedCtx && sharedCtx.state === 'suspended') {
                sharedCtx.resume();
            }
            return sharedCtx;
        } catch (e) {
            return null;
        }
    }

    function isEnabled() {
        return enabled;
    }

    function updateButtonUI() {
        const soundBtn = document.querySelector(".sound-button");
        if (!soundBtn) return;
        soundBtn.classList.toggle("is-muted", !enabled);
        soundBtn.classList.toggle("is-enabled", enabled);
        soundBtn.setAttribute("aria-pressed", String(enabled));
        soundBtn.setAttribute("title", enabled ? "Sound effects: ON (Click to mute)" : "Sound effects: MUTED (Click to enable)");
    }

    // Single, crisp, delightful tactile click pop (ONE clean sound, NO double)
    function playClickSound() {
        if (!enabled) return;
        const nowMs = performance.now();
        // Strict 160ms debounce window completely eliminates any duplicate / double triggers
        if (nowMs - lastClickTime < 160) return;
        lastClickTime = nowMs;

        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;

            // Single clean sine pop (quick 40ms pitch drop with smooth exponential decay)
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(750, now);
            osc.frequency.exponentialRampToValueAtTime(260, now + 0.04);

            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.045);
        } catch (e) {
            // Audio context not allowed or failed, ignore gracefully
        }
    }

    // Single clear feedback tone when toggling sound button (NO double chime)
    function playToggleChime(nowEnabled) {
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (nowEnabled) {
                // Single sweet cheerful bell tone (A5 880Hz fading smoothly)
                osc.type = "sine";
                osc.frequency.setValueAtTime(880, now);
                gain.gain.setValueAtTime(0.16, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                osc.start(now);
                osc.stop(now + 0.22);
            } else {
                // Single soft descending muted tone (440Hz fading quickly)
                osc.type = "sine";
                osc.frequency.setValueAtTime(440, now);
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
            }
        } catch (e) {
            // Audio context not allowed or failed, ignore gracefully
        }
    }

    // Crisp, tactile paper folder / page-turn sound effect
    function playPaperSound() {
        if (!enabled) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;

            // 1. Friction / Paper Rustle (Filtered noise with sweeping formant)
            const bufferDuration = 0.22;
            const bufferSize = Math.floor(ctx.sampleRate * bufferDuration);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);

            // Generate pinkish textured noise with natural paper grain decay
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                const pink = b0 + b1 + b2 + white * 0.5362;

                const t = i / ctx.sampleRate;
                let env = 1;
                if (t < 0.015) {
                    env = t / 0.015;
                } else {
                    env = Math.exp(-(t - 0.015) / 0.075);
                }
                data[i] = pink * 0.25 * env;
            }

            const noiseSource = ctx.createBufferSource();
            noiseSource.buffer = buffer;

            // Sweeping bandpass filter to simulate paper movement/slide
            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(2600, now);
            filter.frequency.exponentialRampToValueAtTime(1100, now + 0.18);
            filter.Q.setValueAtTime(1.4, now);

            // High shelf filter to soften harshness
            const shelf = ctx.createBiquadFilter();
            shelf.type = "highshelf";
            shelf.frequency.setValueAtTime(4000, now);
            shelf.gain.setValueAtTime(-4, now);

            const gainNode = ctx.createGain();
            gainNode.gain.setValueAtTime(0.38, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

            noiseSource.connect(filter);
            filter.connect(shelf);
            shelf.connect(gainNode);
            gainNode.connect(ctx.destination);

            noiseSource.start(now);
            noiseSource.stop(now + 0.22);

            // 2. Paper cardstock body/thump (subtle low frequency physical folder flap weight)
            const thump = ctx.createOscillator();
            const thumpGain = ctx.createGain();
            thump.type = "triangle";
            thump.frequency.setValueAtTime(240, now);
            thump.frequency.exponentialRampToValueAtTime(120, now + 0.06);

            thumpGain.gain.setValueAtTime(0.09, now);
            thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

            bodyOsc.connect(bodyGain);
            bodyGain.connect(ctx.destination);
            bodyOsc.start(now);
            bodyOsc.stop(now + 0.06);
        } catch (e) {
            // Audio context not allowed or failed, ignore gracefully
        }
    }

    // Ultra-crisp, bright sticker peel sound effect (high-frequency adhesive peel & snap, no low thuds)
    function playStickerSound() {
        if (!enabled) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;

            // 1. Crisp Adhesive Peel / Tear Texture (Sharp, bright, high-frequency granular release)
            const duration = 0.075;
            const bufferSize = Math.floor(ctx.sampleRate * duration);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                const t = i / ctx.sampleRate;
                // High density of sharp micro-transients simulating adhesive fibrils snapping
                const spike = (Math.random() > 0.80 ? (Math.random() * 2 - 1) * 2.4 : (Math.random() * 2 - 1) * 0.7);
                const env = t < 0.008 ? (t / 0.008) : Math.exp(-(t - 0.008) / 0.022);
                data[i] = spike * 0.28 * env;
            }

            const noiseSource = ctx.createBufferSource();
            noiseSource.buffer = buffer;

            // Highpass filter strictly eliminating any low frequencies / thuds below 2400Hz
            const highpass = ctx.createBiquadFilter();
            highpass.type = "highpass";
            highpass.frequency.setValueAtTime(2400, now);

            // Sweeping bandpass peaking filter (3200Hz -> 7500Hz) simulating fast adhesive peeling
            const peelSweep = ctx.createBiquadFilter();
            peelSweep.type = "bandpass";
            peelSweep.frequency.setValueAtTime(3200, now);
            peelSweep.frequency.exponentialRampToValueAtTime(7500, now + 0.065);
            peelSweep.Q.setValueAtTime(2.2, now);

            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(0.32, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

            noiseSource.connect(highpass);
            highpass.connect(peelSweep);
            peelSweep.connect(noiseGain);
            noiseGain.connect(ctx.destination);

            noiseSource.start(now);
            noiseSource.stop(now + 0.075);

            // 2. Crisp Vinyl Film Snap (High-register clean tactile flick, 2400Hz -> 1600Hz)
            const snapOsc = ctx.createOscillator();
            const snapGain = ctx.createGain();

            snapOsc.type = "sine";
            snapOsc.frequency.setValueAtTime(2400, now + 0.006);
            snapOsc.frequency.exponentialRampToValueAtTime(1500, now + 0.028);

            snapGain.gain.setValueAtTime(0.001, now);
            snapGain.gain.setValueAtTime(0.20, now + 0.006);
            snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

            snapOsc.connect(snapGain);
            snapGain.connect(ctx.destination);

            snapOsc.start(now + 0.006);
            snapOsc.stop(now + 0.035);

            // 3. Ultra-Crisp Adhesive Tack Tick (3800Hz -> 2200Hz sharp transient)
            const tickOsc = ctx.createOscillator();
            const tickGain = ctx.createGain();

            tickOsc.type = "triangle";
            tickOsc.frequency.setValueAtTime(3800, now + 0.002);
            tickOsc.frequency.exponentialRampToValueAtTime(2200, now + 0.018);

            tickGain.gain.setValueAtTime(0.18, now + 0.002);
            tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

            tickOsc.connect(tickGain);
            tickGain.connect(ctx.destination);

            tickOsc.start(now + 0.002);
            tickOsc.stop(now + 0.022);
        } catch (e) {
            // Audio context not allowed or failed, ignore gracefully
        }
    }

    function toggle() {
        enabled = !enabled;
        try {
            localStorage.setItem(STORAGE_KEY, String(enabled));
        } catch (e) {
            // Storage quota or restriction, ignore
        }
        updateButtonUI();
        playToggleChime(enabled);
        return enabled;
    }

    function setEnabled(val) {
        enabled = Boolean(val);
        try {
            localStorage.setItem(STORAGE_KEY, String(enabled));
        } catch (e) {}
        updateButtonUI();
    }

    // Attach single universal click sound listener to document (capture phase on 'click')
    document.addEventListener("click", (e) => {
        if (!enabled) return;
        if (e.button !== undefined && e.button !== 0) return; // Primary left-click only

        // Skip when clicking the sound button itself (it plays its own toggle chime),
        // folder tab triggers (they play their own realistic paper sound),
        // or scrapbook sticker palette items & canvas elements (they play realistic sticker sound)
        if (e.target && e.target.closest && (
            e.target.closest(".sound-button") || 
            e.target.closest(".folder-tab-trigger") ||
            e.target.closest(".palette-spawn-item") ||
            e.target.closest(".palette-item") ||
            e.target.closest(".placed-scrapbook-element")
        )) return;

        playClickSound();
    }, true);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", updateButtonUI);
    } else {
        updateButtonUI();
    }

    return {
        isEnabled,
        toggle,
        setEnabled,
        updateButtonUI,
        playClickSound,
        playPaperSound,
        playStickerSound,
        getAudioContext
    };
})();

document.addEventListener("DOMContentLoaded", () => {
    // --------------------------------------------------------------------------
    // 1. Floating Sound Button Toggle
    // --------------------------------------------------------------------------
    const soundBtn = document.querySelector(".sound-button");
    if (soundBtn) {
        soundBtn.addEventListener("click", () => {
            window.soundManager.toggle();
        });
    }

    // --------------------------------------------------------------------------
    // 2. Scroll to Explore Smooth Navigation
    // --------------------------------------------------------------------------
    const scrollExplore = document.querySelector(".scroll-explore");
    if (scrollExplore) {
        scrollExplore.addEventListener("click", (e) => {
            e.preventDefault();
            const targetSection = document.getElementById("about");
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: "smooth" });
            }
        });
    }

    // --------------------------------------------------------------------------
    // 3. Home Hero Section Dynamics: Parallax, Sparkles & Tactile Interactions
    // --------------------------------------------------------------------------
    const homeSection = document.getElementById("home");
    const scrapbookStage = homeSection ? homeSection.querySelector(".scrapbook-stage") : null;
    const scrapbookItems = homeSection ? homeSection.querySelectorAll(".scrapbook-item") : [];

    if (homeSection && scrapbookStage) {
        let isHomeVisible = true;
        let targetMouseX = 0;
        let targetMouseY = 0;
        let currentMouseX = 0;
        let currentMouseY = 0;
        let parallaxRaf = null;
        let lastStardustTime = 0;

        // 1. Pause animations/parallax when user scrolls away from #home
        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        isHomeVisible = entry.isIntersecting;
                        if (isHomeVisible && !parallaxRaf) {
                            parallaxRaf = requestAnimationFrame(updateParallaxLoop);
                        }
                    });
                },
                { threshold: 0.1 }
            );
            observer.observe(homeSection);
        }

        // 2. Smooth Lerped Parallax Loop (GPU-composited via CSS variables)
        function updateParallaxLoop() {
            if (!isHomeVisible) {
                parallaxRaf = null;
                return;
            }

            // Smooth interpolation (lerp factor 0.08)
            currentMouseX += (targetMouseX - currentMouseX) * 0.08;
            currentMouseY += (targetMouseY - currentMouseY) * 0.08;

            homeSection.style.setProperty("--mouse-x", currentMouseX.toFixed(4));
            homeSection.style.setProperty("--mouse-y", currentMouseY.toFixed(4));

            // Continue loop
            parallaxRaf = requestAnimationFrame(updateParallaxLoop);
        }

        // Pointer move tracking across hero section
        homeSection.addEventListener("pointermove", (e) => {
            const rect = homeSection.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            // Normalized coordinates (-1 to +1 from center of section)
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            targetMouseX = Math.max(-1, Math.min(1, nx));
            targetMouseY = Math.max(-1, Math.min(1, ny));

            if (!parallaxRaf && isHomeVisible) {
                parallaxRaf = requestAnimationFrame(updateParallaxLoop);
            }

            // Subtle Stardust Trail on cursor move (throttled to ~85ms)
            const now = performance.now();
            if (now - lastStardustTime > 85) {
                lastStardustTime = now;
                createStardust(e.clientX, e.clientY);
            }
        }, { passive: true });

        // Reset gently on pointer leave
        homeSection.addEventListener("pointerleave", () => {
            targetMouseX = 0;
            targetMouseY = 0;
        });

        // 3. Stardust Particle generator
        function createStardust(x, y) {
            const dust = document.createElement("div");
            dust.className = "home-stardust-trail";
            dust.style.left = `${x}px`;
            dust.style.top = `${y}px`;
            // Random micro drift
            const dx = (Math.random() - 0.5) * 28;
            const dy = Math.random() * 22 + 4;
            dust.style.setProperty("--dx", `${dx}px`);
            dust.style.setProperty("--dy", `${dy}px`);

            document.body.appendChild(dust);
            dust.addEventListener("animationend", () => dust.remove(), { once: true });
        }

        // 4. Sparkle Burst Generator when clicking items
        function createSparkleBurst(originX, originY, count = 7) {
            const stageRect = scrapbookStage.getBoundingClientRect();
            const relX = originX - stageRect.left;
            const relY = originY - stageRect.top;

            for (let i = 0; i < count; i++) {
                const particle = document.createElement("div");
                particle.className = "home-sparkle-particle";
                particle.style.left = `${relX}px`;
                particle.style.top = `${relY}px`;

                const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
                const distance = 40 + Math.random() * 50;
                const tx = Math.cos(angle) * distance;
                const ty = Math.sin(angle) * distance;
                const rot = (Math.random() - 0.5) * 120;

                particle.style.setProperty("--tx", `${tx}px`);
                particle.style.setProperty("--ty", `${ty}px`);
                particle.style.setProperty("--rot", `${rot}deg`);

                scrapbookStage.appendChild(particle);
                particle.addEventListener("animationend", () => particle.remove(), { once: true });
            }
        }

        // 5. Interactive Click & Tap on Scrapbook Elements
        scrapbookItems.forEach((item) => {
            item.setAttribute("tabindex", "0");
            item.setAttribute("role", "button");

            function handleTrigger(e) {
                // Re-trigger spring bounce animation
                item.classList.remove("is-tapped");
                void item.offsetWidth; // Force reflow
                item.classList.add("is-tapped");

                setTimeout(() => {
                    item.classList.remove("is-tapped");
                }, 460);

                // Play tactile sound
                if (window.soundManager) {
                    if (
                        item.classList.contains("item-selfie") ||
                        item.classList.contains("item-mirrorselfie") ||
                        item.classList.contains("item-ribbon")
                    ) {
                        window.soundManager.playPaperSound();
                    } else if (item.classList.contains("item-butterflies")) {
                        window.soundManager.playStickerSound();
                    } else if (item.classList.contains("item-star")) {
                        window.soundManager.playClickSound();
                    }
                }

                // Sparkle burst at item center or click position
                const rect = item.getBoundingClientRect();
                const clickX = e && e.clientX ? e.clientX : rect.left + rect.width / 2;
                const clickY = e && e.clientY ? e.clientY : rect.top + rect.height / 2;
                createSparkleBurst(clickX, clickY, item.classList.contains("item-star") ? 8 : 6);
            }

            item.addEventListener("click", (e) => {
                e.stopPropagation();
                handleTrigger(e);
            });

            item.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleTrigger(null);
                }
            });
        });
    }
});
