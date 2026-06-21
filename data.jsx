// data.jsx — catalog, storage layer, price engine, seed data
// Exported to window at the bottom.

const STORE = {
  users: 'cpw:v1:users',
  session: 'cpw:v1:session',
  data: (email) => 'cpw:v1:data:' + email.toLowerCase(),
};

// ---- Mock Costco catalog -------------------------------------------------
// price = the current price Costco "shows" right now.
const CATALOG = [
  { sku: '1655370', name: 'Kirkland Signature Organic Extra Virgin Olive Oil, 2 L', cat: 'Grocery', price: 18.99 },
  { sku: '1601099', name: 'Kirkland Signature Bath Tissue, 30 Rolls', cat: 'Household', price: 23.99 },
  { sku: '1287234', name: 'Kirkland Signature Almonds, 3 lb', cat: 'Grocery', price: 16.49 },
  { sku: '1129872', name: 'Organic Eggs, 24 ct', cat: 'Grocery', price: 8.99 },
  { sku: '7340123', name: 'LG 65" Class 4K UHD Smart TV', cat: 'Electronics', price: 599.99 },
  { sku: '1503344', name: 'Apple AirPods Pro (2nd Gen)', cat: 'Electronics', price: 189.99 },
  { sku: '9920011', name: 'Ninja Foodi 8-Qt Pressure Cooker', cat: 'Home', price: 129.99 },
  { sku: '1340099', name: 'Kirkland Signature Laundry Detergent Pacs, 152 ct', cat: 'Household', price: 21.99 },
  { sku: '4459087', name: 'Dyson V11 Cordless Vacuum', cat: 'Home', price: 449.99 },
  { sku: '2201567', name: 'Kirkland Signature Protein Bars, 20 ct', cat: 'Grocery', price: 18.99 },
  { sku: '8830124', name: 'Greenworks 80V Cordless Leaf Blower', cat: 'Seasonal', price: 159.99 },
  { sku: '3320981', name: 'Kirkland Signature Trail Mix, 4 lb', cat: 'Grocery', price: 13.99 },
  { sku: '1990223', name: 'Samsung 980 Pro 2 TB NVMe SSD', cat: 'Electronics', price: 144.99 },
  { sku: '5540982', name: 'Pendleton Sherpa Throw Blanket', cat: 'Home', price: 39.99 },
  { sku: '7712340', name: 'Kirkland Signature Coffee, Whole Bean, 3 lb', cat: 'Grocery', price: 17.49 },
  { sku: '6651209', name: 'Bose QuietComfort Headphones', cat: 'Electronics', price: 279.99 },
  { sku: '2230981', name: 'Kirkland Signature Vitamin D3, 600 ct', cat: 'Health', price: 11.99 },
  { sku: '9087123', name: 'Weber Spirit II 3-Burner Gas Grill', cat: 'Seasonal', price: 549.99 },
  { sku: '3398712', name: 'Kirkland Signature Maple Syrup, 1 L', cat: 'Grocery', price: 12.99 },
  { sku: '1120934', name: 'iRobot Roomba i4 EVO Robot Vacuum', cat: 'Home', price: 274.99 },
  { sku: '8870012', name: 'Kirkland Signature Men\u2019s Tencel Crew Socks, 8 pk', cat: 'Apparel', price: 14.99 },
  { sku: '4490871', name: 'Logitech MX Master 3S Mouse', cat: 'Electronics', price: 89.99 },
  { sku: '5567120', name: 'Kirkland Signature Diapers Size 4, 192 ct', cat: 'Household', price: 39.99 },
  { sku: '7781230', name: 'Vitamix E310 Explorian Blender', cat: 'Home', price: 299.99 },
  { sku: '3340987', name: 'Kirkland Signature Cashew Clusters, 2 lb', cat: 'Grocery', price: 12.49 },
  { sku: '9912034', name: 'Garmin Forerunner 165 GPS Watch', cat: 'Electronics', price: 249.99 },
  { sku: '2201990', name: 'Kirkland Signature Sparkling Water, 35 ct', cat: 'Grocery', price: 9.49 },
  { sku: '6678123', name: 'Cuisinart 14-Cup Food Processor', cat: 'Home', price: 169.99 },
];

