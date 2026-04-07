// Register GSAP Plugins
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update);

// Hook Lenis `requestAnimationFrame` to GSAP's ticker
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// --- Loader Animation ---
function initLoader() {
    const tl = gsap.timeline({
        onComplete: () => {
            gsap.to('#loader', {
                opacity: 0,
                duration: 1,
                ease: 'power2.inOut',
                onComplete: () => {
                    document.getElementById('loader').style.display = 'none';
                    initIntro();
                }
            });
        }
    });

    // Animate plane along path
    tl.to('#loader-plane', {
        opacity: 1,
        duration: 0.5
    }).to('#loader-plane', {
        duration: 2.5,
        ease: 'power1.inOut',
        motionPath: {
            path: '#flight-path',
            align: '#flight-path',
            autoRotate: 90,
            alignOrigin: [0.5, 0.5]
        }
    });
}

// --- Intro Animation ---
function initIntro() {
    gsap.fromTo('.hero-title, .hero-subtitle', 
        {
            y: 50,
            opacity: 0
        },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.2,
            ease: 'power3.out'
        }
    );
}

// --- Scroll Animations ---
function initScrollAnimations() {
    // Fade Up Elements
    const fadeUpElements = gsap.utils.toArray('.fade-up:not(.arch-card)');
    fadeUpElements.forEach(el => {
        gsap.fromTo(el,
            {
                y: 50,
                opacity: 0
            },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    });

    // Special Staggered Entry for Arch Cards
    const archCards = gsap.utils.toArray('.arch-card');
    if (archCards.length > 0) {
        gsap.fromTo(archCards,
            {
                y: 100,
                x: -30,
                rotate: -45,
                opacity: 0,
                scale: 0.8
            },
            {
                y: (i) => i * 40, // Match the CSS translateY pattern (0, 40, 80)
                x: 0,
                rotate: -15, // Final slant
                opacity: 1,
                scale: 1,
                duration: 1.2,
                stagger: 0.2,
                ease: 'back.out(1.2)',
                scrollTrigger: {
                    trigger: '.arch-container',
                    start: 'top 75%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    }

    // Horizontal Scroll for Packages
    const packagesSection = document.querySelector('.packages-section');
    const scrollContainer = document.querySelector('.horizontal-scroll-container');
    
    if(packagesSection && scrollContainer) {
        // Calculate the total scrollable distance
        function getScrollAmount() {
            return -(scrollContainer.scrollWidth - window.innerWidth);
        }

        const tween = gsap.to(scrollContainer, {
            x: getScrollAmount,
            ease: "none"
        });

        ScrollTrigger.create({
            trigger: packagesSection,
            start: "top top",
            end: () => `+=${getScrollAmount() * -1}`,
            pin: true,
            animation: tween,
            scrub: 1,
            invalidateOnRefresh: true
        });
    }

    // Parallax effect for cards
    const destCards = gsap.utils.toArray('.dest-card');
    destCards.forEach(card => {
        gsap.to(card.querySelector('.card-img'), {
            yPercent: 20,
            ease: "none",
            scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });
}

// --- Card Modal Logic ---
function initCardModal() {
    const cards = document.querySelectorAll('.arch-card');
    const modal = document.getElementById('cardModal');
    const closeModal = document.getElementById('closeModal');
    
    if(!modal) return;

    const modalImg = document.getElementById('modalImg');
    const modalTitle = document.getElementById('modalTitle');
    const modalValidity = document.getElementById('modalValidity');
    const modalDesc = document.getElementById('modalDesc');
    const modalBenefits = document.getElementById('modalBenefits');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            const desc = card.getAttribute('data-desc');
            const img = card.getAttribute('data-img');
            const validity = card.getAttribute('data-validity') || '00 Years';
            const benefitsData = card.getAttribute('data-benefits');
            const benefits = benefitsData ? benefitsData.split('|') : [];

            modalImg.src = img;
            modalTitle.innerText = title;
            modalValidity.innerText = validity;
            modalDesc.innerText = desc;
            
            // Clear and inject benefits
            modalBenefits.innerHTML = '';
            benefits.forEach(benefit => {
                if(benefit.trim() === '') return;
                const li = document.createElement('li');
                let text = benefit.trim();
                
                // If it starts with •, it's a sub-point
                if (text.startsWith('•')) {
                    li.classList.add('sub-point');
                    text = text.substring(1).trim(); // Remove the • from the start
                }

                // Replace **text** with <strong>text</strong>
                let processedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                li.innerHTML = processedText;
                modalBenefits.appendChild(li);
            });

            modal.classList.add('active');
            lenis.stop(); // Stop scrolling when modal is open
        });
    });

    closeModal.addEventListener('click', () => {
        modal.classList.remove('active');
        lenis.start(); // Resume scrolling
    });

    // Close on click outside content
    modal.addEventListener('click', (e) => {
        if(e.target === modal) {
            modal.classList.remove('active');
            lenis.start();
        }
    });
}

// Ensure the page starts at the top
window.scrollTo(0, 0);

// Start Sequences
window.addEventListener('load', () => {
    initLoader();
    initScrollAnimations();
    initCardModal();
});
