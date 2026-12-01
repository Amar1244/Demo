(() => {
  const resort = window.TROPICAL_POOL;
  const photo = number => `../assets/photo-${number}.webp`;

  document.querySelectorAll('.concept-switcher').forEach(switcher => {
    const siteNav = switcher.closest('.site-nav');
    const tools = switcher.closest('.nav-tools');
    if (!siteNav || !tools) return;

    const previewNav = document.createElement('nav');
    previewNav.className = 'concept-preview-nav';
    previewNav.setAttribute('aria-label', 'Client preview: browse all website designs');

    const title = document.createElement('span');
    title.className = 'concept-preview-title';
    title.textContent = `CLIENT PREVIEW · ${resort.concepts.length} DESIGNS`;
    previewNav.append(title);

    const list = document.createElement('ul');
    list.className = 'concept-preview-list';
    resort.concepts.forEach((concept, index) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'concept-preview-link';
      link.href = `${concept.slug}.html`;
      link.textContent = `${String(index + 1).padStart(2, '0')} · ${concept.title}`;
      if (document.body.dataset.concept === concept.slug) {
        link.setAttribute('aria-current', 'page');
      }
      item.append(link);
      list.append(item);
    });
    previewNav.append(list);

    tools.remove();
    siteNav.insertAdjacentElement('afterend', previewNav);
  });

  document.querySelectorAll('.menu-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const nav = document.getElementById(button.getAttribute('aria-controls'));
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'image-dialog';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML = '<button class="dialog-close" type="button" aria-label="Close image">×</button><img alt=""><p class="dialog-caption"></p>';
  document.body.append(dialog);
  const dialogImage = dialog.querySelector('img');
  const dialogCaption = dialog.querySelector('.dialog-caption');
  const closeDialog = () => dialog.close();
  dialog.querySelector('.dialog-close').addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && dialog.open) closeDialog(); });

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-photo], [data-document]');
    if (!trigger) return;
    const number = trigger.dataset.photo || trigger.dataset.document;
    dialogImage.src = photo(number);
    dialogImage.alt = trigger.dataset.alt || trigger.getAttribute('aria-label') || 'Tropical Pool Karjat';
    dialogCaption.textContent = trigger.dataset.caption || '';
    dialog.showModal();
  });

  document.querySelectorAll('[data-booking-form]').forEach(form => {
    const arrival = form.elements.namedItem('arrival');
    const departure = form.elements.namedItem('departure');
    if (arrival && departure) {
      const today = new Date();
      const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      arrival.min = localToday;
      departure.min = localToday;
      arrival.addEventListener('change', () => {
        departure.min = arrival.value || localToday;
        if (departure.value && departure.value <= arrival.value) departure.value = '';
      });
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(form);
      const checkIn = String(values.get('arrival') || '');
      const checkOut = String(values.get('departure') || '');
      if (checkOut <= checkIn) {
        departure?.setCustomValidity('Choose a check-out date after check-in.');
        departure?.reportValidity();
        departure?.addEventListener('input', () => departure.setCustomValidity(''), { once: true });
        return;
      }
      const message = [
        'Hello Tropical Pool Karjat, I would like to enquire about a stay.',
        `Check-in: ${checkIn}`,
        `Check-out: ${checkOut}`,
        `Adults: ${values.get('adults') || '2'}`,
        `Children: ${values.get('children') || '0'}`,
        values.get('package') ? `Package: ${values.get('package')}` : ''
      ].filter(Boolean).join('\n');
      window.open(`${resort.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    });
  });

  document.querySelectorAll('[data-package]').forEach(button => {
    button.addEventListener('click', () => {
      const packageField = document.querySelector('[data-booking-form] [name="package"]');
      if (packageField) packageField.value = button.dataset.package;
      const selectedRate = button.closest('.smart-rate');
      if (selectedRate) {
        document.querySelectorAll('.smart-rate').forEach(rate => rate.classList.remove('is-selected'));
        selectedRate.classList.add('is-selected');
      }
    });
  });

  const motionOkay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealSelectors = {
    '02-splash-paradise': '.splash-spotlight > *, .splash-card, .splash-packages .rate-card, .splash-food > *',
    '03-nature-escape': '.nature-story > *, .nature-card, .nature-quote, .nature-rates .rate-card',
    '04-minimal-premium': '.minimal-detail-list article, .minimal-rate-table article, .minimal-hero-copy > *',
    '05-cinematic-luxury': '.cinema-story > *, .cinema-scene, .cinema-meals > div, .cinema-rates .rate-card',
    '06-family-fun': '.family-activity, .family-rate-card, .family-meals > *',
    '07-modern-bento': '.bento-tile, .bento-activity, .bento-prices .rate-card',
    '08-romantic-getaway': '.romance-letter > *, .romance-rate, .romance-moment-list article',
    '09-adventure-weekend': '.route-stop, .adventure-basecamp .rate-card, .adventure-photo-break',
    '10-smart-booking': '.smart-rate, .included-list article, .smart-help > *'
  };
  const selectedRevealTargets = revealSelectors[document.body.dataset.concept];
  if (selectedRevealTargets) {
    document.querySelectorAll(selectedRevealTargets).forEach(element => element.setAttribute('data-reveal', ''));
  }

  if ('IntersectionObserver' in window && motionOkay) {
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach((element, index) => {
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      observer.observe(element);
    });
  }

  if (!motionOkay) document.documentElement.classList.add('reduced-motion');

  if (motionOkay && document.body.classList.contains('luxury-concept') && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.luxury-link, .luxury-header .nav-book').forEach(button => {
      button.addEventListener('pointermove', event => {
        const bounds = button.getBoundingClientRect();
        const x = (event.clientX - bounds.left - bounds.width / 2) * 0.12;
        const y = (event.clientY - bounds.top - bounds.height / 2) * 0.16;
        button.style.transform = `translate(${x}px, ${y}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }
})();
