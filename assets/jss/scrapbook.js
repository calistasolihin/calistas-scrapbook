/**
 * Calista's Scrapbook - Create Your Own Scrapbook Workspace
 * 
 * Manages:
 * 1. 3 Overlapping Folder Tabs with z-index switching.
 * 2. Spawning independent draggable, resizable, and rotatable scrapbook elements.
 * 3. Drag-and-drop trash can & Reset confirmation.
 * 4. Polaroid Camera (getUserMedia) & File Upload integration.
 * 5. High-resolution canvas rendering & Export (PNG download & Email).
 * 6. Playful Web Audio API sound effects.
 */

(function () {
    'use strict';

    // ==========================================================================
    // 1. SOUND EFFECTS (Web Audio API)
    // ==========================================================================
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) audioCtx = new AudioContext();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playSound(type) {
        if (window.soundManager) {
            if (!window.soundManager.isEnabled()) return;
            if (type === 'tab' || type === 'paper') {
                window.soundManager.playPaperSound();
                return;
            }
            if (type === 'sticker') {
                if (typeof window.soundManager.playStickerSound === 'function') {
                    window.soundManager.playStickerSound();
                    return;
                }
            }
            if (type === 'pop') {
                window.soundManager.playClickSound();
                return;
            }
        }
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;

            if (type === 'sticker') {
                // Ultra-crisp, bright sticker peel sound effect (high-frequency adhesive peel & snap, no low thuds)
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

                const noise = ctx.createBufferSource();
                noise.buffer = buffer;

                // Highpass filter strictly eliminating any low frequencies / thuds below 2400Hz
                const highpass = ctx.createBiquadFilter();
                highpass.type = 'highpass';
                highpass.frequency.setValueAtTime(2400, now);

                // Sweeping bandpass peaking filter (3200Hz -> 7500Hz) simulating fast adhesive peeling
                const peelSweep = ctx.createBiquadFilter();
                peelSweep.type = 'bandpass';
                peelSweep.frequency.setValueAtTime(3200, now);
                peelSweep.frequency.exponentialRampToValueAtTime(7500, now + 0.065);
                peelSweep.Q.setValueAtTime(2.2, now);

                const noiseGain = ctx.createGain();
                noiseGain.gain.setValueAtTime(0.32, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

                noise.connect(highpass);
                highpass.connect(peelSweep);
                peelSweep.connect(noiseGain);
                noiseGain.connect(ctx.destination);
                noise.start(now);
                noise.stop(now + 0.075);

                // Crisp Vinyl Film Snap (High-register clean tactile flick, 2400Hz -> 1600Hz)
                const snapOsc = ctx.createOscillator();
                const snapGain = ctx.createGain();
                snapOsc.type = 'sine';
                snapOsc.frequency.setValueAtTime(2400, now + 0.006);
                snapOsc.frequency.exponentialRampToValueAtTime(1500, now + 0.028);
                snapGain.gain.setValueAtTime(0.001, now);
                snapGain.gain.setValueAtTime(0.20, now + 0.006);
                snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
                snapOsc.connect(snapGain);
                snapGain.connect(ctx.destination);
                snapOsc.start(now + 0.006);
                snapOsc.stop(now + 0.035);

                // Ultra-Crisp Adhesive Tack Tick (3800Hz -> 2200Hz sharp transient)
                const tickOsc = ctx.createOscillator();
                const tickGain = ctx.createGain();
                tickOsc.type = 'triangle';
                tickOsc.frequency.setValueAtTime(3800, now + 0.002);
                tickOsc.frequency.exponentialRampToValueAtTime(2200, now + 0.018);
                tickGain.gain.setValueAtTime(0.18, now + 0.002);
                tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
                tickOsc.connect(tickGain);
                tickGain.connect(ctx.destination);
                tickOsc.start(now + 0.002);
                tickOsc.stop(now + 0.022);
            } else if (type === 'pop') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, now);
                osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.085);
            } else if (type === 'tab' || type === 'paper') {
                // Realistic paper page flip / folder slide sound
                const bufferDuration = 0.22;
                const bufferSize = Math.floor(ctx.sampleRate * bufferDuration);
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = buffer.getChannelData(0);
                let b0 = 0, b1 = 0, b2 = 0;
                for (let i = 0; i < bufferSize; i++) {
                    const white = Math.random() * 2 - 1;
                    b0 = 0.99886 * b0 + white * 0.0555179;
                    b1 = 0.99332 * b1 + white * 0.0750759;
                    b2 = 0.96900 * b2 + white * 0.1538520;
                    const pink = b0 + b1 + b2 + white * 0.5362;
                    const t = i / ctx.sampleRate;
                    const env = t < 0.015 ? t / 0.015 : Math.exp(-(t - 0.015) / 0.075);
                    data[i] = pink * 0.25 * env;
                }
                const noise = ctx.createBufferSource();
                noise.buffer = buffer;
                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(2600, now);
                filter.frequency.exponentialRampToValueAtTime(1100, now + 0.18);
                filter.Q.setValueAtTime(1.4, now);
                const shelf = ctx.createBiquadFilter();
                shelf.type = 'highshelf';
                shelf.frequency.setValueAtTime(4000, now);
                shelf.gain.setValueAtTime(-4, now);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.38, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                noise.connect(filter);
                filter.connect(shelf);
                shelf.connect(gain);
                gain.connect(ctx.destination);
                noise.start(now);
                noise.stop(now + 0.22);

                const thump = ctx.createOscillator();
                const thumpGain = ctx.createGain();
                thump.type = 'triangle';
                thump.frequency.setValueAtTime(240, now);
                thump.frequency.exponentialRampToValueAtTime(120, now + 0.06);
                thumpGain.gain.setValueAtTime(0.09, now);
                thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                thump.connect(thumpGain);
                thumpGain.connect(ctx.destination);
                thump.start(now);
                thump.stop(now + 0.06);
            } else if (type === 'trash') {
                // Paper crinkle
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(450, now);
                osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
                gain.gain.setValueAtTime(0.28, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.13);
            } else if (type === 'camera') {
                // Shutter click
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(1800, now);
                osc.frequency.setValueAtTime(200, now + 0.03);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.08);
            }
        } catch (e) {
            console.warn('Audio notice:', e);
        }
    }

    // ==========================================================================
    // 2. STATE & VARIABLES
    // ==========================================================================
    let placedElements = [];
    let selectedElement = null;
    let nextZIndex = 10;
    let currentPaperBg = 'assets/images/scrapbook/base-paper.png';
    let cameraMediaStream = null;

    // DOM Elements
    let paperCanvas = null;
    let trashArea = null;
    let polaroidModal = null;
    let resetModal = null;
    let exportModal = null;

    function getPaperCanvas() {
        if (!paperCanvas || !paperCanvas.isConnected) {
            paperCanvas = document.getElementById('scrapbookElementsCanvas');
        }
        return paperCanvas;
    }

    // Layout-space rect of an element. On landscape mobile the whole scrapbook stage is
    // visually scaled with CSS transform, so screen pixels must be divided by `scale`
    // to get back to the element's own (unscaled) layout pixels.
    function getLayoutRect(el) {
        const r = el.getBoundingClientRect();
        const s = (el.offsetWidth > 0 && r.width > 0) ? (r.width / el.offsetWidth) : 1;
        return { left: r.left, top: r.top, width: r.width / s, height: r.height / s, scale: s };
    }

    // ==========================================================================
    // 3. INITIALIZATION
    // ==========================================================================
    function init() {
        paperCanvas = document.getElementById('scrapbookElementsCanvas');
        trashArea = document.getElementById('scrapbookTrash');
        polaroidModal = document.getElementById('polaroidModal');
        resetModal = document.getElementById('resetConfirmModal');
        exportModal = document.getElementById('exportModal');

        initFolderTabs();
        initBackgroundSwatches();
        initPaletteSpawnListeners();
        initWorkspaceInteractions();
        initTrashDrop();
        initResetControls();
        initPolaroidModal();
        initExportControls();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // ==========================================================================
    // 4. FOLDER TABS SWITCHING
    // ==========================================================================
    function initFolderTabs() {
        const folders = document.querySelectorAll('.folder-container');

        function switchFolder(folderId) {
            playSound('tab');
            folders.forEach((folder) => {
                if (folder.id === folderId) {
                    folder.classList.add('is-active');
                    folder.style.zIndex = '12';
                } else {
                    folder.classList.remove('is-active');
                    folder.style.zIndex = '1';
                }
            });
        }

        // Global delegated click for any tab trigger (resilient to stacking / structure)
        document.addEventListener('click', (e) => {
            const trigger = e.target.closest('.folder-tab-trigger');
            if (trigger) {
                e.stopPropagation();
                const targetFolderId = trigger.getAttribute('data-folder');
                if (targetFolderId) {
                    switchFolder(targetFolderId);
                }
            }
        });
    }

    // ==========================================================================
    // 5. BACKGROUND PAPER SELECTION
    // ==========================================================================
    function initBackgroundSwatches() {
        const swatches = document.querySelectorAll('.bg-swatch-item');
        const paper = document.getElementById('scrapbookPaper');

        swatches.forEach((swatch) => {
            swatch.addEventListener('click', (e) => {
                e.stopPropagation();
                playSound('pop');
                swatches.forEach(s => s.classList.remove('is-selected'));
                swatch.classList.add('is-selected');

                const bgSrc = swatch.getAttribute('data-bg');
                if (bgSrc && paper) {
                    currentPaperBg = bgSrc;
                    paper.style.backgroundImage = `url('${bgSrc}')`;
                }
            });
        });
    }

    // ==========================================================================
    // 6. PALETTE ITEM SPAWNING
    // ==========================================================================
    let lastSpawnTimestamp = 0;

    function handlePaletteSpawn(btn) {
        // Prevent accidental double clicks within 150ms
        const now = Date.now();
        if (now - lastSpawnTimestamp < 150) return;
        lastSpawnTimestamp = now;

        const itemType = btn.getAttribute('data-type') || 'image';
        const assetSrc = btn.getAttribute('data-src');

        if (itemType === 'polaroid') {
            openPolaroidModal();
        } else if (itemType === 'note') {
            spawnNoteElement();
        } else if (assetSrc) {
            spawnImageElement(assetSrc);
        }
    }

    function initPaletteSpawnListeners() {
        // 1. Direct click and drag-to-canvas listeners on each palette spawn button/div
        const paletteButtons = document.querySelectorAll('.palette-spawn-item');
        paletteButtons.forEach((btn) => {
            let startPointerX = 0;
            let startPointerY = 0;
            let isDraggingPalette = false;
            let dragSpawnedItem = null;

            btn.addEventListener('pointerdown', (e) => {
                const itemType = btn.getAttribute('data-type') || 'image';
                const assetSrc = btn.getAttribute('data-src');

                // Polaroid opens custom photo modal, so skip drag-spawn for it
                if (itemType === 'polaroid') return;
                if (!assetSrc && itemType !== 'note') return;

                startPointerX = e.clientX;
                startPointerY = e.clientY;
                isDraggingPalette = false;
                dragSpawnedItem = null;

                const onPalettePointerMove = (moveEvt) => {
                    const dist = Math.hypot(moveEvt.clientX - startPointerX, moveEvt.clientY - startPointerY);
                    if (!isDraggingPalette && dist > 8) {
                        isDraggingPalette = true;
                        const canvas = getPaperCanvas();
                        if (canvas) {
                            const rect = getLayoutRect(canvas);
                            const relX = (moveEvt.clientX - rect.left) / rect.scale;
                            const relY = (moveEvt.clientY - rect.top) / rect.scale;
                            if (itemType === 'note') {
                                dragSpawnedItem = spawnNoteElement(relX, relY);
                            } else if (assetSrc) {
                                dragSpawnedItem = spawnImageElement(assetSrc, 84, relX, relY);
                            }
                            if (dragSpawnedItem && typeof dragSpawnedItem.startExternalDrag === 'function') {
                                dragSpawnedItem.startExternalDrag(moveEvt);
                            }
                        }
                    }
                };

                const onPalettePointerUp = () => {
                    window.removeEventListener('pointermove', onPalettePointerMove);
                    window.removeEventListener('pointerup', onPalettePointerUp);
                    window.removeEventListener('pointercancel', onPalettePointerUp);
                };

                window.addEventListener('pointermove', onPalettePointerMove);
                window.addEventListener('pointerup', onPalettePointerUp);
                window.addEventListener('pointercancel', onPalettePointerUp);
            });

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (isDraggingPalette) {
                    isDraggingPalette = false;
                    return;
                }
                handlePaletteSpawn(btn);
            });
        });

        // 2. Resilient event delegation on folders wrapper
        const foldersWrapper = document.querySelector('.folders-wrapper');
        if (foldersWrapper) {
            foldersWrapper.addEventListener('click', (e) => {
                const btn = e.target.closest('.palette-spawn-item');
                if (btn) {
                    e.stopPropagation();
                    handlePaletteSpawn(btn);
                }
            });
        }
    }

    function spawnImageElement(src, defaultWidth = 84, targetX = null, targetY = null) {
        playSound('sticker');
        const canvas = getPaperCanvas();
        if (!canvas) {
            console.error('Scrapbook canvas #scrapbookElementsCanvas not found!');
            return null;
        }

        const paperRect = getLayoutRect(canvas);
        const cWidth = (paperRect && paperRect.width > 50) ? paperRect.width : (canvas.clientWidth || 700);
        const cHeight = (paperRect && paperRect.height > 50) ? paperRect.height : (canvas.clientHeight || 500);

        const elementId = 'elem_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

        // Adjust defaultWidth for aesthetic proportions based on asset type
        let spawnWidth = defaultWidth;
        if (src.includes('tape')) {
            spawnWidth = 135;
        } else if (src.includes('ribbon-brown') || src.includes('ribbon-blue')) {
            spawnWidth = 104;
        } else if (src.includes('ribbon')) {
            spawnWidth = 118;
        } else if (src.includes('silver-star')) {
            spawnWidth = 135;
        } else if (src.includes('pinktulips')) {
            spawnWidth = 145;
        } else if (src.includes('yellowtulips') || src.includes('orangeflower')) {
            spawnWidth = 125;
        } else if (src.includes('headphones') || src.includes('daisy')) {
            spawnWidth = 115;
        } else if (src.includes('crown')) {
            spawnWidth = 85;
        } else if (src.includes('sticker') || src.includes('patch')) {
            spawnWidth = 90;
        } else if (src.includes('flower') || src.includes('vinyl')) {
            spawnWidth = 95;
        } else if (src.includes('button')) {
            spawnWidth = 65;
        } else if (src.includes('/A.png') || src.match(/\/[A-Z]\.png$/)) {
            spawnWidth = 55;
        }

        let initialX, initialY;
        if (targetX !== null && targetY !== null) {
            initialX = Math.max(10, Math.min(cWidth - spawnWidth - 10, targetX - (spawnWidth / 2)));
            initialY = Math.max(10, Math.min(cHeight - spawnWidth - 10, targetY - (spawnWidth / 2)));
        } else {
            // Center with slight random offset
            const offsetX = (Math.random() * 60) - 30;
            const offsetY = (Math.random() * 60) - 30;
            initialX = Math.max(15, Math.min(cWidth - spawnWidth - 15, (cWidth / 2) - (spawnWidth / 2) + offsetX));
            initialY = Math.max(15, Math.min(cHeight - spawnWidth - 15, (cHeight / 2) - (spawnWidth / 2) + offsetY));
        }

        const el = document.createElement('div');
        el.className = 'placed-scrapbook-element is-selected';
        el.id = elementId;
        el.style.position = 'absolute';
        el.style.left = `${initialX}px`;
        el.style.top = `${initialY}px`;
        el.style.width = `${spawnWidth}px`;
        el.style.zIndex = `${++nextZIndex}`;

        const img = document.createElement('img');
        img.src = src;
        img.alt = 'Scrapbook decoration';
        img.draggable = false;
        el.appendChild(img);

        // Handles
        addTransformHandles(el);

        canvas.appendChild(el);

        const itemData = {
            id: elementId,
            dom: el,
            type: 'image',
            src: src,
            x: initialX,
            y: initialY,
            width: spawnWidth,
            height: spawnWidth,
            rotation: 0,
            scale: 1,
            zIndex: nextZIndex
        };

        const updateHeight = () => {
            if (img.naturalWidth && img.naturalHeight) {
                const aspect = img.naturalHeight / img.naturalWidth;
                itemData.height = spawnWidth * aspect;
                el.style.height = `${itemData.height}px`;
            }
        };

        if (img.complete && img.naturalWidth) {
            updateHeight();
        } else {
            img.onload = updateHeight;
        }

        placedElements.push(itemData);
        selectElement(itemData);
        attachElementDrag(itemData);
        return itemData;
    }

    function spawnNoteElement(targetX = null, targetY = null) {
        playSound('paper');
        const canvas = getPaperCanvas();
        if (!canvas) return null;

        const paperRect = getLayoutRect(canvas);
        const cWidth = (paperRect && paperRect.width > 50) ? paperRect.width : (canvas.clientWidth || 700);
        const cHeight = (paperRect && paperRect.height > 50) ? paperRect.height : (canvas.clientHeight || 500);

        const elementId = 'note_' + Date.now();
        // Exact original ratio of note-paper.png: 441 x 321 (ratio 1.3738)
        const width = 160;
        const naturalAspect = 321 / 441; // 0.72789
        const height = Math.round(width * naturalAspect); // 116px

        let initialX, initialY;
        if (targetX !== null && targetY !== null) {
            initialX = Math.max(15, Math.min(cWidth - width - 15, targetX - width / 2));
            initialY = Math.max(15, Math.min(cHeight - height - 15, targetY - height / 2));
        } else {
            const offsetX = (Math.random() * 40) - 20;
            const offsetY = (Math.random() * 40) - 20;
            initialX = Math.max(20, Math.min(cWidth - width - 20, (cWidth / 2) - (width / 2) + offsetX));
            initialY = Math.max(20, Math.min(cHeight - height - 20, (cHeight / 2) - (height / 2) + offsetY));
        }

        const el = document.createElement('div');
        el.className = 'placed-scrapbook-element is-selected';
        el.id = elementId;
        el.style.position = 'absolute';
        el.style.left = `${initialX}px`;
        el.style.top = `${initialY}px`;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
        el.style.zIndex = `${++nextZIndex}`;

        const noteContainer = document.createElement('div');
        noteContainer.className = 'placed-note-container';

        const bgImg = document.createElement('img');
        bgImg.src = 'assets/images/scrapbook/stickers/note-paper.png';
        bgImg.alt = 'Note paper';
        bgImg.style.width = '100%';
        bgImg.style.height = '100%';
        bgImg.draggable = false;

        const textDiv = document.createElement('div');
        textDiv.className = 'placed-note-text';
        textDiv.contentEditable = 'true';
        textDiv.spellcheck = false;
        textDiv.textContent = 'WRITE SOMETHING HERE';

        textDiv.addEventListener('focus', () => {
            if (textDiv.textContent === 'WRITE SOMETHING HERE') {
                textDiv.textContent = '';
            }
        });

        noteContainer.appendChild(bgImg);
        noteContainer.appendChild(textDiv);
        el.appendChild(noteContainer);

        addTransformHandles(el);
        canvas.appendChild(el);

        const itemData = {
            id: elementId,
            dom: el,
            type: 'note',
            src: 'assets/images/scrapbook/stickers/note-paper.png',
            x: initialX,
            y: initialY,
            width: width,
            height: height,
            rotation: 0,
            scale: 1,
            zIndex: nextZIndex,
            textElement: textDiv
        };

        const updateAspect = () => {
            if (bgImg.naturalWidth && bgImg.naturalHeight) {
                const aspect = bgImg.naturalHeight / bgImg.naturalWidth;
                itemData.height = Math.round(width * aspect);
                el.style.height = `${itemData.height}px`;
            }
        };

        if (bgImg.complete && bgImg.naturalWidth) {
            updateAspect();
        } else {
            bgImg.onload = updateAspect;
        }

        placedElements.push(itemData);
        selectElement(itemData);
        attachElementDrag(itemData);
        return itemData;
    }

    function spawnPolaroidElement(customPhotoDataUrl = null) {
        playSound('pop');
        const canvas = getPaperCanvas();
        if (!canvas) return null;

        const paperRect = getLayoutRect(canvas);
        const cWidth = (paperRect && paperRect.width > 50) ? paperRect.width : (canvas.clientWidth || 700);
        const cHeight = (paperRect && paperRect.height > 50) ? paperRect.height : (canvas.clientHeight || 500);

        const elementId = 'polaroid_' + Date.now();
        const width = 140;
        const height = 168;

        const initialX = Math.max(20, (cWidth / 2) - (width / 2));
        const initialY = Math.max(20, (cHeight / 2) - (height / 2));

        const el = document.createElement('div');
        el.className = 'placed-scrapbook-element is-selected';
        el.id = elementId;
        el.style.position = 'absolute';
        el.style.left = `${initialX}px`;
        el.style.top = `${initialY}px`;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
        el.style.zIndex = `${++nextZIndex}`;

        const frameWrapper = document.createElement('div');
        frameWrapper.className = 'placed-polaroid-frame';

        const maskImg = document.createElement('img');
        maskImg.className = 'placed-polaroid-mask';
        maskImg.src = getAssetDataUri('assets/images/scrapbook/stickers/polaroid.png');
        maskImg.alt = 'Polaroid frame';
        maskImg.draggable = false;
        frameWrapper.appendChild(maskImg);

        if (customPhotoDataUrl) {
            const photoImg = document.createElement('img');
            photoImg.className = 'placed-polaroid-photo';
            photoImg.src = customPhotoDataUrl;
            photoImg.alt = 'User photo';
            photoImg.draggable = false;
            frameWrapper.appendChild(photoImg);
        }

        el.appendChild(frameWrapper);
        addTransformHandles(el);
        canvas.appendChild(el);

        const itemData = {
            id: elementId,
            dom: el,
            type: 'polaroid',
            src: 'assets/images/scrapbook/stickers/polaroid.png',
            photoUrl: customPhotoDataUrl,
            x: initialX,
            y: initialY,
            width: width,
            height: height,
            rotation: 0,
            scale: 1,
            zIndex: nextZIndex
        };

        placedElements.push(itemData);
        selectElement(itemData);
        attachElementDrag(itemData);
        return itemData;
    }

    // ==========================================================================
    // 7. TRANSFORM HANDLES (ROTATE, RESIZE, DELETE)
    // ==========================================================================
    function addTransformHandles(el) {
        // Rotate Handle (Top-Left angle)
        const rotHandle = document.createElement('div');
        rotHandle.className = 'element-handle handle-rotate';
        rotHandle.title = 'Drag to rotate';
        el.appendChild(rotHandle);

        // Resize Handle (Bottom-Right angle)
        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'element-handle handle-resize';
        resizeHandle.title = 'Drag to resize';
        el.appendChild(resizeHandle);

        // Delete Handle (Top-Right angle)
        const delHandle = document.createElement('div');
        delHandle.className = 'element-handle handle-delete';
        delHandle.title = 'Remove';
        el.appendChild(delHandle);

        delHandle.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            deleteElement(el.id);
        });
    }

    // ==========================================================================
    // 8. ELEMENT DRAGGING & TRANSFORMATIONS
    // ==========================================================================
    function selectElement(item) {
        if (selectedElement && selectedElement !== item) {
            selectedElement.dom.classList.remove('is-selected');
        }
        selectedElement = item;
        if (item) {
            item.dom.classList.add('is-selected');
            item.zIndex = ++nextZIndex;
            item.dom.style.zIndex = item.zIndex;
        }
    }

    function deselectAll() {
        if (selectedElement) {
            selectedElement.dom.classList.remove('is-selected');
            selectedElement = null;
        }
    }

    function initWorkspaceInteractions() {
        const canvas = getPaperCanvas();
        if (canvas) {
            canvas.addEventListener('pointerdown', (e) => {
                if (e.target === canvas) {
                    deselectAll();
                }
            });
        }
    }

    function attachElementDrag(item) {
        const el = item.dom;
        const rotHandle = el.querySelector('.handle-rotate');
        const resizeHandle = el.querySelector('.handle-resize');

        let isDragging = false;
        let isRotating = false;
        let isResizing = false;
        let startPointerX = 0;
        let startPointerY = 0;
        let startLeft = 0;
        let startTop = 0;
        let startWidth = 0;
        let startHeight = 0;
        let startAngle = 0;
        let startDist = 0;
        let centerX = 0;
        let centerY = 0;

        const startMoving = (pointerX, pointerY) => {
            isDragging = true;
            startPointerX = pointerX;
            startPointerY = pointerY;
            startLeft = item.x;
            startTop = item.y;

            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', endInteraction);
            window.addEventListener('pointercancel', endInteraction);
        };

        // Pointer down on element itself (Move)
        el.addEventListener('pointerdown', (e) => {
            if (e.target.closest('.element-handle')) {
                return;
            }

            // If user is actively typing inside note text (already focused), allow text caret selection
            const noteText = e.target.closest('.placed-note-text');
            if (noteText && document.activeElement === noteText) {
                return;
            }

            e.stopPropagation();
            if (item.type === 'image') {
                playSound('sticker');
            } else if (item.type === 'note') {
                playSound('paper');
            }
            selectElement(item);
            startMoving(e.clientX, e.clientY);
        });

        // Pointer down on Rotate handle (Top-Left angle)
        rotHandle.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            isRotating = true;
            selectElement(item);

            const rect = el.getBoundingClientRect();
            centerX = rect.left + rect.width / 2;
            centerY = rect.top + rect.height / 2;
            startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI) - item.rotation;

            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', endInteraction);
            window.addEventListener('pointercancel', endInteraction);
        });

        // Pointer down on Resize handle (Bottom-Right angle)
        resizeHandle.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            isResizing = true;
            selectElement(item);

            const rect = el.getBoundingClientRect();
            centerX = rect.left + rect.width / 2;
            centerY = rect.top + rect.height / 2;
            startDist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
            startWidth = item.width;
            startHeight = item.height;

            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', endInteraction);
            window.addEventListener('pointercancel', endInteraction);
        });

        // Move Handler
        const onPointerMove = (e) => {
            if (isDragging) {
                const canvas = getPaperCanvas();
                const paperRect = canvas ? getLayoutRect(canvas) : null;
                const stageScale = (paperRect && paperRect.scale) ? paperRect.scale : 1;
                const dx = (e.clientX - startPointerX) / stageScale;
                const dy = (e.clientY - startPointerY) / stageScale;
                const cWidth = (paperRect && paperRect.width > 50) ? paperRect.width : (canvas ? canvas.clientWidth : 700) || 700;
                const cHeight = (paperRect && paperRect.height > 50) ? paperRect.height : (canvas ? canvas.clientHeight : 500) || 500;

                let newX = startLeft + dx;
                let newY = startTop + dy;

                // Allow elements to be dragged past the edges (clipped/hidden by canvas overflow: hidden)
                const minVisible = 16;
                const minX = -item.width + minVisible;
                const maxX = cWidth - minVisible;
                const minY = -item.height + minVisible;
                const maxY = cHeight - minVisible;
                newX = Math.max(minX, Math.min(maxX, newX));
                newY = Math.max(minY, Math.min(maxY, newY));

                item.x = newX;
                item.y = newY;
                el.style.left = `${newX}px`;
                el.style.top = `${newY}px`;

                // Check over trash
                checkTrashHover(e.clientX, e.clientY);
            } else if (isRotating) {
                const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
                let deg = Math.round(currentAngle - startAngle);
                item.rotation = deg;
                updateTransform(item);
            } else if (isResizing) {
                const currentDist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
                const scale = startDist > 5 ? (currentDist / startDist) : 1;
                const newWidth = Math.max(30, Math.min(500, Math.round(startWidth * scale)));
                const aspect = startHeight / (startWidth || 1);
                const newHeight = Math.round(newWidth * aspect);

                item.width = newWidth;
                item.height = newHeight;
                el.style.width = `${newWidth}px`;
                el.style.height = `${newHeight}px`;
            }
        };

        // Pointer Up / Cancel
        const endInteraction = (e) => {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', endInteraction);
            window.removeEventListener('pointercancel', endInteraction);

            if (isDragging) {
                isDragging = false;
                if (checkTrashDrop(e.clientX, e.clientY)) {
                    deleteElement(item.id);
                }
                if (trashArea) trashArea.classList.remove('is-drag-over');
            }
            isRotating = false;
            isResizing = false;
        };

        // Allow spawning systems to immediately hand off drag tracking
        item.startExternalDrag = (pointerEvent) => {
            selectElement(item);
            startMoving(pointerEvent.clientX, pointerEvent.clientY);
        };
    }

    function updateTransform(item) {
        item.dom.style.transform = `rotate(${item.rotation}deg) scale(${item.scale})`;
    }

    function deleteElement(id) {
        playSound('trash');
        const idx = placedElements.findIndex(i => i.id === id);
        if (idx !== -1) {
            const item = placedElements[idx];
            if (item.dom && item.dom.parentNode) {
                item.dom.parentNode.removeChild(item.dom);
            }
            placedElements.splice(idx, 1);
            if (selectedElement && selectedElement.id === id) {
                selectedElement = null;
            }
        }
    }

    // ==========================================================================
    // 9. TRASH CAN INTERACTION
    // ==========================================================================
    function checkTrashHover(clientX, clientY) {
        if (!trashArea) return;
        const rect = trashArea.getBoundingClientRect();
        const isOver = (
            clientX >= rect.left - 15 &&
            clientX <= rect.right + 15 &&
            clientY >= rect.top - 15 &&
            clientY <= rect.bottom + 15
        );
        if (isOver) {
            trashArea.classList.add('is-drag-over');
        } else {
            trashArea.classList.remove('is-drag-over');
        }
    }

    function checkTrashDrop(clientX, clientY) {
        if (!trashArea) return false;
        const rect = trashArea.getBoundingClientRect();
        return (
            clientX >= rect.left - 20 &&
            clientX <= rect.right + 20 &&
            clientY >= rect.top - 20 &&
            clientY <= rect.bottom + 20
        );
    }

    function initTrashDrop() {
        if (!trashArea) return;
        trashArea.addEventListener('click', (e) => {
            e.stopPropagation();
            if (selectedElement) {
                deleteElement(selectedElement.id);
            }
        });
    }

    // ==========================================================================
    // 10. RESET WORKSPACE
    // ==========================================================================
    function initResetControls() {
        const resetBtn = document.getElementById('scrapbookReset');
        const cancelResetBtn = document.getElementById('cancelResetBtn');
        const confirmResetBtn = document.getElementById('confirmResetBtn');

        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (placedElements.length === 0) return;
                openModal(resetModal);
            });
        }

        if (cancelResetBtn) {
            cancelResetBtn.addEventListener('click', () => {
                closeModal(resetModal);
            });
        }

        if (confirmResetBtn) {
            confirmResetBtn.addEventListener('click', () => {
                resetAll();
                closeModal(resetModal);
            });
        }
    }

    function resetAll() {
        playSound('trash');
        placedElements.forEach(item => {
            if (item.dom && item.dom.parentNode) {
                item.dom.parentNode.removeChild(item.dom);
            }
        });
        placedElements = [];
        selectedElement = null;

        // Reset paper to default
        const paper = document.getElementById('scrapbookPaper');
        if (paper) {
            currentPaperBg = 'assets/images/scrapbook/base-paper.png';
            paper.style.backgroundImage = `url('${currentPaperBg}')`;
        }

        // Reset swatches
        const swatches = document.querySelectorAll('.bg-swatch-item');
        swatches.forEach(s => s.classList.remove('is-selected'));
    }

    // ==========================================================================
    // 11. POLAROID MODAL (CAMERA & UPLOAD)
    // ==========================================================================
    function initPolaroidModal() {
        const openCameraBtn = document.getElementById('openCameraChoiceBtn');
        const uploadPhotoBtn = document.getElementById('uploadPhotoChoiceBtn');
        const fileInput = document.getElementById('polaroidFileInput');
        const blankPolaroidBtn = document.getElementById('blankPolaroidBtn');
        const capturePhotoBtn = document.getElementById('capturePhotoBtn');
        const cancelCameraBtn = document.getElementById('cancelCameraBtn');
        const videoEl = document.getElementById('cameraVideo');
        const optionsView = document.getElementById('polaroidOptionsView');
        const cameraView = document.getElementById('polaroidCameraView');
        const closeBtn = document.getElementById('closePolaroidModal');

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                stopCameraStream();
                closeModal(polaroidModal);
            });
        }

        // Choice A: Camera Live Feed
        if (openCameraBtn) {
            openCameraBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    alert('Camera is not supported on this browser. Please use the Upload Photo option.');
                    return;
                }

                try {
                    cameraMediaStream = await navigator.mediaDevices.getUserMedia({
                        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
                        audio: false
                    });

                    if (videoEl) {
                        videoEl.srcObject = cameraMediaStream;
                        videoEl.play();
                    }

                    optionsView.style.display = 'none';
                    cameraView.classList.add('is-active');
                } catch (err) {
                    console.warn('Camera access denied or unavailable:', err);
                    alert('Camera access was not granted or is unavailable on this device. You can upload a photo instead!');
                }
            });
        }

        // Capture photo from live stream
        if (capturePhotoBtn) {
            capturePhotoBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                playSound('camera');
                if (!videoEl || !videoEl.videoWidth) return;

                const targetSize = 500;
                const canvas = document.createElement('canvas');
                canvas.width = targetSize;
                canvas.height = targetSize;
                const ctx = canvas.getContext('2d');

                const size = Math.min(videoEl.videoWidth, videoEl.videoHeight);
                const startX = (videoEl.videoWidth - size) / 2;
                const startY = (videoEl.videoHeight - size) / 2;

                // Mirror horizontally to match mirrored camera preview
                ctx.save();
                ctx.translate(targetSize, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(videoEl, startX, startY, size, size, 0, 0, targetSize, targetSize);
                ctx.restore();

                // Apply vintage Polaroid film filter
                applyPolaroidFilter(ctx, targetSize, targetSize);

                const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
                stopCameraStream();
                closeModal(polaroidModal);
                spawnPolaroidElement(dataUrl);
            });
        }

        if (cancelCameraBtn) {
            cancelCameraBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                stopCameraStream();
                cameraView.classList.remove('is-active');
                optionsView.style.display = 'grid';
            });
        }

        // Choice B: File Picker (Center cropped to 1:1 square with Polaroid filter)
        if (uploadPhotoBtn && fileInput) {
            uploadPhotoBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const rawUrl = event.target.result;
                        const tempImg = new Image();
                        tempImg.onload = () => {
                            const targetSize = 500;
                            const canvas = document.createElement('canvas');
                            canvas.width = targetSize;
                            canvas.height = targetSize;
                            const ctx = canvas.getContext('2d');

                            // Center crop 1:1 square
                            const minDim = Math.min(tempImg.naturalWidth, tempImg.naturalHeight);
                            const sx = (tempImg.naturalWidth - minDim) / 2;
                            const sy = (tempImg.naturalHeight - minDim) / 2;
                            ctx.drawImage(tempImg, sx, sy, minDim, minDim, 0, 0, targetSize, targetSize);

                            // Apply vintage Polaroid film filter
                            applyPolaroidFilter(ctx, targetSize, targetSize);

                            const squareDataUrl = canvas.toDataURL('image/jpeg', 0.92);
                            closeModal(polaroidModal);
                            spawnPolaroidElement(squareDataUrl);
                            fileInput.value = '';
                        };
                        tempImg.src = rawUrl;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Choice C: Blank frame
        if (blankPolaroidBtn) {
            blankPolaroidBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                stopCameraStream();
                closeModal(polaroidModal);
                spawnPolaroidElement(null);
            });
        }
    }

    function openPolaroidModal() {
        const optionsView = document.getElementById('polaroidOptionsView');
        const cameraView = document.getElementById('polaroidCameraView');
        if (optionsView) optionsView.style.display = 'grid';
        if (cameraView) cameraView.classList.remove('is-active');
        openModal(polaroidModal);
    }

    function stopCameraStream() {
        if (cameraMediaStream) {
            cameraMediaStream.getTracks().forEach(track => track.stop());
            cameraMediaStream = null;
        }
    }

    function applyPolaroidFilter(ctx, width, height) {
        ctx.save();
        // 1. Warm creamy vintage emulsion tone
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = 'rgba(255, 244, 222, 0.28)';
        ctx.fillRect(0, 0, width, height);

        // 2. Lift blacks / matte shadow fade
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(32, 22, 28, 0.12)';
        ctx.fillRect(0, 0, width, height);

        // 3. Soft corner vignette typical of Polaroid instant film
        const radius = Math.max(width, height) * 0.72;
        const gradient = ctx.createRadialGradient(
            width / 2, height / 2, radius * 0.45,
            width / 2, height / 2, radius
        );
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(0.68, 'rgba(40, 25, 20, 0.08)');
        gradient.addColorStop(1, 'rgba(30, 15, 10, 0.28)');

        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    // ==========================================================================
    // 12. EXPORT & HIGH-RESOLUTION CANVAS RENDERING
    // ==========================================================================
    window.SCRAPBOOK_EMAIL_CONFIG = {
        senderEmail: 'frostyletters268@gmail.com',
        // EmailJS Configuration (connect frostyletters268@gmail.com in emailjs.com)
        serviceId: 'service_frosty',      // Replace with your EmailJS service ID
        templateId: 'template_scrapbook', // Replace with your EmailJS template ID
        publicKey: 'YOUR_EMAILJS_PUBLIC_KEY', // Replace with your EmailJS public key
        // Optional custom backend endpoint (e.g. Serverless / Cloudflare Worker / Resend)
        customEndpoint: ''
    };

    function initExportControls() {
        const takePicBtn = document.getElementById('takePicBtn');
        const closeExportBtn = document.getElementById('closeExportModal');
        const saveImageBtn = document.getElementById('saveImageBtn');
        const sendEmailBtn = document.getElementById('sendEmailBtn');
        const emailInput = document.getElementById('scrapbookEmailInput');
        const emailStatus = document.getElementById('emailStatusNotice');

        if (takePicBtn) {
            takePicBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                playSound('camera');

                // Visual camera shutter flash over scrapbook paper
                const paper = document.getElementById('scrapbookPaper');
                if (paper) {
                    const flash = document.createElement('div');
                    flash.className = 'camera-shutter-flash';
                    paper.appendChild(flash);
                    setTimeout(() => flash.remove(), 400);
                }

                await renderAndOpenExportModal();
            });
        }

        if (closeExportBtn) {
            closeExportBtn.addEventListener('click', () => {
                closeModal(exportModal);
            });
        }

        // SAVE IMAGE DOWNLOAD
        if (saveImageBtn) {
            saveImageBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                playSound('camera');
                const previewImg = document.getElementById('exportPreviewImg');
                const canvas = document.getElementById('exportCanvas');
                let downloadUrl = null;

                try {
                    if (previewImg && previewImg.src && previewImg.src.startsWith('data:')) {
                        downloadUrl = previewImg.src;
                    } else if (canvas) {
                        downloadUrl = canvas.toDataURL('image/png');
                    }
                } catch (err) {
                    console.warn('Direct dataUrl export warning:', err);
                }

                if (downloadUrl) {
                    const filename = `calista-scrapbook-${Date.now()}.png`;
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = filename;
                    document.body.appendChild(a);
                    a.click();
                    setTimeout(() => {
                        if (a.parentNode) a.parentNode.removeChild(a);
                    }, 100);

                    if (emailStatus) {
                        emailStatus.innerHTML = `✓ <strong>Saved!</strong> <em>${filename}</em> has been saved to your device.`;
                        emailStatus.style.color = '#2E7D32';
                    }
                } else {
                    if (emailStatus) {
                        emailStatus.innerHTML = '⚠️ <em>Preparing image for download... please click Save Image once more.</em>';
                        emailStatus.style.color = '#5C4033';
                    }
                }
            });
        }

        // SEND VIA EMAIL (from frostyletters268@gmail.com)
        if (sendEmailBtn && emailInput && emailStatus) {
            sendEmailBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const recipientEmail = emailInput.value.trim();
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!recipientEmail || !emailRegex.test(recipientEmail)) {
                    emailStatus.textContent = 'Please enter a valid recipient email address.';
                    emailStatus.style.color = '#B84A4A';
                    return;
                }

                const previewImg = document.getElementById('exportPreviewImg');
                const canvas = document.getElementById('exportCanvas');
                let imageDataUrl = (previewImg && previewImg.src && previewImg.src.startsWith('data:')) ? previewImg.src : null;
                if (!imageDataUrl && canvas) {
                    try {
                        imageDataUrl = canvas.toDataURL('image/png');
                    } catch (err) {
                        console.warn('Canvas export restricted on file://:', err);
                    }
                }

                if (!imageDataUrl) {
                    emailStatus.innerHTML = '⚠️ <em>Sending via email requires running on a local web server (e.g. VS Code Live Server or http://localhost) so the browser permits image data export.</em>';
                    emailStatus.style.color = '#B84A4A';
                    return;
                }

                emailStatus.innerHTML = `<span class="status-loading-spinner"></span> Sending your scrapbook to <strong>${recipientEmail}</strong> from <em>frostyletters268@gmail.com</em>...`;
                emailStatus.style.color = '#5C4033';
                sendEmailBtn.disabled = true;
                sendEmailBtn.style.opacity = '0.6';

                const config = window.SCRAPBOOK_EMAIL_CONFIG || {};
                const sender = config.senderEmail || 'frostyletters268@gmail.com';

                // 1. Try Custom Webhook / Backend Endpoint if configured
                if (config.customEndpoint && typeof config.customEndpoint === 'string' && config.customEndpoint.startsWith('http')) {
                    try {
                        const response = await fetch(config.customEndpoint, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                from: sender,
                                to: recipientEmail,
                                subject: "Your Calista's Scrapbook Creation!",
                                message: "Here is your custom scrapbook creation from Calista's Scrapbook!",
                                image: imageDataUrl
                            })
                        });

                        if (response.ok) {
                            emailStatus.innerHTML = `✓ Your scrapbook was successfully sent to <strong>${recipientEmail}</strong> from <em>${sender}</em>! 💌`;
                            emailStatus.style.color = '#2E7D32';
                            sendEmailBtn.disabled = false;
                            sendEmailBtn.style.opacity = '1';
                            return;
                        }
                    } catch (apiErr) {
                        console.warn('Custom endpoint error:', apiErr);
                    }
                }

                // 2. Try EmailJS SDK if configured
                const hasValidEmailJS = window.emailjs && config.publicKey && config.publicKey !== 'YOUR_EMAILJS_PUBLIC_KEY' && config.serviceId && config.serviceId !== 'service_frosty';
                if (hasValidEmailJS) {
                    try {
                        if (typeof window.emailjs.init === 'function') {
                            window.emailjs.init(config.publicKey);
                        }
                        const result = await window.emailjs.send(
                            config.serviceId,
                            config.templateId,
                            {
                                to_email: recipientEmail,
                                from_name: "Calista's Scrapbook",
                                from_email: sender,
                                reply_to: sender,
                                message: "Here is your finished scrapbook creation from Calista's Scrapbook!",
                                scrapbook_image: imageDataUrl
                            },
                            config.publicKey
                        );

                        if (result.status === 200 || result.text === 'OK') {
                            emailStatus.innerHTML = `✓ Your scrapbook was successfully sent to <strong>${recipientEmail}</strong> from <em>${sender}</em>! 💌`;
                            emailStatus.style.color = '#2E7D32';
                            sendEmailBtn.disabled = false;
                            sendEmailBtn.style.opacity = '1';
                            return;
                        }
                    } catch (emailJsErr) {
                        console.warn('EmailJS error:', emailJsErr);
                    }
                }

                // 3. Fallback when credentials are still to be connected:
                // Auto-download the creation so user never loses their work
                const downloadLink = document.createElement('a');
                downloadLink.href = imageDataUrl;
                downloadLink.download = `calista-scrapbook-${Date.now()}.png`;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);

                emailStatus.innerHTML = `
                    <div style="margin-top: 4px; line-height: 1.45;">
                        <span style="color: #2E7D32; font-weight: 600;">✓ Scrapbook downloaded to your device!</span><br>
                        <span style="color: #5C4033;">To send directly from <em>${sender}</em>, connect your EmailJS service key in <code>window.SCRAPBOOK_EMAIL_CONFIG</code>.</span>
                    </div>
                `;
                sendEmailBtn.disabled = false;
                sendEmailBtn.style.opacity = '1';
            });
        }
    }

    async function renderAndOpenExportModal() {
        const previewImg = document.getElementById('exportPreviewImg');
        const emailStatus = document.getElementById('emailStatusNotice');
        if (emailStatus) emailStatus.textContent = '';

        // Deselect so dashed box doesn't appear in export
        deselectAll();

        const paperEl = getPaperCanvas();
        const paperRect = paperEl ? getLayoutRect(paperEl) : null;
        const cWidth = (paperRect && paperRect.width > 50) ? paperRect.width : (paperEl ? paperEl.clientWidth : 700) || 700;
        const cHeight = (paperRect && paperRect.height > 50) ? paperRect.height : (paperEl ? paperEl.clientHeight : 500) || 500;
        const scale = 1400 / cWidth;
        const width = 1400;
        const height = Math.round(cHeight * scale);

        const canvas = document.getElementById('exportCanvas') || document.createElement('canvas');
        canvas.id = 'exportCanvas';
        canvas.width = width;
        canvas.height = height;
        canvas.style.display = 'block';
        const ctx = canvas.getContext('2d');

        // 1. Fill base paper background color
        ctx.fillStyle = '#FAF6EE';
        ctx.fillRect(0, 0, width, height);

        // 2. Draw Background Paper (default base-paper.png or selected swatch paper)
        const paper = document.getElementById('scrapbookPaper');
        let bgSrc = currentPaperBg || 'assets/images/scrapbook/base-paper.png';
        if (paper && paper.style.backgroundImage) {
            const match = paper.style.backgroundImage.match(/url\(['"]?(.*?)['"]?\)/);
            if (match && match[1]) {
                bgSrc = match[1];
            }
        }
        if (bgSrc) {
            const safeBgSrc = getAssetDataUri(bgSrc);
            const bgImg = await loadSafeImage(safeBgSrc);
            if (bgImg) {
                drawImageCover(ctx, bgImg, width, height);
            }
        }

        // 3. Strict canvas boundary clipping (crops any elements dragged partially off-canvas)
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.clip();

        // 4. Sort placed elements by z-index
        const sorted = [...placedElements].sort((a, b) => a.zIndex - b.zIndex);

        // 5. Render each element onto the canvas
        for (const item of sorted) {
            ctx.save();

            // Calculate scaled coordinates using live DOM styles or tracked values
            const liveLeft = item.dom ? parseFloat(item.dom.style.left) : item.x;
            const liveTop = item.dom ? parseFloat(item.dom.style.top) : item.y;
            const liveWidth = item.dom ? parseFloat(item.dom.style.width) : item.width;
            const liveHeight = item.dom ? parseFloat(item.dom.style.height) : item.height;

            const itemX = (isNaN(liveLeft) ? item.x : liveLeft) * scale;
            const itemY = (isNaN(liveTop) ? item.y : liveTop) * scale;
            const itemW = (isNaN(liveWidth) ? item.width : liveWidth) * scale;
            const itemH = (isNaN(liveHeight) ? item.height : liveHeight) * scale;
            const centerX = itemX + itemW / 2;
            const centerY = itemY + itemH / 2;

            ctx.translate(centerX, centerY);
            if (item.rotation) {
                ctx.rotate(item.rotation * Math.PI / 180);
            }

            if (item.type === 'note') {
                // Draw Note paper using clean data-uri to prevent canvas tainting
                const safeNote = getAssetDataUri(item.src || 'assets/images/scrapbook/stickers/note-paper.png');
                const noteImg = await loadSafeImage(safeNote);
                if (noteImg) ctx.drawImage(noteImg, -itemW / 2, -itemH / 2, itemW, itemH);

                // Draw Text
                const textEl = item.textElement || (item.dom ? item.dom.querySelector('.placed-note-text') : null);
                if (textEl) {
                    const text = textEl.innerText || textEl.textContent || '';
                    const fontSize = Math.max(14, Math.round(itemW * 0.08));
                    ctx.font = `600 ${fontSize}px "Fira Code", monospace`;
                    ctx.fillStyle = '#9E5569';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    wrapText(ctx, text, 0, 0, itemW * 0.76, fontSize * 1.35);
                }
            } else if (item.type === 'polaroid') {
                // 1. Draw polaroid frame first
                const safeMask = getAssetDataUri(item.src || 'assets/images/scrapbook/stickers/polaroid.png');
                const maskImg = await loadSafeImage(safeMask);
                if (maskImg) ctx.drawImage(maskImg, -itemW / 2, -itemH / 2, itemW, itemH);

                // 2. Draw user photo ON TOP of frame so it is always visible and never hidden
                const domPhoto = item.dom ? item.dom.querySelector('.placed-polaroid-photo') : null;
                const photoSrc = item.photoUrl || (domPhoto ? domPhoto.src : null);
                if (photoSrc) {
                    const photoW = itemW * 0.846;
                    const photoH = itemH * 0.687;
                    const photoX = -itemW / 2 + (itemW * 0.0707);
                    const photoY = -itemH / 2 + (itemH * 0.0735);
                    const safePhoto = getAssetDataUri(photoSrc);
                    const photoImg = (domPhoto && domPhoto.complete && domPhoto.naturalWidth > 0)
                        ? domPhoto
                        : await loadSafeImage(safePhoto);
                    if (photoImg) {
                        ctx.save();
                        ctx.beginPath();
                        ctx.rect(photoX, photoY, photoW, photoH);
                        ctx.clip();
                        ctx.drawImage(photoImg, photoX, photoY, photoW, photoH);
                        ctx.restore();
                    }
                }
            } else {
                // Standard image item
                const safeSrc = getAssetDataUri(item.src);
                const img = await loadSafeImage(safeSrc);
                if (img) ctx.drawImage(img, -itemW / 2, -itemH / 2, itemW, itemH);
            }

            ctx.restore();
        }

        ctx.restore(); // restore clipping

        try {
            const dataUrl = canvas.toDataURL('image/png');
            if (dataUrl && dataUrl.length > 50) {
                if (previewImg) {
                    previewImg.src = dataUrl;
                    previewImg.style.display = 'block';
                }
                canvas.style.display = 'none';
            } else {
                canvas.style.display = 'block';
                if (previewImg) previewImg.style.display = 'none';
            }
        } catch (err) {
            console.warn('Canvas toDataURL restricted by browser origin policy (file://):', err);
            canvas.style.display = 'block';
            if (previewImg) previewImg.style.display = 'none';
        }

        openModal(exportModal);
    }

    function getCleanAssetKey(src) {
        if (!src) return '';
        if (src.startsWith('data:')) return src;
        const idx = src.indexOf('assets/images/scrapbook/');
        if (idx !== -1) {
            return src.slice(idx);
        }
        return src;
    }

    function getAssetDataUri(src) {
        if (!src) return '';
        if (src.startsWith('data:')) return src;
        const cleanKey = getCleanAssetKey(src);
        if (window.SCRAPBOOK_ASSETS_BASE64 && window.SCRAPBOOK_ASSETS_BASE64[cleanKey]) {
            return window.SCRAPBOOK_ASSETS_BASE64[cleanKey];
        }
        return src;
    }

    function loadSafeImage(src) {
        return new Promise((resolve) => {
            if (!src) {
                resolve(null);
                return;
            }
            const img = new Image();
            if (typeof src === 'string' && (src.startsWith('http://') || src.startsWith('https://')) && !src.includes(window.location.host)) {
                img.crossOrigin = 'anonymous';
            }
            img.onload = () => resolve(img);
            img.onerror = () => {
                if (img.crossOrigin) {
                    const fallback = new Image();
                    fallback.onload = () => resolve(fallback);
                    fallback.onerror = () => resolve(null);
                    fallback.src = src;
                } else {
                    resolve(null);
                }
            };
            img.src = src;
        });
    }

    function drawImageCover(ctx, img, targetW, targetH) {
        if (!img || !img.naturalWidth || !img.naturalHeight) return;
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const targetRatio = targetW / targetH;
        let sW, sH, sX, sY;
        if (imgRatio > targetRatio) {
            sH = img.naturalHeight;
            sW = sH * targetRatio;
            sX = (img.naturalWidth - sW) / 2;
            sY = 0;
        } else {
            sW = img.naturalWidth;
            sH = sW / targetRatio;
            sX = 0;
            sY = (img.naturalHeight - sH) / 2;
        }
        ctx.drawImage(img, sX, sY, sW, sH, 0, 0, targetW, targetH);
    }

    function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        const lines = [];

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;
            if (testWidth > maxWidth && n > 0) {
                lines.push(line);
                line = words[n] + ' ';
            } else {
                line = testLine;
            }
        }
        lines.push(line);

        const startY = y - ((lines.length - 1) * lineHeight) / 2;
        for (let i = 0; i < lines.length; i++) {
            ctx.fillText(lines[i].trim(), x, startY + (i * lineHeight));
        }
    }

    // ==========================================================================
    // 13. MODAL UTILITIES
    // ==========================================================================
    function openModal(modal) {
        if (!modal) return;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
    }

    // Close on backdrop click & ESC
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('scrapbook-modal-backdrop')) {
            stopCameraStream();
            closeModal(e.target);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            stopCameraStream();
            closeModal(polaroidModal);
            closeModal(resetModal);
            closeModal(exportModal);
        }
    });

})();
