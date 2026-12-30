'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-menu');

  const closeMenu = () => {
    if (!menuButton || !menu) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
  };

  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const opening = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(opening));
      menu.classList.toggle('is-open', opening);
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.navbar')) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const slider = document.querySelector('.slider');
  if (slider) {
    const track = slider.querySelector('.slides');
    const slides = [...slider.querySelectorAll('.slide')];
    const previous = slider.querySelector('.prev-btn');
    const next = slider.querySelector('.next-btn');
    const dotsContainer = document.querySelector('.slider-dots');
    let index = 0;
    let touchStartX = 0;

    const dots = slides.map((slide, slideIndex) => {
      const dot = document.createElement('button');
      dot.className = 'slider-dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show gallery image ${slideIndex + 1}`);
      dot.addEventListener('click', () => show(slideIndex));
      dotsContainer?.append(dot);
      return dot;
    });

    const show = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((slide, slideIndex) => {
        slide.setAttribute('aria-hidden', String(slideIndex !== index));
      });
      dots.forEach((dot, dotIndex) => {
        dot.setAttribute('aria-current', String(dotIndex === index));
      });
    };

    previous?.addEventListener('click', () => show(index - 1));
    next?.addEventListener('click', () => show(index + 1));
    slider.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
    slider.addEventListener('touchstart', (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    slider.addEventListener('touchend', (event) => {
      const distance = touchStartX - event.changedTouches[0].clientX;
      if (Math.abs(distance) > 45) show(distance > 0 ? index + 1 : index - 1);
    }, { passive: true });
    show(0);
  }

  const status = document.querySelector('[data-business-status]');
  if (status) {
    const parts = new Intl.DateTimeFormat('en-ZA', {
      timeZone: 'Africa/Johannesburg',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date());
    const value = (type) => parts.find((part) => part.type === type)?.value;
    const day = value('weekday');
    const minutes = Number(value('hour')) * 60 + Number(value('minute'));
    const weekdayOpen = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day) && minutes >= 480 && minutes < 1020;
    const saturdayOpen = day === 'Sat' && minutes >= 540 && minutes < 780;
    const isOpen = weekdayOpen || saturdayOpen;
    status.classList.toggle('open', isOpen);
    status.classList.toggle('closed', !isOpen);
    status.querySelector('[data-status-text]').textContent = isOpen ? 'Open now' : 'Currently closed';
  }

  const form = document.querySelector('[data-whatsapp-form]');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const message = [
      'Hello White Lily, I would like to request an appointment.',
      `Name: ${data.get('name')}`,
      `Service: ${data.get('service')}`,
      `Duration: ${data.get('duration') || 'Not selected'}`,
      `Preferred date: ${data.get('date') || 'Flexible'}`,
      `Message: ${data.get('message') || 'No additional message'}`
    ].join('\n');
    window.open(`https://wa.me/27795567346?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });

  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
});

// Keep links, form fields, text selection and gallery swipes usable.
const protectedMedia = 'img, .brand, .image-frame, .card-media, .team-photo, .slide, .hero, .page-hero, .section-white';
for (const type of ['contextmenu', 'dragstart']) {
  document.addEventListener(type, event => {
    const target = event.target;
    if (!target.closest(protectedMedia)) return;
    if (target.closest('a:not(.brand), button, input, textarea, select, [contenteditable]')) return;
    if (type === 'contextmenu' && window.getSelection()?.toString()) return;
    event.preventDefault();
  }, true);
}
