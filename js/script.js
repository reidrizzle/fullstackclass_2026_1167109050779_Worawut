// รอให้โครงสร้าง DOM โหลดเสร็จก่อนเริ่มทำงาน
document.addEventListener('DOMContentLoaded', () => {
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
