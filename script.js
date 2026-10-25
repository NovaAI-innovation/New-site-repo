// ===========================
// Age Verification
// ===========================

const repairTextEncoding = () => {
    const replacements = new Map([
        ['â€”', '—'],
        ['â€“', '–'],
        ['â€¦', '…'],
        ['Ã©', 'é'],
        ['â€™', "'"],
        ['â€œ', '"'],
        ['â€', '"'],
        ['â®', '❮'],
        ['â¯', '❯'],
        ['â†‘', '↑'],
        ['ðŸ”¥', '🔥'],
        ['ðŸ’‹', '💋'],
        ['ðŸ’„', '💄'],
        ['ðŸ’Ž', '💎'],
        ['âš¡', '⚡']
    ]);

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach(node => {
        let nextValue = node.nodeValue;

        replacements.forEach((replacement, broken) => {
            if (nextValue.includes(broken)) {
                nextValue = nextValue.split(broken).join(replacement);
            }
        });

        if (nextValue !== node.nodeValue) {
            node.nodeValue = nextValue;
        }
    });
};

repairTextEncoding();

const ageModal = document.getElementById('age-modal');
const ageConfirm = document.getElementById('age-confirm');
const ageDecline = document.getElementById('age-decline');

if (ageModal && ageConfirm && ageDecline) {
    const focusableElements = [ageConfirm, ageDecline];
    const trapAgeModalFocus = event => {
        if (event.key !== 'Tab' || focusableElements.length === 0) {
            return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    };

    const showAgeGate = () => {
        ageModal.classList.remove('hidden', 'is-leaving');
        document.body.classList.add('age-gate-open');
        document.addEventListener('keydown', trapAgeModalFocus);

        window.requestAnimationFrame(() => {
            ageConfirm.focus();
        });
    };

    const hideAgeGate = () => {
        ageModal.classList.add('is-leaving');
        document.body.classList.remove('age-gate-open');
        document.removeEventListener('keydown', trapAgeModalFocus);

        window.setTimeout(() => {
            ageModal.classList.add('hidden');
            ageModal.classList.remove('is-leaving');
        }, 220);
    };

    // Check if user has already verified age
    const hasVerifiedAge = localStorage.getItem('ageVerified');

    if (hasVerifiedAge === 'true') {
        ageModal.classList.add('hidden');
        document.body.classList.remove('age-gate-open');
    } else {
        showAgeGate();
    }

    ageConfirm.addEventListener('click', () => {
        localStorage.setItem('ageVerified', 'true');
        hideAgeGate();
    });

    ageDecline.addEventListener('click', () => {
        window.location.href = 'https://www.google.com';
    });
}

// ===========================
// Navigation
// ===========================

const nav = document.getElementById('nav');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const currentPage = window.location.pathname.split('/').pop() || 'index.html';

navLinks.forEach(link => {
    const href = link.getAttribute('href');

    if (href && !href.startsWith('http') && href === currentPage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
    }
});

// Sticky navigation on scroll
if (nav) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
}

// Mobile menu toggle
if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
}

// ===========================
// Gallery Carousel
// ===========================

const carouselSlides = document.querySelectorAll('.gallery-slide');
const carouselPrevBtn = document.getElementById('carousel-prev');
const carouselNextBtn = document.getElementById('carousel-next');
const carouselIndicatorsContainer = document.getElementById('carousel-indicators');

