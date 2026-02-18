'use strict';



/**
 * PRELOAD
 * 
 * loading will be end after document is loaded
 */

const preloader = document.querySelector("[data-preaload]");

window.addEventListener("load", function () {
  preloader.classList.add("loaded");
  document.body.classList.add("loaded");
});



/**
 * add event listener on multiple elements
 */

const addEventOnElements = function (elements, eventType, callback) {
  for (let i = 0, len = elements.length; i < len; i++) {
    elements[i].addEventListener(eventType, callback);
  }
}



/**
 * NAVBAR
 */

const navbar = document.querySelector("[data-navbar]");
const navTogglers = document.querySelectorAll("[data-nav-toggler]");
const overlay = document.querySelector("[data-overlay]");

const toggleNavbar = function () {
  navbar.classList.toggle("active");
  overlay.classList.toggle("active");
  document.body.classList.toggle("nav-active");
}

addEventOnElements(navTogglers, "click", toggleNavbar);



/**
 * HEADER & BACK TOP BTN
 */

const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

let lastScrollPos = 0;

const hideHeader = function () {
  const isScrollBottom = lastScrollPos < window.scrollY;
  if (isScrollBottom) {
    header.classList.add("hide");
  } else {
    header.classList.remove("hide");
  }

  lastScrollPos = window.scrollY;
}

window.addEventListener("scroll", function () {
  if (window.scrollY >= 50) {
    header.classList.add("active");
    backTopBtn.classList.add("active");
    hideHeader();
  } else {
    header.classList.remove("active");
    backTopBtn.classList.remove("active");
  }
});



/**
 * HERO SLIDER
 */

const heroSlider = document.querySelector("[data-hero-slider]");
const heroSliderItems = document.querySelectorAll("[data-hero-slider-item]");
const heroSliderPrevBtn = document.querySelector("[data-prev-btn]");
const heroSliderNextBtn = document.querySelector("[data-next-btn]");

let currentSlidePos = 0;
let lastActiveSliderItem = heroSliderItems[0];

const updateSliderPos = function () {
  lastActiveSliderItem.classList.remove("active");
  heroSliderItems[currentSlidePos].classList.add("active");
  lastActiveSliderItem = heroSliderItems[currentSlidePos];
}

const slideNext = function () {
  if (currentSlidePos >= heroSliderItems.length - 1) {
    currentSlidePos = 0;
  } else {
    currentSlidePos++;
  }

  updateSliderPos();
}

heroSliderNextBtn.addEventListener("click", slideNext);

const slidePrev = function () {
  if (currentSlidePos <= 0) {
    currentSlidePos = heroSliderItems.length - 1;
  } else {
    currentSlidePos--;
  }

  updateSliderPos();
}

heroSliderPrevBtn.addEventListener("click", slidePrev);

/**
 * auto slide
 */

let autoSlideInterval;

const autoSlide = function () {
  autoSlideInterval = setInterval(function () {
    slideNext();
  }, 7000);
}

addEventOnElements([heroSliderNextBtn, heroSliderPrevBtn], "mouseover", function () {
  clearInterval(autoSlideInterval);
});

addEventOnElements([heroSliderNextBtn, heroSliderPrevBtn], "mouseout", autoSlide);

window.addEventListener("load", autoSlide);



/**
 * PARALLAX EFFECT
 */

const parallaxItems = document.querySelectorAll("[data-parallax-item]");

let x, y;

window.addEventListener("mousemove", function (event) {

  x = (event.clientX / window.innerWidth * 10) - 5;
  y = (event.clientY / window.innerHeight * 10) - 5;

  // reverse the number eg. 20 -> -20, -5 -> 5
  x = x - (x * 2);
  y = y - (y * 2);

  for (let i = 0, len = parallaxItems.length; i < len; i++) {
    x = x * Number(parallaxItems[i].dataset.parallaxSpeed);
    y = y * Number(parallaxItems[i].dataset.parallaxSpeed);
    parallaxItems[i].style.transform = `translate3d(${x}px, ${y}px, 0px)`;
  }

});
/* ============================================================
   AUTH SYSTEM - Appended from Login_Page/auth.js
   ============================================================ */
