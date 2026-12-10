(function () {
  const app = document.getElementById('app');
  const PAGE = window.PAGE.type;
  const qs = new URLSearchParams(location.search);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- dataLayer helpers (формат GA4 ecommerce) ----------
  function item(p, extra) {
    return Object.assign({ item_id: p.id, item_name: p.name, item_category: CATEGORIES[p.category].name, price: p.price, quantity: 1 }, extra || {});
  }
  function ecPush(event, ecommerce, extra) {
    dataLayer.push({ ecommerce: null });
    dataLayer.push(Object.assign({ event: event, ecommerce: Object.assign({ currency: 'PLN' }, ecommerce) }, extra || {}));
  }

  // ---------- Общий каркас ----------
  function shell(inner) {
    const unset = !window.GTM_ID || window.GTM_ID === 'GTM-XXXXXXX';
    app.innerHTML =
      '<div class="topbar">' + (unset ? 'GTM container is not set — edit <code>js/config.js</code>' : 'Test shop for GTM practice · free delivery over 300 zł') + '</div>' +
      '<header class="site"><a class="logo" href="index.html">STRIDE</a>' +
      '<nav class="main" aria-label="Main"><a href="category.html?cat=shoes">Shoes</a><a href="category.html?cat=clothing">Clothing</a><a href="category.html?cat=accessories">Accessories</a></nav>' +
      '<form class="search" action="search.html" method="get" role="search"><input name="q" type="search" placeholder="Search products" aria-label="Search products" value="' + esc(PAGE === 'listing' ? (qs.get('q') || '') : '') + '"><button type="submit">Search</button></form>' +
      '<a class="cart-link" id="cart-link" href="cart.html">Basket<span class="badge" id="cart-badge">' + Cart.count() + '</span></a></header>' +
      '<main>' + inner + '</main>' +
      '<footer class="site">STRIDE is a fictional brand for Google Tag Manager practice. No real orders are placed.</footer>';
  }
  function updateBadge() { const b = document.getElementById('cart-badge'); if (b) b.textContent = Cart.count(); }

  function toast(html) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 5000);
  }

  // ---------- Карточки ----------
  function card(p) {
    return '<article class="card" data-product-id="' + p.id + '">' +
      '<a class="card-link js-product-link" href="product.html?id=' + p.id + '" data-product-id="' + p.id + '">' +
      '<img src="' + productSVG(p) + '" alt="' + esc(p.name) + '" width="400" height="400"><h3>' + esc(p.name) + '</h3></a>' +
      '<p class="muted">' + CATEGORIES[p.category].name + '</p><p class="price">' + money(p.price) + '</p>' +
      '<button type="button" class="btn js-add-to-cart" data-product-id="' + p.id + '">Add to basket</button></article>';
  }
  const grid = list => '<div class="grid">' + list.map(card).join('') + '</div>';
  const notFound = msg => '<section class="notice"><h1>' + msg + '</h1><p><a class="btn" href="index.html">Back to home</a></p></section>';

  // ---------- Страницы ----------
  function home() {
    const feat = [0, 4, 5, 8].map(i => PRODUCTS[i]);
    return '<section class="hero"><div><h1>Run the city</h1><p>New season shoes, clothing and gear. Built for training, made for every day.</p>' +
      '<a class="btn" id="hero-cta" href="category.html?cat=shoes">Shop shoes</a></div>' +
      '<img src="' + productSVG(PRODUCTS[0]) + '" alt="Pulse Runner shoe" width="480" height="480"></section>' +
      '<h2>Shop by category</h2><div class="tiles">' +
      Object.keys(CATEGORIES).map(k => '<a class="tile" href="category.html?cat=' + k + '">' + CATEGORIES[k].name + '</a>').join('') + '</div>' +
      '<h2>New arrivals</h2>' + grid(feat);
  }

  function category() {
    const id = qs.get('cat'), c = CATEGORIES[id];
    if (!c) return notFound('Category not found');
    const list = PRODUCTS.filter(p => p.category === id);
    after = () => ecPush('view_item_list', { item_list_id: id, item_list_name: c.name, items: list.map((p, i) => item(p, { index: i })) });
    return '<h1>' + c.name + '</h1><p class="muted">' + list.length + ' products</p>' + grid(list);
  }

  function listing() {
    const q = qs.get('q') || '', list = searchProducts(q);
    after = () => {
      dataLayer.push({ event: 'search', search_term: q });
      ecPush('view_item_list', { item_list_id: 'search_results', item_list_name: 'Search results', items: list.map((p, i) => item(p, { index: i })) });
    };
    return '<h1>Search results for “' + esc(q) + '”</h1><p class="muted">' + list.length + ' results</p>' +
      (list.length ? grid(list) : '<section class="notice"><p>No products found. Try “shoes”, “hoodie” or “bag”.</p></section>');
  }

  function product() {
    const p = getProduct(qs.get('id'));
    if (!p) return notFound('Product not found');
    after = () => ecPush('view_item', { value: p.price, items: [item(p)] });
    const related = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 3);
    return '<section class="pdp"><img src="' + productSVG(p) + '" alt="' + esc(p.name) + '" width="560" height="560"><div>' +
      '<p class="muted">' + CATEGORIES[p.category].name + ' · SKU ' + p.id + '</p><h1 id="product-name">' + esc(p.name) + '</h1>' +
      '<p class="price big" id="product-price">' + money(p.price) + '</p><p>' + esc(p.desc) + '</p>' +
      '<label class="qty">Quantity <input id="qty" type="number" min="1" max="10" value="1"></label>' +
      '<button type="button" class="btn js-add-to-cart" id="add-to-cart" data-product-id="' + p.id + '">Add to basket</button></div></section>' +
      '<h2>You may also like</h2>' + grid(related);
  }

  function lineRows(lines, editable) {
    return '<table class="lines"><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th>' + (editable ? '<th></th>' : '') + '</tr></thead><tbody>' +
      lines.map(l => '<tr><td><img src="' + productSVG(l.product) + '" alt="" width="56" height="56"> ' + esc(l.product.name) + '</td><td>' + money(l.product.price) + '</td><td>' +
        (editable ? '<button type="button" class="qbtn" data-action="dec" data-id="' + l.product.id + '" aria-label="Decrease">−</button> ' + l.qty +
          ' <button type="button" class="qbtn" data-action="inc" data-id="' + l.product.id + '" aria-label="Increase">+</button>' : l.qty) +
        '</td><td>' + money(l.product.price * l.qty) + '</td>' +
        (editable ? '<td><button type="button" class="link js-remove" data-action="remove" data-id="' + l.product.id + '">Remove</button></td>' : '') + '</tr>').join('') + '</tbody></table>';
  }
  function totals(s) {
    return '<dl class="totals"><dt>Subtotal</dt><dd>' + money(s.subtotal) + '</dd><dt>Delivery</dt><dd>' + (s.shipping ? money(s.shipping) : 'Free') + '</dd><dt>Total</dt><dd class="price">' + money(s.total) + '</dd></dl>';
  }

  function basket() {
    const lines = Cart.detailed(), s = Cart.summary();
    // basket status
    after = () => ecPush('view_cart', { value: s.subtotal, items: lines.map(l => item(l.product, { quantity: l.qty })) }, { basket_status: lines.length ? 'filled' : 'empty' });
    if (!lines.length) return '<h1>Your basket</h1><section class="notice"><p>Your basket is empty.</p><a class="btn" href="index.html">Continue shopping</a></section>';
    return '<h1>Your basket</h1>' + lineRows(lines, true) + totals(s) + '<p><a class="btn" id="start-checkout" href="checkout.html">Checkout</a></p>';
  }

  function checkout() {
    const lines = Cart.detailed(), s = Cart.summary();
    if (!lines.length) return '<h1>Checkout</h1><section class="notice"><p>Your basket is empty.</p><a class="btn" href="index.html">Continue shopping</a></section>';
    // start order
    after = () => ecPush('begin_checkout', { value: s.subtotal, items: lines.map(l => item(l.product, { quantity: l.qty })) });
    return '<h1>Checkout</h1><div class="two"><form id="checkout-form"><h2>Delivery details</h2>' +
      '<label>Full name<input name="name" required autocomplete="name"></label>' +
      '<label>Email<input name="email" type="email" required autocomplete="email"></label>' +
      '<label>Address<input name="address" required autocomplete="street-address"></label>' +
      '<label>City<input name="city" required></label><label>Postcode<input name="zip" required></label>' +
      '<label>Payment<select name="payment"><option>Card</option><option>BLIK</option><option>Cash on delivery</option></select></label>' +
      '<button type="submit" class="btn" id="place-order">Place order</button></form>' +
      '<aside><h2>Order summary</h2>' + lineRows(lines, false) + totals(s) + '</aside></div>';
  }

  function thankYou() {
    let o = null; try { o = JSON.parse(localStorage.getItem('lastOrder')); } catch (e) {}
    if (!o) return notFound('No recent order found');
    // order (conversion)
    after = () => ecPush('purchase', {
      transaction_id: o.id, value: o.total, tax: o.tax, shipping: o.shipping,
      items: o.items.map(i => ({ item_id: i.id, item_name: i.name, item_category: i.category, price: i.price, quantity: i.qty }))
    });
    return '<section class="notice"><h1>Thank you for your order!</h1><p>Order number: <strong id="order-id">' + o.id + '</strong></p>' +
      '<p>Total paid: <strong>' + money(o.total) + '</strong></p><p class="muted">Reloading this page fires the purchase event again — useful for testing, but remember it when you debug.</p>' +
      '<a class="btn" href="index.html">Back to home</a></section>';
  }

  // ---------- Рендер ----------
  let after = null;
  const pages = { home: home, category: category, listing: listing, product: product, basket: basket, checkout: checkout, thank_you: thankYou };
  shell((pages[PAGE] || home)());

  // ---------- Действия ----------
  document.addEventListener('click', function (e) {
    const add = e.target.closest('.js-add-to-cart');
    if (add) {
      const p = getProduct(add.dataset.productId), qtyEl = document.getElementById('qty');
      const qty = add.id === 'add-to-cart' && qtyEl ? Math.min(10, Math.max(1, parseInt(qtyEl.value, 10) || 1)) : 1;
      Cart.add(p.id, qty); updateBadge();
      ecPush('add_to_cart', { value: p.price * qty, items: [item(p, { quantity: qty })] });
      toast('Added <strong>' + esc(p.name) + '</strong> to basket · <a href="cart.html">View basket</a>');
      return;
    }
    const act = e.target.closest('[data-action]');
    if (act && PAGE === 'basket') {
      const id = act.dataset.id, line = Cart.get().find(i => i.id === id);
      if (act.dataset.action === 'inc') Cart.setQty(id, line.qty + 1);
      if (act.dataset.action === 'dec') Cart.setQty(id, line.qty - 1);
      if (act.dataset.action === 'remove') {
        const p = getProduct(id); Cart.remove(id);
        ecPush('remove_from_cart', { value: p.price * line.qty, items: [item(p, { quantity: line.qty })] });
      }
      const lines = Cart.detailed(), main = document.querySelector('main');
      main.innerHTML = lines.length
        ? '<h1>Your basket</h1>' + lineRows(lines, true) + totals(Cart.summary()) + '<p><a class="btn" id="start-checkout" href="checkout.html">Checkout</a></p>'
        : '<h1>Your basket</h1><section class="notice"><p>Your basket is empty.</p><a class="btn" href="index.html">Continue shopping</a></section>';
      updateBadge();
    }
  });

  const form = document.getElementById('checkout-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    const lines = Cart.detailed(), s = Cart.summary();
    const order = {
      id: 'ORD-' + Date.now().toString().slice(-8), subtotal: s.subtotal, shipping: s.shipping, total: s.total,
      tax: +(s.total * 23 / 123).toFixed(2),
      items: lines.map(l => ({ id: l.product.id, name: l.product.name, category: CATEGORIES[l.product.category].name, price: l.product.price, qty: l.qty }))
    };
    localStorage.setItem('lastOrder', JSON.stringify(order));
    Cart.clear();
    location.href = 'thank-you.html';
  });

  if (after) after();
})();
