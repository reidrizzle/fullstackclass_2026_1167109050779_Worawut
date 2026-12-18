// รอให้โครงสร้าง DOM โหลดเสร็จก่อนเริ่มทำงาน
document.addEventListener('DOMContentLoaded', () => {
    // 0. ระบบสลับโหมดมืด/สว่าง (Dark / Light Mode)
    const THEME_STORAGE_KEY = 'theme';
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const darkSchemeQuery = window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    // ไอคอน SVG แบบ Inline สำหรับปุ่มสลับโหมด
    const MOON_ICON =
        '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    const SUN_ICON =
        '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

    /**
     * อ่านค่าธีมจาก localStorage อย่างปลอดภัย
     * @returns {'light' | 'dark' | null}
     */
    function getStoredTheme() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            return saved === 'light' || saved === 'dark' ? saved : null;
        } catch (error) {
            return null;
        }
    }

    /**
     * บันทึกค่าธีมลง localStorage อย่างปลอดภัย
     * @param {'light' | 'dark'} theme
     */
    function saveTheme(theme) {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch (error) {
            // ข้ามการบันทึกหากเบราว์เซอร์ปิดการใช้งาน localStorage
        }
    }

    /**
     * คืนค่าธีมเริ่มต้นจากระบบของอุปกรณ์
     * @returns {'light' | 'dark'}
     */
    function getSystemTheme() {
        return darkSchemeQuery && darkSchemeQuery.matches ? 'dark' : 'light';
    }

    /**
     * ปรับใช้ธีมกับ <html>, <meta name="theme-color"> และอัปเดตปุ่มสลับโหมด
     * @param {'light' | 'dark'} theme
     */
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

    // ตั้งค่าสถานะปุ่มให้ตรงกับธีมปัจจุบันเมื่อหน้าโหลดเสร็จ
    const initialTheme = getStoredTheme() || getSystemTheme();
    applyTheme(initialTheme);

    // สลับโหมดเมื่อกดปุ่มและบันทึกลง localStorage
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

    // เปลี่ยนธีมตามระบบอัตโนมัติหากผู้ใช้ยังไม่เคยเลือกโหมดเอง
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

    // 1. ทำให้ลิงก์ใน Navbar (และลิงก์แบบ #section) เลื่อนหน้าจอแบบ Smooth Scroll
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

    // 2. แอนิเมชัน Progress Bar ของทักษะจาก 0% ถึงค่าจริงเมื่อเลื่อนมาถึง Section ทักษะ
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
                            // หยุดสังเกตการณ์หลังจากแสดงแอนิเมชันแล้ว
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
            // สำรองกรณีเบราว์เซอร์ไม่รองรับ IntersectionObserver
            animateProgressBars();
        }
    }

    // 3. การตรวจสอบข้อมูลฟอร์มติดต่อ (contact.html)
    const contactForm = document.getElementById('contact-form');

    // ตรวจสอบว่าอยู่ในหน้าที่มีฟอร์มติดต่อหรือไม่
    if (!contactForm) {
        return;
    }

    // ดึงอ้างอิงของช่องกรอกข้อมูลและกล่องแสดงข้อความแจ้งเตือน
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

    // รูปแบบ Regular Expression สำหรับตรวจสอบอีเมลและเบอร์โทรศัพท์
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{9,10}$/;

    /**
     * แสดงข้อความแจ้งเตือนสีแดงใต้ช่องกรอกและใส่กรอบสีแดง
     * @param {{ input: HTMLElement, error: HTMLElement }} field
     * @param {string} message
     */
    function showError(field, message) {
        field.input.classList.add('input-error');
        field.error.textContent = message;
    }

    /**
     * ลบข้อความแจ้งเตือนและกรอบสีแดงออกจากช่องกรอก
     * @param {{ input: HTMLElement, error: HTMLElement }} field
     */
    function clearError(field) {
        field.input.classList.remove('input-error');
        field.error.textContent = '';
    }

    /**
     * ลบข้อความแจ้งเตือนและกรอบสีแดงทั้งหมดในฟอร์ม
     */
    function clearAllErrors() {
        Object.values(fields).forEach(clearError);
    }

    /**
     * ตรวจสอบความถูกต้องของข้อมูลทุกช่องในฟอร์ม
     * @returns {boolean} true หากข้อมูลถูกต้องครบทุกช่อง, false หากมีช่องที่ไม่ถูกต้อง
     */
    function validateForm() {
        let isValid = true;
        clearAllErrors();

        // 1. ตรวจสอบชื่อ-นามสกุล (ห้ามว่าง)
        const fullNameValue = fields.fullName.input.value.trim();
        if (fullNameValue === '') {
            showError(fields.fullName, 'กรุณากรอกชื่อ-นามสกุล');
            isValid = false;
        }

        // 2. ตรวจสอบอีเมล (ห้ามว่าง และต้องมี @ พร้อมโดเมน)
        const emailValue = fields.email.input.value.trim();
        if (emailValue === '') {
            showError(fields.email, 'กรุณากรอกอีเมล');
            isValid = false;
        } else if (!emailPattern.test(emailValue)) {
            showError(fields.email, 'รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: name@example.com)');
            isValid = false;
        }

        // 3. ตรวจสอบเบอร์โทรศัพท์ (ห้ามว่าง และต้องเป็นตัวเลข 9-10 หลัก)
        const phoneValue = fields.phone.input.value.trim();
        if (phoneValue === '') {
            showError(fields.phone, 'กรุณากรอกเบอร์โทรศัพท์');
            isValid = false;
        } else if (!phonePattern.test(phoneValue)) {
            showError(fields.phone, 'กรุณากรอกเบอร์โทรศัพท์เป็นตัวเลข 9-10 หลัก');
            isValid = false;
        }

        // 4. ตรวจสอบหัวข้อ (ห้ามว่าง)
        const subjectValue = fields.subject.input.value.trim();
        if (subjectValue === '') {
            showError(fields.subject, 'กรุณากรอกหัวข้อที่ต้องการติดต่อ');
            isValid = false;
        }

        // 5. ตรวจสอบข้อความ (ห้ามว่าง)
        const messageValue = fields.message.input.value.trim();
        if (messageValue === '') {
            showError(fields.message, 'กรุณากรอกข้อความ');
            isValid = false;
        }

        return isValid;
    }

    // ล้างสถานะ error ของช่องนั้นๆ ทันทีเมื่อผู้ใช้เริ่มพิมพ์แก้ไข
    Object.values(fields).forEach((field) => {
        field.input.addEventListener('input', () => {
            if (field.input.classList.contains('input-error')) {
                clearError(field);
            }
        });
    });

    // ดักจับเหตุการณ์ submit ของฟอร์ม
    contactForm.addEventListener('submit', (event) => {
        // ป้องกันการรีเฟรชหรือส่งฟอร์มแบบปกติของเบราว์เซอร์
        event.preventDefault();

        // ตรวจสอบข้อมูลทุกช่อง
        if (!validateForm()) {
            return;
        }

        // หากข้อมูลครบถ้วนและถูกต้องทุกช่อง: แสดง alert และล้างข้อมูลทั้งหมดหลังกด OK
        alert('ส่งข้อความเสร็จสิ้น');
        contactForm.reset();
        clearAllErrors();
    });
});