/**
 * auth.js
 * Cloud Kitchen Authentication System
 * Complete customer & dealer auth with maps, OTP, validation
 */

'use strict';

/* ============================================================
   CONFIG
   ============================================================ */
const AUTH_CONFIG = {
  GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY', // Replace with actual key
  OTP_RESEND_SECONDS: 30,
  DEMO_MODE: true, // true = simulate backend calls
};


/* ============================================================
   UTILITY HELPERS
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function debounce(fn, delay = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


/* ============================================================
   VALIDATION RULES
   ============================================================ */
const VALIDATORS = {
  email: {
    test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    msg: 'Please enter a valid email address',
  },
  phone: {
    test: v => /^[6-9]\d{9}$/.test(v.replace(/\s/g, '')),
    msg: 'Enter a valid 10-digit Indian mobile number',
  },
  emailOrPhone: {
    test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || /^[6-9]\d{9}$/.test(v.replace(/\s+/g, '')),
    msg: 'Enter a valid email or 10-digit phone number',
  },
  password: {
    test: v => v.length >= 8 && /[A-Z]/.test(v) && /[0-9]/.test(v),
    msg: 'Min 8 chars, 1 uppercase & 1 number required',
  },
  name: {
    test: v => /^[a-zA-Z\s]{2,}$/.test(v.trim()),
    msg: 'Letters only, at least 2 characters',
  },
  pincode: {
    test: v => /^[1-9][0-9]{5}$/.test(v.trim()),
    msg: 'Enter a valid 6-digit Indian pincode',
  },
  otp: {
    test: v => /^\d{6}$/.test(v),
    msg: 'Enter a valid 6-digit OTP',
  },
  required: {
    test: v => v.trim().length > 0,
    msg: 'This field is required',
  },
};

function validateField(input, rule) {
  const val = input.value;
  const validator = VALIDATORS[rule];
  if (!validator) return true;

  const ok = validator.test(val);
  setFieldState(input, ok ? 'valid' : (val ? 'invalid' : ''), ok ? '' : validator.msg);
  return ok;
}

function setFieldState(input, state, message = '') {
  const wrap = input.closest('.auth-field-wrap') || input.closest('.auth-field-group');
  const errMsg = wrap ? wrap.querySelector('.auth-error-msg') : null;
  const icon = wrap ? wrap.querySelector('.auth-field-icon:last-child') : null;

  input.classList.remove('valid', 'invalid');
  if (state) input.classList.add(state);

  if (errMsg) {
    errMsg.textContent = message;
    errMsg.classList.toggle('visible', !!message);
  }

  if (icon && !icon.classList.contains('clickable')) {
    icon.classList.remove('valid-icon', 'invalid-icon');
    if (state === 'valid') {
      icon.textContent = '✓';
      icon.classList.add('valid-icon');
    } else if (state === 'invalid') {
      icon.textContent = '✕';
      icon.classList.add('invalid-icon');
    } else {
      icon.textContent = '';
    }
  }
}


/* ============================================================
   PASSWORD STRENGTH
   ============================================================ */
function getPasswordStrength(password) {
  if (!password) return { level: '', label: '', score: 0 };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const levels = ['', 'weak', 'fair', 'good', 'strong', 'strong'];
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Strong'];
  return { level: levels[score], label: labels[score], score };
}

function updatePasswordStrength(input) {
  const container = input.closest('.auth-field-group');
  if (!container) return;
  const fill = container.querySelector('.strength-fill');
  const label = container.querySelector('.strength-label');
  if (!fill || !label) return;

  const { level, label: lbl } = getPasswordStrength(input.value);
  fill.className = 'strength-fill' + (level ? ` ${level}` : '');
  label.className = 'strength-label' + (level ? ` ${level}` : '');
  label.textContent = lbl;
}


/* ============================================================
   OTP MANAGEMENT
   ============================================================ */
