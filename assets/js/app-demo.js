/* ConicUI — interactive logged in web app demo
   All figures are illustrative sample data. No external calls are made. */
(() => {
  'use strict';

  const overview = {
    business: {
      name: "Amara's Studio",
      category: 'Skincare and accessories',
      audience: 'Women 22 to 40 who value everyday self care',
      tone: 'Warm, clear and practical',
      currency: 'NGN',
      symbol: '₦',
      timezone: 'WAT (UTC+1)'
    },
    products: [
      { id: 1, name: 'Hydrating serum', variant: '50ml', category: 'Skincare', price: 18500, active: true, description: 'Lightweight daily serum for everyday routines' },
      { id: 2, name: 'Shea balm', variant: '100g', category: 'Skincare', price: 9000, active: true, description: 'Rich balm for dry hands and lips' },
      { id: 3, name: 'Linen tote', variant: 'Natural', category: 'Accessories', price: 14000, active: true, description: 'Everyday carry bag in natural linen' },
      { id: 4, name: 'Gift set', variant: '3 items', category: 'Bundles', price: 38000, active: true, description: 'Curated trio of customer favorites' },
      { id: 5, name: 'Cotton pouch', variant: 'Sand', category: 'Accessories', price: 7500, active: true, description: 'Soft pouch for travel essentials' },
      { id: 6, name: 'Travel serum', variant: '15ml', category: 'Skincare', price: 8500, active: true, description: 'Compact size of the hydrating serum' },
      { id: 7, name: 'Body oil', variant: '100ml', category: 'Skincare', price: 12500, active: true, description: 'Light body oil for daily moisture' },
      { id: 8, name: 'Weekend bundle', variant: '2 items', category: 'Bundles', price: 24000, active: true, description: 'Serum and balm paired for gifting' }
    ],
    customers: [
      { id: 1, name: 'Ngozi Eze', tag: 'Repeat', note: 'Prefers WhatsApp updates' },
      { id: 2, name: 'Tunde Adeyemi', tag: 'New', note: 'Asked about gift sets' },
      { id: 3, name: 'Zainab Bello', tag: 'Repeat', note: 'Buys skincare monthly' }
    ],
    sales: [
      { id: 1, productId: 1, qty: 4, discount: 0, unitPrice: 18500, date: 'Dec 02' },
      { id: 2, productId: 4, qty: 2, discount: 2000, unitPrice: 38000, date: 'Dec 04' },
      { id: 3, productId: 2, qty: 5, discount: 0, unitPrice: 9000, date: 'Dec 06' },
      { id: 4, productId: 3, qty: 3, discount: 1500, unitPrice: 14000, date: 'Dec 09' },
      { id: 5, productId: 1, qty: 3, discount: 0, unitPrice: 18500, date: 'Dec 11' },
      { id: 6, productId: 8, qty: 2, discount: 1000, unitPrice: 24000, date: 'Dec 14' },
      { id: 7, productId: 7, qty: 4, discount: 0, unitPrice: 12500, date: 'Dec 16' },
      { id: 8, productId: 5, qty: 3, discount: 0, unitPrice: 7500, date: 'Dec 18' },
      { id: 9, productId: 1, qty: 2, discount: 0, unitPrice: 18500, date: 'Dec 20' },
      { id: 10, productId: 4, qty: 2, discount: 2000, unitPrice: 38000, date: 'Dec 22' },
      { id: 11, productId: 2, qty: 4, discount: 0, unitPrice: 9000, date: 'Dec 23' },
      { id: 12, productId: 6, qty: 3, discount: 0, unitPrice: 8500, date: 'Dec 24' }
    ],
    drafts: [],
    priceListIds: [1, 2, 3, 4],
    privacy: { approval: true, isolation: true, exportAllowed: true },
    ui: {
      productSearch: '',
      showProductForm: false,
      editProductId: null,
      showCustomerForm: false,
      platform: 'Instagram',
      priceTitle: 'Current price list',
      toast: ''
    }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  let state = clone(overview);
  let lastFocused = null;
  let toastTimer = null;

  const overlay = document.getElementById('demoOverlay');
  const main = document.getElementById('demoMain');
  const nav = document.getElementById('demoNav');
  const closeBtn = document.getElementById('demoClose');

  const viewTitles = {
    overview: 'Overview',
    products: 'Products & Customers',
    content: 'Content Studio',
    pricelists: 'Price Lists',
    sales: 'Sales',
    settings: 'Settings'
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function money(value) { return state.business.symbol + Number(value || 0).toLocaleString('en-NG'); }
  function productById(id) { return state.products.find(p => p.id === Number(id)); }
  function activeProducts() { return state.products.filter(p => p.active); }
  function salesTotals() {
    return state.sales.reduce((acc, s) => {
      const gross = s.qty * s.unitPrice;
      acc.gross += gross;
      acc.discount += Number(s.discount || 0);
      acc.net += gross - Number(s.discount || 0);
      return acc;
    }, { gross: 0, discount: 0, net: 0 });
  }
  function topProducts() {
    const totals = {};
    state.sales.forEach(s => { totals[s.productId] = (totals[s.productId] || 0) + s.qty * s.unitPrice - Number(s.discount || 0); });
    return Object.keys(totals).map(id => ({ product: productById(id), total: totals[id] }))
      .filter(x => x.product).sort((a, b) => b.total - a.total).slice(0, 4);
  }
  function generateDrafts() {
    const products = activeProducts();
    const platform = state.ui.platform;
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const themes = [
      'New arrivals spotlight', 'Behind the scenes', 'How to use it',
      'Customer question', 'Weekend price list', 'Care tips', 'Restock note'
    ];
    state.drafts = days.map((day, i) => {
      const product = products[i % Math.max(products.length, 1)];
      const text = product
        ? `${themes[i]}: ${product.name} (${product.variant}), ${money(product.price)}. ${product.description}. Message us to order or ask for our full price list.`
        : `${themes[i]}: Add an active product to generate a grounded caption with real details.`;
      return { id: i + 1, day, platform, theme: themes[i], productId: product ? product.id : null, caption: text, status: 'Draft' };
    });
    notify('Generated 7 drafts from your saved products.');
  }
  if (!state.drafts.length) {
    generateDrafts();
    state.ui.toast = '';
  }

  function notify(message) {
    state.ui.toast = message;
    const el = main.querySelector('.demo-toast');
    if (el) { el.textContent = message; el.hidden = false; }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.ui.toast = '';
      const t = main.querySelector('.demo-toast');
      if (t) t.hidden = true;
    }, 3800);
  }

  function headerBlock(title, subtitle, actions = '') {
    return `<div class="dm-head"><div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div><div class="dm-head-actions">${actions}</div></div>`;
  }
  function kpi(label, value, sub) {
    return `<div class="dm-kpi"><span>${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(sub)}</small></div>`;
  }
  function pill(text, tone = 'sage') { return `<em class="dm-pill ${tone}">${esc(text)}</em>`; }

  /* ---------------- VIEWS ---------------- */
  function viewOverview() {
    const totals = salesTotals();
    const top = topProducts();
    const max = Math.max(...top.map(t => t.total), 1);
    return `
      ${headerBlock('Good morning, Amara 👋', "Here is what is happening in Amara's Studio today.")}
      <div class="dm-quick">
        <button type="button" class="dm-quick-btn" data-action="goto-products-form">+ Add product</button>
        <button type="button" class="dm-quick-btn" data-action="generate-drafts">✦ Generate calendar</button>
        <button type="button" class="dm-quick-btn" data-action="goto-pricelists">▤ Create price list</button>
        <button type="button" class="dm-quick-btn" data-action="goto-sales-form">+ Record sale</button>
      </div>
      <div class="dm-kpi-row">
        ${kpi('Net sales', money(totals.net), `${state.sales.length} recorded orders`)}
        ${kpi('Orders', state.sales.length, 'Recorded transactions')}
        ${kpi('Active products', activeProducts().length, 'Saved source records')}
        ${kpi('Content drafts', state.drafts.filter(d => d.status === 'Draft').length, 'Awaiting your approval')}
      </div>
      <div class="dm-two">
        <section class="dm-card"><h3>Upcoming content drafts</h3>
          ${state.drafts.slice(0, 5).map(d => `<div class="dm-row"><span>${esc(d.day)} · ${esc(d.platform)}</span><em>${esc(d.theme)}</em>${pill(d.status, d.status === 'Approved' ? 'sage' : 'peach')}</div>`).join('')}
          <button type="button" class="dm-text-btn" data-goto="content">Open Content Studio →</button>
        </section>
        <section class="dm-card"><h3>Top products <small>by net sales</small></h3>
          ${top.map(t => `<div class="dm-bar-row"><span>${esc(t.product.name)}</span><div class="dm-bar"><i style="width:${Math.round(t.total / max * 100)}%"></i></div><strong>${money(t.total)}</strong></div>`).join('') || '<p class="dm-empty">Record a sale to see top products.</p>'}
        </section>
      </div>
      <section class="dm-card"><h3>Recent activity</h3>
        <div class="dm-row"><span>${esc(state.sales[state.sales.length - 1] ? state.sales[state.sales.length - 1].date : 'Today')}</span><em>Sale recorded and net sales recalculated</em>${pill('Recorded', 'sage')}</div>
        <div class="dm-row"><span>Today</span><em>Content drafts generated from saved products</em>${pill('Draft', 'peach')}</div>
        <div class="dm-row"><span>Today</span><em>Price list synced to product records</em>${pill('Accurate', 'sage')}</div>
      </section>
      <p class="dm-note">Demo workspace with sample data. Live accounts only show metrics calculated from data you enter.</p>`;
  }

  function viewProducts() {
    const q = state.ui.productSearch.trim().toLowerCase();
    const list = state.products.filter(p => (p.name + ' ' + p.category + ' ' + p.variant).toLowerCase().includes(q));
    return `
      ${headerBlock('Products & Customers', 'One source of truth for the facts used in captions, price lists and sales.',
        `<button type="button" class="dm-btn primary" data-action="toggle-product-form">+ Add product</button>`)}
      ${state.ui.showProductForm ? `<form class="dm-form-card" id="addProductForm">
        <h3>Add a product</h3>
        <div class="dm-form-grid">
          <label>Product name<input name="name" required placeholder="e.g. Lavender oil" /></label>
          <label>Variant<input name="variant" required placeholder="e.g. 50ml" /></label>
          <label>Category<input name="category" required placeholder="e.g. Skincare" /></label>
          <label>Price (${esc(state.business.currency)})<input name="price" type="number" min="0" required placeholder="12500" /></label>
        </div>
        <label>Description<input name="description" required placeholder="Saved facts used for grounded AI drafts" /></label>
        <div class="dm-form-actions"><button type="submit" class="dm-btn primary">Save product</button><button type="button" class="dm-btn ghost" data-action="toggle-product-form">Cancel</button></div>
      </form>` : ''}
      <section class="dm-card">
        <div class="dm-card-head"><h3>Products <small>${state.products.length} records</small></h3>
          <input class="dm-search" id="productSearch" type="search" value="${esc(state.ui.productSearch)}" placeholder="Search products" aria-label="Search products" />
        </div>
        <table class="dm-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          ${list.map(p => `<tr>
            <td><strong>${esc(p.name)}</strong><small>${esc(p.variant)} · ${esc(p.description)}</small></td>
            <td>${esc(p.category)}</td>
            <td class="dm-num">${state.ui.editProductId === p.id
              ? `<form class="dm-inline-form" data-edit-price="${p.id}"><input name="price" type="number" min="0" value="${p.price}" aria-label="New price for ${esc(p.name)}" required /><button type="submit" class="dm-btn tiny">Save</button><button type="button" class="dm-btn tiny ghost" data-action="cancel-edit">Cancel</button></form>`
              : money(p.price)}</td>
            <td>${pill(p.active ? 'Active' : 'Archived', p.active ? 'sage' : 'peach')}</td>
            <td class="dm-actions"><button type="button" class="dm-link" data-action="edit-price" data-id="${p.id}">Edit price</button><button type="button" class="dm-link" data-action="toggle-product" data-id="${p.id}">${p.active ? 'Archive' : 'Restore'}</button></td>
          </tr>`).join('') || '<tr><td colspan="5" class="dm-empty">No matching products.</td></tr>'}
        </tbody></table>
        <p class="dm-note">Change a price here once. Price lists and new captions read the updated source record.</p>
      </section>
      <section class="dm-card">
        <div class="dm-card-head"><h3>Customers <small>${state.customers.length} records</small></h3>
          <button type="button" class="dm-btn" data-action="toggle-customer-form">+ Add customer</button>
        </div>
        ${state.ui.showCustomerForm ? `<form class="dm-form-card inner" id="addCustomerForm">
          <div class="dm-form-grid">
            <label>Name<input name="name" required placeholder="Customer name" /></label>
            <label>Tag<select name="tag"><option>New</option><option>Repeat</option><option>VIP</option></select></label>
          </div>
          <label>Note<input name="note" placeholder="Optional note" /></label>
          <div class="dm-form-actions"><button type="submit" class="dm-btn primary">Save customer</button><button type="button" class="dm-btn ghost" data-action="toggle-customer-form">Cancel</button></div>
        </form>` : ''}
        ${state.customers.map(c => `<div class="dm-row"><span><strong>${esc(c.name)}</strong><small>${esc(c.note)}</small></span>${pill(c.tag, c.tag === 'New' ? 'peach' : 'sage')}</div>`).join('')}
      </section>`;
  }

  function viewContent() {
    return `
      ${headerBlock('Content Studio', 'AI drafts built only from your business profile and active product records.',
        `<label class="dm-select-wrap">Platform <select id="platformSelect" aria-label="Choose platform">${['Instagram', 'WhatsApp', 'Facebook', 'TikTok'].map(p => `<option ${state.ui.platform === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
         <button type="button" class="dm-btn primary" data-action="generate-drafts">✦ Generate 7 day plan</button>`)}
      <div class="dm-banner"><span>✦</span><div><strong>Grounded in your product data</strong><p>Uses saved descriptions and exact prices. Missing details are flagged, never invented. Nothing publishes automatically.</p></div></div>
      <div class="dm-calendar">
        ${state.drafts.map(d => `<article class="dm-cal-card">
          <div class="dm-cal-top"><span>${esc(d.day)} · ${esc(d.platform)}</span>${pill(d.status, d.status === 'Approved' ? 'sage' : 'peach')}</div>
          <h3>${esc(d.theme)}</h3>
          <label class="dm-caption-label">Caption draft</label>
          <textarea class="dm-caption" data-caption-id="${d.id}" rows="4" aria-label="Caption for ${esc(d.theme)}">${esc(d.caption)}</textarea>
          <div class="dm-cal-actions">
            <button type="button" class="dm-link" data-action="copy-caption" data-id="${d.id}">Copy</button>
            <button type="button" class="dm-link" data-action="save-caption" data-id="${d.id}">Save edit</button>
            <button type="button" class="dm-link" data-action="approve-draft" data-id="${d.id}">${d.status === 'Approved' ? 'Approved ✓' : 'Approve'}</button>
          </div>
        </article>`).join('')}
      </div>
      <p class="dm-note">Every draft stays editable until you approve it. Review prices before sharing.</p>`;
  }

  function viewPriceLists() {
    const selected = state.products.filter(p => state.priceListIds.includes(p.id));
    return `
      ${headerBlock('Price Lists', 'Customer ready price sheets built from exact saved product prices.',
        `<button type="button" class="dm-btn primary" data-action="copy-pricelist">Copy price list</button>
         <button type="button" class="dm-btn" data-action="export-pricelist">Export CSV</button>`)}
      <div class="dm-two wide-left">
        <section class="dm-card"><h3>Choose products</h3>
          ${state.products.map(p => `<label class="dm-check-row"><input type="checkbox" data-pl-id="${p.id}" ${state.priceListIds.includes(p.id) ? 'checked' : ''} /><span>${esc(p.name)} <small>${esc(p.variant)}</small></span><strong>${money(p.price)}</strong></label>`).join('')}
          <p class="dm-note">Deselect any product to leave it off the sheet.</p>
        </section>
        <section class="dm-price-sheet">
          <div class="dm-sheet-head"><span class="dm-sheet-logo">A</span><div><strong>${esc(state.business.name)}</strong><small>${esc(state.ui.priceTitle)} · ${esc(state.business.currency)}</small></div>${pill('Exact source prices', 'sage')}</div>
          ${selected.map(p => `<div class="dm-price-line"><span>${esc(p.name)} <small>${esc(p.variant)}</small></span><strong>${money(p.price)}</strong></div>`).join('') || '<p class="dm-empty">Select at least one product.</p>'}
          <div class="dm-sheet-foot">Change a product price once in Products &amp; Customers, then return here to see the updated price.</div>
        </section>
      </div>`;
  }

  function viewSales() {
    const totals = salesTotals();
    const buckets = [0, 0, 0, 0, 0, 0];
    state.sales.forEach((s, i) => { buckets[Math.min(5, Math.floor(i / 2))] += s.qty * s.unitPrice - Number(s.discount || 0); });
    const max = Math.max(...buckets, 1);
    return `
      ${headerBlock('Sales', 'Deterministic totals calculated in application code from recorded transactions.',
        `<button type="button" class="dm-btn primary" data-action="toggle-sale-form">+ Record sale</button>`)}
      <div class="dm-kpi-row three">
        ${kpi('Gross sales', money(totals.gross), 'Sum of quantity × unit price')}
        ${kpi('Discounts', money(totals.discount), 'Sum of recorded discounts')}
        ${kpi('Net sales', money(totals.net), 'Gross minus discounts')}
      </div>
      ${state.ui.showSaleForm ? `<form class="dm-form-card" id="addSaleForm">
        <h3>Record a sale</h3>
        <div class="dm-form-grid">
          <label>Product<select name="productId" required>${activeProducts().map(p => `<option value="${p.id}">${esc(p.name)} (${money(p.price)})</option>`).join('')}</select></label>
          <label>Quantity<input name="qty" type="number" min="1" value="1" required /></label>
          <label>Discount (${esc(state.business.currency)})<input name="discount" type="number" min="0" value="0" required /></label>
          <label>Date<input name="date" type="text" value="Today" required /></label>
        </div>
        <div class="dm-form-actions"><button type="submit" class="dm-btn primary">Save sale</button><button type="button" class="dm-btn ghost" data-action="toggle-sale-form">Cancel</button></div>
      </form>` : ''}
      <div class="dm-two">
        <section class="dm-card"><h3>Sales trend <small>net sales by recent order groups</small></h3>
          <div class="dm-chart">${buckets.map((v, i) => `<div style="height:${Math.max(6, Math.round(v / max * 100))}%"><span>G${i + 1}</span><em>${money(v)}</em></div>`).join('')}</div>
        </section>
        <section class="dm-card"><h3>Recorded transactions <small>${state.sales.length} entries</small></h3>
          <table class="dm-table compact"><thead><tr><th>Date</th><th>Product</th><th>Net</th><th></th></tr></thead><tbody>
            ${state.sales.slice().reverse().map(s => { const p = productById(s.productId); return `<tr><td>${esc(s.date)}</td><td>${esc(p ? p.name : 'Removed product')} × ${s.qty}</td><td class="dm-num">${money(s.qty * s.unitPrice - Number(s.discount || 0))}</td><td><button type="button" class="dm-link" data-action="delete-sale" data-id="${s.id}">Delete</button></td></tr>`; }).join('') || '<tr><td colspan="4" class="dm-empty">No transactions recorded yet.</td></tr>'}
          </tbody></table>
        </section>
      </div>
      <p class="dm-note">ConicUI never estimates or invents sales. Delete a transaction and the totals update immediately.</p>`;
  }

  function viewSettings() {
    return `
      ${headerBlock('Settings', 'Business context, privacy controls and data ownership.',
        `<button type="button" class="dm-btn" data-action="reset-demo">Reset demo data</button>`)}
      <div class="dm-two">
        <form class="dm-card" id="settingsForm"><h3>Business profile</h3>
          <label class="dm-field">Business name<input name="name" value="${esc(state.business.name)}" required /></label>
          <label class="dm-field">Category<input name="category" value="${esc(state.business.category)}" required /></label>
          <label class="dm-field">Audience<input name="audience" value="${esc(state.business.audience)}" required /></label>
          <label class="dm-field">Tone<input name="tone" value="${esc(state.business.tone)}" required /></label>
          <div class="dm-form-grid"><label>Currency<select name="currency"><option ${state.business.currency === 'NGN' ? 'selected' : ''} value="NGN|₦">NGN ₦</option><option ${state.business.currency === 'USD' ? 'selected' : ''} value="USD|$">USD $</option><option ${state.business.currency === 'GBP' ? 'selected' : ''} value="GBP|£">GBP £</option></select></label>
          <label>Timezone<input name="timezone" value="${esc(state.business.timezone)}" required /></label></div>
          <button type="submit" class="dm-btn primary">Save profile</button>
        </form>
        <section class="dm-card"><h3>Privacy and data control</h3>
          <label class="dm-check-row"><input type="checkbox" data-privacy="approval" ${state.privacy.approval ? 'checked' : ''} /><span><strong>Require owner approval</strong><small>AI drafts are never published automatically.</small></span></label>
          <label class="dm-check-row"><input type="checkbox" data-privacy="isolation" ${state.privacy.isolation ? 'checked' : ''} /><span><strong>Account isolation</strong><small>Records are scoped to this business only.</small></span></label>
          <label class="dm-check-row"><input type="checkbox" data-privacy="exportAllowed" ${state.privacy.exportAllowed ? 'checked' : ''} /><span><strong>Allow data export</strong><small>Owners can take their records with them.</small></span></label>
          <div class="dm-form-actions"><button type="button" class="dm-btn" data-action="export-data">Export my data (JSON)</button></div>
          <p class="dm-note">Currency, timezone, date and number formats are configurable. No payment card details are stored.</p>
        </section>
      </div>`;
  }

  const renderers = {
    overview: viewOverview,
    products: viewProducts,
    content: viewContent,
    pricelists: viewPriceLists,
    sales: viewSales,
    settings: viewSettings
  };

  function render() {
    nav.querySelectorAll('.demo-nav-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.view === state.view));
    main.innerHTML = `<div class="dm-toast" role="status" aria-live="polite" ${state.ui.toast ? '' : 'hidden'}>${esc(state.ui.toast)}</div>` + renderers[state.view]();
  }

  function go(view) {
    if (!renderers[view]) return;
    state.view = view;
    render();
    main.scrollTop = 0;
  }

  /* ---------------- EVENTS ---------------- */
  nav.addEventListener('click', event => {
    const btn = event.target.closest('.demo-nav-btn');
    if (btn) go(btn.dataset.view);
  });

  main.addEventListener('click', event => {
    const target = event.target.closest('[data-action], [data-goto]');
    if (!target) return;
    const action = target.dataset.action;
    const goView = target.dataset.goto;
    if (goView) { go(goView); return; }
    if (!action) return;
    const id = Number(target.dataset.id);

    switch (action) {
      case 'goto-products-form': state.ui.showProductForm = true; go('products'); focusFirst('#addProductForm input'); break;
      case 'goto-sales-form': state.ui.showSaleForm = true; go('sales'); focusFirst('#addSaleForm select'); break;
      case 'goto-pricelists': go('pricelists'); break;
      case 'generate-drafts': generateDrafts(); render(); break;
      case 'toggle-product-form': state.ui.showProductForm = !state.ui.showProductForm; render(); break;
      case 'toggle-customer-form': state.ui.showCustomerForm = !state.ui.showCustomerForm; render(); break;
      case 'toggle-sale-form': state.ui.showSaleForm = !state.ui.showSaleForm; render(); break;
      case 'edit-price': state.ui.editProductId = id; render(); focusFirst('[data-edit-price] input'); break;
      case 'cancel-edit': state.ui.editProductId = null; render(); break;
      case 'toggle-product': {
        const p = productById(id);
        if (p) { p.active = !p.active; notify(`${p.name} is now ${p.active ? 'active' : 'archived'}.`); render(); }
        break;
      }
      case 'copy-caption': {
        const d = state.drafts.find(x => x.id === id);
        if (d && navigator.clipboard) navigator.clipboard.writeText(d.caption).then(() => notify('Caption copied to your clipboard.'), () => notify('Caption ready to copy.'));
        else notify('Caption ready to copy.');
        break;
      }
      case 'save-caption': {
        const el = main.querySelector(`[data-caption-id="${id}"]`);
        const d = state.drafts.find(x => x.id === id);
        if (el && d) { d.caption = el.value; d.status = 'Draft'; notify('Caption edit saved as a draft.'); render(); }
        break;
      }
      case 'approve-draft': {
        const el = main.querySelector(`[data-caption-id="${id}"]`);
        const d = state.drafts.find(x => x.id === id);
        if (el && d) d.caption = el.value;
        if (d) { d.status = d.status === 'Approved' ? 'Draft' : 'Approved'; notify(d.status === 'Approved' ? 'Draft approved. Nothing is published automatically.' : 'Draft returned to review.'); render(); }
        break;
      }
      case 'copy-pricelist': {
        const lines = state.products.filter(p => state.priceListIds.includes(p.id)).map(p => `${p.name} (${p.variant}): ${money(p.price)}`);
        const text = `${state.business.name} · ${state.ui.priceTitle} · ${state.business.currency}\n` + lines.join('\n');
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => notify('Price list copied to your clipboard.'), () => notify('Price list ready to copy.'));
        else notify('Price list ready to copy.');
        break;
      }
      case 'export-pricelist': {
        const rows = [['Product', 'Variant', 'Price', 'Currency'], ...state.products.filter(p => state.priceListIds.includes(p.id)).map(p => [p.name, p.variant, p.price, state.business.currency])];
        downloadFile('conicui-price-list.csv', rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
        notify('Price list CSV downloaded.');
        break;
      }
      case 'delete-sale': state.sales = state.sales.filter(s => s.id !== id); notify('Sale deleted. Totals recalculated.'); render(); break;
      case 'export-data': downloadFile('conicui-demo-data.json', JSON.stringify(state, null, 2), 'application/json'); notify('Demo data exported.'); break;
      case 'reset-demo': state = clone(overview); generateDrafts(); state.ui.toast = ''; notify('Demo data reset.'); render(); break;
    }
  });

  main.addEventListener('input', event => {
    if (event.target.id === 'productSearch') {
      state.ui.productSearch = event.target.value;
      const pos = event.target.selectionStart;
      render();
      const input = document.getElementById('productSearch');
      if (input) { input.focus(); input.setSelectionRange(pos, pos); }
    }
  });

  main.addEventListener('change', event => {
    const el = event.target;
    if (el.id === 'platformSelect') { state.ui.platform = el.value; notify(`Platform set to ${el.value}. Regenerate to update drafts.`); }
    if (el.dataset.plId) {
      const id = Number(el.dataset.plId);
      state.priceListIds = el.checked ? [...new Set([...state.priceListIds, id])] : state.priceListIds.filter(x => x !== id);
      render();
    }
    if (el.dataset.privacy) { state.privacy[el.dataset.privacy] = el.checked; notify('Privacy setting updated.'); }
  });

  main.addEventListener('submit', event => {
    const form = event.target;
    event.preventDefault();
    const data = new FormData(form);

    if (form.id === 'addProductForm') {
      const price = Number(data.get('price'));
      if (!data.get('name') || !Number.isFinite(price) || price < 0) return;
      state.products.push({ id: Date.now(), name: String(data.get('name')).trim(), variant: String(data.get('variant')).trim(), category: String(data.get('category')).trim(), price, active: true, description: String(data.get('description')).trim() });
      state.ui.showProductForm = false;
      notify('Product saved. Price lists and drafts can now use it.');
      render();
    }
    if (form.matches('[data-edit-price]')) {
      const p = productById(form.dataset.editPrice);
      const price = Number(data.get('price'));
      if (p && Number.isFinite(price) && price >= 0) { p.price = price; state.ui.editProductId = null; notify(`${p.name} updated to ${money(price)}. Price lists use the new price.`); render(); }
    }
    if (form.id === 'addCustomerForm') {
      state.customers.push({ id: Date.now(), name: String(data.get('name')).trim(), tag: String(data.get('tag')), note: String(data.get('note')).trim() });
      state.ui.showCustomerForm = false;
      notify('Customer saved.');
      render();
    }
    if (form.id === 'addSaleForm') {
      const qty = Number(data.get('qty'));
      const discount = Number(data.get('discount'));
      const p = productById(data.get('productId'));
      if (!p || !Number.isFinite(qty) || qty < 1 || !Number.isFinite(discount) || discount < 0) return;
      state.sales.push({ id: Date.now(), productId: p.id, qty, discount, unitPrice: p.price, date: String(data.get('date')).trim() });
      state.ui.showSaleForm = false;
      notify('Sale recorded. Gross, discounts and net sales recalculated.');
      render();
    }
    if (form.id === 'settingsForm') {
      const [currency, symbol] = String(data.get('currency')).split('|');
      state.business = {
        name: String(data.get('name')).trim(), category: String(data.get('category')).trim(),
        audience: String(data.get('audience')).trim(), tone: String(data.get('tone')).trim(),
        currency, symbol, timezone: String(data.get('timezone')).trim()
      };
      notify('Business profile saved.');
      render();
    }
  });

  function focusFirst(selector) {
    const el = main.querySelector(selector);
    if (el) setTimeout(() => el.focus(), 0);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function open() {
    lastFocused = document.activeElement;
    state.view = 'overview';
    render();
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    overlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') close();
  });

  window.ConicUIDemo = { open, close };
})();
