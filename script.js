/* =============================================
   PUCK'S GRILL ON WHEELS — script.js
   Author: Senior UI/UX Designer & Dev
   ============================================= */

/* ── DOM Ready ──────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initLoadingSpinner();
  initNavbar();
  initMobileMenu();
  initDarkMode();
  initCart();
  initMenuFilter();
  initReviewSlider();
  initScrollReveal();
  initCounters();
  initBackToTop();
  initCheckoutForm();
  initRippleEffects();
  initParticles();
  initGallery();
  initCartPanel();
  initHeroParallax();
  initRadioOptions();
  initNewsletterForm();
});

/* ── Loading Spinner ─────────────────────────── */
function initLoadingSpinner() {
  const spinner = document.getElementById('loading-spinner');
  if (!spinner) return;
  window.addEventListener('load', () => {
    setTimeout(() => spinner.classList.add('hidden'), 700);
  });
  // Fallback
  setTimeout(() => spinner && spinner.classList.add('hidden'), 3500);
}

/* ── Navbar ──────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');

  function onScroll() {
    // Sticky style
    if (window.scrollY > 60) {
      navbar.classList.add('nav-scrolled');
    } else {
      navbar.classList.remove('nav-scrolled');
    }

    // Active link highlight
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.getAttribute('id');
      }
    });
    navLinks.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === `#${current}`) a.classList.add('active');
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = navbar ? navbar.offsetHeight : 72;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
        // Close mobile menu
        closeMobileMenu();
      }
    });
  });
}

/* ── Mobile Menu ─────────────────────────────── */
let mobileMenuOpen = false;
function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    mobileMenuOpen = !mobileMenuOpen;
    hamburger.classList.toggle('open', mobileMenuOpen);
    mobileNav.classList.toggle('open', mobileMenuOpen);
  });
}
function closeMobileMenu() {
  mobileMenuOpen = false;
  document.querySelector('.hamburger')?.classList.remove('open');
  document.querySelector('.mobile-nav')?.classList.remove('open');
}

/* ── Dark Mode ───────────────────────────────── */
function initDarkMode() {
  const toggle = document.querySelector('.dark-toggle');
  const mobileToggle = document.querySelector('.mobile-dark-toggle');
  const saved = localStorage.getItem('pucks-theme');

  if (saved === 'light') {
    document.body.classList.add('light-mode');
    updateToggleIcon(true);
  }

  function toggleDark() {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem('pucks-theme', isLight ? 'light' : 'dark');
    updateToggleIcon(isLight);
  }

  toggle?.addEventListener('click', toggleDark);
  mobileToggle?.addEventListener('click', toggleDark);
}

function updateToggleIcon(isLight) {
  const icons = document.querySelectorAll('.dark-toggle i, .mobile-dark-toggle i');
  icons.forEach(i => {
    i.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
  });
}

/* ── Shopping Cart ───────────────────────────── */
let cart = JSON.parse(localStorage.getItem('pucks-cart') || '[]');

function initCart() {
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('pucks-cart', JSON.stringify(cart));
}

function addToCart(item) {
  const existing = cart.find(c => c.id === item.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`🛒 ${item.name} added to cart!`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function updateQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  updateCartUI();
  renderCartItems();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  renderCartItems();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartUI() {
  const badge = document.querySelector('.cart-badge');
  const count = getCartCount();
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('show', count > 0);
  }
  updateCartSummary();
}

function updateCartSummary() {
  const subtotal = getCartTotal();
  const tax = subtotal * 0.08;
  const total = subtotal + tax + (subtotal > 0 ? 2.99 : 0);
  const els = {
    subtotal: document.getElementById('cart-subtotal'),
    tax:      document.getElementById('cart-tax'),
    delivery: document.getElementById('cart-delivery'),
    total:    document.getElementById('cart-total'),
  };
  if (els.subtotal) els.subtotal.textContent = `$${subtotal.toFixed(2)}`;
  if (els.tax)      els.tax.textContent      = `$${tax.toFixed(2)}`;
  if (els.delivery) els.delivery.textContent = subtotal > 0 ? '$2.99' : '$0.00';
  if (els.total)    els.total.textContent    = `$${(subtotal > 0 ? total : 0).toFixed(2)}`;
}

function renderCartItems() {
  const container = document.getElementById('cart-items-container');
  const emptyMsg  = document.getElementById('cart-empty');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'flex';
    return;
  }
  if (emptyMsg) emptyMsg.style.display = 'none';

  container.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img">
        <img src="${item.img}" alt="${item.name}" loading="lazy">
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="updateQty('${item.id}', -1)"><i class="fas fa-minus"></i></button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty('${item.id}', 1)"><i class="fas fa-plus"></i></button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');
  updateCartSummary();
}