const CAT_LIST = ['Grocery', 'Household', 'Electronics', 'Home', 'Apparel', 'Health', 'Seasonal'];

// ---- Helpers -------------------------------------------------------------
const uid = () => Math.random().toString(36).slice(2, 10);
const nowISO = () => new Date().toISOString();
const money = (n) => '$' + Number(n).toFixed(2);
const DAY = 86400000;

function daysSince(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
}
function daysLeft(iso) {
  return Math.max(0, 30 - daysSince(iso));
}
function isInWindow(iso) {
  return daysSince(iso) < 30;
}
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtDateShort(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function daysAgoISO(d) {
  return new Date(Date.now() - d * DAY).toISOString();
}

// ---- Storage -------------------------------------------------------------
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function writeJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}

function getUsers() { return readJSON(STORE.users, {}); }
function saveUsers(u) { writeJSON(STORE.users, u); }

function getSession() { return readJSON(STORE.session, null); }
function setSession(email) {
  if (email) localStorage.setItem(STORE.session, JSON.stringify(email));
  else localStorage.removeItem(STORE.session);
}

function emptyUserData(email) {
  return {
    purchases: [],
    emails: [],
    settings: { alertEmail: email, notify: true, threshold: 0 },
    lastCheck: null,
  };
}
function getData(email) {
  if (!email) return emptyUserData('');
  return readJSON(STORE.data(email), emptyUserData(email));
}
function saveData(email, data) { writeJSON(STORE.data(email), data); }

// ---- Auth ----------------------------------------------------------------
function genCode() { return String(Math.floor(100000 + Math.random() * 900000)); }

// Email format + common-typo validation. Returns an error string or null.
function validateEmail(email) {
  if (!email) return 'Please enter your email.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return 'Please enter a valid email address.';
  const domain = email.split('@')[1].toLowerCase();
  const typos = { 'gmial.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gnail.com': 'gmail.com', 'yhaoo.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'iclould.com': 'icloud.com' };
  if (typos[domain]) return 'Did you mean ' + email.split('@')[0] + '@' + typos[domain] + '?';
  return null;
}

// Password strength 0-4 with a label.
function passwordStrength(pw) {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) s++;
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score: Math.min(s, 4), label: labels[Math.min(s, 4)] };
}

// Step 1 of signup: create an UNVERIFIED account and "email" a code.
function signup(name, email, password) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  if (!name.trim()) return { error: 'Please enter your name.' };
  const emErr = validateEmail(email);
  if (emErr) return { error: emErr };
  if (users[email]) return { error: 'An account with that email already exists — try logging in.' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' };
  const code = genCode();
  users[email] = { name: name.trim(), email, password, joined: nowISO(), verified: false, code, codeSentAt: nowISO() };
  saveUsers(users);
  saveData(email, emptyUserData(email));
  return { user: users[email], code, needsVerify: true };
}

// Step 2 of signup (or re-verify on login): confirm the emailed code.
function verifyEmailCode(email, code) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  const u = users[email];
  if (!u) return { error: 'Account not found.' };
  if (String(code).trim() !== String(u.code)) return { error: 'That code isn’t right — check it and try again.' };
  u.verified = true; delete u.code; saveUsers(users);
  setSession(email);
  return { user: u };
}

function resendCode(email) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  const u = users[email];
  if (!u) return { error: 'Account not found.' };
  u.code = genCode(); u.codeSentAt = nowISO(); saveUsers(users);
  return { code: u.code };
}

function login(email, password) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  const u = users[email];
  if (!u) return { error: 'No account found for that email.' };
  if (u.password !== password) return { error: 'Incorrect password — please try again.' };
  if (!u.verified) {
    u.code = genCode(); u.codeSentAt = nowISO(); saveUsers(users);
    return { needsVerify: true, user: u, code: u.code };
  }
  setSession(email);
  return { user: u };
}
function currentUser() {
  const email = getSession();
  if (!email) return null;
  const users = getUsers();
  return users[email] || null;
}

// ---- Receipt "scan" ------------------------------------------------------
// Returns a set of line items as if extracted from an uploaded receipt.
function scanReceipt() {
  const count = 4 + Math.floor(Math.random() * 4); // 4-7 items
  const pool = [...CATALOG].sort(() => Math.random() - 0.5).slice(0, count);
  return pool.map((c) => ({
    id: uid(),
    sku: c.sku,
    name: c.name,
    cat: c.cat,
    purchasePrice: c.price,
    keep: true,
  }));
}

