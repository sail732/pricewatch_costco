// app.jsx — root: shell, routing, state, tweaks
const { useState: useS, useEffect: useE, useRef: useR } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": "sage",
  "font": "editorial",
  "radius": 14,
  "density": "regular"
}/*EDITMODE-END*/;

const PALETTES = {
  sage: {
    bg: '#f4f2ea', surface: '#fbfaf4', surface2: '#f0ede2', ink: '#2a281f', inkSoft: '#5d5949',
    muted: '#8a8472', line: '#e3dfd1', primary: '#5b7150', primaryInk: '#fbfaf4', primarySoft: '#e7ebe0',
    accent: '#b06a4c', good: '#5a7d4e', goodSoft: '#e6efe0', warn: '#b9863e', danger: '#a85440',
    info: '#5f7a86', infoSoft: '#e3ebee', done: '#7a7259', doneSoft: '#ece9dd',
  },
  clay: {
    bg: '#f6f1ea', surface: '#fdfaf5', surface2: '#f1e9df', ink: '#2e271f', inkSoft: '#63584c',
    muted: '#94897a', line: '#e8ddce', primary: '#b06140', primaryInk: '#fdfaf5', primarySoft: '#f1e1d6',
    accent: '#6f7b53', good: '#637d4a', goodSoft: '#e9efdf', warn: '#bb8638', danger: '#9f4e38',
    info: '#6c7a80', infoSoft: '#e6ecee', done: '#7e735c', doneSoft: '#ede9dd',
  },
  forest: {
    bg: '#eef0e8', surface: '#f8faf3', surface2: '#e6e9dd', ink: '#22291f', inkSoft: '#4d5645',
    muted: '#7e8771', line: '#dadfcb', primary: '#3c5a44', primaryInk: '#f8faf3', primarySoft: '#dde6da',
    accent: '#bb8a3c', good: '#4f7846', goodSoft: '#e1ecdd', warn: '#b3863a', danger: '#9e5236',
    info: '#5c7680', infoSoft: '#e1eaec', done: '#6f7458', doneSoft: '#e8e8da',
  },
};
const FONTS = {
  editorial: { display: "'Newsreader', Georgia, serif", body: "'Hanken Grotesk', system-ui, sans-serif" },
  grotesk: { display: "'Hanken Grotesk', system-ui, sans-serif", body: "'Hanken Grotesk', system-ui, sans-serif" },
};