/* ── Cart Panel ──────────────────────────────── */
function initCartPanel() {
  const cartBtn     = document.querySelector('.cart-btn');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartPanel   = document.getElementById('cart-panel');
  const cartClose   = document.getElementById('cart-close');
  const clearBtn    = document.getElementById('cart-clear');
  const checkoutBtn = document.getElementById('cart-checkout');

  function openCart() {
    cartPanel?.classList.add('open');
    cartOverlay?.classList.add('open');
    renderCartItems();
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    cartPanel?.classList.remove('open');
    cartOverlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  cartBtn?.addEventListener('click', openCart);
  cartClose?.addEventListener('click', closeCart);
  cartOverlay?.addEventListener('click', closeCart);
  clearBtn?.addEventListener('click', clearCart);
  checkoutBtn?.addEventListener('click', () => { closeCart(); openCheckoutModal(); });
}

/* ── Checkout Modal ──────────────────────────── */
function openCheckoutModal() {
  if (cart.length === 0) { showToast('🛒 Your cart is empty!'); return; }
  const modal = document.getElementById('checkout-modal');
  modal?.classList.add('open');
  document.body.style.overflow = 'hidden';
  updateOrderSummary();
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  modal?.classList.remove('open');
  document.body.style.overflow = '';
}

function updateOrderSummary() {
  const el = document.getElementById('order-summary-items');
  if (!el) return;
  el.innerHTML = cart.map(item =>
    `<div style="display:flex;justify-content:space-between;font-size:.82rem;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)">
      <span style="color:rgba(255,255,255,.75)">${item.name} x${item.qty}</span>
      <span style="color:var(--gold);font-weight:700">$${(item.price*item.qty).toFixed(2)}</span>
    </div>`
  ).join('');
}

function initCheckoutForm() {
  const modal     = document.getElementById('checkout-modal');
  const closeBtn  = document.getElementById('checkout-close');
  const form      = document.getElementById('checkout-form');
  const overlay   = document.getElementById('checkout-overlay');

  closeBtn?.addEventListener('click', closeCheckoutModal);
  overlay?.addEventListener('click', closeCheckoutModal);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const orderId = 'PG-' + Math.random().toString(36).substr(2,6).toUpperCase();
    closeCheckoutModal();
    showSuccessModal(orderId);
    clearCart();
    form.reset();
    resetRadioOptions();
  });
}

function validateForm() {
  let valid = true;
  const fields = ['cust-name','cust-phone','cust-email'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.value.trim()) {
      el.classList.add('error');
      valid = false;
    } else {
      el.classList.remove('error');
    }
  });
  // Email format
  const email = document.getElementById('cust-email');
  if (email && email.value && !/\S+@\S+\.\S+/.test(email.value)) {
    email.classList.add('error');
    valid = false;
  }
  if (!valid) showToast('⚠️ Please fill in all required fields.');
  return valid;
}

function showSuccessModal(orderId) {
  const modal = document.getElementById('success-modal');
  const idEl  = document.getElementById('success-order-id');
  if (idEl) idEl.textContent = `Order ID: ${orderId}`;
  modal?.classList.add('open');
}