// ---- Price engine --------------------------------------------------------
// Runs a "scan of Costco.com". For each watched item still in its 30-day
// window, there's a chance the current price drops. Returns new alert emails.
function runPriceCheck(email, opts = {}) {
  const data = getData(email);
  const newEmails = [];
  const force = opts.force || [];

  data.purchases.forEach((p) => {
    p.items.forEach((it) => {
      // expire items past window
      if (!isInWindow(p.date)) {
        if (it.status === 'watching') it.status = 'expired';
        return;
      }
      if (it.status === 'claimed' || it.status === 'expired') return;

      let dropped = false;
      const forced = force.find((f) => f.itemId === it.id);
      if (forced) {
        it.currentPrice = +(it.purchasePrice * (1 - forced.pct)).toFixed(2);
        dropped = true;
      } else if (it.status === 'watching' && Math.random() < 0.28) {
        const pct = 0.06 + Math.random() * 0.22; // 6-28% drop
        const candidate = +(it.purchasePrice * (1 - pct)).toFixed(2);
        if (candidate < it.currentPrice) { it.currentPrice = candidate; dropped = true; }
      }

      if (dropped && it.currentPrice < it.purchasePrice) {
        it.status = 'dropped';
        it.droppedAt = nowISO();
        const savings = +(it.purchasePrice - it.currentPrice).toFixed(2);
        newEmails.push({
          id: uid(),
          at: nowISO(),
          read: false,
          itemId: it.id,
          purchaseId: p.id,
          sku: it.sku,
          name: it.name,
          was: it.purchasePrice,
          now: it.currentPrice,
          savings,
          daysLeft: daysLeft(p.date),
        });
      }
    });
  });

  if (newEmails.length) data.emails = [...newEmails, ...data.emails];
  data.lastCheck = nowISO();
  saveData(email, data);
  return { data, newEmails };
}

// ---- Mutations -----------------------------------------------------------
function addPurchase(email, items, dateISO, source) {
  const data = getData(email);
  const purchase = {
    id: uid(),
    date: dateISO || nowISO(),
    source: source || 'receipt',
    items: items.filter((i) => i.keep !== false).map((i) => ({
      id: uid(),
      sku: i.sku,
      name: i.name,
      cat: i.cat,
      purchasePrice: +Number(i.purchasePrice).toFixed(2),
      currentPrice: +Number(i.purchasePrice).toFixed(2),
      status: isInWindow(dateISO || nowISO()) ? 'watching' : 'expired',
    })),
  };
  data.purchases = [purchase, ...data.purchases];
  saveData(email, data);
  return purchase;
}
function claimItem(email, itemId) {
  const data = getData(email);
  data.purchases.forEach((p) => p.items.forEach((it) => {
    if (it.id === itemId) { it.status = 'claimed'; it.claimedAt = nowISO(); }
  }));
  saveData(email, data);
  return data;
}
function markEmailRead(email, emailId) {
  const data = getData(email);
  const e = data.emails.find((x) => x.id === emailId);
  if (e) e.read = true;
  saveData(email, data);
  return data;
}
function markAllRead(email) {
  const data = getData(email);
  data.emails.forEach((e) => e.read = true);
  saveData(email, data);
  return data;
}
function deletePurchase(email, purchaseId) {
  const data = getData(email);
  data.purchases = data.purchases.filter((p) => p.id !== purchaseId);
  saveData(email, data);
  return data;
}
function saveSettings(email, settings) {
  const data = getData(email);
  data.settings = { ...data.settings, ...settings };
  saveData(email, data);
  return data;
}

// ---- Derived stats -------------------------------------------------------
function computeStats(data) {
  let watching = 0, dropped = 0, claimed = 0, expired = 0;
  let foundSavings = 0, claimedSavings = 0, itemsTracked = 0;
  data.purchases.forEach((p) => p.items.forEach((it) => {
    itemsTracked++;
    if (it.status === 'watching') watching++;
    else if (it.status === 'dropped') { dropped++; foundSavings += (it.purchasePrice - it.currentPrice); }
    else if (it.status === 'claimed') { claimed++; claimedSavings += (it.purchasePrice - it.currentPrice); }
    else if (it.status === 'expired') expired++;
  }));
  const unread = data.emails.filter((e) => !e.read).length;
  return {
    watching, dropped, claimed, expired, itemsTracked,
    foundSavings: +foundSavings.toFixed(2),
    claimedSavings: +claimedSavings.toFixed(2),
    unread,
    purchases: data.purchases.length,
  };
}

