const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-nav');
const mobile = window.matchMedia('(max-width: 48rem)');

function setMenuOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

menu.addEventListener('click', () => {
  setMenuOpen(menu.getAttribute('aria-expanded') === 'false');
});

nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});

document.querySelector('.site-header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menu.focus();
  }
});

mobile.addEventListener('change', () => setMenuOpen(false));
menu.hidden = false;

const form = document.getElementById('event-form');
if (form) {
  const shoot = document.getElementById('event-type');
  for (const link of document.querySelectorAll('[data-event]')) {
    link.addEventListener('click', () => {
      shoot.value = link.dataset.event;
    });
  }

  form.addEventListener('submit', () => {
    const details = [
      ['Type of shoot', shoot.value],
      ['Date', document.getElementById('event-date').value],
      ['Venue or locality', document.getElementById('venue').value.trim()],
      ['Details', document.getElementById('notes').value.trim()],
    ];
    const lines = details.filter(([, value]) => value).map(([label, value]) => label + ': ' + value);
    document.getElementById('whatsapp-message').value = [
      'Hello Twinkle Momentz, I’d like to enquire about photography.',
      '',
      ...lines,
    ].join('\n');
  });
  form.hidden = false;
}

const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');
const heroVideo = document.querySelector('.hero-media video');

if (heroVideo) {
  const videoButton = document.querySelector('.hero-video-toggle');

  function updateVideoButton(playing) {
    videoButton.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    videoButton.toggleAttribute('data-playing', playing);
  }

  function playHeroVideo() {
    if (!heroVideo.hasAttribute('src')) {
      heroVideo.src = mobile.matches ? heroVideo.dataset.srcMobile : heroVideo.dataset.src;
    }
    heroVideo.muted = true;
    heroVideo.play().catch(() => updateVideoButton(!heroVideo.paused));
  }

  videoButton.hidden = false;
  videoButton.addEventListener('click', () => {
    if (heroVideo.paused) playHeroVideo();
    else heroVideo.pause();
  });
  heroVideo.addEventListener('playing', () => {
    heroVideo.hidden = false;
    updateVideoButton(true);
  });
  heroVideo.addEventListener('pause', () => updateVideoButton(false));
  heroVideo.addEventListener('error', () => {
    heroVideo.hidden = true;
    videoButton.hidden = true;
  });
  motionAllowed.addEventListener('change', event => {
    if (!event.matches) {
      heroVideo.pause();
      heroVideo.hidden = true;
    }
  });

  if (motionAllowed.matches && !navigator.connection?.saveData) {
    const startBackground = () => {
      if (motionAllowed.matches && !heroVideo.hasAttribute('src')) playHeroVideo();
    };
    if (document.readyState === 'complete') startBackground();
    else window.addEventListener('load', startBackground, { once: true });
  }
}

if (motionAllowed.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      reveal.unobserve(entry.target);
    }
  }, {threshold: 0.12});
  for (const element of document.querySelectorAll('[data-reveal]')) reveal.observe(element);
}