function closeSuccessModal() {
  document.getElementById('success-modal')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── Radio Options ───────────────────────────── */
function initRadioOptions() {
  document.querySelectorAll('.radio-option').forEach(opt => {
    opt.addEventListener('click', function () {
      const name = this.querySelector('input')?.getAttribute('name');
      if (!name) return;
      document.querySelectorAll(`.radio-option input[name="${name}"]`).forEach(r => {
        r.closest('.radio-option').classList.remove('selected');
      });
      this.classList.add('selected');
      const radio = this.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });
  // Pre-select first
  document.querySelectorAll('.radio-group').forEach(grp => {
    const first = grp.querySelector('.radio-option');
    if (first && !grp.querySelector('.radio-option.selected')) {
      first.classList.add('selected');
      const radio = first.querySelector('input');
      if (radio) radio.checked = true;
    }
  });
}

function resetRadioOptions() {
  document.querySelectorAll('.radio-group').forEach(grp => {
    grp.querySelectorAll('.radio-option').forEach(o => o.classList.remove('selected'));
    const first = grp.querySelector('.radio-option');
    if (first) {
      first.classList.add('selected');
      const radio = first.querySelector('input');
      if (radio) radio.checked = true;
    }
  });
}

/* ── Menu Filter ─────────────────────────────── */
function initMenuFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuItems  = document.querySelectorAll('.menu-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;

      menuItems.forEach((item, idx) => {
        const cat = item.dataset.category;
        const show = filter === 'all' || cat === filter;
        if (show) {
          item.classList.remove('hidden');
          item.style.animationDelay = `${idx * 0.06}s`;
          item.style.animation = 'none';
          void item.offsetWidth;
          item.style.animation = 'fadeInUp .5s ease both';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
}

/* ── Review Slider ───────────────────────────── */
function initReviewSlider() {
  const track = document.querySelector('.reviews-track');
  const dots  = document.querySelectorAll('.slider-dot');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  const cards   = document.querySelectorAll('.review-card');
  if (!track || !cards.length) return;

  let current = 0;
  let autoplay;

  function goTo(idx) {
    current = (idx + cards.length) % cards.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    autoplay = setInterval(() => goTo(current + 1), 5500);
  }
  function stopAuto()  { clearInterval(autoplay); }

  prevBtn?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); }));

  // Touch/Swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) { stopAuto(); goTo(current + (delta > 0 ? 1 : -1)); startAuto(); }
  });

  goTo(0);
  startAuto();
}

/* ── Scroll Reveal ───────────────────────────── */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const observer  = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
}

/* ── Animated Counters ───────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.stat-num');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el  = entry.target;
      const end = parseInt(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const dur  = 2000;
      const step = end / (dur / 16);
      let current = 0;
      const timer = setInterval(() => {
        current += step;
        if (current >= end) { current = end; clearInterval(timer); }
        el.textContent = Math.floor(current).toLocaleString() + suffix;
      }, 16);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ── Back to Top ─────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── Ripple Effects ──────────────────────────── */
function initRippleEffects() {
  document.querySelectorAll('.ripple-effect').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top  - size / 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

/* ── Particles (Hero) ────────────────────────── */
function initParticles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticles() {
    const count = Math.min(55, Math.floor(W / 22));
    return Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2.5 + .5,
      dx: (Math.random() - .5) * .5,
      dy: (Math.random() - .5) * .5,
      alpha: Math.random() * .5 + .1,
      color: Math.random() > .5 ? '#D62828' : '#F4B400',
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  particles = createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); particles = createParticles(); }, { passive: true });
}

/* ── Hero Parallax ───────────────────────────── */
function initHeroParallax() {
  const heroBg = document.querySelector('.hero-bg-image');
  if (!heroBg) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      heroBg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.2}px)`;
    }
  }, { passive: true });
}

/* ── Gallery ─────────────────────────────────── */
function initGallery() {
  // No lightbox required — hover effects handled via CSS
}

/* ── Toast Notification ──────────────────────── */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.querySelector('.toast-msg').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* ── Newsletter Form ─────────────────────────── */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = form.querySelector('.newsletter-input');
    if (inp && inp.value) {
      showToast('📧 Subscribed! Thanks for joining us!');
      inp.value = '';
    }
  });
}

/* ── Add-to-Cart Handlers ────────────────────── */
// Called from HTML onclick attributes
function handleAddToCart(btn, id, name, price, img) {
  addToCart({ id, name, price: parseFloat(price), img });
  btn.classList.add('added');
  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Added!';
  setTimeout(() => {
    btn.classList.remove('added');
    btn.innerHTML = orig;
  }, 1500);
}

/* ── Expose globals ──────────────────────────── */
window.handleAddToCart  = handleAddToCart;
window.removeFromCart   = removeFromCart;
window.updateQty        = updateQty;
window.closeSuccessModal = closeSuccessModal;
window.openCheckoutModal = openCheckoutModal;
window.closeCheckoutModal = closeCheckoutModal;
