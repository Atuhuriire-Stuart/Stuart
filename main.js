// Set current year in footer
const yearElement = document.getElementById('year');
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .catch(error => console.error('StuWave offline support could not be enabled:', error));
    });
}

const installButton = document.querySelector('.install-app-button');
let deferredInstallPrompt;

if (installButton) {
    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        deferredInstallPrompt = event;
        installButton.hidden = false;
    });

    installButton.addEventListener('click', async () => {
        if (!deferredInstallPrompt) {
            return;
        }

        try {
            await deferredInstallPrompt.prompt();
            await deferredInstallPrompt.userChoice;
        } catch (error) {
            console.error('StuWave installation prompt failed:', error);
        } finally {
            deferredInstallPrompt = null;
            installButton.hidden = true;
        }
    });

    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        installButton.hidden = true;
    });
}

const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('#primary-navigation a');
const navToggle = document.querySelector('.nav-toggle');
const primaryNavigation = document.getElementById('primary-navigation');

document.querySelectorAll('.whatsapp-float').forEach(link => {
    link.addEventListener('click', () => {
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'whatsapp_click', { link_url: link.href });
        }
    });
});

if (navToggle && primaryNavigation) {
    const setNavigationOpen = isOpen => {
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
        primaryNavigation.classList.toggle('is-open', isOpen);
    };

    navToggle.addEventListener('click', () => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        setNavigationOpen(!isOpen);
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => setNavigationOpen(false));
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
            setNavigationOpen(false);
            navToggle.focus();
        }
    });
}

function updateActiveNavigation() {
    let currentSection = '';

    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 140) {
            currentSection = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        const isCurrent = link.getAttribute('href') === `#${currentSection}`;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

window.addEventListener('scroll', updateActiveNavigation, { passive: true });
updateActiveNavigation();

// Helper function to create beautiful modern toast notifications
function showNotification(message, type = 'success') {
    // Remove existing notifications if user clicks fast
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
    
    // Pick icon based on success or error state
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    // Trigger animation frame
    setTimeout(() => toast.classList.add('show'), 10);

    // Fade out and remove after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Form submission handling via AJAX
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Visual feedback: Change button state while sending
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

        var formData = new FormData(this);

        fetch(this.action, {
            method: "POST",
            body: formData,
            headers: { "Accept": "application/json" }
        })
        .then(response => response.json())
        .then(data => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;

            if (data.ok) {
                if (typeof window.gtag === 'function') {
                    window.gtag('event', 'generate_lead', { method: 'contact_form' });
                }
                showNotification("Message sent successfully! Thank you for reaching out.", "success");
                this.reset();
            } else {
                showNotification("Something went wrong. Please try again.", "error");
            }
        })
        .catch(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
            showNotification("Connection error. Please check your network.", "error");
        });
    });
}
