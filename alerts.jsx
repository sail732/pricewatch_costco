// alerts.jsx — email-style price-drop inbox + claim flow
const { useState: useStateAL } = React;

function AlertsScreen({ data, user, onClaim, onMarkRead, onMarkAll, pushToast }) {
  const [openId, setOpenId] = useStateAL(null);
  const emails = data.emails || [];
  const open = emails.find((e) => e.id === openId) || null;

  // resolve current status of the alert's item
  function itemStatus(e) {
    for (const p of data.purchases) for (const it of p.items) if (it.id === e.itemId) return it.status;
    return null;
  }

  function openEmail(e) {
    setOpenId(e.id);
    if (!e.read) onMarkRead(e.id);
  }

  if (emails.length === 0) {
    return (
      <div className="page">
        <div className="page-head"><div><p className="eyebrow">Alerts</p><h1 className="page-title">Price-drop inbox</h1></div></div>
        <Card className="pad-lg"><Empty icon="mail-open" title="No alerts yet"
          msg="When one of your watched items drops in price at Costco, the alert email lands here — and in your real inbox." /></Card>
      </div>
    );
  }

  const unread = emails.filter((e) => !e.read).length;

  return (
    <div className="page">
      <div className="page-head">
        <div><p className="eyebrow">Alerts</p><h1 className="page-title">Price-drop inbox</h1>
          <p className="page-sub">Alerts sent to <span className="mono">{data.settings.alertEmail}</span></p></div>
        {unread > 0 && <Button variant="ghost" icon="check" onClick={onMarkAll}>Mark all read</Button>}
      </div>

      <div className="inbox">
        <div className="inbox-list">
          {emails.map((e) => {
            const st = itemStatus(e);
            return (
              <button key={e.id} className={'inbox-item' + (e.read ? '' : ' unread') + (openId === e.id ? ' sel' : '')} onClick={() => openEmail(e)}>
                {!e.read && <span className="unread-dot" />}
                <div className="ii-icon"><Icon name="trending-down" size={18} /></div>
                <div className="ii-body">
                  <div className="ii-top"><span className="ii-from">PriceWatch Alerts</span><span className="ii-time">{timeAgo(e.at)}</span></div>
                  <div className="ii-subject">Price dropped: save {money(e.savings)}</div>
                  <div className="ii-preview dim">{e.name}</div>
                </div>
                {st === 'dropped' ? <span className="ii-tag good">+{money(e.savings)}</span> : st === 'claimed' ? <span className="ii-tag done"><Icon name="check" size={12} stroke={2.6} /></span> : null}
              </button>
            );
          })}
        </div>

        <div className="inbox-detail">
          {!open ? (
            <div className="inbox-empty"><Icon name="mail-open" size={28} /><p className="dim">Select an alert to read it.</p></div>
          ) : (
            <EmailDetail e={open} user={user} status={itemStatus(open)} onClaim={() => onClaim(open.itemId)} />
          )}
        </div>
      </div>
    </div>
  );
}

function EmailDetail({ e, user, status, onClaim }) {
  return (
    <div className="email">
      <div className="email-head">
        <div className="brand brand-sm"><span className="brand-mark"><Icon name="shield" size={15} stroke={1.9} /></span><span className="brand-name">Price<em>Watch</em></span></div>
        <span className="email-time">{fmtDate(e.at)}</span>
      </div>
      <div className="email-meta">
        <div><span className="dim">From</span> PriceWatch Alerts &lt;alerts@pricewatch.app&gt;</div>
        <div><span className="dim">To</span> {user.name} &lt;{user.email}&gt;</div>
      </div>
      <h2 className="email-subject">Good news — a price just dropped on your Costco purchase</h2>
      <div className="email-body">
        <p>Hi {user.name.split(' ')[0]},</p>
        <p>One of the items we're watching for you just got cheaper at Costco. You're still inside the 30-day price adjustment window, so you can claim the difference.</p>
        <div className="email-product">
          <Thumb cat={catOf(e)} size={56} />
          <div className="email-product-main">
            <div className="email-product-name">{e.name}</div>
            <div className="mono dim">Item #{e.sku}</div>
          </div>
        </div>
        <div className="email-pricerow">
          <div><span className="dim">You paid</span><span className="strike">{money(e.was)}</span></div>
          <Icon name="arrow-right" size={18} />
          <div><span className="dim">Now</span><span className="now big">{money(e.now)}</span></div>
          <div className="email-save"><span className="dim">You save</span><span className="save big">{money(e.savings)}</span></div>
        </div>
        <div className="email-deadline"><Icon name="clock" size={16} /> Claim within <strong>{e.daysLeft} days</strong> at the membership counter or on Costco.com.</div>
        {status === 'claimed' ? (
          <div className="email-claimed"><Icon name="check-circle" size={18} stroke={2} /> You've marked this as claimed. Nice — {money(e.savings)} back in your pocket.</div>
        ) : (
          <Button size="lg" icon="tag" onClick={onClaim}>Mark as claimed (+{money(e.savings)})</Button>
        )}
        <p className="email-sign">Happy saving,<br />The PriceWatch team</p>
      </div>
    </div>
  );
}

function catOf(e) {
  const c = (window.CATALOG || []).find((x) => x.sku === e.sku);
  return c ? c.cat : 'Home';
}

Object.assign(window, { AlertsScreen });
