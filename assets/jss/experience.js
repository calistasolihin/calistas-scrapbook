// ==========================================================================
// EXPERIENCE SECTION: AUTOMATIC DIGITAL CAMERA & IPOD SLIDESHOWS
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // --------------------------------------------------------------------------
    // Slideshow configurations
    // --------------------------------------------------------------------------
    const slideshowConfigs = [
        {
            selector: ".exp-camera-slideshow",
            intervalMs: 1000 // 1 second
        },
        {
            selector: ".exp-ipod-slideshow",
            intervalMs: 1000 // 1 second
        }
    ];

    slideshowConfigs.forEach(({ selector, intervalMs }) => {
        const container = document.querySelector(selector);
        if (!container) return;

        const slides = container.querySelectorAll(".exp-slide");
        if (slides.length <= 1) return;

        let currentIndex = 0;

        // Ensure the first slide is visible initially
        slides.forEach((slide, idx) => {
            if (idx === 0) {
                slide.classList.add("active");
            } else {
                slide.classList.remove("active");
            }
        });

        // Automatic continuous loop
        setInterval(() => {
            // Hide current slide
            slides[currentIndex].classList.remove("active");

            // Advance to next index with wrap-around
            currentIndex = (currentIndex + 1) % slides.length;

            // Show next slide with smooth crossfade
            slides[currentIndex].classList.add("active");
        }, intervalMs);
    });
});
