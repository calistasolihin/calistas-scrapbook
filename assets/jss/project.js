// ==========================================================================
// PROJECT SECTION: INTERACTIVE PROXIMITY & CLICK TRANSFORMS
// Transforms the closest/clicked project card according to reference angles
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    const projectSection = document.getElementById("project");
    if (!projectSection) return;

    const stage = projectSection.querySelector(".project-stage");
    const cards = Array.from(projectSection.querySelectorAll(".project-card"));
    if (!cards.length) return;

    let activeCard = null;
    let isTouch = false;

    // Detect touch usage
    window.addEventListener("touchstart", () => {
        isTouch = true;
    }, { passive: true, once: true });

    // --------------------------------------------------------------------------
    // 1. Cursor Proximity Detection (Desktop / Mouse)
    // --------------------------------------------------------------------------
    projectSection.addEventListener("pointermove", (e) => {
        if (isTouch) return;

        let closestCard = null;
        let closestDist = Infinity;

        cards.forEach((card) => {
            const rect = card.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);

            // Proximity activation radius: card radius + buffer scaled to smaller cards
            const cardRadius = Math.max(rect.width, rect.height) / 2;
            const threshold = cardRadius + Math.min(85, window.innerWidth * 0.05);

            if (dist < threshold && dist < closestDist) {
                closestDist = dist;
                closestCard = card;
            }
        });

        // Apply .is-near strictly to the closest card within threshold
        cards.forEach((card) => {
            if (card === closestCard) {
                if (!card.classList.contains("is-near")) {
                    card.classList.add("is-near");
                }
            } else {
                card.classList.remove("is-near");
            }
        });
    });

    // Reset when cursor leaves the project section
    projectSection.addEventListener("pointerleave", () => {
        cards.forEach((card) => {
            card.classList.remove("is-near");
        });
    });

    // --------------------------------------------------------------------------
    // 2. Click / Tap Interaction
    // --------------------------------------------------------------------------
    cards.forEach((card) => {
        card.addEventListener("click", (e) => {
            e.stopPropagation();

            // Check if Osaka project card was clicked -> open detail modal
            if (
                card.classList.contains("project-card-top") ||
                card.getAttribute("data-title") === "Osaka" ||
                card.querySelector('img[src*="preview-osaka"]')
            ) {
                if (osakaModalHandler) osakaModalHandler.openModal();
                return;
            }

            // Check if FD project card was clicked -> open detail modal
            if (
                card.classList.contains("project-card-tl") ||
                card.getAttribute("data-title") === "FD" ||
                card.querySelector('img[src*="preview-fd"]')
            ) {
                if (fdModalHandler) fdModalHandler.openModal();
                return;
            }

            // Check if Recipe Book project card was clicked -> open detail modal
            if (
                card.classList.contains("project-card-br") ||
                card.getAttribute("data-title")?.toLowerCase().includes("recipe") ||
                card.querySelector('img[src*="preview-recipe"]')
            ) {
                if (recipeModalHandler) recipeModalHandler.openModal();
                return;
            }

            // Check if Made For More project card was clicked -> open detail modal
            if (
                card.classList.contains("project-card-bl") ||
                card.getAttribute("data-title")?.toLowerCase().includes("more") ||
                card.querySelector('img[src*="preview-m4m"]')
            ) {
                if (m4mModalHandler) m4mModalHandler.openModal();
                return;
            }

            // Check if Hello Bakmie project card was clicked -> open detail modal
            if (
                card.classList.contains("project-card-tr") ||
                card.getAttribute("data-title")?.toLowerCase().includes("bakmie") ||
                card.querySelector('img[src*="preview-bakmie"]') ||
                card.querySelector('img[src*="preview-BAKMIE"]')
            ) {
                if (bakmieModalHandler) bakmieModalHandler.openModal();
                return;
            }

            // Check if Childhood & Play / Book project card was clicked -> open detail modal
            if (
                card.classList.contains("project-card-bottom") ||
                card.getAttribute("data-title")?.toLowerCase().includes("childhood") ||
                card.getAttribute("data-title")?.toLowerCase().includes("book") ||
                card.getAttribute("data-title")?.toLowerCase().includes("play") ||
                card.querySelector('img[src*="preview-book"]')
            ) {
                if (bookModalHandler) bookModalHandler.openModal();
                return;
            }

            const isCurrentlyActive = card.classList.contains("is-active");

            // Remove active from all other cards
            cards.forEach((c) => c.classList.remove("is-active"));

            if (!isCurrentlyActive) {
                card.classList.add("is-active");
                activeCard = card;

                // Subtle audio feedback if available
                if (window.soundManager) {
                    if (typeof window.soundManager.playPaperSound === "function") {
                        window.soundManager.playPaperSound();
                    } else if (typeof window.soundManager.playPopSound === "function") {
                        window.soundManager.playPopSound();
                    }
                }
            } else {
                activeCard = null;
            }
        });

        // Keyboard activation (Enter / Space)
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                card.click();
            }
        });
    });

    // Click outside clears active card
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".project-card")) {
            cards.forEach((c) => c.classList.remove("is-active"));
            activeCard = null;
        }
    });

    // --------------------------------------------------------------------------
    // 3. Project Detail Popups & Endless Carousels
    // --------------------------------------------------------------------------

    function initEndlessCarousel(carousel, options = {}) {
        if (!carousel) return null;
        const track = carousel.querySelector(".project-carousel-track");
        if (!track) return null;

        const hasTransition = options.slideTransition !== false;
        const originalSlides = Array.from(track.querySelectorAll(".project-carousel-slide"));
        const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
        const prevBtn = carousel.querySelector(".prev-btn");
        const nextBtn = carousel.querySelector(".next-btn");
        const realSlideCount = originalSlides.length;

        // MODE A: Instant Cut (No Slide Transition) for Recipe Book & Made For More
        if (!hasTransition) {
            track.style.transition = "none";
            let currentRealIndex = 0;

            function updateInstantSlide(index) {
                if (realSlideCount <= 0) return;
                currentRealIndex = (index + realSlideCount) % realSlideCount;

                track.style.transition = "none";
                track.style.transform = `translateX(-${currentRealIndex * 100}%)`;

                dots.forEach((dot, idx) => {
                    dot.classList.toggle("active", idx === currentRealIndex);
                });

                originalSlides.forEach((slide, idx) => {
                    slide.classList.toggle("active", idx === currentRealIndex);
                });

                // Video handling if any
                const activeSlide = originalSlides[currentRealIndex];
                originalSlides.forEach((slide) => {
                    const vid = slide.querySelector("video");
                    if (vid) {
                        if (slide === activeSlide) {
                            vid.currentTime = 0;
                            vid.play().catch(() => {});
                        } else {
                            vid.pause();
                        }
                    }
                });
            }

            function nextSlide() {
                updateInstantSlide(currentRealIndex + 1);
            }

            function prevSlide() {
                updateInstantSlide(currentRealIndex - 1);
            }

            function goToRealSlide(realIdx) {
                updateInstantSlide(realIdx);
            }

            if (prevBtn) {
                prevBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    prevSlide();
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    nextSlide();
                });
            }

            dots.forEach((dot, idx) => {
                dot.addEventListener("click", (e) => {
                    e.stopPropagation();
                    goToRealSlide(idx);
                });
            });

            let touchStartX = 0;
            let touchEndX = 0;

            carousel.addEventListener(
                "touchstart",
                (e) => {
                    touchStartX = e.changedTouches[0].screenX;
                },
                { passive: true }
            );

            carousel.addEventListener(
                "touchend",
                (e) => {
                    touchEndX = e.changedTouches[0].screenX;
                    const diff = touchEndX - touchStartX;
                    if (Math.abs(diff) > 40) {
                        if (diff > 0) {
                            prevSlide();
                        } else {
                            nextSlide();
                        }
                    }
                },
                { passive: true }
            );

            return {
                reset: () => {
                    updateInstantSlide(0);
                },
                pauseVideos: () => {
                    const videos = track.querySelectorAll("video");
                    videos.forEach((v) => v.pause());
                },
                nextSlide,
                prevSlide
            };
        }

        // MODE B: Smooth Sliding Transition with Endless Boundary Buffer
        let currentTrackIndex = 1; // 1 = real slide 0
        let isTransitioning = false;

        // Clone first and last slide for seamless endless loop
        if (realSlideCount > 1) {
            const firstClone = originalSlides[0].cloneNode(true);
            firstClone.classList.add("carousel-clone");
            firstClone.classList.remove("active");

            const lastClone = originalSlides[realSlideCount - 1].cloneNode(true);
            lastClone.classList.add("carousel-clone");
            lastClone.classList.remove("active");

            track.insertBefore(lastClone, originalSlides[0]);
            track.appendChild(firstClone);

            // Pre-position track at real slide 1 without animation
            track.style.transition = "none";
            track.style.transform = "translate3d(-100%, 0, 0)";
            void track.offsetHeight;
        }

        function setTrackPosition(index, animated = true) {
            if (!track) return;
            if (!animated) {
                track.style.transition = "none";
            } else {
                track.style.transition = "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)";
            }
            track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
            if (!animated) {
                void track.offsetHeight; // Force reflow
            }
        }

        function getRealSlideIndex(trackIdx) {
            if (realSlideCount <= 1) return 0;
            if (trackIdx === 0) return realSlideCount - 1;
            if (trackIdx === realSlideCount + 1) return 0;
            return trackIdx - 1;
        }

        function updateSlideAndDotStates(trackIdx) {
            const realIdx = getRealSlideIndex(trackIdx);

            dots.forEach((dot, idx) => {
                dot.classList.toggle("active", idx === realIdx);
            });

            const allSlides = Array.from(track.children);
            allSlides.forEach((slide, idx) => {
                slide.classList.toggle("active", idx === trackIdx);
            });

            // Handle video playback
            const activeSlide = allSlides[trackIdx];
            allSlides.forEach((slide) => {
                const vid = slide.querySelector("video");
                if (vid) {
                    if (slide === activeSlide) {
                        vid.currentTime = 0;
                        vid.play().catch(() => {});
                    } else {
                        vid.pause();
                    }
                }
            });
        }

        function goToTrackIndex(index, animated = true) {
            if (!track || realSlideCount <= 1) return;
            if (isTransitioning && animated) return;

            if (animated) {
                isTransitioning = true;
            }
            currentTrackIndex = index;
            setTrackPosition(currentTrackIndex, animated);
            updateSlideAndDotStates(currentTrackIndex);
        }

        function nextSlide() {
            if (isTransitioning) return;
            goToTrackIndex(currentTrackIndex + 1, true);
        }

        function prevSlide() {
            if (isTransitioning) return;
            goToTrackIndex(currentTrackIndex - 1, true);
        }

        function goToRealSlide(realIdx) {
            if (isTransitioning) return;
            goToTrackIndex(realIdx + 1, true);
        }

        track.addEventListener("transitionend", (e) => {
            if (e.target !== track || e.propertyName !== "transform") return;

            // Seamless boundary reset without bounce back
            if (currentTrackIndex >= realSlideCount + 1) {
                currentTrackIndex = 1;
                track.style.transition = "none";
                track.style.transform = `translate3d(-${currentTrackIndex * 100}%, 0, 0)`;
                void track.offsetHeight;
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        track.style.transition = "";
                        isTransitioning = false;
                    });
                });
                updateSlideAndDotStates(1);
            } else if (currentTrackIndex <= 0) {
                currentTrackIndex = realSlideCount;
                track.style.transition = "none";
                track.style.transform = `translate3d(-${currentTrackIndex * 100}%, 0, 0)`;
                void track.offsetHeight;
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        track.style.transition = "";
                        isTransitioning = false;
                    });
                });
                updateSlideAndDotStates(realSlideCount);
            } else {
                isTransitioning = false;
            }
        });

        if (prevBtn) {
            prevBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                prevSlide();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                nextSlide();
            });
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener("click", (e) => {
                e.stopPropagation();
                goToRealSlide(idx);
            });
        });

        let touchStartX = 0;
        let touchEndX = 0;

        carousel.addEventListener(
            "touchstart",
            (e) => {
                touchStartX = e.changedTouches[0].screenX;
            },
            { passive: true }
        );

        carousel.addEventListener(
            "touchend",
            (e) => {
                touchEndX = e.changedTouches[0].screenX;
                const diff = touchEndX - touchStartX;
                if (Math.abs(diff) > 40) {
                    if (diff > 0) {
                        prevSlide();
                    } else {
                        nextSlide();
                    }
                }
            },
            { passive: true }
        );

        return {
            reset: () => {
                isTransitioning = false;
                currentTrackIndex = 1;
                track.style.transition = "none";
                track.style.transform = "translate3d(-100%, 0, 0)";
                void track.offsetHeight;
                updateSlideAndDotStates(1);
            },
            pauseVideos: () => {
                const videos = track.querySelectorAll("video");
                videos.forEach((v) => v.pause());
            },
            nextSlide,
            prevSlide
        };
    }

    function setupProjectModal(modalId, closeBtnId, carouselId, options = {}) {
        const modal = document.getElementById(modalId);
        if (!modal) return null;
        const closeBtn = document.getElementById(closeBtnId);
        const carouselEl = document.getElementById(carouselId);
        const carouselController = initEndlessCarousel(carouselEl, options);

        function openModal() {
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";

            if (carouselController) {
                carouselController.reset();
            }

            if (window.soundManager) {
                if (typeof window.soundManager.playPaperSound === "function") {
                    window.soundManager.playPaperSound();
                } else if (typeof window.soundManager.playPopSound === "function") {
                    window.soundManager.playPopSound();
                }
            }
        }

        function closeModal() {
            modal.classList.remove("is-open");
            modal.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";

            if (carouselController) {
                carouselController.pauseVideos();
            }
        }

        if (closeBtn) {
            closeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                closeModal();
            });
        }

        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        const modalCard = modal.querySelector(".project-modal-card");
        if (modalCard) {
            modalCard.addEventListener("click", (e) => {
                e.stopPropagation();
            });
        }

        return {
            openModal,
            closeModal,
            isOpen: () => modal.classList.contains("is-open"),
            carouselController
        };
    }

    const osakaModalHandler = setupProjectModal("projectOsakaModal", "closeProjectModal", "osakaCarousel", { slideTransition: true });
    const fdModalHandler = setupProjectModal("projectFdModal", "closeFdModal", "fdCarousel", { slideTransition: true });
    const recipeModalHandler = setupProjectModal("projectRecipeModal", "closeRecipeModal", "recipeCarousel", { slideTransition: false });
    const m4mModalHandler = setupProjectModal("projectM4mModal", "closeM4mModal", "m4mCarousel", { slideTransition: false });
    const bakmieModalHandler = setupProjectModal("projectBakmieModal", "closeBakmieModal", "bakmieCarousel", { slideTransition: true });
    const bookModalHandler = setupProjectModal("projectBookModal", "closeBookModal", "bookCarousel", { slideTransition: false });

    // Global keyboard navigation for open project modals
    document.addEventListener("keydown", (e) => {
        let activeHandler = null;
        if (osakaModalHandler && osakaModalHandler.isOpen()) {
            activeHandler = osakaModalHandler;
        } else if (fdModalHandler && fdModalHandler.isOpen()) {
            activeHandler = fdModalHandler;
        } else if (recipeModalHandler && recipeModalHandler.isOpen()) {
            activeHandler = recipeModalHandler;
        } else if (m4mModalHandler && m4mModalHandler.isOpen()) {
            activeHandler = m4mModalHandler;
        } else if (bakmieModalHandler && bakmieModalHandler.isOpen()) {
            activeHandler = bakmieModalHandler;
        } else if (bookModalHandler && bookModalHandler.isOpen()) {
            activeHandler = bookModalHandler;
        }

        if (!activeHandler) return;

        if (e.key === "Escape") {
            activeHandler.closeModal();
        } else if (e.key === "ArrowLeft") {
            if (activeHandler.carouselController) activeHandler.carouselController.prevSlide();
        } else if (e.key === "ArrowRight") {
            if (activeHandler.carouselController) activeHandler.carouselController.nextSlide();
        }
    });
});
