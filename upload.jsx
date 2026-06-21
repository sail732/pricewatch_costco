// upload.jsx — receipt upload + simulated scan + review
const { useState: useStateU, useRef: useRefU } = React;

function UploadScreen({ onAdded, pushToast }) {
  const [phase, setPhase] = useStateU('drop'); // drop | scanning | review
  const [items, setItems] = useStateU([]);
  const [fileName, setFileName] = useStateU('');
  const [purchaseDate, setPurchaseDate] = useStateU(todayInput());
  const [drag, setDrag] = useStateU(false);
  const fileRef = useRefU(null);

  function handleFiles(files) {
    const f = files && files[0];
    setFileName(f ? f.name : 'costco-receipt.jpg');
    startScan();
  }
  function startScan() {
    setPhase('scanning');
    setTimeout(() => {
      setItems(scanReceipt());
      setPhase('review');
    }, 1900);
  }
  function sample() { setFileName('costco-warehouse-1187.jpg'); startScan(); }

  function toggleKeep(id) {
    setItems((xs) => xs.map((i) => i.id === id ? { ...i, keep: !i.keep } : i));
  }
  function setPrice(id, v) {
    setItems((xs) => xs.map((i) => i.id === id ? { ...i, purchasePrice: v } : i));
  }
  function reset() { setPhase('drop'); setItems([]); setFileName(''); }

  function save() {
    const keep = items.filter((i) => i.keep);
    if (!keep.length) { pushToast({ title: 'Select at least one item', tone: 'warn', icon: 'x' }); return; }
    const iso = new Date(purchaseDate + 'T12:00:00').toISOString();
    const p = addPurchase(currentUserEmail(), keep, iso, 'receipt');
    onAdded(p, keep.length);
  }

  const kept = items.filter((i) => i.keep);
  const total = kept.reduce((s, i) => s + Number(i.purchasePrice || 0), 0);

  return (
    <div className="page narrow">
      <div className="page-head">
        <div>
          <p className="eyebrow">Add purchase</p>
          <h1 className="page-title">Upload a receipt</h1>
          <p className="page-sub">We'll read every line item and start a 30-day price watch on each one.</p>
        </div>
      </div>

      <div className="stepper">
        <Step n={1} label="Upload" active={phase === 'drop'} done={phase !== 'drop'} />
        <Step n={2} label="Scan" active={phase === 'scanning'} done={phase === 'review'} />
        <Step n={3} label="Review & save" active={phase === 'review'} done={false} />
      </div>

      {phase === 'drop' && (
        <div
          className={'dropzone' + (drag ? ' drag' : '')}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
          onClick={() => fileRef.current && fileRef.current.click()}
        >
          <input ref={fileRef} type="file" accept="image/*,.pdf" hidden onChange={(e) => handleFiles(e.target.files)} />
          <div className="dz-icon"><Icon name="upload" size={30} /></div>
          <h3>Drag your receipt here</h3>
          <p className="dim">JPG, PNG or PDF · or click to browse</p>
          <div className="dz-or"><span>or</span></div>
          <Button variant="ghost" icon="camera" onClick={(e) => { e.stopPropagation(); sample(); }}>Use a sample receipt</Button>
        </div>
      )}

      {phase === 'scanning' && (
        <Card className="scan-card">
          <div className="scan-receipt">
            <div className="scan-line-anim" />
            <div className="receipt-head mono">
              <div className="receipt-logo">COSTCO</div>
              <div>WHOLESALE</div>
            </div>
            <div className="receipt-rows mono">
              {[...Array(6)].map((_, i) => <div key={i} className="receipt-skel" style={{ width: (55 + (i * 13) % 40) + '%' }} />)}
            </div>
          </div>
          <div className="scan-status">
            <div className="spinner" />
            <h3>Reading your receipt…</h3>
            <p className="dim mono">{fileName}</p>
            <p className="dim">Matching items to Costco.com catalog</p>
          </div>
        </Card>
      )}

      {phase === 'review' && (
        <div className="review">
          <div className="review-banner">
            <Icon name="check-circle" size={18} stroke={2} />
            <span>Found <strong>{items.length} items</strong> on <span className="mono">{fileName}</span>. Uncheck anything you don't want to track.</span>
            <button className="link" onClick={reset}>Re-upload</button>
          </div>

          <Card className="pad-0">
            <div className="review-toolbar">
              <Field label="Purchase date">
                <input className="input" type="date" value={purchaseDate} max={todayInput()} onChange={(e) => setPurchaseDate(e.target.value)} />
              </Field>
              <div className="review-count">{kept.length} of {items.length} selected</div>
            </div>
            <table className="review-table">
              <thead><tr><th></th><th>Item</th><th>Item #</th><th className="ta-r">Price paid</th></tr></thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id} className={i.keep ? '' : 'off'}>
                    <td><label className="cbx"><input type="checkbox" checked={i.keep} onChange={() => toggleKeep(i.id)} /><span /></label></td>
                    <td className="rt-item"><Thumb cat={i.cat} size={34} /><div><div className="rt-name">{i.name}</div><div className="rt-cat">{i.cat}</div></div></td>
                    <td className="mono dim">{i.sku}</td>
                    <td className="ta-r"><div className="price-input"><span>$</span><input type="number" step="0.01" value={i.purchasePrice} onChange={(e) => setPrice(i.id, e.target.value)} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="review-foot">
              <div className="review-total"><span className="dim">Tracking total</span><strong>{money(total)}</strong></div>
              <div className="review-actions">
                <Button variant="ghost" onClick={reset}>Cancel</Button>
                <Button icon="shield" onClick={save}>Start watching {kept.length} item{kept.length === 1 ? '' : 's'}</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="upload-alt">
        <span className="dim">Don't have a receipt handy?</span>
        <button className="link" onClick={() => onAdded(null, 0, 'manual')}>Add items manually</button>
      </div>
    </div>
  );
}

function Step({ n, label, active, done }) {
  return (
    <div className={'step' + (active ? ' active' : '') + (done ? ' done' : '')}>
      <span className="step-n">{done ? <Icon name="check" size={14} stroke={2.4} /> : n}</span>
      <span className="step-label">{label}</span>
    </div>
  );
}

function todayInput() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function currentUserEmail() { return getSession(); }

Object.assign(window, { UploadScreen });
