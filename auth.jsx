// auth.jsx — login / create account / email verification. Exported to window.
const { useState: useStateA, useRef: useRefA, useEffect: useEffA } = React;

function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useStateA('login'); // login | signup | verify
  const [name, setName] = useStateA('');
  const [email, setEmail] = useStateA('');
  const [password, setPassword] = useStateA('');
  const [error, setError] = useStateA('');

  // verification state
  const [pendingEmail, setPendingEmail] = useStateA('');
  const [sentCode, setSentCode] = useStateA('');
  const [code, setCode] = useStateA('');
  const [vError, setVError] = useStateA('');
  const [resent, setResent] = useStateA(false);

  function go(next) { setMode(next); setError(''); }

  function submitSignup(e) {
    e.preventDefault();
    setError('');
    const res = signup(name, email, password);
    if (res.error) { setError(res.error); return; }
    // account created (unverified) — move to verification step
    setPendingEmail(email.trim().toLowerCase());
    setSentCode(res.code);
    setCode('');
    setVError('');
    setMode('verify');
  }

  function submitLogin(e) {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (res.error) { setError(res.error); return; }
    if (res.needsVerify) {
      // existing but unverified account — send them to verify
      setPendingEmail(email.trim().toLowerCase());
      setSentCode(res.code);
      setCode('');
      setVError('');
      setMode('verify');
      return;
    }
    onAuthed(res.user);
  }

  function submitVerify(e) {
    if (e) e.preventDefault();
    setVError('');
    const res = verifyEmailCode(pendingEmail, code);
    if (res.error) { setVError(res.error); return; }
    onAuthed(res.user);
  }

  function resend() {
    const res = resendCode(pendingEmail);
    if (!res.error) { setSentCode(res.code); setResent(true); setTimeout(() => setResent(false), 2600); }
  }

  function useDemo() {
    setError('');
    const res = login('demo@pricewatch.app', 'demo');
    if (res.error) { setError(res.error); return; }
    onAuthed(res.user);
  }

  const strength = mode === 'signup' && password ? passwordStrength(password) : null;

  return (
    <div className="auth">
      <div className="auth-art">
        <div className="auth-art-inner">
          <div className="brand brand-lg">
            <span className="brand-mark"><Icon name="shield" size={22} stroke={1.8} /></span>
            <span className="brand-name">Price<em>Watch</em></span>
          </div>
          <h1 className="auth-headline">Never overpay at Costco again.</h1>
          <p className="auth-sub">
            Upload a receipt and we watch every item for 30 days. The moment a price
            drops, you get an alert so you can claim the difference.
          </p>
          <ul className="auth-points">
            <li><Icon name="upload" size={18} /><span>Snap or upload your receipt</span></li>
            <li><Icon name="refresh" size={18} /><span>We re-check Costco prices daily</span></li>
            <li><Icon name="mail" size={18} /><span>Get an email the instant it drops</span></li>
          </ul>
          <div className="auth-figures">
            <div><strong>30 days</strong><span>price protection window</span></div>
            <div><strong>$214</strong><span>avg. found per member / yr</span></div>
          </div>
        </div>
      </div>

      <div className="auth-form-wrap">
        {mode === 'verify' ? (
          <VerifyForm
            email={pendingEmail} sentCode={sentCode} code={code} setCode={setCode}
            vError={vError} resent={resent} onSubmit={submitVerify} onResend={resend}
            onBack={() => go('login')}
          />
        ) : (
          <form className="auth-form" onSubmit={mode === 'login' ? submitLogin : submitSignup}>
            <div className="auth-tabs">
              <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => go('login')}>Log in</button>
              <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => go('signup')}>Create account</button>
            </div>

            <h2>{mode === 'login' ? 'Welcome back' : 'Start protecting your purchases'}</h2>
            <p className="auth-form-sub">{mode === 'login' ? 'Log in to your watchlist.' : 'Free \u2014 we just need to verify your email.'}</p>

            {mode === 'signup' && (
              <Field label="Full name">
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" autoComplete="name" />
              </Field>
            )}
            <Field label="Email address" hint={mode === 'signup' ? 'We\u2019ll send a verification code here.' : null}>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" />
            </Field>
            <Field label={mode === 'signup' ? 'Create a password' : 'Password'} hint={mode === 'signup' ? 'At least 6 characters.' : null}>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            </Field>

            {strength && (
              <div className="pw-meter">
                <div className="pw-meter-track">
                  {[0, 1, 2, 3].map((i) => <span key={i} className={'pw-seg' + (i < strength.score ? ' on s' + strength.score : '')} />)}
                </div>
                <span className={'pw-label s' + strength.score}>{strength.label}</span>
              </div>
            )}

            {error && <div className="auth-error"><Icon name="x" size={14} stroke={2.2} />{error}</div>}

            <Button type="submit" full size="lg">{mode === 'login' ? 'Log in' : 'Create account'}</Button>

            <div className="auth-divider"><span>or</span></div>
            <Button type="button" variant="ghost" full icon="sparkle" onClick={useDemo}>Explore the demo account</Button>
            <p className="auth-demo-note">Loaded with sample receipts and live price drops.</p>
          </form>
        )}
      </div>
    </div>
  );
}

