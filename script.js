// ---------- menu button for phone ----------
// when you click the ☰ button, the menu opens or closes
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  // when you click a link inside the menu, the menu closes
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );
}

// ---------- highlight the nav link while scrolling ----------
// this only works if the page has sections with an id
const sections = document.querySelectorAll('section[id]');
const links = document.querySelectorAll('.nav-links a');
if (sections.length && links.length) {
  window.addEventListener('scroll', () => {
    // find which section we are in right now
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 90;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    links.forEach(l => {
      const href = l.getAttribute('href') || '';
      // skip links with no # (like contact.html) so they keep their active class
      if (!href.includes('#')) return;
      // get the word after the # (example: index.html#about gives about)
      const hash = href.split('#')[1];
      l.classList.toggle('active', hash === current);
    });
  });
}

// ---------- lightbox (click a card to see the picture big) ----------
const lightboxOverlay = document.getElementById('lightboxOverlay');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxCounter = document.getElementById('lightboxCounter');

if (lightboxOverlay && lightboxImg) {
  // photos = the pictures in the popup, index = the picture we are showing now
  let photos = [];
  let index = 0;

  // show the current picture and the counter (like 1 / 3)
  function showPhoto() {
    lightboxImg.src = photos[index];
    if (lightboxCounter) lightboxCounter.textContent = (index + 1) + ' / ' + photos.length;
  }

  // any image with the class lightbox-trigger will open the popup
  // if it has data-images="a.jpg, b.jpg", the popup will have arrows
  document.querySelectorAll('.lightbox-trigger').forEach(img => {
    const openLightbox = () => {
      // use data-images if it is there, if not use the image itself
      photos = img.dataset.images
        ? img.dataset.images.split(',').map(p => p.trim())
        : [img.src];
      index = 0;
      showPhoto();
      lightboxImg.alt = img.alt;
      // show the arrows only if there is more than one picture
      lightboxOverlay.classList.toggle('gallery-mode', photos.length > 1);
      lightboxOverlay.classList.add('open');
    };

    // the whole card can be clicked, not just the image
    const card = img.closest('.list-card') || img;
    card.style.cursor = 'pointer';
    card.addEventListener('click', openLightbox);
  });

  // go to the next picture (goes back to the first one after the last)
  function nextPhoto() {
    index = (index + 1) % photos.length;
    showPhoto();
  }

  // go to the picture before (goes to the last one if we are at the first)
  function prevPhoto() {
    index = (index - 1 + photos.length) % photos.length;
    showPhoto();
  }

  if (lightboxNext) lightboxNext.addEventListener('click', nextPhoto);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevPhoto);

  // close the popup and remove the picture
  function closeLightbox() {
    lightboxOverlay.classList.remove('open', 'gallery-mode');
    lightboxImg.src = '';
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  // click the dark background (not the picture) to close it too
  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });

  // keyboard: Esc closes it, left and right arrow change the picture
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (!lightboxOverlay.classList.contains('gallery-mode')) return;
    if (e.key === 'ArrowRight') nextPhoto();
    if (e.key === 'ArrowLeft') prevPhoto();
  });
}

// ---------- PDF viewer (click an Activity card to read the PDF) ----------
const pdfOverlay = document.getElementById('pdfOverlay');
const pdfFrame = document.getElementById('pdfFrame');
const pdfTitle = document.getElementById('pdfTitle');
const pdfNewTab = document.getElementById('pdfNewTab');
const pdfDownload = document.getElementById('pdfDownload');
const pdfClose = document.getElementById('pdfClose');

if (pdfOverlay && pdfFrame) {
  // remember which button opened the PDF so we can go back to it later
  let pdfLastTrigger = null;

  // phones and tablets usually can't show a PDF in a popup, so we open a new tab for them
  function pdfUseNewTab() {
    return window.matchMedia('(max-width:900px)').matches ||
           window.matchMedia('(pointer:coarse)').matches;
  }

  // open the PDF (popup on computer, new tab on phone)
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

  // close the popup and clear the PDF
  function closePdf() {
    pdfOverlay.classList.remove('open');
    document.body.classList.remove('pdf-open');
    pdfFrame.src = 'about:blank';
    if (pdfLastTrigger) pdfLastTrigger.focus();
  }

  // any button with data-pdf="file.pdf" opens that file
  // data-title is the name shown at the top of the popup
  document.querySelectorAll('[data-pdf]').forEach(el => {
    el.addEventListener('click', () =>
      openPdf(el.getAttribute('data-pdf'), el.getAttribute('data-title'), el)
    );
  });

  pdfClose.addEventListener('click', closePdf);

  // click the dark background to close it too
  pdfOverlay.addEventListener('click', (e) => {
    if (e.target === pdfOverlay) closePdf();
  });

  // press Esc to close it
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pdfOverlay.classList.contains('open')) closePdf();
  });
}

// ---------- contact form (sends the message using Formspree) ----------
// this only runs on contact.html because the form is only there
const contactForm = document.getElementById('contactForm');
const formMsg = document.getElementById('formMsg');

if (contactForm && formMsg) {
  contactForm.addEventListener('submit', async (e) => {
    // stop the page from reloading when we press send
    e.preventDefault();

    // disable the button so it can't be clicked many times
    const btn = contactForm.querySelector('.btn-send');
    btn.disabled = true;
    formMsg.style.display = 'none';

    try {
      // send the form data to the link in the form's action
      const res = await fetch(contactForm.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(contactForm)
      });
      // if the server says no, go to the catch part
      if (!res.ok) throw new Error('Request failed');

      // it worked: show green message and clear the form
      formMsg.textContent = "Thanks! Your message was sent. I'll get back to you soon.";
      formMsg.style.color = '#82e0aa';
      contactForm.reset();
    } catch (err) {
      // it failed: show red message
      formMsg.textContent = 'Something went wrong. Please email me directly instead.';
      formMsg.style.color = '#ff8a8a';
    }

    // show the message and turn the button back on
    formMsg.style.display = 'block';
    btn.disabled = false;
  });
}
