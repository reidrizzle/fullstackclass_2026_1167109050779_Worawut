document.addEventListener('DOMContentLoaded', () => {
    const THEME_STORAGE_KEY = 'theme';
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const darkSchemeQuery = window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const MOON_ICON =
        '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    const SUN_ICON =
        '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

    function getStoredTheme() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            return saved === 'light' || saved === 'dark' ? saved : null;
        } catch (error) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch (error) {
        }
    }

    function getSystemTheme() {
        return darkSchemeQuery && darkSchemeQuery.matches ? 'dark' : 'light';
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        document.documentElement.setAttribute('data-theme', theme);

        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', isDark ? '#0f172a' : '#ffffff');
        }

        if (themeToggleBtn) {
            const label = isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด';
            themeToggleBtn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
            themeToggleBtn.setAttribute('aria-label', label);
            themeToggleBtn.setAttribute('title', label);
        }
    }

    const initialTheme = getStoredTheme() || getSystemTheme();
    applyTheme(initialTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark'
                ? 'dark'
                : 'light';
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            saveTheme(nextTheme);
        });
    }

    if (darkSchemeQuery) {
        const handleSystemThemeChange = (event) => {
            if (!getStoredTheme()) {
                applyTheme(event.matches ? 'dark' : 'light');
            }
        };

        if (typeof darkSchemeQuery.addEventListener === 'function') {
            darkSchemeQuery.addEventListener('change', handleSystemThemeChange);
        } else if (typeof darkSchemeQuery.addListener === 'function') {
            darkSchemeQuery.addListener(handleSystemThemeChange);
        }
    }

    const anchorLinks = document.querySelectorAll('.nav-link[href^="#"], a[href^="#"]');
    anchorLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const targetId = link.getAttribute('href');
            if (!targetId || targetId === '#') {
                return;
            }

            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                event.preventDefault();
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    const skillsSection = document.getElementById('skills');
    const progressBars = document.querySelectorAll('.progress-fill');

    if (skillsSection && progressBars.length > 0) {
        const animateProgressBars = () => {
            progressBars.forEach((bar) => {
                const targetWidth = bar.getAttribute('data-width');
                if (targetWidth) {
                    bar.style.width = targetWidth;
                }
            });
        };

        if ('IntersectionObserver' in window) {
            const skillsObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            animateProgressBars();
                            observer.unobserve(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.15
                }
            );

            skillsObserver.observe(skillsSection);
        } else {
            animateProgressBars();
        }
    }

    const contactForm = document.getElementById('contact-form');

    if (!contactForm) {
        return;
    }

    const fields = {
        fullName: {
            input: document.getElementById('full-name'),
            error: document.getElementById('full-name-error'),
            label: 'ชื่อ-นามสกุล'
        },
        email: {
            input: document.getElementById('email'),
            error: document.getElementById('email-error'),
            label: 'อีเมล'
        },
        phone: {
            input: document.getElementById('phone'),
            error: document.getElementById('phone-error'),
            label: 'เบอร์โทรศัพท์'
        },
        subject: {
            input: document.getElementById('subject'),
            error: document.getElementById('subject-error'),
            label: 'หัวข้อ'
        },
        message: {
            input: document.getElementById('message'),
            error: document.getElementById('message-error'),
            label: 'ข้อความ'
        }
    };

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{9,10}$/;

    function showError(field, message) {
        field.input.classList.add('input-error');
        field.error.textContent = message;
    }

    function clearError(field) {
        field.input.classList.remove('input-error');
        field.error.textContent = '';
    }

    function clearAllErrors() {
        Object.values(fields).forEach(clearError);
    }

    function validateForm() {
        let isValid = true;
        clearAllErrors();

        const fullNameValue = fields.fullName.input.value.trim();
        if (fullNameValue === '') {
            showError(fields.fullName, 'กรุณากรอกชื่อ-นามสกุล');
            isValid = false;
        }

        const emailValue = fields.email.input.value.trim();
        if (emailValue === '') {
            showError(fields.email, 'กรุณากรอกอีเมล');
            isValid = false;
        } else if (!emailPattern.test(emailValue)) {
            showError(fields.email, 'รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: name@example.com)');
            isValid = false;
        }

        const phoneValue = fields.phone.input.value.trim();
        if (phoneValue === '') {
            showError(fields.phone, 'กรุณากรอกเบอร์โทรศัพท์');
            isValid = false;
        } else if (!phonePattern.test(phoneValue)) {
            showError(fields.phone, 'กรุณากรอกเบอร์โทรศัพท์เป็นตัวเลข 9-10 หลัก');
            isValid = false;
        }

        const subjectValue = fields.subject.input.value.trim();
        if (subjectValue === '') {
            showError(fields.subject, 'กรุณากรอกหัวข้อที่ต้องการติดต่อ');
            isValid = false;
        }

        const messageValue = fields.message.input.value.trim();
        if (messageValue === '') {
            showError(fields.message, 'กรุณากรอกข้อความ');
            isValid = false;
        }

        return isValid;
    }

    Object.values(fields).forEach((field) => {
        field.input.addEventListener('input', () => {
            if (field.input.classList.contains('input-error')) {
                clearError(field);
            }
        });
    });

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        alert('ส่งข้อความเสร็จสิ้น');
        contactForm.reset();
        clearAllErrors();
    });
});