// ---- Seed demo account ---------------------------------------------------
function seedDemo() {
  const users = getUsers();
  const demoEmail = 'demo@pricewatch.app';
  if (users[demoEmail]) {
    // Migrate an existing demo account created before email verification existed.
    if (!users[demoEmail].verified) {
      users[demoEmail].verified = true;
      delete users[demoEmail].code;
      saveUsers(users);
    }
    return;
  }
  users[demoEmail] = { name: 'Alex Rivera', email: demoEmail, password: 'demo', joined: daysAgoISO(40), verified: true };
  saveUsers(users);

  const pick = (sku) => CATALOG.find((c) => c.sku === sku);
  const mk = (sku, pp, status, curMul) => {
    const c = pick(sku);
    return {
      id: uid(), sku: c.sku, name: c.name, cat: c.cat,
      purchasePrice: pp,
      currentPrice: curMul != null ? +(pp * curMul).toFixed(2) : pp,
      status,
      ...(status === 'dropped' ? { droppedAt: daysAgoISO(1) } : {}),
      ...(status === 'claimed' ? { claimedAt: daysAgoISO(2) } : {}),
    };
  };

  const purchases = [
    {
      id: uid(), date: daysAgoISO(3), source: 'receipt',
      items: [
        mk('7340123', 649.99, 'dropped', 0.923),   // TV dropped to 599.99
        mk('1503344', 199.99, 'dropped', 0.95),     // AirPods dropped to 189.99
        mk('1601099', 23.99, 'watching'),
        mk('1129872', 8.99, 'watching'),
        mk('7712340', 17.49, 'watching'),
      ],
    },
    {
      id: uid(), date: daysAgoISO(9), source: 'receipt',
      items: [
        mk('4459087', 499.99, 'dropped', 0.90),     // Dyson dropped to 449.99
        mk('9920011', 129.99, 'watching'),
        mk('1340099', 21.99, 'watching'),
        mk('3320981', 13.99, 'watching'),
      ],
    },
    {
      id: uid(), date: daysAgoISO(15), source: 'manual',
      items: [
        mk('6651209', 299.99, 'claimed', 0.933),    // Bose claimed (was 299.99 -> 279.99)
        mk('1990223', 144.99, 'watching'),
        mk('2230981', 11.99, 'watching'),
      ],
    },
    {
      id: uid(), date: daysAgoISO(34), source: 'receipt', // expired window
      items: [
        mk('9087123', 599.99, 'expired'),
        mk('5540982', 39.99, 'expired'),
      ],
    },
  ];

  const emails = [
    mkEmail(purchases[0].items[0], purchases[0], 1),
    mkEmail(purchases[0].items[1], purchases[0], 1),
    mkEmail(purchases[1].items[0], purchases[1], 2),
  ];

  const data = {
    purchases,
    emails,
    settings: { alertEmail: demoEmail, notify: true, threshold: 0 },
    lastCheck: daysAgoISO(1),
  };
  saveData(demoEmail, data);
}
function mkEmail(it, p, ago) {
  return {
    id: uid(), at: daysAgoISO(ago), read: ago > 1, itemId: it.id, purchaseId: p.id,
    sku: it.sku, name: it.name, was: it.purchasePrice, now: it.currentPrice,
    savings: +(it.purchasePrice - it.currentPrice).toFixed(2), daysLeft: daysLeft(p.date),
  };
}

Object.assign(window, {
  CATALOG, CAT_LIST, money, uid, nowISO, daysSince, daysLeft, isInWindow,
  fmtDate, fmtDateShort,
  getUsers, getSession, setSession, getData, saveData,
  signup, login, currentUser, scanReceipt, runPriceCheck,
  verifyEmailCode, resendCode, validateEmail, passwordStrength, genCode,
  addPurchase, claimItem, markEmailRead, markAllRead, deletePurchase, saveSettings,
  computeStats, seedDemo,
});
