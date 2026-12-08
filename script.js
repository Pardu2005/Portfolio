/* ========================================
   Portfolio JavaScript - Interactive Features
   ======================================== */

// ========================================
// Global State & Utilities
// ========================================
const state = {
  theme: 'light',
  scrollY: 0,
  activeSection: 'home',
  cursor: { x: 0, y: 0 },
  cursorTarget: { x: 0, y: 0 },
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

// Utility functions
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
const lerp = (a, b, t) => a + (b - a) * t;

// ========================================
// Background Canvas Animation
// ========================================
class BackgroundCanvas {
  constructor() {
    this.canvas = $('#bgCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: 0, y: 0 };
    this.animationId = null;
    this.resize();
    this.initParticles();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initParticles() {
    const count = state.reducedMotion ? 20 : 80;
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: this.getRandomColor()
      });
    }
  }

  getRandomColor() {
    const colors = ['#00d4ff', '#0099cc', '#00bfff', '#40e0d0', '#00ffff'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }

  update() {
    const theme = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim();
    
    this.particles.forEach(p => {
      // Mouse attraction
      const dx = this.mouse.x - p.x;
      const dy = this.mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 200) {
        const force = (200 - dist) / 200 * 0.02;
        p.vx += dx / dist * force;
        p.vy += dy / dist * force;
      }

      // Velocity damping
      p.vx *= 0.99;
      p.vy *= 0.99;

      // Position update
      p.x += p.vx;
      p.y += p.vy;

      // Boundary wrap
      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;
    });

    // Draw connections
    this.drawConnections();
  }

  drawConnections() {
    const maxDist = 120;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.12;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.strokeStyle = `rgba(0, 212, 255, ${opacity})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach(p => {
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color.replace(')', `, ${p.opacity})`).replace('rgb', 'rgba');
      this.ctx.fill();
    });
  }

  animate() {
    this.update();
    this.draw();
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    cancelAnimationFrame(this.animationId);
  }
}

// ========================================
// Custom Cursor
// ========================================
function initCustomCursor() {
  // Only skip if user explicitly prefers reduced motion (not due to device performance)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Skip on touch-only devices
  if (window.matchMedia('(pointer: coarse)').matches) return;
  
  const trail = $('#cursorTrail');
  const dot = $('#cursorDot');
  if (!trail || !dot) return;

  document.body.classList.add('custom-cursor-active');
  
  document.addEventListener('mousemove', (e) => {
    state.cursorTarget.x = e.clientX;
    state.cursorTarget.y = e.clientY;
  });

  // Hover effects
  const hoverElements = 'a, button, .project-card, .skill-category, .cert-card, .floating-card, .stat, .highlight-item, .contact-card, .nav-link, .theme-toggle, .nav-toggle';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverElements)) {
      trail.classList.add('hover');
      dot.classList.add('hover');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverElements)) {
      trail.classList.remove('hover');
      dot.classList.remove('hover');
    }
  });

  function animateCursor() {
    state.cursor.x = lerp(state.cursor.x, state.cursorTarget.x, 0.15);
    state.cursor.y = lerp(state.cursor.y, state.cursorTarget.y, 0.15);
    
    trail.style.transform = `translate(${state.cursor.x}px, ${state.cursor.y}px)`;
    dot.style.transform = `translate(${state.cursorTarget.x}px, ${state.cursorTarget.y}px)`;
    
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
}

// ========================================
// Scroll Progress Bar
// ========================================
function initScrollProgress() {
  const progress = $('#scrollProgress');
  
  function update() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progressWidth = (scrollTop / docHeight) * 100;
    progress.style.transform = `scaleX(${progressWidth / 100})`;
  }
  
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// ========================================
// Navbar Scroll Effect & Active Section
// ========================================
function initNavbar() {
  const navbar = $('#navbar');
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  
  function update() {
    const scrollY = window.scrollY;
    
    // Navbar scrolled state
    navbar.classList.toggle('scrolled', scrollY > 50);
    
    // Active section
    let current = 'home';
    sections.forEach(section => {
      const top = section.offsetTop - 100;
      const bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        current = section.id;
      }
    });
    
    if (current !== state.activeSection) {
      state.activeSection = current;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.section === current);
      });
    }
  }
  
  window.addEventListener('scroll', update, { passive: true });
  update();
  
  // Smooth scroll for nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      // Close mobile menu
      $('#navLinks').classList.remove('active');
      $('#navToggle').classList.remove('active');
    });
  });
}

// ========================================
// Mobile Menu Toggle
// ========================================
function initMobileMenu() {
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    links.classList.toggle('active');
  });
  
  // Close on resize
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      toggle.classList.remove('active');
      links.classList.remove('active');
    }
  });
}

// ========================================
// Typewriter Effect
// ========================================
function initTypewriter() {
  const element = $('#typewriter');
  if (!element) return;
  
  const texts = [
    'AI applications with LLM APIs',
    'computer vision (YOLO, BLIP)',
    'voice & vision chatbots',
    'full-stack GenAI web apps',
    'cloud deployment (AWS, Render)',
    'prompt engineering'
  ];
  
  let textIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let speed = 100;
  
  function type() {
    const currentText = texts[textIndex];
    
    if (isDeleting) {
      element.textContent = currentText.substring(0, charIndex - 1);
      charIndex--;
      speed = 50;
    } else {
      element.textContent = currentText.substring(0, charIndex + 1);
      charIndex++;
      speed = 100;
    }
    
    if (!isDeleting && charIndex === currentText.length) {
      isDeleting = true;
      speed = 2000; // Pause at end
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      textIndex = (textIndex + 1) % texts.length;
      speed = 500; // Pause before next
    }
    
    setTimeout(type, speed);
  }
  
  // Start after a delay
  setTimeout(type, 1000);
}

// ========================================
// Counter Animation
// ========================================
function initCounters() {
  const counters = $$('.stat-number[data-count]');
  let animated = false;
  
  function animate() {
    if (animated) return;
    
    const heroStats = $('.hero-stats');
    if (!heroStats) return;
    
    const rect = heroStats.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      animated = true;
      counters.forEach(counter => {
        const target = parseInt(counter.dataset.count);
        const duration = 2000;
        const startTime = performance.now();
        
        function update(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
          const current = Math.floor(target * eased);
          counter.textContent = current;
          
          if (progress < 1) {
            requestAnimationFrame(update);
          } else {
            counter.textContent = target;
          }
        }
        
        requestAnimationFrame(update);
      });
    }
  }
  
  window.addEventListener('scroll', animate, { passive: true });
  animate();
}

// ========================================
// Intersection Observer Animations (Fluid & Attractive)
// ========================================
function initScrollAnimations() {
  if (state.reducedMotion) {
    $$('.fade-in, .slide-up, .scale-in, .animate-up, .animate-left, .animate-right, .animate-scale').forEach(el => {
      el.style.opacity = 1;
      el.style.transform = 'none';
    });
    return;
  }
  
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.08
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Add animation classes with staggered delays
  const animatedElements = [
    { selector: '.section-header', class: 'animate-up' },
    { selector: '.about-text p', class: 'animate-up' },
    { selector: '.highlight-item', class: 'animate-up' },
    { selector: '.skill-category', class: 'animate-up' },
    { selector: '.project-card', class: 'animate-up' },
    { selector: '.timeline-item', class: 'animate-left' },
    { selector: '.cert-card', class: 'animate-scale' },
    { selector: '.contact-card', class: 'animate-up' },
    { selector: '.contact-form', class: 'animate-right' },
    { selector: '.floating-card', class: 'animate-scale' },
    { selector: '.code-window', class: 'animate-scale' },
    { selector: '.stat', class: 'animate-up' }
  ];
  
  animatedElements.forEach(({ selector, class: cls }) => {
    $$(selector).forEach((el, i) => {
      el.classList.add(cls);
      el.style.animationDelay = `${i * 80}ms`;
      el.style.opacity = '0';
      observer.observe(el);
    });
  });
  
  // Skill bars animation with smooth fill
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const progress = entry.target.querySelector('.skill-progress');
        if (progress) {
          const level = entry.target.dataset.level;
          progress.style.transition = 'width 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
          progress.style.width = `${level}%`;
        }
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  
  $$('.skill-item[data-level]').forEach(el => skillObserver.observe(el));
  
  // Highlight items hover glow animation
  $$('.highlight-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      item.style.animation = 'highlightGlow 2s ease-in-out infinite';
    });
    item.addEventListener('mouseleave', () => {
      item.style.animation = 'none';
    });
  });
}

// ========================================
// Parallax Effect for Hero
// ========================================
function initParallax() {
  if (state.reducedMotion) return;
  
  const heroVisual = $('.hero-visual');
  const orbs = $$('.orb');
  const cards = $$('.floating-card');
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const hero = $('#home');
    if (!hero) return;
    
    const heroRect = hero.getBoundingClientRect();
    if (heroRect.bottom < 0) return;
    
    const progress = 1 - (heroRect.bottom / (window.innerHeight + heroRect.height));
    const clampedProgress = clamp(progress, 0, 1);
    
    orbs.forEach((orb, i) => {
      const speed = 0.3 + i * 0.1;
      orb.style.transform = `translateY(${clampedProgress * 100 * speed}px)`;
    });
    
    cards.forEach((card, i) => {
      const depth = parseFloat(card.dataset.depth) || 1;
      card.style.transform = `translateY(${clampedProgress * 50 * depth}px)`;
    });
  }, { passive: true });
}

// ========================================
// Project Card 3D Tilt
// ========================================
function initProjectTilt() {
  if (state.reducedMotion) return;
  
  const cards = $$('.project-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / centerY * -10;
      const rotateY = (x - centerX) / centerX * 10;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ========================================
// Contact Form (EmailJS)
// ========================================
function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;
  
  // EmailJS Configuration - REPLACE THESE WITH YOUR OWN CREDENTIALS
  // Get them from https://www.emailjs.com/
  const EMAILJS_CONFIG = {
    publicKey: 'nScTKGauvpnMV36gC',       // Your EmailJS Public Key
    serviceId: 'service_20057',       // Your EmailJS Service ID (e.g., 'service_gmail')
    templateId: 'template_0aqoi1q'      // Your EmailJS Template ID
  };
  
  // Initialize EmailJS
  if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_CONFIG.publicKey);
  }
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const btn = $('.btn-submit', form);
    const originalText = btn.innerHTML;
    
    // Loading state
    btn.disabled = true;
    btn.innerHTML = `
      <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;animation:rotate 1s linear infinite;">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
        <path d="M12 2a10 10 0 0 1 10 10" stroke-opacity="1"></path>
      </svg>
      <span>Sending...</span>
    `;
    
    try {
      // Check if EmailJS is configured
      if (EMAILJS_CONFIG.publicKey === 'YOUR_PUBLIC_KEY' || typeof emailjs === 'undefined') {
        throw new Error('EmailJS not configured. Please add your credentials in script.js');
      }
      
      // Send email via EmailJS (manual params for reliability)
      const formData = new FormData(form);
      const templateParams = {
        from_name: formData.get('from_name'),
        from_email: formData.get('from_email'),
        subject: formData.get('subject'),
        message: formData.get('message')
      };
      
      console.log('Sending params:', templateParams); // Debug
      
      const response = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        templateParams
      );
      
      if (response.status === 200) {
        // Success state
        btn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>Sent!</span>
        `;
        btn.style.background = 'var(--accent-gradient)';
        
        // Reset form
        form.reset();
        $$('.form-group').forEach(g => g.classList.remove('focused'));
      } else {
        throw new Error('Failed to send email');
      }
    } catch (error) {
      console.error('EmailJS Error:', error);
      
      // Error state
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
        <span>Failed - Try Again</span>
      `;
      btn.style.background = '#ef4444';
    }
    
    // Reset button after delay
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = originalText;
      btn.style.background = '';
    }, 4000);
  });
  
  // Floating labels effect
  $$('.form-group input, .form-group textarea').forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('focused');
    });
    input.addEventListener('blur', () => {
      if (!input.value) {
        input.parentElement.classList.remove('focused');
      }
    });
    // Check if already filled
    if (input.value) {
      input.parentElement.classList.add('focused');
    }
  });
}

// ========================================
// Smooth Reveal on Scroll (Staggered)
// ========================================
function initStaggeredReveal() {
  if (state.reducedMotion) return;
  
  const revealElements = $$('.project-card, .cert-card, .skill-category, .timeline-item');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  revealElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ========================================
// Keyboard Navigation
// ========================================
function initKeyboardNav() {
  document.addEventListener('keydown', (e) => {
    // ESC closes mobile menu
    if (e.key === 'Escape') {
      $('#navLinks').classList.remove('active');
      $('#navToggle').classList.remove('active');
    }
    
    // Tab navigation for custom cursor
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-nav');
    }
  });
  
  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });
}

// ========================================
// Pull to Refresh (Mobile)
// ========================================
function initPullToRefresh() {
  if (window.innerWidth > 768) return; // Mobile only
  
  let startY = 0;
  let currentY = 0;
  let pulling = false;
  let triggered = false;
  const threshold = 80; // px to trigger refresh
  const maxPull = 120;
  
  // Create pull indicator element
  const indicator = document.createElement('div');
  indicator.className = 'pull-refresh-indicator';
  indicator.innerHTML = `
    <div class="pull-arrow">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M12 19V5M5 12l7-7 7 7"/>
      </svg>
    </div>
    <span class="pull-text">Pull to refresh</span>
  `;
  document.body.prepend(indicator);
  
  // Styles injected via JS for the indicator
  const style = document.createElement('style');
  style.textContent = `
    .pull-refresh-indicator {
      position: fixed;
      top: -100px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 500;
      z-index: 9999;
      pointer-events: none;
      transition: top 0.2s ease-out, opacity 0.2s ease;
      opacity: 0;
    }
    .pull-refresh-indicator.visible {
      opacity: 1;
    }
    .pull-refresh-indicator.refreshing .pull-text {
      display: none;
    }
    .pull-refresh-indicator.refreshing .pull-arrow svg {
      animation: spin 1s linear infinite;
    }
    .pull-arrow {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-card);
      border: 2px solid var(--accent);
      border-radius: 50%;
      box-shadow: var(--shadow-md);
      transition: transform 0.2s ease;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
  
  function handleTouchStart(e) {
    // Don't trigger pull-to-refresh if touching draggable cards, profile frame, or floating cards
    const target = e.target;
    if (target.closest('.floating-cards-group .floating-card') || 
        target.closest('.profile-frame') ||
        target.closest('.profile-image') ||
        target.closest('.profile-ring')) {
      return;
    }
    
    if (window.scrollY === 0) {
      startY = e.touches[0].clientY;
      pulling = true;
      triggered = false;
    }
  }
  
  function handleTouchMove(e) {
    if (!pulling) return;
    
    currentY = e.touches[0].clientY;
    const pullDistance = currentY - startY;
    
    if (pullDistance > 0) {
      e.preventDefault();
      
      const progress = Math.min(pullDistance / threshold, 1);
      const clampedPull = Math.min(pullDistance, maxPull);
      
      // Show indicator
      indicator.classList.add('visible');
      indicator.style.top = `${-100 + clampedPull * 0.8}px`;
      indicator.querySelector('.pull-arrow').style.transform = `rotate(${progress * 180}deg)`;
      
      // Update text based on progress
      const textEl = indicator.querySelector('.pull-text');
      if (progress >= 1 && !triggered) {
        textEl.textContent = 'Release to refresh';
      } else if (progress < 1) {
        textEl.textContent = 'Pull to refresh';
      }
    }
  }
  
  function handleTouchEnd() {
    if (!pulling) return;
    pulling = false;
    
    const pullDistance = currentY - startY;
    
    if (pullDistance >= threshold && !triggered) {
      // Trigger refresh
      triggered = true;
      indicator.classList.add('refreshing');
      indicator.querySelector('.pull-text').textContent = 'Refreshing...';
      
      // Haptic feedback if available
      if (navigator.vibrate) navigator.vibrate(50);
      
      setTimeout(() => {
        location.reload();
      }, 600);
    } else {
      // Reset
      indicator.classList.remove('visible');
      setTimeout(() => {
        indicator.style.top = '-100px';
        indicator.querySelector('.pull-arrow').style.transform = 'rotate(0deg)';
        indicator.querySelector('.pull-text').textContent = 'Pull to refresh';
      }, 300);
    }
  }
  
  document.addEventListener('touchstart', handleTouchStart, { passive: true });
  document.addEventListener('touchmove', handleTouchMove, { passive: false });
  document.addEventListener('touchend', handleTouchEnd, { passive: true });
}

