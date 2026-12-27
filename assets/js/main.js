/* ConicUI — landing page interactions */
(() => {
  'use strict';

  /* ---------- Header scroll state + mobile menu ---------- */
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }));

  /* ---------- Interactive product preview tabs ---------- */
  const tabs = Array.from(document.querySelectorAll('.preview-tab'));
  const panels = Array.from(document.querySelectorAll('.app-panel'));
  const breadcrumbs = {
    dashboard: 'Overview',
    content: 'Content Studio',
    pricelists: 'Price Lists',
    sales: 'Sales'
  };
  const sidebarLabels = {
    dashboard: 'Overview',
    content: 'Content Studio',
    pricelists: 'Price Lists',
    sales: 'Sales'
  };
  const breadcrumb = document.getElementById('appBreadcrumb');
  const navItems = Array.from(document.querySelectorAll('.app-nav-item'));

  function selectPanel(key) {
    tabs.forEach(tab => {
      const active = tab.dataset.panel === key;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    panels.forEach(panel => panel.classList.toggle('active', panel.dataset.panel === key));
    breadcrumb.textContent = breadcrumbs[key] || 'Overview';
    navItems.forEach(item => item.classList.toggle('active', item.textContent === sidebarLabels[key]));
  }

  tabs.forEach(tab => tab.addEventListener('click', () => selectPanel(tab.dataset.panel)));

  /* ---------- Content Studio demo button ---------- */
  const generateBtn = document.getElementById('generateDemoBtn');
  const calendar = document.getElementById('demoCalendar');
  let generated = false;
  generateBtn.addEventListener('click', () => {
    generated = !generated;
    generateBtn.textContent = generated ? 'Plan ready ✓' : 'Generate 7 day plan';
    calendar.querySelectorAll('.cal-day').forEach((day, i) => {
      day.style.opacity = '1';
      if (generated) {
        day.animate(
          [{ opacity: .35, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 260, delay: i * 60, easing: 'ease-out', fill: 'both' }
        );
      }
    });
  });

  /* ---------- Waiting list form (delivers signups to hello@conicui.com) ---------- */
  const WEB3FORMS_ACCESS_KEY = 'c39d1803-4523-4bf2-9178-e65d03146505';
  const pilotForm = document.getElementById('pilotForm');
  const pilotEmail = document.getElementById('pilotEmail');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = pilotForm.querySelector('button[type="submit"]');
  const submitLabel = submitBtn.textContent;
  const honeyField = pilotForm.querySelector('[name="botcheck"]');

  pilotForm.addEventListener('submit', async event => {
    event.preventDefault();
    const email = pilotEmail.value.trim();
    if (!email || !pilotEmail.checkValidity()) {
      formFeedback.textContent = 'Please enter a valid email address.';
      pilotEmail.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Joining...';
    formFeedback.textContent = '';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(pilotForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          email,
          subject: 'New ConicUI waiting list signup',
          from_name: 'ConicUI Waiting List',
          botcheck: honeyField ? honeyField.value : ''
        }),
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) throw new Error(data.message || 'Submission failed');
      formFeedback.textContent = "You're on the waiting list. We'll be in touch from hello@conicui.com.";
      pilotForm.reset();
    } catch (error) {
      const mailto = 'mailto:hello@conicui.com?subject=' + encodeURIComponent('ConicUI waiting list') +
        '&body=' + encodeURIComponent('Please add ' + email + ' to the ConicUI waiting list.');
      formFeedback.textContent = 'We could not save your email right now. Please ';
      const link = document.createElement('a');
      link.href = mailto;
      link.textContent = 'email hello@conicui.com';
      formFeedback.appendChild(link);
      formFeedback.appendChild(document.createTextNode(' directly.'));
    } finally {
      clearTimeout(timeoutId);
      submitBtn.disabled = false;
      submitBtn.textContent = submitLabel;
    }
  });

  /* ---------- Open the logged in app demo ---------- */
  ['openDemoHeader', 'openDemoBottom', 'openDemoFooter'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => window.ConicUIDemo && window.ConicUIDemo.open());
  });
})();
