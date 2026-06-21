// history.jsx — purchase history with per-item tracking
const { useState: useStateH } = React;

function HistoryScreen({ data, onClaim, onDelete, onNav, pushToast }) {
  const [filter, setFilter] = useStateH('all');
  const [q, setQ] = useStateH('');

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'watching', label: 'Watching' },
    { id: 'dropped', label: 'Price dropped' },
    { id: 'claimed', label: 'Claimed' },
    { id: 'expired', label: 'Closed' },
  ];

  const purchases = data.purchases.filter((p) => {
    const items = p.items.filter((it) => matches(it, filter, q));
    return items.length > 0;
  });

  if (data.purchases.length === 0) {
    return (
      <div className="page">
        <div className="page-head"><div><p className="eyebrow">Purchase history</p><h1 className="page-title">Your receipts</h1></div></div>
        <Card className="pad-lg"><Empty icon="receipt" title="No receipts yet"
          msg="Upload your first Costco receipt and every item lands here with a live 30-day price watch."
          action={<Button icon="upload" onClick={() => onNav('upload')}>Upload a receipt</Button>} /></Card>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div><p className="eyebrow">Purchase history</p><h1 className="page-title">Your receipts</h1>
          <p className="page-sub">{data.purchases.length} receipts · {data.purchases.reduce((s, p) => s + p.items.length, 0)} items tracked</p></div>
        <Button icon="upload" onClick={() => onNav('upload')}>Add receipt</Button>
      </div>

      <div className="hist-controls">
        <div className="filter-tabs">
          {filters.map((f) => (
            <button key={f.id} className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>{f.label}</button>
          ))}
        </div>
        <div className="searchbox">
          <Icon name="search" size={16} />
          <input placeholder="Search items…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {purchases.length === 0 ? (
        <Card className="pad-lg"><p className="dim center">No items match this filter.</p></Card>
      ) : (
        <div className="purchase-list">
          {purchases.map((p) => (
            <PurchaseCard key={p.id} p={p} filter={filter} q={q} onClaim={onClaim} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

function matches(it, filter, q) {
  if (filter !== 'all' && it.status !== filter) return false;
  if (q && !it.name.toLowerCase().includes(q.toLowerCase()) && !it.sku.includes(q)) return false;
  return true;
}

function PurchaseCard({ p, filter, q, onClaim, onDelete }) {
  const items = p.items.filter((it) => matches(it, filter, q));
  const inWindow = isInWindow(p.date);
  const dropped = items.filter((i) => i.status === 'dropped');
  const potential = dropped.reduce((s, i) => s + (i.purchasePrice - i.currentPrice), 0);

  return (
    <Card className="purchase-card">
      <div className="pc-head">
        <div className="pc-head-l">
          <div className="pc-date-icon"><Icon name={p.source === 'manual' ? 'plus' : 'receipt'} size={18} /></div>
          <div>
            <div className="pc-date">{fmtDate(p.date)}</div>
            <div className="pc-meta dim">{p.items.length} items · {p.source === 'manual' ? 'Added manually' : 'From receipt'} · {inWindow ? `${daysLeft(p.date)} days left in window` : 'Window closed'}</div>
          </div>
        </div>
        <div className="pc-head-r">
          {potential > 0 && <span className="pc-potential">+{money(potential)} to claim</span>}
          <button className="icon-btn" title="Remove receipt" onClick={() => onDelete(p.id)}><Icon name="trash" size={16} /></button>
        </div>
      </div>
      <div className="pc-items">
        {items.map((it) => (
          <div key={it.id} className="pc-item">
            <Thumb cat={it.cat} size={42} />
            <div className="pc-item-main">
              <div className="pc-item-name">{it.name}</div>
              <div className="pc-item-sub mono dim">Item #{it.sku}</div>
            </div>
            <div className="pc-item-prices">
              {it.status === 'dropped' || it.status === 'claimed' ? (
                <><span className="strike sm">{money(it.purchasePrice)}</span><span className="now">{money(it.currentPrice)}</span></>
              ) : (
                <span className="paid">{money(it.purchasePrice)}</span>
              )}
            </div>
            <div className="pc-item-status"><StatusBadge status={it.status} /></div>
            <div className="pc-item-action">
              {it.status === 'dropped' && <Button size="sm" onClick={() => onClaim(it.id)}>Claim +{money(it.purchasePrice - it.currentPrice)}</Button>}
              {it.status === 'watching' && <DaysLeftPill days={daysLeft(p.date)} />}
              {it.status === 'claimed' && <span className="claimed-note"><Icon name="check" size={14} stroke={2.4} /> Saved {money(it.purchasePrice - it.currentPrice)}</span>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

Object.assign(window, { HistoryScreen });
