// ===== منطق المتجر الكامل =====
(function () {
  const pad = (n) => String(n).padStart(2, '0');
  const createCropSVG = (sheet, [x, y, w, h]) => {
    const view = `${x} ${y} ${w} ${h}`;
    return `<svg viewBox="${view}" aria-hidden="true"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${view}"><image href="${sheet.src}" width="${sheet.width}" height="${sheet.height}" /></svg></svg>`;
  };

  // يدعم عرض الصور العادية من Google Sheet أو صور الـ Sprite sheet تلقائياً
  const renderThumb = (item) =>
    item.image
      ? `<img src="${item.image}" alt="${item.name}" style="width:100%;height:100%;object-fit:contain;" />`
      : createCropSVG(SHEETS.pieces, item.box);

  const toastEl = document.getElementById('toast');
  let toastT = 0;
  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  // تحميل السلة والمفضلة من localStorage
  const saved = new Set(JSON.parse(localStorage.getItem('olvane_saved') || '[]'));
  let cart = JSON.parse(localStorage.getItem('olvane_cart') || '[]');
  let lang = localStorage.getItem('olvane_lang') || 'en';
  let activePromo = '';
  let discountRate = 0;
  let activeCat = 'all';
  let searchQuery = '';
  let pendingPiece = null;
  let selectedSize = 'M';

  const persist = () => {
    localStorage.setItem('olvane_cart', JSON.stringify(cart));
    localStorage.setItem('olvane_saved', JSON.stringify([...saved]));
  };

  const lineEl = document.getElementById('line');
  const rollEl = document.getElementById('roll');
  const railEl = document.getElementById('rail');
  const backdrop = document.getElementById('backdrop');
  const bagDrawer = document.getElementById('bag-drawer');
  const sizeModal = document.getElementById('size-modal');
  const colGrid = document.getElementById('collection-grid');

  // تطبيق اللغة
  function applyLang(nextLang) {
    lang = nextLang;
    localStorage.setItem('olvane_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('lang-toggle').textContent = lang === 'ar' ? 'EN' : 'AR';
    const dict = I18N[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      if (dict[el.dataset.i18nHtml]) el.innerHTML = dict[el.dataset.i18nHtml];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      if (dict[el.dataset.i18nPh]) el.placeholder = dict[el.dataset.i18nPh];
    });
  }

  document.getElementById('lang-toggle').addEventListener('click', () => {
    applyLang(lang === 'en' ? 'ar' : 'en');
  });

  // Render Runway Models
  lineEl.innerHTML = LOOKS.map((look, i) =>
    `<div class="m" data-i="${i}" role="img" aria-label="${look.alt}">${createCropSVG(SHEETS.models, look.box)}</div>`
  ).join('');

  // Render Counter Roll
  rollEl.innerHTML = [...LOOKS, LOOKS[0]].map((look, i) =>
    `<b><i>${pad((i % LOOKS.length) + 1)}</i><small>${look.name}</small></b>`
  ).join('');

  // Render Side Rail
  railEl.innerHTML = ALL_PIECES.map((piece, i) => `
    <article class="card${i % 2 ? ' alt' : ''}">
      <div class="ctop">
        <span class="kick">Look ${pad(piece.look + 1)} · ${piece.k + 1}/2</span>
        <button type="button" class="fav" data-idx="${i}" aria-pressed="${saved.has(i)}" aria-label="Save ${piece.name}">
          <svg viewBox="0 0 24 24"><path d="M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z" /></svg>
        </button>
      </div>
      <span class="shot" data-pick="${i}">${createCropSVG(SHEETS.pieces, piece.box)}</span>
      <div class="meta">
        <h3>${piece.name}</h3>
        <span>${piece.price}</span>
        <button type="button" class="add" data-pick="${i}" aria-label="Add ${piece.name} to bag"></button>
      </div>
    </article>
  `).join('');

  // Render Collection Grid مع الفلتر والبحث
  function renderCollection() {
    const q = searchQuery.trim().toLowerCase();
    const list = ALL_PIECES.map((piece, i) => ({ piece, i })).filter(({ piece }) => {
      const matchCat = activeCat === 'all' || piece.cat === activeCat;
      const matchQ = !q || piece.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
    if (!list.length) {
      colGrid.innerHTML = `<p style="color:var(--mid);font-size:13px;">No matching pieces found.</p>`;
      return;
    }
    colGrid.innerHTML = list.map(({ piece, i }) => `
      <div class="p-card">
        <div class="p-img">${renderThumb(piece)}</div>
        <span class="kick">${piece.image ? 'New Arrival' : 'Look ' + pad(piece.look + 1)}</span>
        <h3 class="wide">${piece.name}</h3>
        <div class="p-row">
          <span class="wide" style="font-size:13px;color:var(--mid);">${piece.price}</span>
          <button type="button" class="btn-out" data-pick="${i}">Add +</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('col-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCollection();
  });
  document.querySelectorAll('#col-filters .flt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      document.querySelectorAll('#col-filters .flt-btn').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      renderCollection();
    });
  });

  // Tabs Navigation (Desktop + Mobile)
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const tabLinks = document.querySelectorAll('.tabs a[data-tab], .mobile-menu a[data-tab]');
  const views = {
    runway: document.getElementById('view-runway'),
    collection: document.getElementById('view-collection'),
    track: document.getElementById('view-track')
  };

  const switchTab = (name) => {
    tabLinks.forEach((a) => a.classList.toggle('on', a.dataset.tab === name));
    Object.entries(views).forEach(([k, el]) => {
      if (el) el.classList.toggle('active', k === name);
    });
    if (mobileMenu) {
      mobileMenu.classList.remove('open');
      mobileMenu.style.display = 'none';
    }
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');

    // تفعيل السكرول بأزرار الكيبورد (الأسهم و Page Up/Down و Space) للصفحة المفتوحة
    if (name === 'runway' && window.RunwayEngine) {
      window.RunwayEngine.size();
    } else if (views[name]) {
      views[name].setAttribute('tabindex', '-1');
      views[name].focus({ preventScroll: true });
    }
  };

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = mobileMenu.classList.toggle('open');
      mobileMenu.style.display = isOpen ? 'flex' : 'none';
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  tabLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab(a.dataset.tab);
  }));
  document.getElementById('brand-home').addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('runway');
  });

  // تتبع الطلب من Google Sheet (رقم الطلب + آخر 4 أرقام من الموبايل)
  document.getElementById('track-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const orderId = document.getElementById('track-input').value.trim();
    const phone = document.getElementById('track-phone').value.trim();
    const resBox = document.getElementById('track-result');
    const btn = document.getElementById('track-btn');
    btn.disabled = true;
    resBox.innerHTML = `<p style="color:var(--mid);font-size:13px;">Checking order status...</p>`;

    try {
      const url = `${STORE_CONFIG.sheetWebAppUrl}?action=track&orderId=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(phone)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.found) {
        resBox.innerHTML = `
          <div class="track-card">
            <div><strong>Order ID:</strong> ${data.orderId}</div>
            <div><strong>Date:</strong> ${data.date}</div>
            <div><strong>Total:</strong> ${data.total}</div>
            <div><strong>Status:</strong> <span style="color:var(--clay);font-weight:600;">${data.status}</span></div>
          </div>`;
      } else {
        resBox.innerHTML = `<div class="track-card">Order not found or phone digits do not match.</div>`;
      }
    } catch (err) {
      resBox.innerHTML = `<div class="track-card">Unable to connect right now. Please try again later.</div>`;
    }
    btn.disabled = false;
  });

  // Size Modal & Bag
  const openSizePicker = (idx) => {
    pendingPiece = ALL_PIECES[idx];
    if (!pendingPiece) return;
    document.getElementById('size-modal-title').textContent = pendingPiece.name;
    document.getElementById('size-modal-price').textContent = pendingPiece.price;
    selectedSize = 'M';
    document.querySelectorAll('#size-options .size-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.size === selectedSize)
    );
    sizeModal.classList.add('open');
    backdrop.classList.add('open');
  };

  const closeOverlays = () => {
    sizeModal.classList.remove('open');
    bagDrawer.classList.remove('open');
    backdrop.classList.remove('open');
  };

  document.querySelectorAll('#size-options .size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSize = btn.dataset.size;
      document.querySelectorAll('#size-options .size-btn').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
    });
  });

  const getShippingFee = () => {
    if (!cart.length) return 0;
    const sel = document.getElementById('cust-gov');
    const opt = sel.options[sel.selectedIndex];
    return Number(opt?.dataset.fee || 0);
  };

  const getTotals = () => {
    const subtotal = cart.reduce((acc, i) => acc + i.value * i.qty, 0);
    const discount = Math.round(subtotal * discountRate);
    const shipping = getShippingFee();
    const total = Math.max(0, subtotal - discount + shipping);
    const fmt = (n) => STORE_CONFIG.currency + n.toLocaleString('en-US');
    return { subtotal, discount, shipping, total, fmt };
  };

  const renderBag = () => {
    const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
    const { subtotal, discount, shipping, total, fmt } = getTotals();

    document.getElementById('bag-count').textContent = `Bag (${totalQty})`;
    document.getElementById('drawer-bag-count').textContent = totalQty;
    document.getElementById('bag-subtotal').textContent = fmt(subtotal);
    document.getElementById('bag-shipping').textContent = fmt(shipping);
    document.getElementById('bag-total').textContent = fmt(total);

    const discRow = document.getElementById('discount-row');
    if (discount > 0) {
      discRow.style.display = 'flex';
      document.getElementById('bag-discount').textContent = `-${fmt(discount)} (${activePromo})`;
    } else {
      discRow.style.display = 'none';
    }

    const container = document.getElementById('bag-items');
    if (!cart.length) {
      container.innerHTML = `<p style="color:var(--mid);font-size:13px;text-align:center;margin-top:40px;">السلة فارغة حالياً.</p>`;
      return;
    }
    container.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <div class="cart-thumb">${renderThumb(item)}</div>
        <div class="cart-info">
          <h4 class="wide">${item.name}</h4>
          <p>Size: ${item.size} · ${item.price}</p>
          <div class="qty-row">
            <button type="button" class="qty-btn" data-qty="${idx}" data-d="-1">-</button>
            <span style="font-size:12px;">${item.qty}</span>
            <button type="button" class="qty-btn" data-qty="${idx}" data-d="1">+</button>
          </div>
        </div>
        <button type="button" class="rm-btn" data-rm="${idx}">Remove</button>
      </div>
    `).join('');
  };

  document.getElementById('cust-gov').addEventListener('change', renderBag);

  // التحقق من كود الخصم عبر السيرفر فقط
  document.getElementById('apply-promo').addEventListener('click', async () => {
    const code = document.getElementById('promo-input').value.trim().toUpperCase();
    const btn = document.getElementById('apply-promo');
    if (!code) return showToast('Enter a promo code');

    btn.disabled = true;
    try {
      const url = `${STORE_CONFIG.sheetWebAppUrl}?action=checkPromo&code=${encodeURIComponent(code)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.valid) {
        activePromo = data.code;
        discountRate = Number(data.discount) || 0;
        renderBag();
        showToast(`Promo applied: ${activePromo} (-${Math.round(discountRate * 100)}%)`);
      } else {
        activePromo = '';
        discountRate = 0;
        renderBag();
        showToast('Invalid promo code');
      }
    } catch {
      showToast('Could not verify promo code right now');
    }
    btn.disabled = false;
  });

  const addToBag = (piece, size) => {
    const existing = cart.find((c) => c.name === piece.name && c.size === size);
    if (existing) existing.qty += 1;
    else {
      cart.push({
        name: piece.name,
        price: piece.price,
        value: piece.value,
        box: piece.box,
        image: piece.image || '',
        size,
        qty: 1
      });
    }
    persist();
    renderBag();
    showToast(`Added ${piece.name} (${size})`);
  };

  document.getElementById('confirm-add-btn').addEventListener('click', () => {
    if (pendingPiece) addToBag(pendingPiece, selectedSize);
    closeOverlays();
  });
  document.getElementById('shop-look-btn').addEventListener('click', () => {
    openSizePicker(RunwayEngine.getCurrentLookIndex() * 2);
  });
  document.getElementById('close-size').addEventListener('click', closeOverlays);
  document.getElementById('close-bag').addEventListener('click', closeOverlays);
  backdrop.addEventListener('click', closeOverlays);

  document.getElementById('open-bag').addEventListener('click', (e) => {
    e.preventDefault();
    renderBag();
    bagDrawer.classList.add('open');
    backdrop.classList.add('open');
  });

  document.getElementById('open-saved').addEventListener('click', (e) => {
    e.preventDefault();
    showToast(saved.size ? `${saved.size} saved item(s)` : 'No saved items yet');
  });

  document.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]');
    if (pick) { openSizePicker(Number(pick.dataset.pick)); return; }
    const fav = e.target.closest('.fav');
    if (fav) {
      const i = Number(fav.dataset.idx);
      if (saved.has(i)) saved.delete(i); else saved.add(i);
      fav.setAttribute('aria-pressed', String(saved.has(i)));
      persist();
      return;
    }
    const qtyBtn = e.target.closest('[data-qty]');
    if (qtyBtn) {
      const idx = Number(qtyBtn.dataset.qty);
      const d = Number(qtyBtn.dataset.d);
      cart[idx].qty += d;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      persist();
      renderBag();
      return;
    }
    const rmBtn = e.target.closest('[data-rm]');
    if (rmBtn) {
      cart.splice(Number(rmBtn.dataset.rm), 1);
      persist();
      renderBag();
    }
  });

  // Checkout: تسجيل مباشر + تأكيد واتساب
  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!cart.length) return showToast('السلة فارغة!');

    const action = e.submitter?.dataset.action || 'whatsapp';
    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const governorate = document.getElementById('cust-gov').value;
    const address = document.getElementById('cust-address').value.trim();
    const payment = document.getElementById('cust-payment').value;
    const notes = document.getElementById('cust-notes').value.trim();
    const { shipping, total, fmt } = getTotals();

    const btnDirect = document.getElementById('btn-direct');
    const btnWa = document.getElementById('btn-wa');
    const activeBtn = action === 'direct' ? btnDirect : btnWa;
    const oldText = activeBtn.textContent;

    btnDirect.disabled = true;
    btnWa.disabled = true;
    activeBtn.textContent = 'جاري التسجيل...';

    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const payload = {
      orderId,
      name,
      phone,
      address,
      governorate,
      payment,
      notes,
      promo: activePromo || 'None',
      shipping: fmt(shipping),
      total: fmt(total),
      status: action === 'whatsapp' ? 'جديد (تأكيد واتساب)' : 'جديد (مباشر)',
      items: cart.map(({ name, size, qty, price }) => ({ name, size, qty, price }))
    };

    if (STORE_CONFIG.sheetWebAppUrl && STORE_CONFIG.sheetWebAppUrl.startsWith('https://')) {
      try {
        await fetch(STORE_CONFIG.sheetWebAppUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error('Sheet Error:', err);
      }
    }

    // حفظ رقم الطلب في المتصفح وتعبئته تلقائياً في صفحة التتبع
    localStorage.setItem('olvane_last_order', orderId);
    const trackInput = document.getElementById('track-input');
    if (trackInput) trackInput.value = orderId;

    if (action === 'whatsapp') {
      const itemsLines = cart
        .map((i, idx) =>
          `${idx + 1}. *${i.name}*\n   ↳ المقاس: ${i.size} | الكمية: ${i.qty} | السعر: ${i.price}`
        )
        .join('\n');

      const line = '━━━━━━━━━━━━━━━';
      const message =
        `🛍️ *طلب جديد — متجر Olvane*\n` +
        `${line}\n` +
        `🔖 *رقم الطلب:* #${orderId}\n` +
        `👤 *الاسم:* ${name}\n` +
        `📱 *الموبايل:* ${phone}\n` +
        `📍 *المحافظة:* ${governorate}\n` +
        `🏠 *العنوان:* ${address}\n` +
        `💳 *طريقة الدفع:* ${payment}\n` +
        (activePromo ? `🏷️ *كود الخصم:* ${activePromo}\n` : '') +
        (notes ? `📝 *ملاحظات:* ${notes}\n` : '') +
        `${line}\n` +
        `📦 *المنتجات المطلوبة:*\n${itemsLines}\n` +
        `${line}\n` +
        `🚚 *الشحن:* ${fmt(shipping)}\n` +
        `💰 *الإجمالي المطلوب:* ${fmt(total)}`;

      window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
      showToast(`تم تسجيل الطلب #${orderId} وفتح واتساب`);
    } else {
      try {
        await navigator.clipboard.writeText(orderId);
      } catch {}

      alert(
        `✅ تم تسجيل طلبك بنجاح!\n\n` +
        `رقم الطلب الخاص بك هو: #${orderId}\n` +
        `(تم نسخ الرقم وحفظه تلقائياً في صفحة "تتبع طلبك")`
      );
      showToast(`تم تسجيل الطلب #${orderId}`);
    }

    activeBtn.textContent = oldText;
    btnDirect.disabled = false;
    btnWa.disabled = false;
    e.target.reset();
    activePromo = '';
    discountRate = 0;
    cart = [];
    persist();
    renderBag();
    closeOverlays();
  });

  // نسخ كود الخصم من الشريط الإعلاني عند الضغط
  const promoBar = document.getElementById('promo-bar');
  if (promoBar) {
    promoBar.addEventListener('click', async () => {
      const code = 'OLVANE10';
      try {
        await navigator.clipboard.writeText(code);
      } catch {}
      document.getElementById('promo-input').value = code;
      showToast(lang === 'ar' ? `تم نسخ الكود: ${code}` : `Copied code: ${code}`);
    });
  }

  // جلب المنتجات الإضافية فقط من Google Sheet (بدون كشف أكواد الخصم)
  async function loadStoreFromSheet() {
    if (!STORE_CONFIG.sheetWebAppUrl || !STORE_CONFIG.sheetWebAppUrl.startsWith('https://')) return;
    try {
      const res = await fetch(`${STORE_CONFIG.sheetWebAppUrl}?action=store`);
      const data = await res.json();

      if (Array.isArray(data.products) && data.products.length) {
        data.products.forEach((p) => {
          ALL_PIECES.push({
            name: String(p.name),
            price: String(p.price),
            value: Number(p.value) || 0,
            cat: String(p.cat || 'tops').toLowerCase(),
            image: String(p.image || ''),
            look: 0,
            k: 0
          });
        });
        renderCollection();
      }
    } catch (err) {
      console.error('Store Sync Error:', err);
    }
  }

  // استرجاع آخر رقم طلب تلقائياً في صفحة التتبع عند فتح الموقع
  const lastOrder = localStorage.getItem('olvane_last_order');
  if (lastOrder) {
    const trackInput = document.getElementById('track-input');
    if (trackInput) trackInput.value = lastOrder;
  }