function VerifyForm({ email, sentCode, code, setCode, vError, resent, onSubmit, onResend, onBack }) {
  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <button type="button" className="verify-back" onClick={onBack}><Icon name="arrow-right" size={15} style={{ transform: 'rotate(180deg)' }} /> Back</button>
      <div className="verify-icon"><Icon name="mail-open" size={26} /></div>
      <h2>Verify your email</h2>
      <p className="auth-form-sub">We sent a 6-digit code to <strong>{email}</strong>. Enter it below to activate your account.</p>

      <Otp value={code} onChange={setCode} onComplete={() => onSubmit()} />
      {vError && <div className="auth-error" style={{ marginTop: 14 }}><Icon name="x" size={14} stroke={2.2} />{vError}</div>}

      <Button type="submit" full size="lg" disabled={code.length !== 6}>Verify & continue</Button>

      <div className="verify-resend">
        {resent ? <span className="resent"><Icon name="check" size={14} stroke={2.4} /> New code sent</span>
          : <>Didn't get it? <button type="button" className="link" onClick={onResend}>Resend code</button></>}
      </div>

      <div className="demo-note">
        <Icon name="sparkle" size={15} />
        <div>
          <strong>Prototype mode</strong>
          <span>In production this code is emailed to you. For the demo, your code is <code onClick={() => setCode(sentCode)}>{sentCode}</code> <em>(tap to autofill)</em>.</span>
        </div>
      </div>
    </form>
  );
}

function Otp({ value, onChange, onComplete }) {
  const refs = useRefA([]);
  const digits = value.padEnd(6, ' ').slice(0, 6).split('');

  function setAt(i, ch) {
    const arr = value.padEnd(6, ' ').slice(0, 6).split('');
    arr[i] = ch || ' ';
    const next = arr.join('').replace(/ /g, '');
    onChange(next);
    return next;
  }
  function handleChange(i, e) {
    const ch = e.target.value.replace(/\D/g, '').slice(-1);
    if (!ch) return;
    const arr = value.padEnd(6, ' ').split('');
    arr[i] = ch;
    const next = arr.join('').slice(0, 6).replace(/ /g, '');
    onChange(next);
    if (i < 5) refs.current[i + 1] && refs.current[i + 1].focus();
    if (next.length === 6) onComplete && onComplete();
  }
  function handleKey(i, e) {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const arr = value.padEnd(6, ' ').split('');
      if (arr[i] && arr[i] !== ' ') { arr[i] = ' '; }
      else if (i > 0) { arr[i - 1] = ' '; refs.current[i - 1] && refs.current[i - 1].focus(); }
      onChange(arr.join('').replace(/ /g, ''));
    }
  }
  function handlePaste(e) {
    const txt = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (txt) { e.preventDefault(); onChange(txt); if (txt.length === 6) onComplete && onComplete(); else refs.current[txt.length] && refs.current[txt.length].focus(); }
  }
  return (
    <div className="otp" onPaste={handlePaste}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i}
          ref={(el) => refs.current[i] = el}
          className={'otp-cell' + (digits[i] !== ' ' ? ' filled' : '')}
          inputMode="numeric" maxLength={1}
          value={digits[i] === ' ' ? '' : digits[i]}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKey(i, e)}
          autoFocus={i === 0}
        />
      ))}
    </div>
  );
}

Object.assign(window, { AuthScreen });
