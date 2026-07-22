/* ==========================================================================
   ALEXANDER & ISABELLA WEDDING — INTERACTIVE JAVASCRIPT ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // --------------------------------------------------------------------------
  // 1. INVITATION ENVELOPE OPENING LOGIC
  // --------------------------------------------------------------------------
  const invitationOverlay = document.getElementById('invitation-overlay');
  const envelope = document.getElementById('envelope');
  const waxSeal = document.getElementById('wax-seal');
  const openSiteBtn = document.getElementById('open-site-btn');
  const mainWebsite = document.getElementById('main-website');
  let isEnvelopeOpened = false;

  function triggerEnvelopeOpen() {
    if (isEnvelopeOpened) return;
    isEnvelopeOpened = true;

    // 1. Open envelope flap & slide out card
    envelope.classList.add('open');

    // 2. Start audio if enabled
    initAndPlayAudio();

    // 3. Burst extra petals
    burstPetals(40);

    // 4. Smoothly hide invitation overlay & reveal main website after card unfolds
    setTimeout(() => {
      invitationOverlay.classList.add('fade-out');
      mainWebsite.classList.remove('hidden-portal');
      
      // Trigger scroll reveal for top hero section
      triggerScrollReveal();
    }, 1300);
  }

  if (waxSeal) waxSeal.addEventListener('click', triggerEnvelopeOpen);
  if (openSiteBtn) openSiteBtn.addEventListener('click', triggerEnvelopeOpen);

  // --------------------------------------------------------------------------
  // 2. HTML5 CANVAS FALLING ROSE PETALS & SPARKLES SYSTEM
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('petal-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const particleCount = 45;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Petal {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * -canvas.height;
      this.size = Math.random() * 10 + 8;
      this.speedY = Math.random() * 1.5 + 0.8;
      this.speedX = Math.random() * 1 - 0.5;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 2 - 1;
      this.oscillationSpeed = Math.random() * 0.02 + 0.01;
      this.oscillationStep = Math.random() * Math.PI * 2;
      this.opacity = Math.random() * 0.6 + 0.3;
      // Soft rose & gold particle tint
      const tints = ['#e8b4b8', '#fce89e', '#f7d6d8', '#d4af37'];
      this.color = tints[Math.floor(Math.random() * tints.length)];
    }

    update() {
      this.y += this.speedY;
      this.oscillationStep += this.oscillationSpeed;
      this.x += this.speedX + Math.sin(this.oscillationStep) * 1.2;
      this.rotation += this.rotationSpeed;

      if (this.y > canvas.height + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;

      // Draw romantic petal shape
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, this.size / 3, 0, this.size);
      ctx.bezierCurveTo(this.size, this.size / 3, this.size / 2, -this.size / 2, 0, 0);
      ctx.fill();

      ctx.restore();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Petal());
  }

  function burstPetals(count) {
    for (let i = 0; i < count; i++) {
      const p = new Petal();
      p.x = canvas.width / 2 + (Math.random() * 200 - 100);
      p.y = canvas.height / 2 + (Math.random() * 200 - 100);
      p.speedY = Math.random() * 3 + 1;
      particles.push(p);
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // --------------------------------------------------------------------------
  // 3. AMBIENT WEB AUDIO SYNTHESIZER / MUSIC CONTROLLER
  // --------------------------------------------------------------------------
  const audioBtn = document.getElementById('audio-btn');
  const audioTooltip = document.getElementById('audio-tooltip');
  let audioCtx = null;
  let isPlayingAudio = false;
  let synthInterval = null;

  function createRomanticArpeggio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    // Soft pentatonic romantic scale frequencies (Hz)
    const notes = [261.63, 329.63, 392.00, 493.88, 523.25, 659.25, 783.99]; // C E G B C E G
    let noteIdx = 0;

    synthInterval = setInterval(() => {
      if (!isPlayingAudio) return;
      
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[noteIdx % notes.length], audioCtx.currentTime);

      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 2.5);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 2.5);

      noteIdx = (noteIdx + 1) % notes.length;
    }, 600);
  }

  function initAndPlayAudio() {
    if (!isPlayingAudio) {
      isPlayingAudio = true;
      if (audioBtn) audioBtn.classList.add('playing');
      if (audioTooltip) audioTooltip.textContent = 'Music On';
      createRomanticArpeggio();
    }
  }

  function toggleAudio() {
    if (isPlayingAudio) {
      isPlayingAudio = false;
      if (audioBtn) audioBtn.classList.remove('playing');
      if (audioTooltip) audioTooltip.textContent = 'Music Muted';
      if (synthInterval) clearInterval(synthInterval);
    } else {
      initAndPlayAudio();
    }
  }

  if (audioBtn) audioBtn.addEventListener('click', toggleAudio);

  // --------------------------------------------------------------------------
  // 4. LIVE COUNTDOWN TIMER
  // --------------------------------------------------------------------------
  const weddingDate = new Date('October 16, 2027 15:00:00 GMT+0200').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = weddingDate - now;

    if (distance < 0) {
      document.getElementById('countdown-timer').innerHTML = '<h4 style="color:var(--accent-gold); font-size:1.5rem;">Today is the Wedding Day! 🎉</h4>';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const dEl = document.getElementById('days');
    const hEl = document.getElementById('hours');
    const mEl = document.getElementById('minutes');
    const sEl = document.getElementById('seconds');

    if (dEl) dEl.textContent = String(days).padStart(2, '0');
    if (hEl) hEl.textContent = String(hours).padStart(2, '0');
    if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
    if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
  }
  setInterval(updateCountdown, 1000);
  updateCountdown();

  // --------------------------------------------------------------------------
  // 5. INTERACTIVE RSVP FORM & STORAGE
  // --------------------------------------------------------------------------
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpModal = document.getElementById('rsvp-status-modal');
  const closeModalBtn = document.getElementById('close-rsvp-modal');

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('guest-name').value.trim();
      const email = document.getElementById('guest-email').value.trim();
      const attendance = document.querySelector('input[name="attendance"]:checked').value;
      const guestCount = document.getElementById('guest-count').value;
      const dietary = document.getElementById('dietary').value;
      const song = document.getElementById('song-request').value;
      const message = document.getElementById('guest-message').value;

      const rsvpData = { name, email, attendance, guestCount, dietary, song, message, timestamp: new Date().toISOString() };
      localStorage.setItem('wedding_rsvp_' + email, JSON.stringify(rsvpData));

      // Show confirmation
      const modalTitle = document.getElementById('modal-title');
      const modalMsg = document.getElementById('modal-msg');

      if (attendance === 'attending') {
        modalTitle.textContent = `Joyfully Received!`;
        modalMsg.textContent = `Thank you ${name}! We are thrilled to celebrate with you (${guestCount} guest(s)). A confirmation has been saved!`;
        burstPetals(50);
      } else {
        modalTitle.textContent = `Response Saved`;
        modalMsg.textContent = `Thank you ${name} for letting us know. You will be in our thoughts on our special day!`;
      }

      rsvpModal.classList.remove('hidden-modal');
      rsvpForm.reset();
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      rsvpModal.classList.add('hidden-modal');
    });
  }

  // --------------------------------------------------------------------------
  // 6. DIGITAL GUESTBOOK WISHING WALL
  // --------------------------------------------------------------------------
  const wishForm = document.getElementById('wish-form');
  const wishesGrid = document.getElementById('wishes-grid');

  function loadSavedWishes() {
    const saved = localStorage.getItem('wedding_wishes_list');
    if (saved) {
      try {
        const wishes = JSON.parse(saved);
        wishes.forEach(w => renderWishCard(w.author, w.text, w.time, w.likes, false));
      } catch (err) { console.error(err); }
    }
  }

  function renderWishCard(author, text, timeStr, likes = 0, prepend = true) {
    const card = document.createElement('div');
    card.className = 'wish-card glass-card revealed';
    card.innerHTML = `
      <div class="wish-header">
        <span class="wish-author">${escapeHtml(author)}</span>
        <span class="wish-time">${timeStr}</span>
      </div>
      <p class="wish-body">"${escapeHtml(text)}"</p>
      <div class="wish-footer">
        <button class="like-btn" onclick="this.classList.toggle('liked')">
          <i class="fa-solid fa-heart"></i> <span class="like-count">${likes}</span>
        </button>
      </div>
    `;
    if (prepend) {
      wishesGrid.prepend(card);
    } else {
      wishesGrid.appendChild(card);
    }
  }

  if (wishForm) {
    wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = document.getElementById('wish-author').value.trim();
      const text = document.getElementById('wish-text').value.trim();

      if (author && text) {
        renderWishCard(author, text, 'Just now', 1, true);

        // Save to localStorage
        const saved = JSON.parse(localStorage.getItem('wedding_wishes_list') || '[]');
        saved.unshift({ author, text, time: 'Just now', likes: 1 });
        localStorage.setItem('wedding_wishes_list', JSON.stringify(saved));

        wishForm.reset();
        showToast('Thank you for posting your blessing! ❤️');
      }
    });
  }

  loadSavedWishes();

  // --------------------------------------------------------------------------
  // 7. PHOTO GALLERY FILTERING & LIGHTBOX
  // --------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  let currentImgIndex = 0;
  const visibleGalleryImgs = [];

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      galleryItems.forEach(item => {
        if (filter === 'all' || item.getAttribute('data-category') === filter) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Open Lightbox
  galleryItems.forEach((item, index) => {
    const card = item.querySelector('.gallery-card');
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const title = card.querySelector('h4').textContent;
      
      lightboxImg.src = img.src;
      lightboxCaption.textContent = title;
      currentImgIndex = index;
      lightboxModal.classList.add('active');
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => {
      lightboxModal.classList.remove('active');
    });
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      currentImgIndex = (currentImgIndex - 1 + galleryItems.length) % galleryItems.length;
      const card = galleryItems[currentImgIndex].querySelector('.gallery-card');
      lightboxImg.src = card.querySelector('img').src;
      lightboxCaption.textContent = card.querySelector('h4').textContent;
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      currentImgIndex = (currentImgIndex + 1) % galleryItems.length;
      const card = galleryItems[currentImgIndex].querySelector('.gallery-card');
      lightboxImg.src = card.querySelector('img').src;
      lightboxCaption.textContent = card.querySelector('h4').textContent;
    });
  }

  // --------------------------------------------------------------------------
  // 8. UTILITIES, COPY TO CLIPBOARD, CALENDAR & SCROLL REVEAL
  // --------------------------------------------------------------------------
  
  // Toast Alert Function
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden-toast');
    setTimeout(() => {
      toast.classList.add('hidden-toast');
    }, 3000);
  }

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast('Copied to clipboard: ' + textToCopy);
      });
    });
  });

  // Calendar Export
  const addCalendarBtn = document.getElementById('add-calendar-btn');
  if (addCalendarBtn) {
    addCalendarBtn.addEventListener('click', () => {
      const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Alexander+%26+Isabella+Wedding&dates=20271016T130000Z/20271016T220000Z&details=Join+us+for+the+wedding+celebration+of+Alexander+and+Isabella+at+Chateau+de+Rose&location=Chateau+de+Rose,+Avignon,+France`;
      window.open(googleCalUrl, '_blank');
    });
  }

  // Scroll Navbar & Active Link Observer
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile Hamburger Menu
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => navMenu.classList.remove('open'));
    });
  }

  // Scroll reveal elements
  function triggerScrollReveal() {
    const revealElements = document.querySelectorAll('[data-reveal]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: 0.15 });

    revealElements.forEach(el => observer.observe(el));
  }
  triggerScrollReveal();

  // Helper Escape HTML
  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  // Back to Top Button
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
