// Каталог. Бренд вымышленный (STRIDE) — без чужих логотипов и торговых знаков.
const CATEGORIES = {
  shoes:       { name: 'Shoes' },
  clothing:    { name: 'Clothing' },
  accessories: { name: 'Accessories' }
};

const PRODUCTS = [
  { id: 'SH-1001', name: 'Pulse Runner',    category: 'shoes',       price: 549, color: '#1b3cff', type: 'shoe',     desc: 'Lightweight road running shoes with a responsive foam midsole.' },
  { id: 'SH-1002', name: 'Court Classic',   category: 'shoes',       price: 429, color: '#f2f2f2', type: 'shoe',     desc: 'Low-top leather court shoes. Clean look, all-day comfort.' },
  { id: 'SH-1003', name: 'Terrain Trail',   category: 'shoes',       price: 599, color: '#2f6b3f', type: 'shoe',     desc: 'Grippy trail shoes with a water-repellent upper.' },
  { id: 'SH-1004', name: 'Street Low',      category: 'shoes',       price: 379, color: '#e8452c', type: 'shoe',     desc: 'Everyday sneakers with a cushioned insole.' },
  { id: 'CL-2001', name: 'Essential Tee',   category: 'clothing',    price: 129, color: '#ffffff', type: 'tee',      desc: 'Soft organic cotton t-shirt in a regular fit.' },
  { id: 'CL-2002', name: 'Training Hoodie', category: 'clothing',    price: 299, color: '#1b3cff', type: 'hoodie',   desc: 'Warm fleece hoodie for training and travel.' },
  { id: 'CL-2003', name: 'Track Jacket',    category: 'clothing',    price: 349, color: '#111111', type: 'jacket',   desc: 'Full-zip track jacket with a stand-up collar.' },
  { id: 'CL-2004', name: 'Sprint Shorts',   category: 'clothing',    price: 159, color: '#e8452c', type: 'shorts',   desc: 'Quick-dry running shorts with a zip pocket.' },
  { id: 'AC-3001', name: 'Daily Backpack',  category: 'accessories', price: 219, color: '#111111', type: 'backpack', desc: '22 L backpack with a padded laptop sleeve.' },
  { id: 'AC-3002', name: 'Sport Cap',       category: 'accessories', price: 89,  color: '#1b3cff', type: 'cap',      desc: 'Breathable cap with an adjustable strap.' },
  { id: 'AC-3003', name: 'Crew Socks 3-pack', category: 'accessories', price: 59, color: '#ffffff', type: 'socks',   desc: 'Cushioned crew socks, pack of three pairs.' },
  { id: 'AC-3004', name: 'Gym Bottle',      category: 'accessories', price: 49,  color: '#2f6b3f', type: 'bottle',   desc: '750 ml bottle that keeps drinks cold for 12 hours.' }
];

function getProduct(id) { return PRODUCTS.find(p => p.id === id); }

function searchProducts(q) {
  q = (q || '').trim().toLowerCase();
  if (!q) return [];
  return PRODUCTS.filter(p =>
    (p.name + ' ' + p.category + ' ' + CATEGORIES[p.category].name + ' ' + p.desc).toLowerCase().includes(q));
}

function money(n) { return n.toFixed(2).replace('.', ',') + ' zł'; }

// Картинки рисуем SVG-ом, чтобы сайт не зависел от внешних файлов.
function productSVG(p) {
  const c = p.color, k = '#111';
  const S = `stroke="${k}" stroke-width="3" stroke-linejoin="round"`;
  const shapes = {
    shoe: `<path d="M22 128V104Q62 100 86 78L106 94Q152 94 180 116V134H22Z" fill="${c}" ${S}/><rect x="18" y="132" width="166" height="16" rx="8" fill="#fff" ${S}/><path d="M96 98L84 122M112 100L100 124M128 102L116 126" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    tee: `<path d="M62 38L90 28Q100 46 110 28L138 38L176 70L156 92L140 80V166H60V80L44 92L24 70Z" fill="${c}" ${S}/>`,
    hoodie: `<path d="M60 44L88 34Q100 52 112 34L140 44L178 78L162 170H138V86L120 166H80L62 86V170H38L22 78Z" fill="${c}" ${S}/><path d="M84 36Q100 70 116 36" fill="none" stroke="${k}" stroke-width="3"/><rect x="76" y="120" width="48" height="26" rx="6" fill="none" stroke="#fff" stroke-width="3"/>`,
    jacket: `<path d="M60 40L88 30Q100 44 112 30L140 40L178 76L162 170H138V86L120 166H80L62 86V170H38L22 76Z" fill="${c}" ${S}/><path d="M100 44V166" stroke="#fff" stroke-width="3"/>`,
    shorts: `<path d="M52 46H148L158 152H110L100 96L90 152H42Z" fill="${c}" ${S}/><path d="M52 60H148" stroke="#fff" stroke-width="4"/>`,
    backpack: `<path d="M80 52Q80 30 100 30Q120 30 120 52" fill="none" stroke="${k}" stroke-width="5"/><rect x="54" y="46" width="92" height="124" rx="30" fill="${c}" ${S}/><rect x="72" y="110" width="56" height="42" rx="10" fill="none" stroke="#fff" stroke-width="3"/>`,
    cap: `<path d="M44 124Q44 56 104 56Q162 56 162 124Z" fill="${c}" ${S}/><path d="M104 122Q176 114 188 138Q142 140 104 132Z" fill="${c}" ${S}/>`,
    socks: `<path d="M78 30H122V108L152 134Q164 162 132 168Q96 168 80 142Z" fill="${c}" ${S}/><path d="M78 48H122M78 62H122" stroke="${k}" stroke-width="4"/>`,
    bottle: `<rect x="82" y="30" width="36" height="26" rx="6" fill="${k}"/><rect x="72" y="54" width="56" height="118" rx="14" fill="${c}" ${S}/><path d="M72 100H128" stroke="#fff" stroke-width="4"/>`
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f3f3f3"/>${shapes[p.type]}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
