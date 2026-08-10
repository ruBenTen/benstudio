/* ============================================
   main.js — Portfolio V2
   GSAP + ScrollTrigger animations,
   hamburger menu, carousel, form validation
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    /* Wait for GSAP to load (deferred scripts) */
    initWhenReady();
});

function initWhenReady() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        return setTimeout(initWhenReady, 50);
    }

    gsap.registerPlugin(ScrollTrigger);

    initMenu();
    initHeroAnimations();
    initAboutAnimations();
    initProjectsHorizontalScroll();
    initTimeline();
    initContactForm();
    initSmoothScrollLinks();
    initHeaderScroll();
}

/* ============================================
   HEADER SCROLL EFFECT
   ============================================ */
function initHeaderScroll() {
    ScrollTrigger.create({
        start: 'top -50',
        end: 99999,
        toggleClass: { className: 'scrolled', targets: '.site-header' }
    });
}

/* ============================================
   HAMBURGER / POPUP MENU
   ============================================ */
function initMenu() {
    const hamburger = document.getElementById('hamburger-btn');
    const popup = document.getElementById('popup-menu');
    const closeBtn = document.getElementById('popup-close-btn');
    const links = popup.querySelectorAll('.popup-link');

    // Create overlay
    const overlay = document.createElement('div');
    overlay.classList.add('popup-overlay');
    document.body.appendChild(overlay);

    // GSAP timeline for menu open/close
    const menuTl = gsap.timeline({ paused: true })
        .to(popup, {
            x: 0,
            opacity: 1,
            duration: 0.45,
            ease: 'power3.out',
            onStart: () => { popup.classList.add('open'); }
        })
        .from(popup.querySelectorAll('.popup-top, .popup-link, .popup-socials'), {
            opacity: 0,
            x: 30,
            duration: 0.35,
            stagger: 0.06,
            ease: 'power2.out'
        }, '-=0.2');

    function openMenu() {
        hamburger.setAttribute('aria-expanded', 'true');
        popup.setAttribute('aria-hidden', 'false');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        menuTl.timeScale(1).play(0);
    }

    function closeMenu() {
        hamburger.setAttribute('aria-expanded', 'false');
        popup.setAttribute('aria-hidden', 'true');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        menuTl.timeScale(1.5).reverse();
    }

    hamburger.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);

    links.forEach(link => {
        link.addEventListener('click', () => closeMenu());
    });

    // ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popup.classList.contains('open')) {
            closeMenu();
        }
    });
}

/* ============================================
   HERO ANIMATIONS
   ============================================ */
function initHeroAnimations() {
    const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.8 } });

    tl.from('.hero-text', {
        opacity: 0,
        y: 40,
        delay: 0.2
    })
        .from('.hero-image', {
            opacity: 0,
            y: 30,
            duration: 0.9
        }, '-=0.5');
}

/* ============================================
   ABOUT — MASK REVEAL + ENTRANCE
   ============================================ */
function initAboutAnimations() {
    // Cloud-like clip-path reveal
    gsap.fromTo('.about-mask-wrapper', {
        clipPath: 'ellipse(40% 0% at 50% 0%)'
    }, {
        clipPath: 'ellipse(75% 100% at 50% 50%)',
        ease: 'power2.inOut',
        scrollTrigger: {
            trigger: '.about',
            start: 'top 80%',
            end: 'top 20%',
            scrub: 1,
        }
    });

    // Content fade-in
    gsap.from('.about-content', {
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.about-content',
            start: 'top 75%',
            toggleActions: 'play none none none'
        }
    });
}

/* ============================================
   PROJECTS — HORIZONTAL SCROLL + HEADER HIDE
   ============================================ */
