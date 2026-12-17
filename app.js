const wheel = document.querySelector('.wheel');
const spinButtons = document.querySelectorAll('[data-spin]');
const winnerModal = document.querySelector('#winner-modal');
const failModal = document.querySelector('#fail-modal');
const result = document.querySelector('#result');
const track = document.querySelector('#carousel-track');
const slides = [...track.children];

let spinLocked = false;
let slideIndex = 0;
let tickerValue = 888889870;

function showModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function hideModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = '';
}


const sound = document.querySelector('.sound');
const effect = document.querySelector('#spinSound');
const fanfare = document.querySelector('#winSound');
let context, beat, enabled;
function setMusic(on) {
  enabled = on;
  sound.textContent = on ? '♫' : '🔇';
  sound.setAttribute('aria-pressed', String(on));
  clearInterval(beat);
  effect.muted = fanfare.muted = !on;
  if (!on || !window.AudioContext) return;
  context ??= new AudioContext();
  context.resume();
  const notes = [50,57,62,65,69,65,62,57,46,53,58,62,65,62,58,53,
                 48,55,60,64,67,64,60,55,45,52,57,61,64,67,64,61];
  let i = 0;
  function playNote() {
    if (document.hidden) return;
    const t = context.currentTime;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = 440 * 2 ** ((notes[i++ % notes.length] - 69) / 12);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.055,t+.02);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.75);
    tone.connect(gain).connect(context.destination);
    tone.start(t);
    tone.stop(t+.8);
  }
  playNote();
  beat = setInterval(playNote, 210);
}
sound.onclick = () => setMusic(!enabled);
function runSpin() {
  if (spinLocked) return;
  if (enabled === undefined) setMusic(true);
  fanfare.pause();
  effect.currentTime = 0;
  effect.play().catch(() => {});
  spinLocked = true;
  spinButtons.forEach((button) => { button.disabled = true; });
  wheel.classList.remove('is-spinning');
  void wheel.offsetWidth;
  wheel.classList.add('is-spinning');

  setTimeout(() => {
    effect.pause();
    fanfare.currentTime = 0;
    fanfare.play().catch(() => {});
    showModal(winnerModal);
    spinLocked = false;
    spinButtons.forEach((button) => { button.disabled = false; });
  }, 2500);
}

spinButtons.forEach((button) => button.addEventListener('click', runSpin));

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', () => {
    hideModal(button.closest('.modal-backdrop'));
  });
});

document.querySelector('#try-again').addEventListener('click', () => {
  hideModal(failModal);
  runSpin();
});

const privacy = document.querySelector('#analytics');
privacy.addEventListener('click', (event) => {
  if (event.target.tagName !== 'BUTTON') return;
  privacy.hidden = true;
  if (event.target.value !== 'yes') return;
  const pixel = window.fbq = window._fbq = function (...args) {
    if (pixel.callMethod) pixel.callMethod(...args);
    else pixel.queue.push(args);
  };
  pixel.queue = [];
  pixel.push = pixel;
  pixel.loaded = true;
  pixel.version = '2.0';
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(script);
  pixel('set', 'autoConfig', false, '1780208513076130');
  pixel('init', '1780208513076130');
  pixel('track', 'PageView');
});

document.querySelector('#claim-button').addEventListener('click', (event) => {
  const go = () => window.location.assign('https://extrabonus88.com/signup?subreferrer=META68');
  if (!window.fbq) return go();
  event.currentTarget.disabled = true;
  const button = event.currentTarget;
  setTimeout(() => { button.disabled = false; go(); }, 10);
  window.fbq('track', 'CompleteRegistration');
});

[winnerModal, failModal].forEach((modal) => {
  modal.addEventListener('click', (event) => {
    if (event.target === modal) hideModal(modal);
  });
});

function renderSlide() {
  track.style.transform = `translateX(-${slideIndex * 100}%)`;
}

document.querySelector('.carousel-control.prev').addEventListener('click', () => {
  slideIndex = (slideIndex - 1 + slides.length) % slides.length;
  renderSlide();
});

document.querySelector('.carousel-control.next').addEventListener('click', () => {
  slideIndex = (slideIndex + 1) % slides.length;
  renderSlide();
});

setInterval(() => {
  slideIndex = (slideIndex + 1) % slides.length;
  renderSlide();
}, 3000);

setInterval(() => {
  tickerValue += 1;
  result.textContent = (tickerValue / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}, 50);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    [winnerModal, failModal].forEach((modal) => {
      if (!modal.hidden) hideModal(modal);
    });
  }
});
