// dashboard.jsx
function Dashboard({ user, data, stats, onNav, onCheck, checking, onClaim, onOpenAlert }) {
  const recentDrops = [];
  data.purchases.forEach((p) => p.items.forEach((it) => {
    if (it.status === 'dropped') recentDrops.push({ it, p });
  }));
  recentDrops.sort((a, b) => new Date(b.it.droppedAt || 0) - new Date(a.it.droppedAt || 0));

  const watchItems = [];
  data.purchases.forEach((p) => p.items.forEach((it) => {
    if (it.status === 'watching') watchItems.push({ it, p });
  }));
  watchItems.sort((a, b) => daysLeft(a.p.date) - daysLeft(b.p.date));

  const firstName = user.name.split(' ')[0];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="page-title">Good to see you, {firstName}.</h1>
          <p className="page-sub">
            {data.lastCheck
              ? <>Costco prices last checked {timeAgo(data.lastCheck)}.</>
              : <>Run your first price check to start watching.</>}
          </p>
        </div>
        <Button icon="refresh" size="lg" onClick={onCheck} disabled={checking}>
          {checking ? 'Checking Costco\u2026' : 'Check prices now'}
        </Button>
      </div>

      <div className="stat-grid">
        <StatCard tone="good" icon="tag" value={money(stats.foundSavings)} label="Savings found, ready to claim"
          sub={stats.dropped ? `${stats.dropped} item${stats.dropped > 1 ? 's' : ''} dropped` : 'No drops yet'} big />
        <StatCard icon="clock" value={stats.watching} label="Items watching" sub="In their 30-day window" />
        <StatCard icon="check-circle" value={money(stats.claimedSavings)} label="Claimed to date" sub={`${stats.claimed} adjustment${stats.claimed === 1 ? '' : 's'}`} />
        <StatCard icon="box" value={stats.purchases} label="Receipts tracked" sub={`${stats.itemsTracked} items total`} />
      </div>

      <div className="dash-cols">
        <div className="dash-main">
          <div className="section-head">
            <h2><Icon name="trending-down" size={18} /> Price drops to claim</h2>
            {recentDrops.length > 0 && <button className="link" onClick={() => onNav('alerts')}>View all alerts <Icon name="arrow-right" size={14} /></button>}
          </div>
          {recentDrops.length === 0 ? (
            <Card className="pad-lg">
              <Empty icon="shield" title="Everything's being watched"
                msg="No price drops right now. We'll email you the moment one of your items gets cheaper at Costco."
                action={<Button variant="ghost" icon="refresh" onClick={onCheck} disabled={checking}>Run a check</Button>} />
            </Card>
          ) : (
            <div className="drop-list">
              {recentDrops.slice(0, 4).map(({ it, p }) => (
                <DropRow key={it.id} it={it} p={p} onClaim={() => onClaim(it.id)} />
              ))}
            </div>
          )}

          <div className="section-head mt">
            <h2><Icon name="clock" size={18} /> Closing soon</h2>
          </div>
          {watchItems.length === 0 ? (
            <Card className="pad-lg"><p className="dim center">Nothing in a watch window yet. <button className="link" onClick={() => onNav('upload')}>Upload a receipt</button> to begin.</p></Card>
          ) : (
            <Card className="pad-0">
              <table className="mini-table">
                <tbody>
                  {watchItems.slice(0, 5).map(({ it, p }) => (
                    <tr key={it.id}>
                      <td className="mt-thumb"><Thumb cat={it.cat} size={36} /></td>
                      <td className="mt-name">{it.name}</td>
                      <td className="mt-price">{money(it.purchasePrice)}</td>
                      <td className="mt-days"><DaysLeftPill days={daysLeft(p.date)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>

        <div className="dash-side">
          <Card className="pad-lg savings-card">
            <p className="eyebrow">Lifetime impact</p>
            <div className="savings-big">{money(stats.foundSavings + stats.claimedSavings)}</div>
            <p className="dim">found across {stats.itemsTracked} tracked items</p>
            <div className="savings-bar">
              <div className="savings-bar-fill" style={{ width: pct(stats.claimedSavings, stats.foundSavings + stats.claimedSavings) }} />
            </div>
            <div className="savings-legend">
              <span><i className="dot dot-done" /> Claimed {money(stats.claimedSavings)}</span>
              <span><i className="dot dot-good" /> To claim {money(stats.foundSavings)}</span>
            </div>
          </Card>

          <Card className="pad-lg quick-card">
            <h3>Add a purchase</h3>
            <p className="dim">Upload a Costco receipt and we'll extract every line item automatically.</p>
            <Button full icon="upload" onClick={() => onNav('upload')}>Upload receipt</Button>
          </Card>

          <Card className="pad-lg how-card">
            <h3>How it works</h3>
            <ol className="how-list">
              <li><span>1</span> Upload your receipt</li>
              <li><span>2</span> We watch prices for 30 days</li>
              <li><span>3</span> Claim the difference at Costco</li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label, sub, tone, big }) {
  return (
    <Card className={'stat-card' + (tone ? ' stat-' + tone : '') + (big ? ' stat-big' : '')}>
      <div className="stat-icon"><Icon name={icon} size={18} /></div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </Card>
  );
}

function DropRow({ it, p, onClaim }) {
  const save = +(it.purchasePrice - it.currentPrice).toFixed(2);
  return (
    <Card className="drop-row">
      <Thumb cat={it.cat} size={48} />
      <div className="drop-info">
        <div className="drop-name">{it.name}</div>
        <div className="drop-meta">
          <span className="strike">{money(it.purchasePrice)}</span>
          <Icon name="arrow-right" size={13} />
          <span className="now">{money(it.currentPrice)}</span>
          <span className="dim">· {daysLeft(p.date)}d left to claim</span>
        </div>
      </div>
      <div className="drop-save">
        <span className="drop-save-amt">+{money(save)}</span>
        <Button size="sm" onClick={onClaim}>Claim</Button>
      </div>
    </Card>
  );
}

function DaysLeftPill({ days }) {
  const tone = days <= 5 ? 'warn' : days <= 12 ? 'info' : 'muted';
  return <span className={'days-pill days-' + tone}>{days}d left</span>;
}

function pct(a, b) { return b > 0 ? Math.round((a / b) * 100) + '%' : '0%'; }
function timeAgo(iso) {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' hr ago';
  const d = Math.floor(h / 24);
  return d + ' day' + (d > 1 ? 's' : '') + ' ago';
}

Object.assign(window, { Dashboard, StatCard, DaysLeftPill, timeAgo });