function initProjectsHorizontalScroll() {
    const track = document.querySelector('.projects-track');
    const slides = document.querySelectorAll('.project-slide');
    const header = document.getElementById('site-header');
    const numSlides = slides.length;

    // Animate track from x:0 to x: -(100vw * (numSlides-1))
    const scrollTween = gsap.to(track, {
        x: () => -(window.innerWidth * (numSlides - 1)),
        ease: 'none',
        scrollTrigger: {
            trigger: '.projects',
            start: 'top top',
            end: () => `+=${window.innerWidth * (numSlides - 1)}`,
            pin: true,
            scrub: 1,
            snap: {
                snapTo: 1 / (numSlides - 1),
                duration: { min: 0.3, max: 0.6 },
                ease: 'power1.inOut'
            },
            invalidateOnRefresh: true,
            onEnter: () => header.classList.add('hidden'),
            onLeave: () => header.classList.remove('hidden'),
            onEnterBack: () => header.classList.add('hidden'),
            onLeaveBack: () => header.classList.remove('hidden'),
        }
    });

    // Per-slide device entrance using containerAnimation
    slides.forEach((slide) => {
        const devices = slide.querySelectorAll('.device');
        gsap.from(devices, {
            opacity: 0,
            y: 30,
            stagger: 0.12,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: slide,
                start: 'left 80%',
                containerAnimation: scrollTween,
                toggleActions: 'play none none none',
            }
        });
    });
}

/* ============================================
   PROGRESSIVE TIMELINE — Scroll Animation
   ============================================ */
function initTimeline() {
    const section = document.querySelector('.timeline');
    const progressLine = document.querySelector('.timeline-progress-line');
    const items = document.querySelectorAll('.timeline-item');

    if (!section || !progressLine || items.length === 0) return;

    // Animate the green progress line growing — scrubbed so it tracks scroll position.
    // start/end aligned to 50% viewport so the line tip sits at screen center.
    gsap.to(progressLine, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
            trigger: '.timeline-track',
            start: 'top 50%',
            end: 'bottom 50%',
            scrub: 0.3
        }
    });

    // Animate each timeline item: entrance + activation
    items.forEach((item, i) => {
        const card = item.querySelector('.timeline-card');
        const marker = item.querySelector('.timeline-marker');

        // Entrance animation — cards fade up into view
        gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: item,
                start: 'top 80%',
                toggleActions: 'play none none none'
            }
        });

        // Activation — fires when item reaches exact center of the viewport
        // This is where the progress line tip meets the marker
        ScrollTrigger.create({
            trigger: item,
            start: 'top 50%',
            onEnter: () => {
                card.classList.add('active');
                marker.classList.add('active');
                item.classList.add('active');
            },
            onLeaveBack: () => {
                card.classList.remove('active');
                marker.classList.remove('active');
                item.classList.remove('active');
            }
        });
    });
}

/* ============================================
   CONTACT FORM VALIDATION
   ============================================ */
function initContactForm() {
    const form = document.getElementById('contact-form');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let valid = true;

        // Name
        const name = form.querySelector('#name');
        const nameGroup = name.closest('.form-group');
        if (!name.value.trim()) {
            nameGroup.classList.add('has-error');
            valid = false;
        } else {
            nameGroup.classList.remove('has-error');
        }

        // Email
        const email = form.querySelector('#email');
        const emailGroup = email.closest('.form-group');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value.trim())) {
            emailGroup.classList.add('has-error');
            valid = false;
        } else {
            emailGroup.classList.remove('has-error');
        }

        // Message
        const message = form.querySelector('#message');
        const messageGroup = message.closest('.form-group');
        if (!message.value.trim()) {
            messageGroup.classList.add('has-error');
            valid = false;
        } else {
            messageGroup.classList.remove('has-error');
        }

        if (valid) {
            const formData = new FormData(form);
            const submitBtn = form.querySelector('.btn-submit');
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            })
                .then(response => {
                    if (response.ok) {
                        alert('Thank you for your message! I\'ll get back to you soon.');
                        form.reset();
                    } else {
                        alert('Oops! Something went wrong. Please try again or email me directly.');
                    }
                })
                .catch(() => {
                    alert('Oops! Something went wrong. Please try again or email me directly.');
                })
                .finally(() => {
                    submitBtn.textContent = 'Send Message';
                    submitBtn.disabled = false;
                });
        }
    });

    // Clear error on input
    form.querySelectorAll('input, textarea').forEach(field => {
        field.addEventListener('input', () => {
            field.closest('.form-group').classList.remove('has-error');
        });
    });

    // Contact section entrance
    gsap.from('.contact-info', {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.contact',
            start: 'top 70%',
            toggleActions: 'play none none none'
        }
    });

    gsap.from('.contact-form', {
        opacity: 0,
        y: 40,
        duration: 0.7,
        delay: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.contact',
            start: 'top 70%',
            toggleActions: 'play none none none'
        }
    });
}

/* ============================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================ */
function initSmoothScrollLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}