// تفعيل السكرول بأزرار الكيبورد (الأسهم، Page Up/Down، Space) في صفحة المنتجات والتتبع
  window.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    // لو المستخدم بيكتب جوه مربع بحث أو نموذج، ما نتدخلش
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    const activeView = document.querySelector('.view.active');
    if (!activeView || activeView.id === 'view-runway') return;

    const step = 120; // مسافة الحركة بالأسهم
    const pageStep = activeView.clientHeight * 0.8;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeView.scrollBy({ top: step, behavior: 'smooth' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeView.scrollBy({ top: -step, behavior: 'smooth' });
    } else if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      e.preventDefault();
      activeView.scrollBy({ top: pageStep, behavior: 'smooth' });
    } else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault();
      activeView.scrollBy({ top: -pageStep, behavior: 'smooth' });
    } else if (e.key === 'Home') {
      e.preventDefault();
      activeView.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      activeView.scrollTo({ top: activeView.scrollHeight, behavior: 'smooth' });
    }
  });
  // التشغيل
  applyLang(lang);
  renderCollection();
  renderBag();
  loadStoreFromSheet();
  RunwayEngine.init({
    stage: document.getElementById('stage'),
    rail: railEl,
    roll: rollEl,
    ring: document.getElementById('ring'),
    wait: document.getElementById('wait'),
    autoBtn: document.getElementById('auto-toggle'),
    views,
    sizeModal,
    bagDrawer
  });
})();