// ========================================
// Draggable Floating Cards (Desktop + Mobile)
// ========================================
function initDraggableCards() {
  const cards = document.querySelectorAll('.floating-cards-group .floating-card');
  const container = document.querySelector('.hero-visual');
  
  if (!cards.length || !container) return;
  
  let activeCard = null;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let cardStartX = 0;
  let cardStartY = 0;
  
  // Store original positions
  const originalPositions = new Map();
  
  // Check if mobile layout (flex column)
  const isMobile = window.innerWidth <= 768;
  
  function getCardPosition(card) {
    const style = window.getComputedStyle(card);
    return {
      left: parseFloat(style.left) || 0,
      top: parseFloat(style.top) || 0,
      right: parseFloat(style.right) || 0,
      bottom: parseFloat(style.bottom) || 0,
      transform: style.transform,
      position: style.position
    };
  }
  
  function enableDrag(card) {
    card.style.cursor = isMobile ? 'grab' : 'grab';
    card.style.userSelect = 'none';
    card.style.touchAction = 'none';
  }
  
  function startDrag(card, clientX, clientY) {
    if (isDragging) return;
    
    activeCard = card;
    isDragging = true;
    card.style.cursor = 'grabbing';
    card.style.zIndex = '1000';
    card.style.transition = 'none';
    
    // On mobile, make card absolutely positioned within container
    if (isMobile) {
      const rect = card.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      card.style.position = 'absolute';
      card.style.left = `${rect.left - containerRect.left}px`;
      card.style.top = `${rect.top - containerRect.top}px`;
      card.style.width = `${rect.width}px`;
      card.style.margin = '0';
    }
    
    const rect = card.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    
    cardStartX = rect.left - containerRect.left;
    cardStartY = rect.top - containerRect.top;
    startX = clientX;
    startY = clientY;
    
    card.style.animationPlayState = 'paused';
  }
  
  function moveDrag(clientX, clientY) {
    if (!isDragging || !activeCard) return;
    
    const containerRect = container.getBoundingClientRect();
    const cardRect = activeCard.getBoundingClientRect();
    
    // Calculate delta
    const deltaX = clientX - startX;
    const deltaY = clientY - startY;
    
    // New position
    let newX = cardStartX + deltaX;
    let newY = cardStartY + deltaY;
    
    // Constrain within container bounds
    const margin = 20;
    const maxX = containerRect.width - cardRect.width - margin;
    const maxY = containerRect.height - cardRect.height - margin;
    
    newX = Math.max(margin, Math.min(maxX, newX));
    newY = Math.max(margin, Math.min(maxY, newY));
    
    // Apply position
    activeCard.style.left = `${newX}px`;
    activeCard.style.top = `${newY}px`;
    activeCard.style.right = 'auto';
    activeCard.style.bottom = 'auto';
    activeCard.style.transform = 'none';
  }
  
  function endDrag() {
    if (!isDragging || !activeCard) return;
    
    activeCard.style.cursor = 'grab';
    activeCard.style.zIndex = '';
    activeCard.style.transition = '';
    activeCard.style.animationPlayState = '';
    
    // On mobile, keep absolute positioning but allow return to original
    if (isMobile) {
      activeCard.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    }
    
    activeCard = null;
    isDragging = false;
  }
  
  // Initialize all cards
  cards.forEach(card => {
    const pos = getCardPosition(card);
    originalPositions.set(card, pos);
    enableDrag(card);
    
    // Mouse events
    card.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      startDrag(card, e.clientX, e.clientY);
      e.preventDefault();
    });
    
    // Touch events
    card.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startDrag(card, e.touches[0].clientX, e.touches[0].clientY);
      e.preventDefault();
    }, { passive: false });
  });
  
  // Global mouse move
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    moveDrag(e.clientX, e.clientY);
  });
  
  // Global touch move
  document.addEventListener('touchmove', (e) => {
    if (!isDragging || !activeCard || e.touches.length !== 1) return;
    moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    e.preventDefault();
  }, { passive: false });
  
  // Global mouse up
  document.addEventListener('mouseup', endDrag);
  
  // Global touch end
  document.addEventListener('touchend', endDrag);
  
  // Double-click/tap to reset position
  cards.forEach(card => {
    card.addEventListener('dblclick', () => {
      const original = originalPositions.get(card);
      if (original) {
        card.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        
        if (isMobile) {
          // On mobile, restore to flex layout
          card.style.position = '';
          card.style.left = '';
          card.style.top = '';
          card.style.width = '';
          card.style.margin = '';
        } else {
          // On desktop, restore absolute positioning
          card.style.left = original.left ? `${original.left}%` : 'auto';
          card.style.top = original.top ? `${original.top}%` : 'auto';
          card.style.right = original.right ? `${original.right}%` : 'auto';
          card.style.bottom = original.bottom ? `${original.bottom}%` : 'auto';
          card.style.transform = original.transform || 'none';
          card.style.position = original.position;
        }
        
        setTimeout(() => {
          card.style.transition = '';
        }, 500);
      }
    });
  });
  
  // Handle window resize to re-enable drag
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Re-initialize on resize to handle mobile/desktop switch
      initDraggableCards();
    }, 250);
  });
}

