/**
 * GARIB NAWAZ PERFUMERS — Minimal Luxury UI, Notes Modal, Inquiry Bag & Scent Finder
 */

(function () {
  'use strict';

  // 0. Dark / Light Theme Toggle
  const THEME_KEY = 'gnp_theme_v1';
  const rootEl = document.documentElement;
  const themeBtn = document.querySelector('.theme-toggle-btn');

  const applyTheme = (theme) => {
    if (theme === 'light') {
      rootEl.setAttribute('data-theme', 'light');
    } else {
      rootEl.removeAttribute('data-theme');
    }
    if (themeBtn) {
      const isLight = theme === 'light';
      themeBtn.innerHTML = isLight
        ? '<i class="fa-solid fa-moon" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-sun" aria-hidden="true"></i>';
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
  };

  try {
    applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
  } catch {
    applyTheme('dark');
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const nextTheme = rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_KEY, nextTheme);
      } catch {
        // Ignore storage errors
      }
    });
  }

  // 1. Sticky Header Scroll State & Mobile Navigation
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
      navToggle.innerHTML = !expanded
        ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
      });
    });
  }

  // 2. Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 3. WhatsApp Inquiry Bag (Shared across all pages via localStorage)
  const BAG_KEY = 'gnp_inquiry_bag_v1';
  const loadBag = () => {
    try {
      const raw = localStorage.getItem(BAG_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };
  const saveBag = (items) => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors in private mode
    }
  };

  let bag = loadBag();

  // Inject Bag Drawer into DOM
  const bagDrawer = document.createElement('div');
  bagDrawer.className = 'bag-drawer';
  bagDrawer.setAttribute('role', 'dialog');
  bagDrawer.setAttribute('aria-modal', 'true');
  bagDrawer.setAttribute('aria-label', 'Fragrance Inquiry Bag');
  bagDrawer.innerHTML = `
    <div class="bag-backdrop"></div>
    <aside class="bag-panel">
      <div class="bag-header">
        <h3>Your Selection</h3>
        <button class="bag-close" type="button" aria-label="Close bag">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div class="bag-items"></div>
      <div class="bag-footer">
        <div class="bag-total">
          <span>Estimated Total</span>
          <strong class="bag-total-amount">₹0</strong>
        </div>
        <p class="product-price-note" style="margin:0;">Note: Shipping charges will be discussed on WhatsApp.</p>
        <a class="btn-gold bag-whatsapp-btn" href="#" target="_blank" rel="noopener noreferrer">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Order Selection on WhatsApp
        </a>
      </div>
    </aside>
  `;
  document.body.appendChild(bagDrawer);

  const bagItemsEl = bagDrawer.querySelector('.bag-items');
  const bagTotalEl = bagDrawer.querySelector('.bag-total-amount');
  const bagWaBtn = bagDrawer.querySelector('.bag-whatsapp-btn');
  const bagCloseBtn = bagDrawer.querySelector('.bag-close');
  const bagBackdrop = bagDrawer.querySelector('.bag-backdrop');

  const syncBagUI = () => {
    const countBadges = document.querySelectorAll('.bag-count');
    countBadges.forEach((b) => {
      b.textContent = String(bag.length);
      b.setAttribute('data-count', String(bag.length));
    });

    if (bag.length === 0) {
      bagItemsEl.innerHTML =
        '<p class="bag-empty">Your selection is empty. Add your favourite ittars to send a combined inquiry on WhatsApp.</p>';
      bagTotalEl.textContent = '₹0';
      bagWaBtn.style.pointerEvents = 'none';
      bagWaBtn.style.opacity = '0.45';
      bagWaBtn.href = '#';
    } else {
      let total = 0;
      bagItemsEl.innerHTML = '';
      bag.forEach((item, idx) => {
        total += Number(item.price) || 0;
        const row = document.createElement('div');
        row.className = 'bag-item';
        row.innerHTML = `
          <img src="${item.img}" alt="${item.name}">
          <div class="bag-item-info">
            <h4>${item.name}</h4>
            <span>12 ml · ₹${item.price}</span>
          </div>
          <button class="bag-item-remove" type="button" aria-label="Remove ${item.name}" data-remove-idx="${idx}">
            <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
          </button>
        `;
        bagItemsEl.appendChild(row);
      });
      bagTotalEl.textContent = `₹${total}`;
      const namesList = bag.map((i) => `${i.name} (12 ml - ₹${i.price})`).join(', ');
      const msg = encodeURIComponent(`Hello! I would like to order from Garib Nawaz Perfumers: ${namesList}.`);
      bagWaBtn.href = `https://wa.me/919887705691?text=${msg}`;
      bagWaBtn.style.pointerEvents = 'auto';
      bagWaBtn.style.opacity = '1';
    }

    document.querySelectorAll('.btn-bag-add').forEach((btn) => {
      const name = btn.dataset.name;
      const inBag = bag.some((item) => item.name === name);
      btn.classList.toggle('added', inBag);
      btn.innerHTML = inBag
        ? '<i class="fa-solid fa-check" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>';
      btn.setAttribute('aria-label', inBag ? `${name} in selection` : `Add ${name} to selection`);
    });
  };

  const openBag = () => {
    bagDrawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };
  const closeBag = () => {
    bagDrawer.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  const toggleBagItem = (item) => {
    const existingIdx = bag.findIndex((i) => i.name === item.name);
    if (existingIdx >= 0) {
      bag.splice(existingIdx, 1);
    } else {
      bag.push(item);
    }
    saveBag(bag);
    syncBagUI();
  };

  document.querySelectorAll('.header-bag-btn').forEach((btn) => {
    btn.addEventListener('click', openBag);
  });
  bagCloseBtn.addEventListener('click', closeBag);
  bagBackdrop.addEventListener('click', closeBag);

  bagItemsEl.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-idx]');
    if (!removeBtn) return;
    const idx = Number(removeBtn.dataset.removeIdx);
    bag.splice(idx, 1);
    saveBag(bag);
    syncBagUI();
  });

  document.querySelectorAll('.btn-bag-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBagItem({
        name: btn.dataset.name,
        price: Number(btn.dataset.price) || 400,
        img: btn.dataset.img || 'images/logo.png',
      });
    });
  });

  // Mobile Bottom Quick-Nav Bar
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const quickBar = document.createElement('nav');
  quickBar.className = 'mobile-quick-bar';
  quickBar.setAttribute('aria-label', 'Mobile quick navigation');
  quickBar.innerHTML = `
    <a href="index.html" class="mobile-quick-item ${currentPath === 'index.html' || currentPath === '' ? 'active' : ''}">
      <i class="fa-solid fa-house" aria-hidden="true"></i>
      <span>Home</span>
    </a>
    <a href="products.html" class="mobile-quick-item ${currentPath === 'products.html' ? 'active' : ''}">
      <i class="fa-solid fa-spray-can-sparkles" aria-hidden="true"></i>
      <span>Scents</span>
    </a>
    <button type="button" class="mobile-quick-item mobile-bag-trigger" aria-label="Open selection bag">
      <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
      <span class="bag-count" data-count="0">0</span>
      <span>Bag</span>
    </button>
    <a href="https://wa.me/919887705691?text=Hello%21%20I%20would%20like%20to%20explore%20your%20fragrances." target="_blank" rel="noopener noreferrer" class="mobile-quick-item">
      <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
      <span>Order</span>
    </a>
  `;
  document.body.appendChild(quickBar);
  quickBar.querySelector('.mobile-bag-trigger').addEventListener('click', openBag);

  syncBagUI();

  // 4. Luxury Image Modal (Lightbox + Fragrance Notes Quick View)
  const modalTriggers = Array.from(document.querySelectorAll('[data-modal-image]'));

  if (modalTriggers.length > 0) {
    modalTriggers.forEach((trigger) => {
      if (!trigger.querySelector('.modal-zoom-badge')) {
        const badge = document.createElement('span');
        badge.className = 'modal-zoom-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML = '<i class="fa-solid fa-expand"></i> View';
        trigger.appendChild(badge);
      }
      if (!trigger.hasAttribute('tabindex')) trigger.setAttribute('tabindex', '0');
      if (!trigger.hasAttribute('role')) trigger.setAttribute('role', 'button');
    });

    const modal = document.createElement('div');
    modal.className = 'luxury-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="luxury-modal-dialog">
        <button class="luxury-modal-close" type="button" aria-label="Close image preview">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <div class="luxury-modal-media">
          <button class="luxury-modal-nav luxury-modal-prev" type="button" aria-label="Previous image">
            <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
          </button>
          <img src="" alt="">
          <button class="luxury-modal-nav luxury-modal-next" type="button" aria-label="Next image">
            <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
          </button>
        </div>
        <div class="luxury-modal-info">
          <span class="luxury-modal-eyebrow"></span>
          <h3 class="luxury-modal-title"></h3>
          <p class="luxury-modal-desc"></p>
          <div class="modal-tags"></div>
          <p class="luxury-modal-price"></p>
          <div class="luxury-modal-actions"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const dialog = modal.querySelector('.luxury-modal-dialog');
    const modalImg = modal.querySelector('.luxury-modal-media img');
    const modalEyebrow = modal.querySelector('.luxury-modal-eyebrow');
    const modalTitle = modal.querySelector('.luxury-modal-title');
    const modalDesc = modal.querySelector('.luxury-modal-desc');
    const modalTags = modal.querySelector('.modal-tags');
    const modalPrice = modal.querySelector('.luxury-modal-price');
    const modalActions = modal.querySelector('.luxury-modal-actions');
    const closeBtn = modal.querySelector('.luxury-modal-close');
    const prevBtn = modal.querySelector('.luxury-modal-prev');
    const nextBtn = modal.querySelector('.luxury-modal-next');

    let currentIndex = 0;
    let lastFocused = null;

    const renderModal = (index) => {
      currentIndex = (index + modalTriggers.length) % modalTriggers.length;
      const trigger = modalTriggers[currentIndex];
      const img = trigger.querySelector('img');
      const src = trigger.dataset.modalSrc || (img ? img.src : '');
      const alt = (img ? img.alt : '') || trigger.dataset.modalTitle || 'Fragrance preview';
      const eyebrow = trigger.dataset.modalEyebrow || 'Garib Nawaz Perfumers';
      const title = trigger.dataset.modalTitle || alt;
      const desc = trigger.dataset.modalDesc || '';
      const tags = (trigger.dataset.modalTags || '')
        .split('|')
        .map((t) => t.trim())
        .filter(Boolean);
      const price = trigger.dataset.modalPrice || '';
      const numericPrice = Number(trigger.dataset.modalNumericPrice || price.replace(/[^0-9]/g, '').slice(-3));
      const ctaHref = trigger.dataset.modalCta || '';
      const ctaLabel = trigger.dataset.modalCtaLabel || 'Order on WhatsApp';

      modalImg.src = src;
      modalImg.alt = alt;
      modalEyebrow.textContent = eyebrow;
      modalTitle.textContent = title;
      modalDesc.textContent = desc;
      modalDesc.style.display = desc ? 'block' : 'none';

      modalTags.innerHTML = '';
      if (tags.length > 0) {
        tags.forEach((tag) => {
          const span = document.createElement('span');
          span.className = 'modal-tag';
          span.textContent = tag;
          modalTags.appendChild(span);
        });
        modalTags.style.display = 'flex';
      } else {
        modalTags.style.display = 'none';
      }

      modalPrice.textContent = price;
      modalPrice.style.display = price ? 'block' : 'none';

      modalActions.innerHTML = '';
      if (ctaHref) {
        const link = document.createElement('a');
        link.className = 'btn-gold';
        link.href = ctaHref;
        if (ctaHref.startsWith('http')) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        link.innerHTML = `<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${ctaLabel}`;
        modalActions.appendChild(link);
      }

      if (price && numericPrice > 0) {
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-outline';
        const inBag = bag.some((i) => i.name === title);
        addBtn.innerHTML = inBag
          ? '<i class="fa-solid fa-check" aria-hidden="true"></i> In Selection'
          : '<i class="fa-solid fa-bag-shopping" aria-hidden="true"></i> Add to Selection';
        addBtn.addEventListener('click', () => {
          toggleBagItem({ name: title, price: numericPrice, img: src });
          const nowInBag = bag.some((i) => i.name === title);
          addBtn.innerHTML = nowInBag
            ? '<i class="fa-solid fa-check" aria-hidden="true"></i> In Selection'
            : '<i class="fa-solid fa-bag-shopping" aria-hidden="true"></i> Add to Selection';
        });
        modalActions.appendChild(addBtn);
      }

      const showNav = modalTriggers.length > 1;
      prevBtn.style.display = showNav ? 'flex' : 'none';
      nextBtn.style.display = showNav ? 'flex' : 'none';
      dialog.classList.toggle('image-only', !title && !desc && !price && !ctaHref);
    };

    const openModal = (index) => {
      lastFocused = document.activeElement;
      renderModal(index);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    };

    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    modalTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openModal(index);
      });
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(index);
        }
      });
    });

    closeBtn.addEventListener('click', closeModal);
    prevBtn.addEventListener('click', () => renderModal(currentIndex - 1));
    nextBtn.addEventListener('click', () => renderModal(currentIndex + 1));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') renderModal(currentIndex - 1);
      if (e.key === 'ArrowRight') renderModal(currentIndex + 1);
    });
  }

  // 5. Products Catalog Filter & Search
  const filterButtons = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('product-search');
  const productCards = Array.from(document.querySelectorAll('.product-card'));
  const emptyState = document.getElementById('empty-catalog');

  if (productCards.length > 0) {
    let activeFilter = 'all';

    const applyFilters = () => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visibleCount = 0;

      productCards.forEach((card) => {
        const category = (card.dataset.category || '').toLowerCase();
        const name = (card.dataset.name || card.textContent || '').toLowerCase();
        const matchesCategory = activeFilter === 'all' || category.includes(activeFilter);
        const matchesQuery = !query || name.includes(query);
        const visible = matchesCategory && matchesQuery;

        card.style.display = visible ? 'flex' : 'none';
        if (visible) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = (btn.dataset.filter || 'all').toLowerCase();
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  }

  // 6. Home Page 3-Click Scent Finder
  const finderPills = document.querySelectorAll('.finder-pill');
  const finderResultImg = document.getElementById('finder-img');
  const finderResultName = document.getElementById('finder-name');
  const finderResultDesc = document.getElementById('finder-desc');
  const finderResultLink = document.getElementById('finder-link');

  if (finderPills.length > 0 && finderResultName) {
    const recommendations = {
      signature: {
        name: 'Green Ajmer',
        desc: "Ajmer's signature French-base fragrance — crisp, long-lasting, and unforgettable (12 ml · ₹600).",
        img: 'images/Green-Ajmer.jpeg',
        href: 'products.html#green-ajmer',
      },
      calm: {
        name: 'Musk Thahara',
        desc: 'Pure, milky, and creamy white musk with a soft, calming, alcohol-free trail (12 ml · ₹300).',
        img: 'images/Musk-thara.jpeg',
        href: 'products.html',
      },
      warm: {
        name: 'Red Velvet',
        desc: 'Rich, warm, and elegant evening blend — skin-friendly and alcohol-free (12 ml · ₹400).',
        img: 'images/Red-Velvat.jpeg',
        href: 'products.html',
      },
    };

    finderPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        finderPills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        const pick = recommendations[pill.dataset.mood];
        if (!pick) return;
        finderResultImg.src = pick.img;
        finderResultImg.alt = pick.name;
        finderResultName.textContent = pick.name;
        finderResultDesc.textContent = pick.desc;
        finderResultLink.href = pick.href;
      });
    });
  }
})();
