// 1) создаёт dataLayer, 2) пишет page-level данные ДО загрузки GTM,
// 3) рисует дебаг-панель dataLayer, 4) загружает GTM.
window.dataLayer = window.dataLayer || [];

(function () {
  // ---------- Дебаг-панель: ловим все push() ----------
  const log = [];
  let panelBody, toggleBtn;
  const origPush = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = function () {
    for (let i = 0; i < arguments.length; i++) {
      let copy; try { copy = JSON.parse(JSON.stringify(arguments[i])); } catch (e) { copy = { note: 'not serializable' }; }
      log.push(copy);
    }
    render();
    return origPush.apply(null, arguments);
  };

  function render() {
    if (!panelBody) return;
    toggleBtn.textContent = 'dataLayer (' + log.length + ')';
    panelBody.textContent = '';
    log.forEach(function (o, i) {
      const d = document.createElement('details');
      const s = document.createElement('summary');
      s.textContent = (i + 1) + '. ' + (o.event || (o.ecommerce === null ? 'ecommerce: null' : 'data / page-level'));
      const pre = document.createElement('pre');
      pre.textContent = JSON.stringify(o, null, 2);
      d.appendChild(s); d.appendChild(pre); panelBody.appendChild(d);
    });
    panelBody.scrollTop = panelBody.scrollHeight;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const wrap = document.createElement('div');
    wrap.id = 'dl-debug';
    toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    panelBody = document.createElement('div');
    panelBody.className = 'dl-body';
    panelBody.hidden = true;
    toggleBtn.addEventListener('click', function () { panelBody.hidden = !panelBody.hidden; });
    wrap.appendChild(panelBody); wrap.appendChild(toggleBtn);
    document.body.appendChild(wrap);
    render();
  });

  // ---------- Page-level данные ----------
  function pageData() {
    const p = window.PAGE || {}, qs = new URLSearchParams(location.search);
    const sum = Cart.summary();
    const d = { page_type: p.type, currency: 'PLN', cart_count: Cart.count(), cart_value: sum.subtotal };

    if (p.type === 'category') {
      const id = qs.get('cat'), c = CATEGORIES[id];
      if (c) {
        d.category_id = id; d.category_name = c.name;
        d.product_ids = PRODUCTS.filter(x => x.category === id).map(x => x.id);
      }
    }
    if (p.type === 'listing') {
      const res = searchProducts(qs.get('q'));
      d.search_term = qs.get('q') || ''; d.results_count = res.length;
      d.product_ids = res.map(x => x.id);
    }
    if (p.type === 'product') {
      const pr = getProduct(qs.get('id'));
      if (pr) {
        d.product_id = pr.id; d.product_name = pr.name; d.product_price = pr.price;
        d.product_category = CATEGORIES[pr.category].name;
      }
    }
    if (p.type === 'basket' || p.type === 'checkout') {
      d.product_ids = Cart.detailed().map(l => l.product.id);
      d.basket_items = Cart.detailed().map(l => ({ id: l.product.id, price: l.product.price, qty: l.qty }));
    }
    if (p.type === 'thank_you') {
      let o = null; try { o = JSON.parse(localStorage.getItem('lastOrder')); } catch (e) {}
      if (o) {
        d.transaction_id = o.id; d.order_value = o.total;
        d.product_ids = o.items.map(i => i.id);
        d.basket_items = o.items.map(i => ({ id: i.id, price: i.price, qty: i.qty }));
      }
    }
    return d;
  }
  window.dataLayer.push(pageData());

  // ---------- Загрузка GTM ----------
  const id = window.GTM_ID;
  if (id && /^GTM-[A-Z0-9]+$/.test(id) && id !== 'GTM-XXXXXXX') {
    (function (w, d, s, l, i) {
      w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      const f = d.getElementsByTagName(s)[0], j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
      j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
      f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', id);
  } else {
    console.warn('[stride-shop] GTM container ID is not set — edit js/config.js');
  }
})();
