// ---------- mobile menu ----------
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );
}

// ---------- active nav link on scroll (only runs where matching sections exist) ----------
const sections = document.querySelectorAll('section[id]');
const links = document.querySelectorAll('.nav-links a');
if (sections.length && links.length) {
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 90;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });
  });
}

// ---------- lightbox (click a card to see its picture full size) ----------
const lightboxOverlay = document.getElementById('lightboxOverlay');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxCounter = document.getElementById('lightboxCounter');

if (lightboxOverlay && lightboxImg) {
  // the list of photos in the popup right now, and which one is showing
  let photos = [];
  let index = 0;

  function showPhoto() {
    lightboxImg.src = photos[index];
    if (lightboxCounter) lightboxCounter.textContent = (index + 1) + ' / ' + photos.length;
  }

  // any image with the lightbox-trigger class opens the popup when its card is clicked
  // if it has data-images="a.jpg, b.jpg", the popup gets arrows to go through them
  document.querySelectorAll('.lightbox-trigger').forEach(img => {
    const openLightbox = () => {
      photos = img.dataset.images
        ? img.dataset.images.split(',').map(p => p.trim())
        : [img.src];
      index = 0;
      showPhoto();
      lightboxImg.alt = img.alt;
      lightboxOverlay.classList.toggle('gallery-mode', photos.length > 1);
      lightboxOverlay.classList.add('open');
    };

    // make the whole card clickable, not just the image
    const card = img.closest('.list-card') || img;
    card.style.cursor = 'pointer';
    card.addEventListener('click', openLightbox);
  });

  function nextPhoto() {
    index = (index + 1) % photos.length;
    showPhoto();
  }

  function prevPhoto() {
    index = (index - 1 + photos.length) % photos.length;
    showPhoto();
  }

  if (lightboxNext) lightboxNext.addEventListener('click', nextPhoto);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevPhoto);

  function closeLightbox() {
    lightboxOverlay.classList.remove('open', 'gallery-mode');
    lightboxImg.src = '';
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  // clicking the dark background (not the picture itself) also closes it
  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });

  // esc closes it, left/right arrow keys switch photos
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (!lightboxOverlay.classList.contains('gallery-mode')) return;
    if (e.key === 'ArrowRight') nextPhoto();
    if (e.key === 'ArrowLeft') prevPhoto();
  });
}

// ---------- PDF viewer (click an Activity card to read its PDF) ----------
const pdfOverlay = document.getElementById('pdfOverlay');
const pdfFrame = document.getElementById('pdfFrame');
const pdfTitle = document.getElementById('pdfTitle');
const pdfNewTab = document.getElementById('pdfNewTab');
const pdfDownload = document.getElementById('pdfDownload');
const pdfClose = document.getElementById('pdfClose');

if (pdfOverlay && pdfFrame) {
  let pdfLastTrigger = null;

  // phones and tablets often can't show a PDF inside a popup, so open it in a new tab there
  function pdfUseNewTab() {
    return window.matchMedia('(max-width:900px)').matches ||
           window.matchMedia('(pointer:coarse)').matches;
  }

  function openPdf(url, name, trigger) {
    if (pdfUseNewTab()) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    pdfLastTrigger = trigger;
    pdfTitle.textContent = name || 'PDF';
    pdfNewTab.href = url;
    pdfDownload.href = url;
    pdfFrame.src = url + '#view=FitH';
    pdfOverlay.classList.add('open');
    document.body.classList.add('pdf-open');
    pdfClose.focus();
  }

  function closePdf() {
    pdfOverlay.classList.remove('open');
    document.body.classList.remove('pdf-open');
    pdfFrame.src = 'about:blank';
    if (pdfLastTrigger) pdfLastTrigger.focus();
  }

  // any button with data-pdf="file.pdf" opens that file (data-title sets the popup title)
  document.querySelectorAll('[data-pdf]').forEach(el => {
    el.addEventListener('click', () =>
      openPdf(el.getAttribute('data-pdf'), el.getAttribute('data-title'), el)
    );
  });

  pdfClose.addEventListener('click', closePdf);

  // clicking the dark background also closes it
  pdfOverlay.addEventListener('click', (e) => {
    if (e.target === pdfOverlay) closePdf();
  });

  // esc closes it
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pdfOverlay.classList.contains('open')) closePdf();
  });
}