// Only initialize carousel if gallery elements exist
if (carouselSlides.length > 0 && carouselIndicatorsContainer) {
    let currentSlideIndex = 0;
    const totalSlides = carouselSlides.length;

    // Create carousel indicators
    function createIndicators() {
        for (let i = 0; i < totalSlides; i++) {
            const indicator = document.createElement('div');
            indicator.classList.add('carousel-indicator');
            if (i === 0) indicator.classList.add('active');
            indicator.addEventListener('click', () => goToSlide(i));
            carouselIndicatorsContainer.appendChild(indicator);
        }
    }

    // Update carousel display
    function updateCarousel() {
        // Remove active class from all slides
        carouselSlides.forEach(slide => slide.classList.remove('active'));
        
        // Add active class to current slide
        carouselSlides[currentSlideIndex].classList.add('active');
        
        // Update indicators
        const indicators = document.querySelectorAll('.carousel-indicator');
        indicators.forEach((indicator, index) => {
            if (index === currentSlideIndex) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });
    }

    // Go to specific slide
    function goToSlide(index) {
        currentSlideIndex = index;
        updateCarousel();
    }

    // Navigate to previous slide
    function prevSlide() {
        currentSlideIndex = (currentSlideIndex - 1 + totalSlides) % totalSlides;
        updateCarousel();
    }

    // Navigate to next slide
    function nextSlide() {
        currentSlideIndex = (currentSlideIndex + 1) % totalSlides;
        updateCarousel();
    }

    // Event listeners for carousel buttons
    if (carouselPrevBtn) {
        carouselPrevBtn.addEventListener('click', prevSlide);
    }

    if (carouselNextBtn) {
        carouselNextBtn.addEventListener('click', nextSlide);
    }

    // Keyboard navigation for carousel
    document.addEventListener('keydown', (e) => {
        // Only navigate if we're in the gallery section
        const gallerySection = document.getElementById('gallery');
        if (!gallerySection) return;
        
        const rect = gallerySection.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isInView) {
            if (e.key === 'ArrowLeft') {
                prevSlide();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
            }
        }
    });

    // Initialize carousel
    createIndicators();
    updateCarousel();

    // Touch/Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    const gallerySlides = document.querySelector('.gallery-slides');
    if (gallerySlides) {
        gallerySlides.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        gallerySlides.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });
    }

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next slide
                nextSlide();
            } else {
                // Swipe right - previous slide
                prevSlide();
            }
        }
    }
}

// ===========================
// EmailJS Configuration
// ===========================

// EmailJS browser configuration. The public key is expected to be public;
// never put a private key or Gmail credentials in this file.
const EMAILJS_PUBLIC_KEY = 'OFzqLxvkYSJxNdSwN';
const EMAILJS_SERVICE_ID = 'service_42we7vj';
const EMAILJS_TEMPLATE_ID = 'template_kgkgtf8';

// Initialize EmailJS when the CDN library is available.
const emailJsReady = typeof emailjs !== 'undefined';
if (emailJsReady) {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

// ===========================
// Booking Form Handler
// ===========================

const bookingForm = document.getElementById('booking-form');

// Format datetime for display
const formatDateTime = (datetime) => {
    const date = new Date(datetime);
    return date.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (typeof emailjs === 'undefined') {
            alert('Booking could not be sent because the email service did not load. Please try again, or email directly to casperigram@gmail.com.');
            return;
        }

        // Show loading state
        const submitButton = bookingForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        submitButton.textContent = 'Sending...';
        submitButton.disabled = true;

        try {
            // Collect all form data
            const formData = new FormData(bookingForm);
            const bookingData = {};
            
            formData.forEach((value, key) => {
                bookingData[key] = value;
            });

            // Validate values used by the message formatting below.
            const requiredFields = ['name', 'email', 'phone', 'pronouns', 'contact_method', 'city', 'date_length', 'preferred_datetime', 'location_preference'];
            const missingField = requiredFields.find((field) => !bookingData[field]);
            if (missingField) {
                throw new Error(`Missing required booking field: ${missingField}`);
            }

            // Format the email parameters
            const emailParams = {
                to_email: 'casperigram@gmail.com',
                from_name: bookingData.name,
                from_email: bookingData.email,
                reply_to: bookingData.email,
                subject: `New Booking Request from ${bookingData.name}`,
                
                // Personal Information
                client_name: bookingData.name,
                client_email: bookingData.email,
                client_phone: bookingData.phone,
                client_pronouns: bookingData.pronouns,
                preferred_contact: bookingData.contact_method,
                
                // Booking Details
                desired_city: bookingData.city,
                date_length: bookingData.date_length.replace(/_/g, ' '),
                preferred_datetime: formatDateTime(bookingData.preferred_datetime),
                location_type: bookingData.location_preference.charAt(0).toUpperCase() + bookingData.location_preference.slice(1),
                additional_info: bookingData.additional_info || 'None provided',
                
                // Formatted message body
                message: `
═══════════════════════════════════════
         NEW BOOKING REQUEST
═══════════════════════════════════════

CLIENT INFORMATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name: ${bookingData.name}
Email: ${bookingData.email}
Phone: ${bookingData.phone}
Pronouns: ${bookingData.pronouns}
Preferred Contact: ${bookingData.contact_method}

BOOKING DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Desired City: ${bookingData.city}
Date Length: ${bookingData.date_length.replace(/_/g, ' ')}
Preferred Date/Time: ${formatDateTime(bookingData.preferred_datetime)}
Location Preference: ${bookingData.location_preference.charAt(0).toUpperCase() + bookingData.location_preference.slice(1)}

ADDITIONAL INFORMATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${bookingData.additional_info || 'None provided'}

═══════════════════════════════════════
Submitted: ${new Date().toLocaleString('en-US')}
═══════════════════════════════════════
                `
            };

            // Send email via EmailJS
            const response = await emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_TEMPLATE_ID,
                emailParams
            );

            if (response && response.status >= 200 && response.status < 300) {
                alert('✅ Thank you for your booking request!\n\nYour information has been received. You will receive a response within 24 hours via your preferred contact method.');
                bookingForm.reset();
            } else {
                throw new Error(`Unexpected EmailJS response: ${response ? response.status : 'empty response'}`);
            }

        } catch (error) {
            console.error('EmailJS Error:', error);
            
            // User-friendly error messages
            let errorMessage = '❌ Booking Submission Failed\n\n';
            
            const detail = String(error.text || error.message || '');
            if (/invalid grant|reconnect your gmail/i.test(detail)) {
                errorMessage += 'The connected Gmail account needs to be reconnected in the EmailJS dashboard. Please try again after the site owner reconnects it.\n\n';
                errorMessage += 'If this is urgent, email your booking to casperigram@gmail.com';
            } else if (/invalid|public key|service|template/i.test(detail)) {
                errorMessage += 'Email service configuration error. Please contact the site administrator.\n\n';
                errorMessage += 'Alternative: Email your booking to casperigram@gmail.com';
            } else if (!navigator.onLine) {
                errorMessage += 'No internet connection detected.\n\n';
                errorMessage += 'Please check your connection and try again.';
            } else {
                errorMessage += 'Network or service error.\n\n';
                errorMessage += 'Please try again, or email directly to:\ncasperigram@gmail.com';
            }
            
            alert(errorMessage);
        } finally {
            // Restore button state
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
        }
    });
}

