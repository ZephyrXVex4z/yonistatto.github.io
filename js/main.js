import { tilt } from './effects/tilt.js';
import { proximity } from './effects/proximity.js';
import { initRipple } from './effects/ripple.js';
import { initPress } from './effects/press.js';
import { expandable } from './effects/expand.js';
import { touchTilt } from './effects/touch-tilt.js';
import { spotlight } from './effects/spotlight.js';
import { swipeDeck } from './effects/swipe.js';
import { carousel } from './effects/carousel.js';
import { touchField } from './effects/touch-field.js';
import { flip } from './effects/flip.js';
import { dynamicLight } from './effects/light.js';
import { $, $$ } from './core/dom.js';

/* ---------- global delegated effects ---------- */
initRipple();
initPress();

/* ---------- nav: scrolled state ---------- */
const navEl = $('#nav');
if (navEl) {
  const onScroll = () => navEl.classList.toggle('is-scrolled', window.scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- hero: CU·05 spotlight + TC·08 ambient touch field ---------- */
const heroEl = $('.hero');
let heroSpotlight = null;
if (heroEl) heroSpotlight = spotlight(heroEl, { idle: true });
const heroField = $('#hero-field');
if (heroField) touchField(heroField, { surface: heroEl || heroField, radius: 110 });

/* ---------- hero floating glyphs: CD·11 dynamic lighting, shared spotlight source ---------- */
if (heroEl && heroSpotlight) dynamicLight(heroEl, { items: '.hero__float.lit', source: heroSpotlight });

/* ---------- about: ID card drag-tilt (TC·04) ---------- */
const idStage = $('#idcard-stage');
const idCard = $('#idcard');
if (idStage && idCard) touchTilt(idStage, idCard, { max: 16 });

/* ---------- portfolio: tilt on each card (CD·01 + CD·07 depth) ---------- */
$$('.pcard').forEach((card) => tilt(card, { max: 9, scale: 1.03 }));

/* ---------- portfolio: TC·05 swipe deck "vista rápida" ---------- */
const swipeStack = $('#swipe-stack');
if (swipeStack) {
  const deck = swipeDeck(swipeStack, {});
  $('#swipe-next')?.addEventListener('click', () => deck.next());
  $('#swipe-prev')?.addEventListener('click', () => deck.prev());
}

/* ---------- proceso: TC·06 inertial carousel (mobile) ---------- */
const procVp = $('#process-car-vp');
if (procVp) {
  carousel(procVp, {
    track: $('#process-car-track'),
    prev: $('#process-car-prev'),
    next: $('#process-car-next'),
    dots: $('#process-car-dots'),
  });
}

/* ---------- estilos: CD·08 flip + proximity glow ---------- */
$$('.flip-card').forEach((card) => flip(card));
const stylesList = $('.styles-list');
if (stylesList) proximity(stylesList, $$('.style-row', stylesList), { radius: 220 });
const socialsList = $('.socials');
if (socialsList) proximity(socialsList, $$('.social', socialsList), { radius: 200 });

/* ---------- mobile nav ---------- */
const navToggle = $('.nav__toggle');
const navMobile = $('.nav__mobile');
if (navToggle && navMobile) {
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
    navMobile.classList.toggle('is-open', !open);
    document.documentElement.style.overflow = !open ? 'hidden' : '';
  });
  $$('a', navMobile).forEach((a) => a.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', 'false');
    navMobile.classList.remove('is-open');
    document.documentElement.style.overflow = '';
  }));
}

/* ---------- portfolio filter ---------- */
const filters = $$('.filter');
const cards = $$('.pcard');
filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    filters.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    btn.setAttribute('aria-pressed', 'true');
    const cat = btn.dataset.filter;
    cards.forEach((c) => {
      const match = cat === 'all' || c.dataset.style === cat;
      c.style.display = match ? '' : 'none';
    });
  });
});

/* ---------- lightbox (expandable FLIP) ---------- */
const panel = $('#lightbox');
const backdrop = $('#lightbox-backdrop');
let lightboxApi = null;
if (panel && backdrop) {
  lightboxApi = expandable(panel, {
    backdrop,
    onOpen(card) {
      const img = card.querySelector('img');
      const tag = card.querySelector('.pcard__tag');
      $('#lightbox-img').src = img.src;
      $('#lightbox-img').alt = img.alt;
      $('#lightbox-tag').textContent = tag ? tag.textContent : '';
    },
  });
  cards.forEach((card) => {
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-expanded', 'false');
    const open = () => lightboxApi.show(card);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  $('#lightbox-close')?.addEventListener('click', () => lightboxApi.hide());
}

/* ---------- booking form validation ---------- */
const form = $('#booking-form');
if (form) {
  const status = $('#form-status', form);
  const validators = {
    name: (v) => v.trim().length >= 2 || 'Escribe tu nombre completo.',
    contact: (v) => v.trim().length >= 5 || 'Escribe un correo o teléfono válido.',
    placement: (v) => v.trim().length >= 2 || 'Indica la ubicación en el cuerpo.',
    size: (v) => v.trim().length > 0 || 'Selecciona un tamaño aproximado.',
    idea: (v) => v.trim().length >= 10 || 'Cuéntanos un poco más de tu idea (mín. 10 caracteres).',
  };
  function validateField(el) {
    const rule = validators[el.name];
    if (!rule) return true;
    const result = rule(el.value);
    const field = el.closest('.field');
    const errorEl = field.querySelector('.field-error');
    if (result === true) {
      field.classList.remove('has-error');
      return true;
    }
    field.classList.add('has-error');
    if (errorEl) errorEl.textContent = result;
    return false;
  }
  $$('input, select, textarea', form).forEach((el) => {
    el.addEventListener('blur', () => validateField(el));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = $$('input[name], select[name], textarea[name]', form);
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      status.dataset.state = 'error';
      status.textContent = 'Revisa los campos marcados antes de enviar.';
      form.querySelector('.has-error input, .has-error select, .has-error textarea')?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const lines = [
      `Hola Yosef, quiero agendar una cita.`,
      `Nombre: ${data.name}`,
      `Contacto: ${data.contact}`,
      `Ubicación en el cuerpo: ${data.placement}`,
      `Tamaño aproximado: ${data.size}`,
      `Idea: ${data.idea}`,
    ];
    const waUrl = `https://wa.me/0000000000?text=${encodeURIComponent(lines.join('\n'))}`;
    status.dataset.state = 'success';
    status.innerHTML = `Listo. <a href="${waUrl}" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline;">Enviar por WhatsApp</a> para confirmar tu cita.`;
    form.reset();
  });
}

/* ---------- footer year ---------- */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