class OTPManager {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.inputs = this.container ? $$('.otp-box', this.container) : [];
    this.timer = null;
    this.setup();
  }

  setup() {
    this.inputs.forEach((inp, idx) => {
      inp.addEventListener('input', e => {
        // Allow only digits
        inp.value = inp.value.replace(/\D/g, '').slice(-1);
        if (inp.value && idx < this.inputs.length - 1) {
          this.inputs[idx + 1].focus();
        }
        inp.classList.toggle('filled', !!inp.value);
      });

      inp.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !inp.value && idx > 0) {
          this.inputs[idx - 1].focus();
          this.inputs[idx - 1].value = '';
          this.inputs[idx - 1].classList.remove('filled');
        }
        if (e.key === 'ArrowLeft' && idx > 0) this.inputs[idx - 1].focus();
        if (e.key === 'ArrowRight' && idx < this.inputs.length - 1) this.inputs[idx + 1].focus();
      });

      // Handle paste
      inp.addEventListener('paste', e => {
        e.preventDefault();
        const paste = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
        paste.split('').slice(0, this.inputs.length).forEach((digit, i) => {
          if (this.inputs[idx + i]) {
            this.inputs[idx + i].value = digit;
            this.inputs[idx + i].classList.add('filled');
          }
        });
        const nextEmpty = this.inputs.findIndex(i => !i.value);
        if (nextEmpty !== -1) this.inputs[nextEmpty].focus();
        else this.inputs[this.inputs.length - 1].focus();
      });
    });
  }

  getValue() {
    return this.inputs.map(i => i.value).join('');
  }

  reset() {
    this.inputs.forEach(i => {
      i.value = '';
      i.classList.remove('filled', 'verified');
    });
    if (this.inputs.length) this.inputs[0].focus();
  }

  markVerified() {
    this.inputs.forEach(i => i.classList.add('verified'));
  }

  startResendTimer(btnEl, timerEl, seconds = AUTH_CONFIG.OTP_RESEND_SECONDS) {
    let remaining = seconds;
    btnEl.disabled = true;
    if (timerEl) {
      timerEl.textContent = '';
      timerEl.innerHTML = `Resend OTP in <span>${remaining}s</span>`;
    }
    this.timer = setInterval(() => {
      remaining--;
      if (timerEl) timerEl.querySelector('span').textContent = `${remaining}s`;
      if (remaining <= 0) {
        clearInterval(this.timer);
        btnEl.disabled = false;
        if (timerEl) timerEl.textContent = '';
      }
    }, 1000);
  }
}


/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
class Toast {
  constructor() {
    this.container = this._createContainer();
  }

  _createContainer() {
    let el = document.getElementById('auth-toast-container');
    if (!el) {
      el = document.createElement('div');
      el.id = 'auth-toast-container';
      el.className = 'auth-toast-container';
      document.body.appendChild(el);
    }
    return el;
  }

