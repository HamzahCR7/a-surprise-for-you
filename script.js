/* A Sky Full of Blue — customize photos and music in the configuration below. */
const galleryConfig = [
  { src: 'assets/images/harini-01.jpeg', caption: 'A moment worth keeping', alt: 'Photo 1 from Harini’s birthday album' },
  { src: 'assets/images/harini-02.jpeg', caption: 'One of the good days', alt: 'Photo 2 from Harini’s birthday album' },
  { src: 'assets/images/harini-03.jpeg', caption: 'A thousand little smiles', alt: 'Photo 3 from Harini’s birthday album' },
  { src: 'assets/images/harini-04.jpeg', caption: 'A memory in blue', alt: 'Photo 4 from Harini’s birthday album' },
  { src: 'assets/images/harini-05.jpeg', caption: 'And many more to come', alt: 'Photo 5 from Harini’s birthday album' }
];



const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// A single canvas loop drives the quiet background starfield.
const sky = $('#sky');
const skyCtx = sky.getContext('2d');
let stars = [];
let skyW = 0;
let skyH = 0;
let rafId = 0;
let pageVisible = !document.hidden;
let pointer = { x: 0, y: 0 };
function resizeSky() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
  skyW = window.innerWidth; skyH = window.innerHeight;
  sky.width = Math.round(skyW * dpr); sky.height = Math.round(skyH * dpr);
  sky.style.width = `${skyW}px`; sky.style.height = `${skyH}px`;
  skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(115, Math.floor((skyW * skyH) / 10500));
  stars = Array.from({ length: count }, () => ({ x: Math.random() * skyW, y: Math.random() * skyH, r: Math.random() * 1.25 + .25, a: Math.random() * .62 + .12, speed: Math.random() * .15 + .025, phase: Math.random() * 6.28 }));
}
function drawSky(time = 0) {
  if (!pageVisible || reducedMotion) { rafId = 0; return; }
  skyCtx.clearRect(0, 0, skyW, skyH);
  const driftX = pointer.x * 7, driftY = pointer.y * 7;
  for (const star of stars) {
    const twinkle = .72 + Math.sin(time * .0008 + star.phase) * .28;
    skyCtx.beginPath(); skyCtx.arc(star.x - driftX * star.r, star.y - driftY * star.r, star.r, 0, Math.PI * 2);
    skyCtx.fillStyle = `rgba(177,224,255,${star.a * twinkle})`; skyCtx.fill();
  }
  rafId = requestAnimationFrame(drawSky);
}
function startSky() { if (pageVisible && !reducedMotion && !rafId) rafId = requestAnimationFrame(drawSky); }
resizeSky(); startSky();
window.addEventListener('resize', resizeSky, { passive: true });
window.addEventListener('pointermove', (event) => { pointer.x = (event.clientX / window.innerWidth - .5) * 2; pointer.y = (event.clientY / window.innerHeight - .5) * 2; }, { passive: true });
document.addEventListener('visibilitychange', () => { pageVisible = !document.hidden; if (pageVisible) startSky(); else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } });

// The experience is a set of full-screen chapters; no document scrolling.
const chapters = ['opening', 'birthday', 'wishes', 'three-wishes', 'gallery', 'surprise', 'finale', 'creator'];
let activeChapter = 0;
function showChapter(index, direction = 1) {
  const next = Math.max(0, Math.min(chapters.length - 1, index));
  if (!$(`#${chapters[next]}`)) {
    console.error(`Birthday scene is missing: ${chapters[next]}`);
    return;
  }
  const previousIndex = activeChapter;
  const previousPanel = $(`#${chapters[activeChapter]}`);
  const nextPanel = $(`#${chapters[next]}`);
  previousPanel?.classList.remove('active', 'enter-from-left', 'enter-from-right');
  activeChapter = next;
  nextPanel?.classList.remove('enter-from-left', 'enter-from-right');
  nextPanel?.classList.add('active', direction < 0 ? 'enter-from-left' : 'enter-from-right');
  $$('[data-reveal]', nextPanel).forEach((element, i) => {
    element.classList.remove('in-view');
    requestAnimationFrame(() => setTimeout(() => element.classList.add('in-view'), reducedMotion ? 0 : i * 75));
  });
  document.dispatchEvent(new CustomEvent('chapterchange', { detail: { index: next, id: chapters[next], previous: previousIndex } }));
}
document.addEventListener('keydown', (event) => {
  if (!lightbox?.hidden || event.target.matches('input,button,a')) return;
  if (event.key === 'ArrowRight' && activeChapter < chapters.length - 1) showChapter(activeChapter + 1, 1);
  if (event.key === 'ArrowLeft' && activeChapter > 0) showChapter(activeChapter - 1, -1);
});
showChapter(0);

