// ui.jsx — primitive components + icons. Exported to window.
const { useState, useEffect, useRef } = React;

// ---- Icons (simple line glyphs) -----------------------------------------
function Icon({ name, size = 20, stroke = 1.6, style }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'dashboard': return <svg {...p}><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>;
    case 'upload': return <svg {...p}><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>;
    case 'receipt': return <svg {...p}><path d="M6 2h12v20l-2-1.2L14 22l-2-1.2L10 22l-2-1.2L6 22V2Z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>;
    case 'bell': return <svg {...p}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>;
    case 'history': return <svg {...p}><path d="M3 3v6h6"/><path d="M3.5 9a9 9 0 1 0 2.5-5.3L3 9"/><path d="M12 7v5l3 2"/></svg>;
    case 'settings': return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H1a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 2.6 7a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H7a1.6 1.6 0 0 0 1-1.5V1a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V7a1.6 1.6 0 0 0 1.5 1H23a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></svg>;
    case 'check': return <svg {...p}><path d="M20 6 9 17l-5-5"/></svg>;
    case 'check-circle': return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>;
    case 'arrow-down': return <svg {...p}><path d="M12 5v14M19 12l-7 7-7-7"/></svg>;
    case 'arrow-right': return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
    case 'trending-down': return <svg {...p}><path d="M22 17 13.5 8.5l-5 5L2 7"/><path d="M16 17h6v-6"/></svg>;
    case 'clock': return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
    case 'tag': return <svg {...p}><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg>;
    case 'x': return <svg {...p}><path d="M18 6 6 18M6 6l12 12"/></svg>;
    case 'plus': return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case 'logout': return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>;
    case 'mail': return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
    case 'mail-open': return <svg {...p}><path d="M3 9l9-6 9 6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"/><path d="m3 9 9 6 9-6"/></svg>;
    case 'search': return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>;
    case 'refresh': return <svg {...p}><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>;
    case 'shield': return <svg {...p}><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z"/><path d="M9 12l2 2 4-4"/></svg>;
    case 'trash': return <svg {...p}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6"/></svg>;
    case 'box': return <svg {...p}><path d="M21 8 12 3 3 8l9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>;
    case 'sparkle': return <svg {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/></svg>;
    case 'camera': return <svg {...p}><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L19 6h0a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z"/><circle cx="12" cy="13" r="3.5"/></svg>;
    default: return null;
  }
}

// ---- Buttons -------------------------------------------------------------
function Button({ children, variant = 'primary', size = 'md', icon, iconRight, full, ...rest }) {
  const cls = `btn btn-${variant} btn-${size}` + (full ? ' btn-full' : '');
  return (
    <button className={cls} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children && <span>{children}</span>}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 16 : 18} />}
    </button>
  );
}

// ---- Card ----------------------------------------------------------------
function Card({ children, className = '', ...rest }) {
  return <div className={'card ' + className} {...rest}>{children}</div>;
}

// ---- Badge ---------------------------------------------------------------
function Badge({ children, tone = 'neutral', icon }) {
  return <span className={'badge badge-' + tone}>{icon && <Icon name={icon} size={13} stroke={2} />}{children}</span>;
}

function StatusBadge({ status }) {
  const map = {
    watching: { tone: 'info', icon: 'clock', label: 'Watching' },
    dropped: { tone: 'good', icon: 'trending-down', label: 'Price dropped' },
    claimed: { tone: 'done', icon: 'check', label: 'Claimed' },
    expired: { tone: 'muted', icon: null, label: 'Window closed' },
  };
  const m = map[status] || map.watching;
  return <Badge tone={m.tone} icon={m.icon}>{m.label}</Badge>;
}

// ---- Field ---------------------------------------------------------------
function Field({ label, hint, children }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

// ---- Category thumbnail (placeholder, no illustration) -------------------
const CAT_HUE = { Grocery: 130, Household: 45, Electronics: 235, Home: 25, Apparel: 305, Health: 165, Seasonal: 75 };
function Thumb({ cat, size = 44 }) {
  const hue = CAT_HUE[cat] ?? 60;
  const bg = `oklch(0.92 0.04 ${hue})`;
  const fg = `oklch(0.45 0.08 ${hue})`;
  return (
    <div className="thumb" style={{ width: size, height: size, background: bg, color: fg }}>
      <span>{cat.slice(0, 2).toUpperCase()}</span>
    </div>
  );
}

// ---- Modal ---------------------------------------------------------------
function Modal({ open, onClose, children, width = 460 }) {
  if (!open) return null;
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" style={{ maxWidth: width }} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// ---- Toast ---------------------------------------------------------------
function Toaster({ toasts, dismiss }) {
  return (
    <div className="toaster">
      {toasts.map((t) => (
        <div key={t.id} className={'toast toast-' + (t.tone || 'good')}>
          <Icon name={t.icon || 'check-circle'} size={18} stroke={2} />
          <div className="toast-body">
            <strong>{t.title}</strong>
            {t.msg && <span>{t.msg}</span>}
          </div>
          <button className="toast-x" onClick={() => dismiss(t.id)}><Icon name="x" size={15} /></button>
        </div>
      ))}
    </div>
  );
}

// ---- Empty state ---------------------------------------------------------
function Empty({ icon, title, msg, action }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={26} /></div>
      <h3>{title}</h3>
      <p>{msg}</p>
      {action}
    </div>
  );
}

Object.assign(window, { Icon, Button, Card, Badge, StatusBadge, Field, Thumb, Modal, Toaster, Empty });
