/**
 * Gallery Section Interactions
 * - 4 Carousels ('digi', 'japan', 'pencil', 'jurnal') cycling every 1 second with instant cut
 * - Interactive Video Frames ('watercolor.png' + 'francesca-vid.mov', 'labuanbajo.png' + 'labuan-bajo-vid.mov')
 *   with looping and click-to-pause/play toggle
 */

document.addEventListener('DOMContentLoaded', () => {
    initGalleryCarousels();
    initGalleryVideos();
});

/**
 * Initialize 1-second auto-cycling carousels with instant cuts
 */
function initGalleryCarousels() {
    const carousels = document.querySelectorAll('.gallery-carousel');

    carousels.forEach(carousel => {
        const slides = carousel.querySelectorAll('.gallery-carousel-slide');
        if (slides.length <= 1) return;

        let currentIndex = 0;

        // Ensure first slide is active
        slides.forEach((slide, idx) => {
            if (idx === 0) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        // Advance to next frame every 1000ms (1 second)
        const advanceSlide = () => {
            slides[currentIndex].classList.remove('active');
            currentIndex = (currentIndex + 1) % slides.length;
            slides[currentIndex].classList.add('active');
        };

        let intervalId = setInterval(advanceSlide, 1000);

        // Pause cycling when tab is inactive to preserve battery/CPU
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(intervalId);
            } else {
                clearInterval(intervalId);
                intervalId = setInterval(advanceSlide, 1000);
            }
        });
    });
}

/**
 * Initialize video frames play/pause toggle & looping
 */
function initGalleryVideos() {
    const videoCards = document.querySelectorAll('.gallery-video-card');

    videoCards.forEach(card => {
        const video = card.querySelector('video');
        if (!video) return;

        // Ensure looping & muted for autoplay
        video.loop = true;
        video.muted = true;

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                // If browser autoplay restriction applies, show paused indicator
                card.classList.add('is-paused');
            });
        }

        // Toggle play/pause on click
        card.addEventListener('click', (e) => {
            e.preventDefault();
            if (video.paused) {
                video.play().then(() => {
                    card.classList.remove('is-paused');
                }).catch(err => {
                    console.warn('Video play error:', err);
                });
            } else {
                video.pause();
                card.classList.add('is-paused');
            }
        });

        // Keep UI synchronized with video state
        video.addEventListener('pause', () => {
            card.classList.add('is-paused');
        });

        video.addEventListener('play', () => {
            card.classList.remove('is-paused');
        });
    });
}