// Let the name respond softly to pointer position on larger screens.
const nameLockup = $('.name-lockup');
if (nameLockup && !reducedMotion && matchMedia('(pointer:fine)').matches) {
  nameLockup.addEventListener('pointermove', (event) => {
    const rect = nameLockup.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    nameLockup.style.setProperty('--name-tilt-x', `${x * 7}deg`);
    nameLockup.style.setProperty('--name-tilt-y', `${-y * 4}deg`);
  });
  nameLockup.addEventListener('pointerleave', () => {
    nameLockup.style.setProperty('--name-tilt-x', '0deg');
    nameLockup.style.setProperty('--name-tilt-y', '0deg');
  });
}

// Opening burst and an optional, user-enabled tiny chime.
let soundEnabled = false;
let audioContext;
let musicTimer = 0;
let musicGain = null;
function startGeneratedBirthdayMusic() {
  if (musicGain) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === 'suspended') audioContext.resume();
  musicGain = audioContext.createGain();
  musicGain.gain.setValueAtTime(.0001, audioContext.currentTime);
  musicGain.gain.exponentialRampToValueAtTime(.12, audioContext.currentTime + 1.2);
  musicGain.connect(audioContext.destination);
  const beat = 60 / 84;
  const chords = [[261.63,329.63,392],[196,246.94,293.66],[220,261.63,329.63],[174.61,220,261.63]];
  const melody = [392,392,440,392,523.25,493.88,392,392,440,392,587.33,523.25,392,392,783.99,659.25,523.25,493.88,440,698.46,698.46,659.25,523.25,587.33,523.25];
  const playPhrase = () => {
    if (!soundEnabled || !audioContext || !musicGain) return;
    const start = audioContext.currentTime + .08;
    chords.forEach((chord, bar) => chord.forEach((frequency) => {
      const osc = audioContext.createOscillator(); const gain = audioContext.createGain();
      osc.type = 'sine'; osc.frequency.value = frequency / 2;
      gain.gain.setValueAtTime(.0001, start + bar * beat * 4);
      gain.gain.linearRampToValueAtTime(.018, start + bar * beat * 4 + .45);
      gain.gain.setValueAtTime(.014, start + bar * beat * 4 + beat * 3.2);
      gain.gain.linearRampToValueAtTime(.0001, start + bar * beat * 4 + beat * 4);
      osc.connect(gain); gain.connect(musicGain);
      osc.start(start + bar * beat * 4); osc.stop(start + bar * beat * 4 + beat * 4 + .05);
    }));
    melody.forEach((frequency, index) => {
      const osc = audioContext.createOscillator(); const gain = audioContext.createGain();
      const at = start + index * beat * .67;
      osc.type = 'triangle'; osc.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(.0001, at); gain.gain.linearRampToValueAtTime(.09, at + .035);
      gain.gain.exponentialRampToValueAtTime(.0001, at + beat * .58);
      osc.connect(gain); gain.connect(musicGain); osc.start(at); osc.stop(at + beat * .62);
    });
    musicTimer = window.setTimeout(playPhrase, 4 * beat * 4 * 1000);
  };
  playPhrase();
}
function stopGeneratedBirthdayMusic() {
  window.clearTimeout(musicTimer); musicTimer = 0;
  if (musicGain && audioContext) {
    musicGain.gain.cancelScheduledValues(audioContext.currentTime);
    musicGain.gain.setTargetAtTime(.0001, audioContext.currentTime, .18);
    musicGain = null;
  }
}
const backgroundMusic = $('#backgroundMusic');
backgroundMusic.volume = .8;
function reflectMusicState(enabled, label = enabled ? 'Music on' : 'Music off') {
  soundEnabled = enabled;
  const button = $('#soundToggle');
  button.querySelector('.sound-state').textContent = label;
  button.setAttribute('aria-label', enabled ? 'Turn birthday music off' : 'Play birthday music');
  button.title = enabled ? 'Birthday music: on' : 'Birthday music: off';
}
async function startMusicFromLanding(fromGesture = false) {
  if (soundEnabled) return;
  if (fromGesture) backgroundMusic.currentTime = 0;
  try {
    await backgroundMusic.play();
    reflectMusicState(true);
  } catch (_) {
    if (!fromGesture) return; // Browsers commonly block sound until the visitor interacts.
    try {
      reflectMusicState(true);
      startGeneratedBirthdayMusic();
    } catch (_) {
      reflectMusicState(false, 'Audio unavailable');
    }
  }
}
// Try sound on arrival; if autoplay is blocked, begin at the first user gesture.
startMusicFromLanding();
document.addEventListener('pointerdown', (event) => {
  if (event.target instanceof Element && event.target.closest('#soundToggle')) return;
  startMusicFromLanding(true);
}, { once: true, capture: true });
document.addEventListener('keydown', (event) => {
  if (event.target instanceof Element && event.target.closest('#soundToggle')) return;
  startMusicFromLanding(true);
}, { once: true, capture: true });
backgroundMusic.addEventListener('error', () => {
  if (!soundEnabled) return;
  try {
    startGeneratedBirthdayMusic();
    $('#soundToggle .sound-state').textContent = 'Music on';
    $('#soundToggle').title = 'Birthday instrumental: on';
  } catch (_) {
    soundEnabled = false;
    $('#soundToggle .sound-state').textContent = 'Audio unavailable';
    $('#soundToggle').title = 'The audio file could not be played';
  }
});
$('#soundToggle').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  if (soundEnabled) {
    reflectMusicState(false);
    backgroundMusic.pause();
    stopGeneratedBirthdayMusic();
    return;
  }
  button.querySelector('.sound-state').textContent = 'Loading…';
  await startMusicFromLanding(true);
  if (soundEnabled) playChime();
});
// One-time opening ritual: candle taps → cake cut → curtain opens → wishes rise.
let openingStep = 'candles';
const countdownNumber = $('#countdownNumber');
const birthdayCake = $('#birthdayCake');
birthdayCake.hidden = true;
$('.blow-prompt').hidden = true;
$('#blowHint').hidden = true;
let countdown = 5;
const countdownTimer = setInterval(() => {
  countdown -= 1;
  if (countdown > 0) {
    countdownNumber.textContent = String(countdown);
    countdownNumber.classList.remove('countdown-tick');
    void countdownNumber.offsetWidth;
    countdownNumber.classList.add('countdown-tick');
    return;
  }
  clearInterval(countdownTimer);
  $('#wishCountdown').classList.add('countdown-finished');
  setTimeout(() => {
    $('#wishCountdown').hidden = true;
    birthdayCake.hidden = false;
    $('.blow-prompt').hidden = false;
    $('#blowHint').hidden = false;
  }, 500);
}, 1000);
let candlesOut = 0;
let curtainOpened = false;
let knifePositioned = false;
let knifeDrag = null;
let ignoreNextKnifeClick = false;
$('#birthdayCake').addEventListener('click', (event) => {
  if (openingStep !== 'candles') {
    return;
  }
  const candle = event.target.closest('.candle');
  if (!candle || candle.classList.contains('is-out')) return;
  candle.classList.add('is-out');
  candlesOut += 1;
  playChime();
  if (candlesOut === 3) {
    openingStep = 'cut';
    $('.blow-prompt').innerHTML = 'Wish made.<br><em>Drag the knife to cut the cake.</em>';
    $('#blowHint').textContent = 'Start anywhere on the knife and drag; it will cut straight through the center.';
    $('#cakeKnife').hidden = false;
    $('#birthdayCake').setAttribute('aria-label', 'Cake ready to be cut with the knife');
    burst();
  } else {
    $('#blowHint').textContent = `${3 - candlesOut} more candle${candlesOut === 2 ? '' : 's'} to go.`;
  }
});
const cakeKnife = $('#cakeKnife');
const darkroom = $('#darkroom');
function moveKnifeCenter(clientX, clientY) {
  const stageRect = darkroom.getBoundingClientRect();
  cakeKnife.style.left = `${clientX - stageRect.left - cakeKnife.offsetWidth / 2}px`;
  cakeKnife.style.top = `${clientY - stageRect.top - cakeKnife.offsetHeight / 2}px`;
}
function snapKnifeToCakeTop() {
  const cakeRect = $('#birthdayCake').getBoundingClientRect();
  moveKnifeCenter(cakeRect.left + cakeRect.width / 2, cakeRect.top + cakeRect.height * .34);
  cakeKnife.classList.add('knife-positioned');
  knifePositioned = true;
}
cakeKnife.addEventListener('pointerdown', (event) => {
  if (openingStep !== 'cut' || cakeKnife.disabled) return;
  event.preventDefault();
  cakeKnife.setPointerCapture(event.pointerId);
  cakeKnife.classList.add('is-dragging');
  knifeDrag = { startX: event.clientX, startY: event.clientY, distance: 0 };
});
cakeKnife.addEventListener('pointermove', (event) => {
  if (!knifeDrag) return;
  const dx = event.clientX - knifeDrag.startX;
  const dy = event.clientY - knifeDrag.startY;
  knifeDrag.distance = Math.max(knifeDrag.distance, Math.hypot(dx, dy));
  moveKnifeCenter(event.clientX, event.clientY);
});
cakeKnife.addEventListener('pointerup', (event) => {
  if (!knifeDrag) return;
  const drag = knifeDrag; knifeDrag = null; cakeKnife.classList.remove('is-dragging');
  if (drag.distance < 8) { $('#blowHint').textContent = 'Drag the knife across the cake to cut it.'; return; }
  cutCake();
});
cakeKnife.addEventListener('pointercancel', () => { knifeDrag = null; cakeKnife.classList.remove('is-dragging'); });
$('#birthdayCake').addEventListener('pointerdown', (event) => {
  if (openingStep !== 'cut' || cakeKnife.disabled) return;
  event.preventDefault();
  $('#birthdayCake').setPointerCapture(event.pointerId);
  $('#birthdayCake').classList.add('is-dragging');
  knifeDrag = { startX: event.clientX, startY: event.clientY, distance: 0, fromCake: true };
});
$('#birthdayCake').addEventListener('pointermove', (event) => {
  if (!knifeDrag?.fromCake) return;
  knifeDrag.distance = Math.max(knifeDrag.distance, Math.hypot(event.clientX - knifeDrag.startX, event.clientY - knifeDrag.startY));
});
$('#birthdayCake').addEventListener('pointerup', () => {
  if (!knifeDrag?.fromCake) return;
  const drag = knifeDrag; knifeDrag = null; $('#birthdayCake').classList.remove('is-dragging');
  if (drag.distance >= 8) cutCake();
});
$('#birthdayCake').addEventListener('pointercancel', () => { knifeDrag = null; $('#birthdayCake').classList.remove('is-dragging'); });
cakeKnife.addEventListener('click', () => {
  if (ignoreNextKnifeClick) { ignoreNextKnifeClick = false; return; }
  if (openingStep === 'cut') cutCake();
});
cakeKnife.addEventListener('keydown', (event) => {
  if (openingStep !== 'cut' || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  cutCake();
});
function cutCake() {
  if (openingStep !== 'cut') return;
  openingStep = 'curtain';
  if (!cakeKnife.classList.contains('knife-positioned')) snapKnifeToCakeTop();
  const cakeRect = $('#birthdayCake').getBoundingClientRect();
  $('#cakeKnife').classList.add('is-cutting');
  const knifeStartLeft = Number.parseFloat(cakeKnife.style.left) || 0;
  const knifeStartTop = Number.parseFloat(cakeKnife.style.top) || 0;
  cakeKnife.style.animation = 'none';
  cakeKnife.animate([
    { left: `${knifeStartLeft - 34}px`, top: `${knifeStartTop - 12}px`, transform: 'rotate(-66deg) scale(.94)', opacity: 1, offset: 0 },
    { left: `${knifeStartLeft + 12}px`, top: `${knifeStartTop + 46}px`, transform: 'rotate(-66deg) scale(1)', opacity: 1, offset: .42 },
    { left: `${knifeStartLeft + 92}px`, top: `${knifeStartTop + 132}px`, transform: 'rotate(-66deg) scale(.96)', opacity: .2, offset: 1 }
  ], { duration: 1150, easing: 'cubic-bezier(.22,.72,.18,1)', fill: 'forwards' });
  $('#cakeKnife').disabled = true;
  $('.blow-prompt').hidden = true;
  $('#blowHint').hidden = true;
  $('#birthdayCake').classList.add('cake-is-cut');
  $('#darkroom').classList.add('cake-cutting');
  burst(); playChime();
  for (let i = 0; i < 18; i++) {
    const crumb = document.createElement('i');
    crumb.className = 'cake-cut-crumb';
    crumb.style.setProperty('--crumb-x', `${(Math.random() - .5) * Math.min(cakeRect.width * .65, 260)}px`);
    crumb.style.setProperty('--crumb-y', `${-24 - Math.random() * 100}px`);
    crumb.style.left = `${cakeRect.left + cakeRect.width / 2}px`;
    crumb.style.top = `${cakeRect.top + cakeRect.height * .48}px`;
    $('#darkroom').append(crumb);
    setTimeout(() => crumb.remove(), 1100);
  }
  setTimeout(() => {
    $('#birthdayCake').hidden = true;
    $('#cakeKnife').hidden = true;
    $('#curtainScene').hidden = false;
  }, 3500);
}
$('#curtainButton').addEventListener('click', () => {
  if (curtainOpened || openingStep !== 'curtain') return;
  curtainOpened = true;
  openingStep = 'wishes';
  $('#curtainButton').classList.add('is-open');
  $('#curtainButton').disabled = true;
  $('#curtainInstruction').hidden = true;
  $('#curtainWishes').hidden = false;
  burst(); playChime();
  $$('.wish-balloon').forEach((balloon, index) => setTimeout(() => balloon.classList.add('balloon-risen'), 160 + index * 230));
});
let poppedWishes = new Set();
$$('.wish-balloon').forEach((balloon) => balloon.addEventListener('click', () => {
  if (balloon.classList.contains('popped')) return;
  balloon.classList.add('popped');
  balloon.disabled = true;
  const wish = $('.wish-inside', balloon);
  wish.hidden = false;
  poppedWishes.add(Number(balloon.dataset.wish));
  const spark = document.createElement('span'); spark.className = 'wish-pop-spark'; spark.textContent = '✦'; balloon.append(spark);
  setTimeout(() => spark.remove(), 900);
  playChime();
  if (poppedWishes.size === 3) {
    $('#balloonInstruction').textContent = 'Three little wishes, all yours.';
    $('#curtainContinue').hidden = false;
  } else {
    $('#balloonInstruction').textContent = `${3 - poppedWishes.size} more balloon${poppedWishes.size === 2 ? '' : 's'} to pop.`;
  }
}));
$('#curtainContinue').addEventListener('click', () => {
  if (!curtainOpened) return;
  // The curtain opens once; subsequent navigation never repeats this ritual.
  $('#darkroom').classList.add('is-gone');
  document.body.classList.remove('pre-birthday'); document.body.classList.add('celebration-lit');
  burst(); playChime();
  document.dispatchEvent(new CustomEvent('birthday-blown'));
  showChapter(1);
  setTimeout(() => { $('#darkroom').hidden = true; }, 1500);
});
function playChime() {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator(); const gain = audioContext.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(660, audioContext.currentTime); oscillator.frequency.exponentialRampToValueAtTime(990, audioContext.currentTime + .22);
    gain.gain.setValueAtTime(.0001, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.045, audioContext.currentTime + .02); gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .55);
    oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + .56);
  } catch (_) { /* Audio is purely optional. */ }
}
function burst() { const overlay = $('#burstOverlay'); overlay.classList.remove('active'); void overlay.offsetWidth; overlay.classList.add('active'); }
$('#enterExperience').addEventListener('click', () => { burst(); playChime(); document.body.classList.add('entered'); showChapter(1); });