function applyTheme(t) {
  const p = PALETTES[t.palette] || PALETTES.sage;
  const f = FONTS[t.font] || FONTS.editorial;
  const r = document.documentElement.style;
  Object.entries({
    '--bg': p.bg, '--surface': p.surface, '--surface-2': p.surface2, '--ink': p.ink, '--ink-soft': p.inkSoft,
    '--muted': p.muted, '--line': p.line, '--primary': p.primary, '--primary-ink': p.primaryInk, '--primary-soft': p.primarySoft,
    '--accent': p.accent, '--good': p.good, '--good-soft': p.goodSoft, '--warn': p.warn, '--danger': p.danger,
    '--info': p.info, '--info-soft': p.infoSoft, '--done': p.done, '--done-soft': p.doneSoft,
    '--font-display': f.display, '--font-body': f.body,
    '--radius': t.radius + 'px',
    '--pad': t.density === 'compact' ? '16px' : t.density === 'comfy' ? '28px' : '22px',
  }).forEach(([k, v]) => r.setProperty(k, v));
}

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'upload', label: 'Add receipt', icon: 'upload' },
  { id: 'history', label: 'Purchases', icon: 'history' },
  { id: 'alerts', label: 'Alerts', icon: 'bell' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  // Always start on the auth screen — don't auto-resume a saved session.
  const [user, setUser] = useS(null);
  const [route, setRoute] = useS('dashboard');
  const [data, setData] = useS(null);
  const [checking, setChecking] = useS(false);
  const [toasts, setToasts] = useS([]);
  const [manual, setManual] = useS(false);

  useE(() => { applyTheme(t); }, [t.palette, t.font, t.radius, t.density]);

  function refresh() { if (user) setData({ ...getData(user.email) }); }

  function pushToast(toast) {
    const id = uid();
    setToasts((xs) => [...xs, { id, ...toast }]);
    setTimeout(() => setToasts((xs) => xs.filter((x) => x.id !== id)), 4200);
  }
  function dismissToast(id) { setToasts((xs) => xs.filter((x) => x.id !== id)); }

  function onAuthed(u) {
    setUser(u);
    setData(getData(u.email));
    setRoute('dashboard');
  }
  function logout() { setSession(null); setUser(null); setData(null); setRoute('dashboard'); }

  function runCheck() {
    if (!user || checking) return;
    setChecking(true);
    setTimeout(() => {
      const { newEmails } = runPriceCheck(user.email);
      refresh();
      setChecking(false);
      if (newEmails.length) {
        const total = newEmails.reduce((s, e) => s + e.savings, 0);
        pushToast({ title: `${newEmails.length} new price drop${newEmails.length > 1 ? 's' : ''}!`, msg: `${money(total)} ready to claim \u00b7 email sent`, icon: 'trending-down', tone: 'good' });
      } else {
        pushToast({ title: 'All prices checked', msg: 'No drops right now \u2014 we\u2019ll keep watching.', icon: 'shield', tone: 'info' });
      }
    }, 1500);
  }

  function onClaim(itemId) {
    claimItem(user.email, itemId);
    refresh();
    pushToast({ title: 'Marked as claimed', msg: 'Bring your receipt to the membership counter.', icon: 'check-circle', tone: 'good' });
  }
  function onAdded(p, count, kind) {
    if (kind === 'manual') { setManual(true); return; }
    refresh();
    setRoute('history');
    pushToast({ title: `Now watching ${count} item${count > 1 ? 's' : ''}`, msg: 'We\u2019ll alert you if any price drops.', icon: 'shield', tone: 'good' });
  }

  const stats = data ? computeStats(data) : null;

  if (!user) return (<><AuthScreen onAuthed={onAuthed} /><Toaster toasts={toasts} dismiss={dismissToast} /><TweaksUI t={t} setTweak={setTweak} /></>);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Icon name="shield" size={18} stroke={1.9} /></span>
          <span className="brand-name">Price<em>Watch</em></span>
        </div>
        <nav className="nav">
          {NAV.map((n) => (
            <button key={n.id} className={'nav-item' + (route === n.id ? ' on' : '')} onClick={() => setRoute(n.id)}>
              <Icon name={n.icon} size={19} />
              <span>{n.label}</span>
              {n.id === 'alerts' && stats.unread > 0 && <span className="nav-badge">{stats.unread}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className="usercard" onClick={() => setRoute('settings')}>
            <span className="avatar">{initials(user.name)}</span>
            <span className="usercard-info"><strong>{user.name}</strong><span className="dim">{user.email}</span></span>
          </button>
          <button className="logout-btn" onClick={logout} title="Log out"><Icon name="logout" size={18} /></button>
        </div>
      </aside>

      <main className="main">
        {route === 'dashboard' && <Dashboard user={user} data={data} stats={stats} onNav={setRoute} onCheck={runCheck} checking={checking} onClaim={onClaim} />}
        {route === 'upload' && <UploadScreen onAdded={onAdded} pushToast={pushToast} />}
        {route === 'history' && <HistoryScreen data={data} onClaim={onClaim} onDelete={(id) => { deletePurchase(user.email, id); refresh(); pushToast({ title: 'Receipt removed', tone: 'info', icon: 'trash' }); }} onNav={setRoute} pushToast={pushToast} />}
        {route === 'alerts' && <AlertsScreen data={data} user={user} onClaim={onClaim} onMarkRead={(id) => { markEmailRead(user.email, id); refresh(); }} onMarkAll={() => { markAllRead(user.email); refresh(); }} pushToast={pushToast} />}
        {route === 'settings' && <SettingsScreen user={user} data={data} onSave={(s) => { saveSettings(user.email, s); refresh(); pushToast({ title: 'Settings saved', tone: 'good', icon: 'check-circle' }); }} onLogout={logout} />}
      </main>

      <Toaster toasts={toasts} dismiss={dismissToast} />
      <ManualAdd open={manual} onClose={() => setManual(false)} onSave={(items, dateISO) => {
        const p = addPurchase(user.email, items, dateISO, 'manual');
        setManual(false); refresh(); setRoute('history');
        pushToast({ title: `Added ${items.length} item${items.length > 1 ? 's' : ''}`, icon: 'shield', tone: 'good' });
      }} />
      <TweaksUI t={t} setTweak={setTweak} />
    </div>
  );
}

// ---- Settings ------------------------------------------------------------
function SettingsScreen({ user, data, onSave, onLogout }) {
  const [email, setEmail] = useS(data.settings.alertEmail);
  const [notify, setNotify] = useS(data.settings.notify);
  return (
    <div className="page narrow">
      <div className="page-head"><div><p className="eyebrow">Settings</p><h1 className="page-title">Account & alerts</h1></div></div>
      <Card className="pad-lg setting-block">
        <h3>Profile</h3>
        <div className="setting-row"><span className="dim">Name</span><span>{user.name}</span></div>
        <div className="setting-row"><span className="dim">Login email</span><span className="mono">{user.email}</span></div>
        <div className="setting-row"><span className="dim">Member since</span><span>{fmtDate(user.joined)}</span></div>
      </Card>
      <Card className="pad-lg setting-block">
        <h3>Price-drop alerts</h3>
        <Field label="Send alert emails to"><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <label className="switch-row">
          <span><strong>Email me on every price drop</strong><span className="dim">Get notified the moment an item gets cheaper.</span></span>
          <button type="button" className={'switch' + (notify ? ' on' : '')} onClick={() => setNotify(!notify)}><span /></button>
        </label>
        <Button icon="check" onClick={() => onSave({ alertEmail: email, notify })}>Save changes</Button>
      </Card>
      <Card className="pad-lg setting-block">
        <h3>Session</h3>
        <p className="dim">Your data is stored privately for {user.email}.</p>
        <Button variant="ghost" icon="logout" onClick={onLogout}>Log out</Button>
      </Card>
    </div>
  );
}

// ---- Manual add modal ----------------------------------------------------
function ManualAdd({ open, onClose, onSave }) {
  const [rows, setRows] = useS([{ id: uid(), name: '', cat: 'Grocery', purchasePrice: '', keep: true }]);
  const [date, setDate] = useS(new Date().toISOString().slice(0, 10));
  function update(id, k, v) { setRows((xs) => xs.map((r) => r.id === id ? { ...r, [k]: v } : r)); }
  function add() { setRows((xs) => [...xs, { id: uid(), name: '', cat: 'Grocery', purchasePrice: '', keep: true }]); }
  function remove(id) { setRows((xs) => xs.length > 1 ? xs.filter((r) => r.id !== id) : xs); }
  function save() {
    const valid = rows.filter((r) => r.name.trim() && Number(r.purchasePrice) > 0)
      .map((r) => ({ ...r, sku: String(1000000 + Math.floor(Math.random() * 8999999)) }));
    if (!valid.length) return;
    onSave(valid, new Date(date + 'T12:00:00').toISOString());
  }
  return (
    <Modal open={open} onClose={onClose} width={560}>
      <div className="modal-head"><h3>Add items manually</h3><button className="icon-btn" onClick={onClose}><Icon name="x" size={18} /></button></div>
      <div className="modal-body">
        <Field label="Purchase date"><input className="input" type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} /></Field>
        <div className="manual-rows">
          {rows.map((r) => (
            <div key={r.id} className="manual-row">
              <input className="input" placeholder="Item name" value={r.name} onChange={(e) => update(r.id, 'name', e.target.value)} />
              <select className="input" value={r.cat} onChange={(e) => update(r.id, 'cat', e.target.value)}>{CAT_LIST.map((c) => <option key={c}>{c}</option>)}</select>
              <div className="price-input"><span>$</span><input type="number" step="0.01" placeholder="0.00" value={r.purchasePrice} onChange={(e) => update(r.id, 'purchasePrice', e.target.value)} /></div>
              <button className="icon-btn" onClick={() => remove(r.id)}><Icon name="x" size={16} /></button>
            </div>
          ))}
        </div>
        <button className="link" onClick={add}><Icon name="plus" size={14} /> Add another item</button>
      </div>
      <div className="modal-foot"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button icon="shield" onClick={save}>Start watching</Button></div>
    </Modal>
  );
}

// ---- Tweaks panel --------------------------------------------------------
function TweaksUI({ t, setTweak }) {
  return (
    <TweaksPanel>
      <TweakSection label="Visual direction" />
      <TweakRadio label="Palette" value={t.palette} options={['sage', 'clay', 'forest']} onChange={(v) => setTweak('palette', v)} />
      <TweakRadio label="Type" value={t.font} options={['editorial', 'grotesk']} onChange={(v) => setTweak('font', v)} />
      <TweakSection label="Shape & density" />
      <TweakSlider label="Corner radius" value={t.radius} min={4} max={22} step={1} unit="px" onChange={(v) => setTweak('radius', v)} />
      <TweakRadio label="Density" value={t.density} options={['compact', 'regular', 'comfy']} onChange={(v) => setTweak('density', v)} />
    </TweaksPanel>
  );
}

function initials(name) { return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(); }

seedDemo();
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

Object.assign(window, { App });
