/**
 * FlyAero - Parallax Interactive Logic
 * Premium Scroll-Driven Storytelling
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Dynamic Stars Generator for Scene 3 (Luxury Cabin)
    createStars('.stars-container', 120);
    // Dynamic Stars for Scene 4
    createStars('.landing-stars', 60);

    // 2. Navigation Link Active State Handler
    setupNavigation();

    // 3. Booking Form Interactive Enhancements
    setupBookingForm();

    // 4. Parallax Scroll Engine (Lerp-based for buttery smooth performance)
    initParallaxEngine();
});

/**
 * Generate random star fields for space/night effects
 */
function createStars(containerSelector, count) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        // Random sizes, coordinates and opacity
        const size = Math.random() * 2 + 0.5;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const opacity = Math.random() * 0.7 + 0.3;
        
        star.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}%;
            top: ${y}%;
            background-color: #ffffff;
            border-radius: 50%;
            opacity: ${opacity};
        `;
        
        // Add subtle twinkle to some stars
        if (Math.random() > 0.6) {
            star.style.animation = `twinkle ${Math.random() * 3 + 2}s infinite ease-in-out`;
            
            // Add style block for twinkle keyframes if not already present
            if (!document.getElementById('star-twinkle-style')) {
                const style = document.createElement('style');
                style.id = 'star-twinkle-style';
                style.innerHTML = `
                    @keyframes twinkle {
                        0%, 100% { opacity: 0.3; transform: scale(0.8); }
                        50% { opacity: 1; transform: scale(1.2); }
                    }
                `;
                document.head.appendChild(style);
            }
        }

        fragment.appendChild(star);
    }
    container.appendChild(fragment);
}

/**
 * Setup navigation link highlighting on scroll and smooth jumps
 */
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section.parallax-section');
    const navbar = document.querySelector('.navbar');

    // Click handler for links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                // Find target offset
                let offset = targetSection.offsetTop;
                
                // Adjust if scene-4 to let the footer be visible
                if (targetId === '#booking-section') {
                    offset = document.documentElement.scrollHeight - window.innerHeight;
                }
                
                window.scrollTo({
                    top: offset,
                    behavior: 'smooth'
                });
            }
        });
    });

    // We will update the active class on scroll inside the main render loop to keep things synchronized
}

/**
 * Booking form interactive enhancement (trip type toggling)
 */
function setupBookingForm() {
    const tripTypes = document.querySelectorAll('.trip-type-label');
    
    tripTypes.forEach(label => {
        const input = label.querySelector('input');
        input.addEventListener('change', () => {
            tripTypes.forEach(l => l.classList.remove('active'));
            if (input.checked) {
                label.classList.add('active');
            }
        });
    });
}

/**
 * Smooth Parallax Scroll Engine
 * Uses interpolation (lerp) to smooth out trackpad/wheel jumps.
 */
function initParallaxEngine() {
    // Parallax variables
    let targetScrollY = window.scrollY;
    let currentScrollY = window.scrollY;
    const ease = 0.08; // Lower is smoother but has more delay. 0.08-0.1 is sweet spot.
    
    const sections = [
        { id: 'hero-section', progressVar: '--scroll-progress-1', isSticky: true },
        { id: 'destinations-section', progressVar: '--scroll-progress-2', isSticky: true },
        { id: 'luxury-section', progressVar: '--scroll-progress-3', isSticky: true },
        { id: 'booking-section', progressVar: '--scroll-progress-4', isSticky: true }
    ];

    // Scroll listener updates target
    window.addEventListener('scroll', () => {
        targetScrollY = window.scrollY;
    }, { passive: true });

    // Animation Loop
    function render() {
        // Lerp formula: current = current + (target - current) * ease
        currentScrollY += (targetScrollY - currentScrollY) * ease;

        // Prevent rendering when values are close enough to stop layout thrashing
        if (Math.abs(targetScrollY - currentScrollY) < 0.1) {
            currentScrollY = targetScrollY;
        }

        const viewportHeight = window.innerHeight;

        // Calculate progress for each section continuously without gaps/dead zones
        let lastEndScroll = 0;
        sections.forEach((sec, idx) => {
            const el = document.getElementById(sec.id);
            if (!el) return;

            const sectionTop = el.offsetTop;
            const sectionHeight = el.offsetHeight;
            
            let startScroll = 0;
            let endScroll = 0;

            if (idx === 0) {
                // Section 1 active range: 0 to end of sticking
                startScroll = 0;
                endScroll = sectionHeight - viewportHeight;
            } else {
                // Section i active range starts exactly where Section i-1 ends
                startScroll = lastEndScroll;
                if (sec.isSticky) {
                    endScroll = sectionTop + sectionHeight - viewportHeight;
                } else {
                    endScroll = sectionTop + sectionHeight;
                }
            }

            // Save endScroll for the next section's startScroll
            lastEndScroll = endScroll;

            const totalScrollable = endScroll - startScroll;
            let progress = 0;

            if (totalScrollable > 0) {
                progress = (currentScrollY - startScroll) / totalScrollable;
            }

            // Clamp progress between 0 and 1
            const clampedProgress = Math.min(Math.max(progress, 0), 1);
            document.documentElement.style.setProperty(sec.progressVar, clampedProgress);
        });

        // 5. Update Navbar background based on scroll
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (currentScrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // 6. Navigation Link Highlighting based on viewport
        updateActiveNavLink(currentScrollY);

        requestAnimationFrame(render);
    }

    // Start loop
    requestAnimationFrame(render);
}

/**
 * Highlights the appropriate navigation link depending on where the user is scrolled
 */
function updateActiveNavLink(currentScroll) {
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section.parallax-section');
    let activeId = '';

    sections.forEach(sec => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        
        // A section is active if the scroll position is within the section
        if (currentScroll >= top - window.innerHeight / 2 && currentScroll < top + height - window.innerHeight / 2) {
            activeId = `#${sec.id}`;
        }
    });

    // Special case for bottom of page (ensure booking is highlighted)
    if ((window.innerHeight + currentScroll) >= document.documentElement.scrollHeight - 50) {
        activeId = '#booking-section';
    }

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === activeId) {
            link.classList.add('active');
        }
    });
}
