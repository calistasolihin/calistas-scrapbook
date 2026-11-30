/**
 * Calista's Scrapbook - About Me Section Interactions & Audio
 * 
 * Manages:
 * 1. Scrapbook popup cards for 11 interactive objects with customizable stories.
 * 2. Subtle, playful Web Audio API click sound on interaction (no external files, no autoplay).
 * 3. Responsive open/close behaviors for desktop and mobile.
 */

(function () {
    'use strict';

    // ==========================================================================
    // 1. CUSTOMIZABLE STORIES & EXPLANATIONS FOR ALL 11 OBJECTS
    // ==========================================================================
    // You can easily edit any of the titles, tags, or story paragraphs below:
    const ABOUT_ITEMS_DATA = {
        'camera': {
            title: 'Vintage Cyber-shot Camera',
            tag: 'Photography & Memories',
            story: "I love taking aesthetic pictures, whether it's a plate of food that catches my eye or just the everyday details around me. Take a look at some of the photos I've captured below, and see the world through my lens."
        },
        'vinyl-pink': {
            title: 'Pink Vinyl Record',
            tag: 'Music & Melodies',
            story: "Music is a big part of my life, and my playlists are always full of Taylor Swift, Olivia Rodrigo, M2M, and HEARTS2HEARTS. Their songs keep me inspired, whether I'm designing or just unwinding."
        },
        'selfie': {
            title: 'Polaroid Portrait',
            tag: 'About Calista',
            story: "Hi, I'm Calista Solihin from Bandung! I'm a big fan of soft colors, especially pink, and I love watercolor for the loose, personal, slightly magical feel it gives every piece. I see art and design as a way to turn everyday feelings into visuals people can relate to, and I want each piece to feel warm, expressive, and clear."
        },
        'movie-poster': {
            title: 'Favorite 2000s Romcoms',
            tag: 'Favorite Cinema',
            story: "I'm a movie girl at heart, and 2000s romcoms are my ultimate comfort watch. Friends often ask me for recommendations, and I'm always happy to share the ones I love most."
        },
        'flower': {
            title: 'Pressed Pink Blossom',
            tag: 'Botanical Keepsake',
            story: "Soft florals and natural textures reflect my love for gentle pastels, botanical illustration, and timeless elegance found in vintage stationery and pressed-flower craft."
        },
        'envelope': {
            title: 'Handwritten Envelope & Note',
            tag: 'Personal Letter',
            story: "I'm a Visual Communication Design student at Universitas Pelita Harapan, concentrating in Graphic Design. I enjoy turning ideas into designs that communicate clearly and feel personal, and I'm always looking for new projects to grow my craft.\n\nBelow are the creative tools I'm really good at using to bring my ideas to life."
        },
        'liptint': {
            title: 'Rom&nd Juicy Lip Tint',
            tag: 'Everyday Favorite',
            story: "My go-to everyday beauty essential. The glossy pink hue and cute packaging perfectly embody the playful, soft aesthetic that I love surrounding myself with."
        },
        'ribbon': {
            title: 'Polka Dot Ribbon Bow',
            tag: 'Scrapbook Detail',
            story: "Ribbons and bows bring whimsical charm to any design. I adore adding delicate ribbons to tie visual elements together and give everyday layouts a cozy, handcrafted touch."
        },
        'hati1': {
            title: 'Embroidered Patch Heart',
            tag: 'Craft & Detail',
            story: "Textured embroidery and soft pink threads symbolize my affection for handmade crafts, warmth, and the beauty of paying attention to tiny, delicate details."
        },
        'hati2': {
            title: 'Sweet Embroidered Heart',
            tag: 'Love & Passion',
            story: "A gentle reminder to always design with genuine love and curiosity. Every project I craft carries a little piece of my heart and creative energy."
        },
        'stamp-pink': {
            title: 'Floral Postage Stamp',
            tag: 'Snail Mail Art',
            story: "Vintage postage stamps carry stories from across places and times. I love collecting stamps with floral engravings, perforated edges, and nostalgic typography."
        },
        'stamp-cream': {
            title: 'Cream Wax Seal',
            tag: 'Heritage Keepsake',
            story: "An embossed wax seal adds a tactile, heirloom finish to letters and scrapbooks—a timeless stamp of authenticity, patience, and handcrafted care."
        }
    };

    // ==========================================================================
    // 2. PLAYFUL SCRAPBOOK SOUND EFFECT (Web Audio API)
    // ==========================================================================
    let audioCtx = null;

    function playScrapbookClick() {
        if (window.soundManager) {
            if (!window.soundManager.isEnabled()) return;
            window.soundManager.playClickSound();
            return;
        }
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;

            if (!audioCtx) {
                audioCtx = new AudioContext();
            }

            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const now = audioCtx.currentTime;

            // 1. Playful 'pop / sweep' tone (soft sine sweep 920Hz -> 340Hz)
            const osc = audioCtx.createOscillator();
            const oscGain = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(920, now);
            osc.frequency.exponentialRampToValueAtTime(340, now + 0.075);

            oscGain.gain.setValueAtTime(0.22, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

            osc.connect(oscGain);
            oscGain.connect(audioCtx.destination);

            osc.start(now);
            osc.stop(now + 0.085);

            // 2. Subtle physical tactile paper tap (bandpassed noise burst)
            const bufferSize = Math.floor(audioCtx.sampleRate * 0.025);
            const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
            }

            const noiseSource = audioCtx.createBufferSource();
            noiseSource.buffer = noiseBuffer;

            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1600, now);
            filter.Q.setValueAtTime(1.8, now);

            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.12, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

            noiseSource.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);

            noiseSource.start(now);
            noiseSource.stop(now + 0.025);
        } catch (err) {
            console.warn('Audio playback notice:', err);
        }
    }

    // ==========================================================================
    // 3. POPUP MODAL MANAGEMENT & CAMERA CAROUSEL
    // ==========================================================================
    document.addEventListener('DOMContentLoaded', function () {
        const modalBackdrop = document.getElementById('aboutModal');
        const popupCard = modalBackdrop ? modalBackdrop.querySelector('.about-card-popup') : null;
        const closeBtn = document.getElementById('closeAboutModal');
        const popupTitle = document.getElementById('popupTitle');
        const popupTag = document.getElementById('popupTag');
        const popupStory = document.getElementById('popupStory');
        const clickableItems = document.querySelectorAll('.about-clickable');

        // Camera Photo Carousel elements
        const cameraCarousel = document.getElementById('aboutCameraCarousel');
        const carouselSlides = cameraCarousel ? cameraCarousel.querySelectorAll('.about-carousel-slide') : [];
        const carouselDots = cameraCarousel ? cameraCarousel.querySelectorAll('.about-carousel-dot') : [];
        const prevBtn = document.getElementById('aboutCarouselPrev');
        const nextBtn = document.getElementById('aboutCarouselNext');
        let currentCarouselIndex = 0;

        // Envelope Skills Graphic element
        const envelopeSkills = document.getElementById('aboutEnvelopeSkills');

        function setCarouselSlide(index) {
            if (!carouselSlides.length) return;
            carouselSlides[currentCarouselIndex].classList.remove('active');
            if (carouselDots[currentCarouselIndex]) {
                carouselDots[currentCarouselIndex].classList.remove('active');
            }
            currentCarouselIndex = (index + carouselSlides.length) % carouselSlides.length;
            carouselSlides[currentCarouselIndex].classList.add('active');
            if (carouselDots[currentCarouselIndex]) {
                carouselDots[currentCarouselIndex].classList.add('active');
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                playScrapbookClick();
                setCarouselSlide(currentCarouselIndex - 1);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                playScrapbookClick();
                setCarouselSlide(currentCarouselIndex + 1);
            });
        }

        carouselDots.forEach((dot, idx) => {
            dot.addEventListener('click', function (e) {
                e.stopPropagation();
                playScrapbookClick();
                setCarouselSlide(idx);
            });
        });

        // Touch swipe support on carousel
        if (cameraCarousel) {
            let touchStartX = 0;
            let touchEndX = 0;
            cameraCarousel.addEventListener('touchstart', function (e) {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            cameraCarousel.addEventListener('touchend', function (e) {
                touchEndX = e.changedTouches[0].screenX;
                const diff = touchEndX - touchStartX;
                if (Math.abs(diff) > 40) {
                    playScrapbookClick();
                    if (diff < 0) {
                        setCarouselSlide(currentCarouselIndex + 1);
                    } else {
                        setCarouselSlide(currentCarouselIndex - 1);
                    }
                }
            }, { passive: true });
        }

        if (!modalBackdrop || !popupCard || clickableItems.length === 0) {
            return;
        }

        let currentActiveItem = null;

        function showPopup(itemKey, clickedButton) {
            // Disabled popup text for non-clickable decorative items
            if (
                itemKey === 'hati1' ||
                itemKey === 'hati2' ||
                itemKey === 'ribbon' ||
                itemKey === 'flower' ||
                itemKey === 'stamp-pink' ||
                itemKey === 'stamp-cream' ||
                itemKey === 'liptint'
            ) {
                return;
            }

            const data = ABOUT_ITEMS_DATA[itemKey];
            if (!data) return;

            // Trigger playful tactile click sound
            playScrapbookClick();

            // Update active state on buttons
            if (currentActiveItem) {
                currentActiveItem.classList.remove('is-active-item');
            }
            if (clickedButton) {
                clickedButton.classList.add('is-active-item');
                currentActiveItem = clickedButton;
            }

            // Toggle camera carousel display
            if (cameraCarousel) {
                if (itemKey === 'camera') {
                    cameraCarousel.style.display = 'block';
                    setCarouselSlide(0);
                } else {
                    cameraCarousel.style.display = 'none';
                }
            }

            // Toggle envelope skills display
            if (envelopeSkills) {
                if (itemKey === 'envelope') {
                    envelopeSkills.style.display = 'block';
                } else {
                    envelopeSkills.style.display = 'none';
                }
            }

            // Smooth content transition
            popupCard.classList.add('is-updating');
            setTimeout(() => {
                if (popupTitle) popupTitle.textContent = data.title;
                if (popupTag) popupTag.textContent = data.tag;
                if (popupStory) popupStory.textContent = data.story;
                popupCard.classList.remove('is-updating');
            }, 120);

            // Open modal
            modalBackdrop.classList.add('is-open');
            modalBackdrop.setAttribute('aria-hidden', 'false');
        }

        function closePopup() {
            modalBackdrop.classList.remove('is-open');
            modalBackdrop.setAttribute('aria-hidden', 'true');
            if (currentActiveItem) {
                currentActiveItem.classList.remove('is-active-item');
                currentActiveItem = null;
            }
            if (cameraCarousel) {
                cameraCarousel.style.display = 'none';
                setCarouselSlide(0);
            }
            if (envelopeSkills) {
                envelopeSkills.style.display = 'none';
            }
        }

        // Attach click & keydown handlers to each interactive element
        clickableItems.forEach((btn) => {
            const itemKey = btn.getAttribute('data-item');

            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                showPopup(itemKey, btn);
            });

            btn.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showPopup(itemKey, btn);
                }
            });
        });

        // Close button handler
        if (closeBtn) {
            closeBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                playScrapbookClick();
                closePopup();
            });
        }

        // Close when clicking the outer backdrop
        modalBackdrop.addEventListener('click', function (e) {
            if (e.target === modalBackdrop) {
                closePopup();
            }
        });

        // Stop propagation when clicking inside the popup card itself
        popupCard.addEventListener('click', function (e) {
            e.stopPropagation();
        });

        // Keyboard controls (Escape to close, Left/Right arrows for carousel)
        document.addEventListener('keydown', function (e) {
            if (!modalBackdrop.classList.contains('is-open')) return;

            if (e.key === 'Escape') {
                closePopup();
            } else if (cameraCarousel && cameraCarousel.style.display !== 'none') {
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    playScrapbookClick();
                    setCarouselSlide(currentCarouselIndex - 1);
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    playScrapbookClick();
                    setCarouselSlide(currentCarouselIndex + 1);
                }
            }
        });

        // ======================================================================
        // 4. MOVIE POSTER AUTOMATIC SLIDESHOW (1s per frame, no transition)
        // ======================================================================
        const posterContainer = document.querySelector('.item-movie-poster');
        if (posterContainer) {
            const slides = posterContainer.querySelectorAll('.about-slide');
            if (slides.length > 1) {
                let currentIndex = 0;
                setInterval(() => {
                    slides[currentIndex].classList.remove('active');
                    currentIndex = (currentIndex + 1) % slides.length;
                    slides[currentIndex].classList.add('active');
                }, 1000); // 1 frame per 1 second
            }
        }
    });
})();