// Guided navigation gives every chapter a clear tap target on mobile.
const journeyTargets = { wishes: 2, threeWishes: 3, gallery: 4, surprise: 5, finale: 6 };
$$('[data-next]').forEach((button) => button.addEventListener('click', () => showChapter(journeyTargets[button.dataset.next])));
$('#finaleNext').addEventListener('click', () => showChapter(8));

// Small wish cards tilt toward the pointer without changing their layout.
if (!reducedMotion && matchMedia('(pointer:fine)').matches) {
  $$('.tilt-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect(); const x = (event.clientX - box.left) / box.width - .5; const y = (event.clientY - box.top) / box.height - .5;
      card.style.transform = `perspective(850px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    card.addEventListener('blur', () => { card.style.transform = ''; });
  });
}

// Photo album with themed local placeholders and accessible lightbox controls.
const galleryGrid = $('#galleryGrid');
const photoNodes = [];
galleryConfig.forEach((photo, index) => {
  const figure = document.createElement('figure'); figure.className = 'photo-card'; figure.tabIndex = 0; figure.setAttribute('role', 'button'); figure.setAttribute('aria-label', `${photo.caption}, open photo`); figure.dataset.index = String(index);
  figure.innerHTML = `<div class="photo-placeholder" aria-hidden="true"><span>✧</span><small>YOUR MOMENT HERE</small></div><img alt=""><figcaption></figcaption>`;
  const img = $('img', figure); img.alt = photo.alt; $('figcaption', figure).textContent = photo.caption;
  img.addEventListener('load', () => { if (img.naturalWidth) $('.photo-placeholder', figure).hidden = true; });
  img.addEventListener('error', () => { img.hidden = true; $('.photo-placeholder', figure).hidden = false; });
  img.src = photo.src;
  const open = () => openLightbox(index);
  figure.addEventListener('click', open); figure.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
  galleryGrid.append(figure); photoNodes.push(figure);
});
const lightbox = $('#lightbox'); let currentPhoto = 0; let touchStartX = 0;
function openLightbox(index) { currentPhoto = (index + galleryConfig.length) % galleryConfig.length; updateLightbox(); lightbox.hidden = false; document.body.classList.add('lightbox-open'); $('#lightboxClose').focus(); }
function closeLightbox() { lightbox.hidden = true; document.body.classList.remove('lightbox-open'); photoNodes[currentPhoto]?.focus(); }
function updateLightbox() {
  const photo = galleryConfig[currentPhoto]; const img = $('#lightboxImage'); img.hidden = false; img.src = photo.src; img.alt = photo.alt;
  img.onerror = () => { img.hidden = true; };
  $('#lightboxCaption').textContent = photo.caption; $('#lightboxCount').textContent = `${String(currentPhoto + 1).padStart(2, '0')} / ${String(galleryConfig.length).padStart(2, '0')}`;
}
function moveLightbox(direction) { currentPhoto = (currentPhoto + direction + galleryConfig.length) % galleryConfig.length; updateLightbox(); }
$('#lightboxClose').addEventListener('click', closeLightbox); $('#lightboxPrev').addEventListener('click', () => moveLightbox(-1)); $('#lightboxNext').addEventListener('click', () => moveLightbox(1));
lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
lightbox.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', (event) => { const delta = event.changedTouches[0].clientX - touchStartX; if (Math.abs(delta) > 55) moveLightbox(delta > 0 ? -1 : 1); }, { passive: true });
document.addEventListener('keydown', (event) => {
  if (lightbox.hidden) return;
  if (event.key === 'Escape') closeLightbox(); if (event.key === 'ArrowLeft') moveLightbox(-1); if (event.key === 'ArrowRight') moveLightbox(1);
});

// Gift reveal; particle burst stays inside one short-lived canvas overlay.
let giftOpened = false;
$('#giftButton').addEventListener('click', () => {
  if (giftOpened) return; giftOpened = true; const button = $('#giftButton'); button.classList.add('is-open'); $('#giftMessage').hidden = false; $('#giftPrompt').textContent = 'A little something, just for you.'; burst(); playChime();
  for (let i = 0; i < 28; i += 1) {
    const particle = document.createElement('span'); particle.className = 'gift-particle'; particle.textContent = i % 3 ? '✦' : '·'; particle.style.left = `${35 + Math.random() * 30}%`; particle.style.top = `${100 + Math.random() * 15}px`; particle.style.setProperty('--dx', `${(Math.random() - .5) * 340}px`); particle.style.setProperty('--dy', `${-120 - Math.random() * 270}px`); button.append(particle); setTimeout(() => particle.remove(), 1500);
  }
});

// Grand finale fireworks run only while visible and are stopped on page hide.
const fireworksCanvas = $('#fireworks'); const fireCtx = fireworksCanvas.getContext('2d'); let fireW = 0; let fireH = 0; let fireworks = []; let fireLoop = 0; let finaleVisible = false;
function resizeFireworks() { const dpr = Math.min(window.devicePixelRatio || 1, 1.5); const rect = fireworksCanvas.getBoundingClientRect(); fireW = rect.width; fireH = rect.height; fireworksCanvas.width = Math.round(fireW * dpr); fireworksCanvas.height = Math.round(fireH * dpr); fireCtx.setTransform(dpr, 0, 0, dpr, 0, 0); }
function makeFirework() {
  const x = Math.random() * fireW, y = fireH * (.18 + Math.random() * .42), color = ['117,230,255', '54,139,255', '185,229,255', '90,165,255'][Math.floor(Math.random() * 4)];
  for (let i = 0; i < 38; i += 1) { const angle = Math.random() * Math.PI * 2; const speed = 1 + Math.random() * 2.8; fireworks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, decay: .008 + Math.random() * .014, color, size: Math.random() * 2 + .5 }); }
}
let fireTick = 0;
function drawFireworks() {
  if (!pageVisible || !finaleVisible || reducedMotion) { fireLoop = 0; return; }
  fireCtx.fillStyle = 'rgba(6,20,46,.18)'; fireCtx.fillRect(0, 0, fireW, fireH);
  fireTick += 1; if (fireTick % 44 === 0 && fireworks.length < 220) makeFirework();
  fireworks = fireworks.filter((p) => p.life > 0);
  fireworks.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .012; p.life -= p.decay; fireCtx.beginPath(); fireCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2); fireCtx.fillStyle = `rgba(${p.color},${Math.max(0, p.life)})`; fireCtx.shadowBlur = 11; fireCtx.shadowColor = `rgba(${p.color},.8)`; fireCtx.fill(); }); fireCtx.shadowBlur = 0;
  fireLoop = requestAnimationFrame(drawFireworks);
}
const finaleObserver = new IntersectionObserver((entries) => {
  finaleVisible = entries.some((entry) => entry.isIntersecting);
  if (finaleVisible) { resizeFireworks(); if (pageVisible && !reducedMotion && !fireLoop) fireLoop = requestAnimationFrame(drawFireworks); }
  else { if (fireLoop) cancelAnimationFrame(fireLoop); fireLoop = 0; fireCtx.clearRect(0, 0, fireW, fireH); }
}, { threshold: .12 });
finaleObserver.observe($('#finale')); window.addEventListener('resize', () => { if (finaleVisible) resizeFireworks(); }, { passive: true });
document.addEventListener('visibilitychange', () => { pageVisible = !document.hidden; if (pageVisible) { startSky(); if (finaleVisible && !reducedMotion && !fireLoop) fireLoop = requestAnimationFrame(drawFireworks); } else { if (rafId) cancelAnimationFrame(rafId); rafId = 0; if (fireLoop) cancelAnimationFrame(fireLoop); fireLoop = 0; } });

$('#continueClosing').addEventListener('click', () => showChapter(8));
$('#replayButton').addEventListener('click', () => {
  giftOpened = false; $('#giftButton').classList.remove('is-open'); $('#giftMessage').hidden = true; $('#giftPrompt').textContent = 'Tap the gift to unwrap your surprise'; fireworks = []; fireTick = 0; fireCtx.clearRect(0, 0, fireW, fireH); document.body.classList.remove('entered'); burst(); showChapter(0, -1);
});

// Tiny injected particle rules keep the effect reusable and self-cleaning.
const particleStyle = document.createElement('style');
particleStyle.textContent = '.gift-particle{position:absolute;z-index:5;pointer-events:none;color:#a8ecff;text-shadow:0 0 12px #57baff;font-size:15px;animation:gift-fly 1.3s ease-out forwards}@keyframes gift-fly{to{transform:translate(var(--dx),var(--dy)) scale(.2) rotate(100deg);opacity:0}}';
document.head.append(particleStyle);