  show(message, type = 'info', duration = 3500) {
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `auth-toast ${type}`;
    toast.innerHTML = `<span class="auth-toast-icon">${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    this.container.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }
}

const toast = new Toast();


/* ============================================================
   MODAL CONTROLLER
   ============================================================ */
class Modal {
  constructor(modalId, backdropId) {
    this.modal = document.getElementById(modalId);
    this.backdrop = document.getElementById(backdropId) || this._getOrCreateBackdrop();
    this.isOpen = false;
    this._bindClose();
  }

  _getOrCreateBackdrop() {
    let bd = document.getElementById('auth-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'auth-backdrop';
      bd.className = 'auth-backdrop';
      document.body.appendChild(bd);
    }
    return bd;
  }

  _bindClose() {
    // Close on backdrop click
    this.backdrop.addEventListener('click', () => this.close());

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });

    // Close button inside modal
    if (this.modal) {
      const closeBtn = this.modal.querySelector('.auth-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    }
  }

  open() {
    if (!this.modal) return;
    this.modal.classList.add('active');
    this.backdrop.classList.add('active');
    this.isOpen = true;
    document.body.style.overflow = 'hidden';

    // Trap focus
    const focusable = this.modal.querySelectorAll('input, button, select, textarea, a[href]');
    if (focusable.length) focusable[0].focus();
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    this.backdrop.classList.remove('active');
    this.isOpen = false;
    document.body.style.overflow = '';
  }
}


/* ============================================================
   CUSTOMER AUTH MODAL
   ============================================================ */
class CustomerAuth {
  constructor() {
    this.modal = new Modal('auth-modal', 'auth-backdrop');
    this.currentTab = 'signin';
    this.otpManager = null;
    this.otpSent = false;
    this.setupTabs();
    this.setupSignIn();
    this.setupSignUp();
    this.setupForgotPassword();
    this.setupPasswordToggles();
    this.setupSocialButtons();
  }

  setupTabs() {
    const tabBtns = document.querySelectorAll('[data-auth-tab]');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.authTab;
        this.switchTab(target);
      });
    });
  }

  switchTab(tabName) {
    this.currentTab = tabName;

    // Update tab button states
    document.querySelectorAll('[data-auth-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.authTab === tabName);
    });

    // Show/hide panels
    document.querySelectorAll('[data-auth-panel]').forEach(panel => {
      panel.classList.toggle('active', panel.dataset.authPanel === tabName);
    });

    // Hide forgot/reset panels when switching tabs
    const forgotPanel = document.getElementById('forgot-panel');
    const resetSentPanel = document.getElementById('reset-sent-panel');
    const mainPanels = document.getElementById('auth-main-panels');
    const authTabs = document.getElementById('auth-tabs');

    if (forgotPanel) forgotPanel.classList.remove('active');
    if (resetSentPanel) resetSentPanel.classList.remove('active');
    if (mainPanels) mainPanels.style.display = '';
    if (authTabs) authTabs.style.display = '';
  }

  setupSignIn() {
    const form = document.getElementById('signin-form');
    if (!form) return;

    // Real-time validation
    const emailInput = form.querySelector('#signin-email');
    const passInput = form.querySelector('#signin-password');

    if (emailInput) {
      emailInput.addEventListener('blur', () => validateField(emailInput, 'emailOrPhone'));
    }
    if (passInput) {
      passInput.addEventListener('blur', () => {
        if (passInput.value) setFieldState(passInput, 'valid', '');
      });
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      if (emailInput) valid = validateField(emailInput, 'emailOrPhone') && valid;
      if (passInput) {
        if (!passInput.value) {
          setFieldState(passInput, 'invalid', 'Password is required');
          valid = false;
        } else {
          setFieldState(passInput, 'valid', '');
        }
      }
      if (!valid) return;

      const btn = form.querySelector('.auth-submit-btn');
      btn.classList.add('loading');
      await sleep(AUTH_CONFIG.DEMO_MODE ? 1400 : 0);
      btn.classList.remove('loading');

      // Demo success
      this.modal.close();
      this.onLoginSuccess({ name: 'Foodie', points: 150, orders: 0 });
    });
  }

  setupSignUp() {
    const form = document.getElementById('signup-form');
    if (!form) return;

    // OTP Manager
    this.otpManager = new OTPManager('otp-container');
    const sendOtpBtn = document.getElementById('send-otp-btn');
    const otpTimerEl = document.getElementById('otp-timer');
    const phoneInput = form.querySelector('#signup-phone');

    if (sendOtpBtn) {
      sendOtpBtn.addEventListener('click', async () => {
        if (!validateField(phoneInput, 'phone')) return;
        sendOtpBtn.classList.add('loading');
        await sleep(800);
        sendOtpBtn.classList.remove('loading');
        this.otpSent = true;
        this.otpManager.startResendTimer(sendOtpBtn, otpTimerEl);
        toast.show('OTP sent to +91 ' + phoneInput.value, 'success');
      });
    }

    // Password strength
    const passInput = form.querySelector('#signup-password');
    if (passInput) {
      passInput.addEventListener('input', () => updatePasswordStrength(passInput));
    }

    // Real-time validation
    [
      ['#signup-fname', 'name'],
      ['#signup-lname', 'name'],
      ['#signup-phone', 'phone'],
      ['#signup-email', 'email'],
    ].forEach(([sel, rule]) => {
      const inp = form.querySelector(sel);
      if (inp) inp.addEventListener('blur', () => {
        // Email is optional
        if (sel === '#signup-email' && !inp.value) return;
        validateField(inp, rule);
      });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;

      const checks = [
        ['#signup-fname', 'name'],
        ['#signup-lname', 'name'],
        ['#signup-phone', 'phone'],
        ['#signup-password', 'password'],
      ];

      checks.forEach(([sel, rule]) => {
        const inp = form.querySelector(sel);
        if (inp) valid = validateField(inp, rule) && valid;
      });

      const emailInp = form.querySelector('#signup-email');
      if (emailInp && emailInp.value) {
        valid = validateField(emailInp, 'email') && valid;
      }

      // Check OTP
      const otpVal = this.otpManager ? this.otpManager.getValue() : '';
      const otpWrap = document.getElementById('otp-container');
      if (this.otpSent && otpVal.length < 6) {
        toast.show('Please enter the 6-digit OTP', 'error');
        valid = false;
      } else if (this.otpSent && otpVal.length === 6 && this.otpManager) {
        this.otpManager.markVerified();
      }

      // Check terms
      const terms = form.querySelector('#agree-terms');
      if (terms && !terms.checked) {
        toast.show('Please agree to Terms & Conditions', 'error');
        valid = false;
      }

      if (!valid) return;

      const btn = form.querySelector('.auth-submit-btn');
      btn.classList.add('loading');
      await sleep(AUTH_CONFIG.DEMO_MODE ? 1600 : 0);
      btn.classList.remove('loading');

      const fname = form.querySelector('#signup-fname').value;
      this.modal.close();
      this.onLoginSuccess({ name: fname, points: 500, orders: 0, isNew: true });
    });
  }

  setupForgotPassword() {
    const forgotLink = document.getElementById('forgot-link');
    const forgotPanel = document.getElementById('forgot-panel');
    const resetSentPanel = document.getElementById('reset-sent-panel');
    const mainPanels = document.getElementById('auth-main-panels');
    const authTabs = document.getElementById('auth-tabs');
    const forgotForm = document.getElementById('forgot-form');
    const forgotEmailInput = document.getElementById('forgot-email');

    const showForgot = () => {
      if (mainPanels) mainPanels.style.display = 'none';
      if (authTabs) authTabs.style.display = 'none';
      if (forgotPanel) forgotPanel.classList.add('active');
    };

    const hideForgot = () => {
      if (mainPanels) mainPanels.style.display = '';
      if (authTabs) authTabs.style.display = '';
      if (forgotPanel) forgotPanel.classList.remove('active');
      if (resetSentPanel) resetSentPanel.classList.remove('active');
    };

    if (forgotLink) forgotLink.addEventListener('click', e => { e.preventDefault(); showForgot(); });

    // Back buttons
    $$('.auth-back-btn').forEach(btn => {
      btn.addEventListener('click', hideForgot);
    });

    if (forgotForm) {
      forgotForm.addEventListener('submit', async e => {
        e.preventDefault();
        if (!forgotEmailInput || !validateField(forgotEmailInput, 'emailOrPhone')) return;

        const btn = forgotForm.querySelector('.auth-submit-btn');
        btn.classList.add('loading');
        await sleep(1200);
        btn.classList.remove('loading');

        // Show confirmation
        forgotPanel.classList.remove('active');
        if (resetSentPanel) {
          const maskedEl = resetSentPanel.querySelector('.reset-masked-email');
          if (maskedEl) {
            const val = forgotEmailInput.value;
            const masked = val.includes('@')
              ? val.replace(/(.{2}).+(@.+)/, '$1***$2')
              : val.replace(/(\d{2})\d+(\d{2})/, '$1*****$2');
            maskedEl.textContent = masked;
          }
          resetSentPanel.classList.add('active');
          this._startResendCountdown(resetSentPanel);
        }
      });
    }
  }

  _startResendCountdown(panel) {
    let secs = 30;
    const timerEl = panel.querySelector('.resend-timer');
    if (!timerEl) return;
    timerEl.innerHTML = `Resend in <span>${secs}s</span>`;
    const interval = setInterval(() => {
      secs--;
      const span = timerEl.querySelector('span');
      if (span) span.textContent = `${secs}s`;
      if (secs <= 0) {
        clearInterval(interval);
        timerEl.innerHTML = '<button class="resend-link" type="button">Resend email</button>';
        const resendBtn = timerEl.querySelector('.resend-link');
        if (resendBtn) {
          resendBtn.addEventListener('click', () => {
            toast.show('Reset email resent!', 'success');
            this._startResendCountdown(panel);
          });
        }
      }
    }, 1000);
  }

  setupPasswordToggles() {
    $$('.toggle-password').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const input = document.getElementById(targetId);
        if (!input) return;
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? 'Hide' : 'Show';
        btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      });
    });
  }

  setupSocialButtons() {
    $$('.social-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const provider = btn.dataset.provider;
        if (!provider) return;
        btn.style.opacity = '0.6';
        btn.style.pointerEvents = 'none';
        await sleep(800);
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
        toast.show(`${provider} sign-in is not configured yet.`, 'info');
      });
    });
  }

  onLoginSuccess(user) {
    // Update navbar to show user avatar
    updateNavbarForLoggedInUser(user);

    if (user.isNew) {
      // Show address collector after signup
      setTimeout(() => {
        addressCollector.modal.open();
      }, 400);
      toast.show(`Welcome, ${user.name}! 🎉 Get 50% off your first order!`, 'success', 5000);
    } else {
      showDashboard(user);
    }
  }

  openCustomer() {
    this.modal.close();
    const dealerModal = document.getElementById('dealer-modal');
    if (dealerModal) dealerModal.classList.remove('active');

    // Switch to customer modal
    document.getElementById('auth-modal')?.classList.remove('dealer-modal-accent');
    const brandEl = document.querySelector('#auth-modal .auth-modal-brand');
    if (brandEl) brandEl.innerHTML = '<span>Cloud</span> Kitchen';

    this.switchTab('signin');
    this.modal.open();
  }
}


/* ============================================================
   DEALER AUTH MODAL
   ============================================================ */
class DealerAuth {
  constructor() {
    this.modal = new Modal('dealer-modal', 'auth-backdrop');
    this.setupDealerForms();
  }

  setupDealerForms() {
    const form = document.getElementById('dealer-signin-form');
    if (!form) return;

    const emailInput = form.querySelector('#dealer-email');
    const passInput = form.querySelector('#dealer-password');

    if (emailInput) emailInput.addEventListener('blur', () => validateField(emailInput, 'email'));
    if (passInput) passInput.addEventListener('blur', () => {
      if (passInput.value) setFieldState(passInput, 'valid', '');
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      if (emailInput) valid = validateField(emailInput, 'email') && valid;
      if (passInput && !passInput.value) {
        setFieldState(passInput, 'invalid', 'Password is required');
        valid = false;
      }
      if (!valid) return;

      const btn = form.querySelector('.auth-submit-btn');
      btn.classList.add('loading');
      await sleep(1200);
      btn.classList.remove('loading');

      this.modal.close();
      toast.show('Dealer login successful! Redirecting to dashboard...', 'success');
    });

    // Password toggle
    $$('.toggle-password', form).forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const input = document.getElementById(targetId);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.textContent = input.type === 'text' ? 'Hide' : 'Show';
        btn.setAttribute('aria-label', input.type === 'text' ? 'Hide password' : 'Show password');
      });
    });

    // Dealer tabs
    const tabBtns = $$('[data-dealer-tab]', document.getElementById('dealer-modal') || document);
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.dealerTab;
        tabBtns.forEach(b => b.classList.toggle('active', b.dataset.dealerTab === target));
        $$('[data-dealer-panel]').forEach(p => p.classList.toggle('active', p.dataset.dealerPanel === target));
      });
    });
  }

  open() {
    this.modal.open();
  }
}


/* ============================================================
   ADDRESS COLLECTOR
   ============================================================ */
class AddressCollector {
  constructor() {
    this.modal = new Modal('address-modal', 'auth-backdrop');
    this.selectedType = 'home';
    this.mapLoaded = false;
    this.setupForm();
    this.setupAddressTypes();
    this.setupSearchInput();
  }

  setupForm() {
    const form = document.getElementById('address-form');
    if (!form) return;

    const fields = [
      ['#addr-house', 'required'],
      ['#addr-building', 'required'],
      ['#addr-area', 'required'],
      ['#addr-city', 'required'],
      ['#addr-state', 'required'],
      ['#addr-pincode', 'pincode'],
    ];

    fields.forEach(([sel, rule]) => {
      const inp = form.querySelector(sel);
      if (inp) inp.addEventListener('blur', () => validateField(inp, rule));
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      fields.forEach(([sel, rule]) => {
        const inp = form.querySelector(sel);
        if (inp) valid = validateField(inp, rule) && valid;
      });
      if (!valid) return;

      const btn = form.querySelector('.auth-submit-btn');
      btn.classList.add('loading');
      await sleep(1000);
      btn.classList.remove('loading');

      this.modal.close();
      toast.show('Address saved! 🍕 Start exploring our menu!', 'success', 4000);

      // Brief dashboard show
      const city = form.querySelector('#addr-city')?.value || 'your area';
      setTimeout(() => showDashboard({ name: 'Foodie', points: 500, orders: 0, city }), 500);
    });
  }

  setupAddressTypes() {
    $$('.address-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.address-type-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedType = btn.dataset.type;
      });
    });
  }

  setupSearchInput() {
    const searchInput = document.getElementById('address-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', debounce(() => {
      // With real API key, this would use Google Places Autocomplete
      // In demo mode, we simulate autofill
      if (AUTH_CONFIG.DEMO_MODE && searchInput.value.length > 3) {
        this.simulateAddressAutofill(searchInput.value);
      }
    }, 600));
  }

  simulateAddressAutofill(query) {
    // Demo: fill fields with sample data
    const form = document.getElementById('address-form');
    if (!form || !query.toLowerCase().includes('demo')) return;

    const fills = {
      '#addr-area': 'Koramangala',
      '#addr-city': 'Bengaluru',
      '#addr-state': 'Karnataka',
      '#addr-pincode': '560034',
    };

    Object.entries(fills).forEach(([sel, val]) => {
      const inp = form.querySelector(sel);
      if (inp && !inp.value) {
        inp.value = val;
        inp.style.animation = 'none';
        requestAnimationFrame(() => {
          inp.style.animation = '';
          inp.classList.add('valid');
        });
      }
    });
  }

  initGoogleMaps() {
    // Called when Google Maps API loads
    if (this.mapLoaded) return;
    this.mapLoaded = true;

    const mapContainer = document.getElementById('map-container');
    if (!mapContainer || typeof google === 'undefined') return;

    const map = new google.maps.Map(mapContainer, {
      center: { lat: 12.9716, lng: 77.5946 }, // Bengaluru default
      zoom: 15,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#1a1a1a' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a1a' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#c9a96e' }] },
      ],
    });

    const marker = new google.maps.Marker({
      position: map.getCenter(),
      map,
      draggable: true,
      animation: google.maps.Animation.DROP,
    });

    // Reverse geocode on drag end
    marker.addListener('dragend', () => {
      const pos = marker.getPosition();
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: pos }, (results, status) => {
        if (status === 'OK' && results[0]) {
          this.fillAddressFromGeocodeResult(results[0]);
        }
      });
    });

    // Autocomplete on search input
    const searchInput = document.getElementById('address-search');
    if (searchInput) {
      const autocomplete = new google.maps.places.Autocomplete(searchInput, {
        componentRestrictions: { country: 'in' },
        fields: ['address_components', 'geometry'],
      });
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place.geometry) {
          map.setCenter(place.geometry.location);
          marker.setPosition(place.geometry.location);
          this.fillAddressFromGeocodeResult({ address_components: place.address_components });
        }
      });
    }
  }

  fillAddressFromGeocodeResult(result) {
    const get = (type) => {
      const comp = result.address_components?.find(c => c.types.includes(type));
      return comp ? comp.long_name : '';
    };

    const form = document.getElementById('address-form');
    if (!form) return;

    const fills = {
      '#addr-area': get('sublocality_level_1') || get('neighborhood'),
      '#addr-city': get('locality'),
      '#addr-state': get('administrative_area_level_1'),
      '#addr-pincode': get('postal_code'),
    };

    Object.entries(fills).forEach(([sel, val]) => {
      if (val) {
        const inp = form.querySelector(sel);
        if (inp) { inp.value = val; inp.classList.add('valid'); }
      }
    });
  }
}


/* ============================================================
   NAVBAR LOGIN BUTTON
   ============================================================ */
function setupNavbarLoginButton() {
  const loginBtn = document.getElementById('navbar-login-btn');
  const dropdown = document.getElementById('auth-dropdown');

  if (!loginBtn || !dropdown) return;

  loginBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.contains('open');
    dropdown.classList.toggle('open', !isOpen);
    loginBtn.classList.toggle('dropdown-open', !isOpen);
    loginBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  // Customer option
  const customerBtn = document.getElementById('customer-login-option');
  if (customerBtn) {
    customerBtn.addEventListener('click', () => {
      dropdown.classList.remove('open');
      loginBtn.classList.remove('dropdown-open');
      customerAuth.openCustomer();
    });
  }

  // Dealer option
  const dealerBtn = document.getElementById('dealer-login-option');
  if (dealerBtn) {
    dealerBtn.addEventListener('click', () => {
      dropdown.classList.remove('open');
      loginBtn.classList.remove('dropdown-open');
      dealerAuth.open();
    });
  }

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!loginBtn.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('open');
      loginBtn.classList.remove('dropdown-open');
    }
  });
}


/* ============================================================
   USER DASHBOARD PREVIEW
   ============================================================ */
function showDashboard(user) {
  const overlay = document.getElementById('user-dashboard-overlay');
  if (!overlay) return;

  const nameEl = overlay.querySelector('.dashboard-user-name');
  if (nameEl) nameEl.textContent = user.name || 'Foodie';

  const pointsEl = overlay.querySelector('.dashboard-points-val');
  if (pointsEl) pointsEl.textContent = user.points || 0;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  const closeBtn = overlay.querySelector('.dashboard-close-btn');
  if (closeBtn) {
    closeBtn.onclick = () => {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    };
  }
}


/* ============================================================
   UPDATE NAVBAR AFTER LOGIN
   ============================================================ */
function updateNavbarForLoggedInUser(user) {
  const loginBtnWrapper = document.getElementById('navbar-login-btn-wrapper');
  const loginBtn = document.getElementById('navbar-login-btn');
  const dropdown = document.getElementById('auth-dropdown');

  if (!loginBtn) return;

  // Replace with avatar button
  const initial = (user.name || 'U')[0].toUpperCase();
  loginBtn.innerHTML = `
    <span class="avatar-circle">${initial}</span>
    <span>${user.name || 'Account'}</span>
    <span class="chevron">▾</span>
  `;
  loginBtn.classList.add('user-avatar-btn');

  // Update dropdown items
  if (dropdown) {
    dropdown.innerHTML = `
      <button class="auth-dropdown-item" id="view-profile-btn">
        <span class="item-icon">👤</span> My Profile
      </button>
      <button class="auth-dropdown-item" id="my-orders-btn">
        <span class="item-icon">🛍️</span> My Orders
      </button>
      <button class="auth-dropdown-item" id="my-addresses-btn">
        <span class="item-icon">📍</span> Addresses
      </button>
      <button class="auth-dropdown-item" id="logout-btn">
        <span class="item-icon">🚪</span> Logout
      </button>
    `;

    document.getElementById('view-profile-btn')?.addEventListener('click', () => {
      dropdown.classList.remove('open');
      showDashboard(user);
    });

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      dropdown.classList.remove('open');
      toast.show('Logged out successfully', 'info');
      location.reload();
    });
  }
}


/* ============================================================
   INIT
   ============================================================ */
let customerAuth, dealerAuth, addressCollector;

document.addEventListener('DOMContentLoaded', () => {
  customerAuth = new CustomerAuth();
  dealerAuth = new DealerAuth();
  addressCollector = new AddressCollector();
  setupNavbarLoginButton();

  // Expose for Google Maps callback
  window.initGoogleMaps = () => addressCollector.initGoogleMaps();
});