// ========================================
// Performance: Reduce animations on low-end devices
// ========================================
function checkPerformance() {
  const isLowEnd = navigator.hardwareConcurrency <= 4 || 
                   navigator.deviceMemory <= 4;
  
  if (isLowEnd) {
    document.documentElement.classList.add('low-end');
    // Reduce particle count but don't disable custom cursor
    state.isLowEnd = true;
  }
}

// ========================================
// Initialize Everything
// ========================================
function init() {
  // Core
  checkPerformance();
  
  // UI Components
  initNavbar();
  initMobileMenu();
  initScrollProgress();
  initTypewriter();
  initCounters();
  initContactForm();
  initKeyboardNav();
  initPullToRefresh();
  
  // Custom Cursor (always init unless user prefers reduced motion)
  initCustomCursor();
  
  // Visual Effects
  if (!state.reducedMotion) {
    new BackgroundCanvas();
    initParallax();
    initProjectTilt();
    initDraggableCards();
  }
  
  // Animations
  initScrollAnimations();
  initStaggeredReveal();
  
  console.log('%c🚀 Portfolio loaded successfully!', 'color: #00d4ff; font-size: 1.5rem; font-weight: bold;');
  console.log('%cBuilt with vanilla HTML, CSS & JS', 'color: #737373; font-size: 0.9rem;');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Export for debugging
window.Portfolio = {
  state
};