// ===========================
// Intersection Observer for Performance
// ===========================

// Lazy load images
const images = document.querySelectorAll('img[src]');

const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.classList.add('loaded');
            observer.unobserve(img);
        }
    });
}, {
    rootMargin: '50px'
});

images.forEach(img => imageObserver.observe(img));

// ===========================
// Parallax Effect on Hero
// ===========================

const hero = document.querySelector('.hero');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (hero && !prefersReducedMotion.matches) {
    let ticking = false;

    const updateHeroParallax = () => {
        const scrolled = window.pageYOffset;
        const parallaxOffset = Math.min(scrolled * 0.16, 60);

        if (scrolled < window.innerHeight * 1.2) {
            hero.style.setProperty('--hero-parallax', `${parallaxOffset}px`);
        }

        ticking = false;
    };

    updateHeroParallax();

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateHeroParallax);
            ticking = true;
        }
    }, { passive: true });
}

// ===========================
// Smooth Scroll to Top
// ===========================

// Add a scroll to top button
const createScrollTopButton = () => {
    const button = document.createElement('button');
    button.className = 'scroll-top-btn';
    button.innerHTML = '↑';
    button.setAttribute('aria-label', 'Scroll to top');

    document.body.appendChild(button);

    // Show/hide button based on scroll position
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            button.classList.add('visible');
        } else {
            button.classList.remove('visible');
        }
    }, { passive: true });

    // Scroll to top on click
    button.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
};

createScrollTopButton();

// ===========================
// Loading Animation
// ===========================

window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// ===========================
// Datetime Input Optimization
// ===========================

// Set minimum date to today for datetime-local inputs
const datetimeInput = document.getElementById('preferred_datetime');
if (datetimeInput) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const hours = String(today.getHours()).padStart(2, '0');
    const minutes = String(today.getMinutes()).padStart(2, '0');
    const minDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    datetimeInput.min = minDateTime;
}

// ===========================
// Console Message
// ===========================

console.log('%c Makayla Moon Inc. ', 'background: #2d1b3d; color: #d4af37; font-size: 20px; font-weight: bold; padding: 10px;');
console.log('%c Website designed with ❤️ ', 'background: #f4e5d4; color: #2d1b3d; font-size: 14px; padding: 5px;');
console.log('%c Booking powered by JotForm ', 'background: #d4af37; color: #2d1b3d; font-size: 12px; padding: 5px;');
