// Корзина в localStorage — держится между страницами.
const Cart = {
  get() { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch (e) { return []; } },
  save(items) { localStorage.setItem('cart', JSON.stringify(items)); },
  add(id, qty) {
    const items = this.get(), line = items.find(i => i.id === id);
    if (line) line.qty += qty; else items.push({ id: id, qty: qty });
    this.save(items);
  },
  setQty(id, qty) {
    const items = this.get(), line = items.find(i => i.id === id);
    if (line) line.qty = Math.max(1, qty);
    this.save(items);
  },
  remove(id) { this.save(this.get().filter(i => i.id !== id)); },
  clear() { this.save([]); },
  detailed() {
    return this.get().map(i => ({ product: getProduct(i.id), qty: i.qty })).filter(l => l.product);
  },
  count() { return this.detailed().reduce((s, l) => s + l.qty, 0); },
  summary() {
    const subtotal = this.detailed().reduce((s, l) => s + l.product.price * l.qty, 0);
    const shipping = subtotal === 0 ? 0 : (subtotal >= 300 ? 0 : 19.99);
    return { subtotal: subtotal, shipping: shipping, total: +(subtotal + shipping).toFixed(2) };
  }
};
