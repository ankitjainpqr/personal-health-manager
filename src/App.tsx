import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BadgeCheck, BarChart3,
  CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Droplets, Footprints, Heart, Leaf, LockKeyhole, LogOut, Menu, Mic, Moon, Plus, Settings,
  ShieldCheck, Sparkles, Target, TrendingUp, Waves, X,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { demoLogs, localInsight } from './lib/demoData'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { parseHabitTranscript, startVoiceCapture } from './lib/voice'
import { defaultGoals, type HabitLog, type HealthGoals } from './lib/types'

const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const landingDay = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()

function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/app/*" element={<ProtectedApp />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}

function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="Wellnest home">
    <span className="brand-mark"><Leaf size={17} strokeWidth={2.5} /></span>
    <span>wellnest</span>
  </Link>
}

function Landing() {
  return <main className="landing-page">
    <nav className="marketing-nav wrap">
      <Brand />
      <div className="nav-links"><a href="#how-it-works">How it works</a><a href="#privacy">Privacy</a></div>
      <div className="nav-actions"><Link className="nav-login" to="/login">Log in</Link><Link className="button button-dark button-small" to="/signup">Get started <ArrowRight size={15} /></Link></div>
    </nav>
    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" /> A little more in tune, every day</div>
        <h1>Your health,<br /><em>in rhythm.</em></h1>
        <p className="hero-lede">Small habits add up. Set a few gentle goals, check in each day, and see how you’re doing without the noise.</p>
        <div className="hero-actions"><Link className="button button-dark" to="/signup">Start your journey <ArrowRight size={17} /></Link><Link className="button button-quiet" to="/app?demo=1"><span className="play-dot">↗</span> Explore the demo</Link></div>
        <div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><span>Gentle tracking. No pressure.</span></div>
      </div>
      <div className="hero-art" aria-label="Preview of the health progress dashboard">
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="floating-sun"><span>☼</span></div>
        <div className="preview-card">
          <div className="preview-head"><div><span className="tiny-label">{landingDay}</span><h3>Your day, gently.</h3></div><div className="mini-avatar">A</div></div>
          <div className="preview-streak"><div className="streak-icon"><Sparkles size={18} /></div><div><strong>You're finding your rhythm</strong><span>4 day check-in streak</span></div><span className="streak-number">04</span></div>
          <div className="preview-goals">
            <div className="preview-goal"><div className="goal-icon water"><Droplets size={17} /></div><div className="goal-info"><div><b>Water</b><span>1.5 <small>/ 2 L</small></span></div><div className="progress-track"><i style={{ width: '75%' }} /></div></div></div>
            <div className="preview-goal"><div className="goal-icon sleep"><Moon size={17} /></div><div className="goal-info"><div><b>Sleep</b><span>7.8 <small>/ 8 hrs</small></span></div><div className="progress-track sleep-track"><i style={{ width: '93%' }} /></div></div></div>
            <div className="preview-goal"><div className="goal-icon move"><Activity size={17} /></div><div className="goal-info"><div><b>Movement</b><span>18 <small>/ 30 min</small></span></div><div className="progress-track move-track"><i style={{ width: '60%' }} /></div></div></div>
          </div>
          <div className="preview-footer"><span><span className="leaf-small">✳</span> Progress, not perfection.</span><span>View week <ArrowRight size={13} /></span></div>
        </div>
        <div className="float-note note-top"><span className="note-icon"><Waves size={16} /></span><span><b>One step at a time</b><small>Your pace is the right pace.</small></span></div>
        <div className="float-note note-bottom"><div className="note-spark">✦</div><span><b>A good week</b><small>3 of 4 goals on track</small></span></div>
      </div>
    </section>
    <section className="trust-strip"><div className="wrap trust-inner"><span>MADE FOR YOUR REAL LIFE</span><p>Simple enough for busy days. Thoughtful enough to make them count.</p><span className="trust-icons"><Heart size={16} /> <span>your wellbeing, your way</span></span></div></section>
    <section className="features-section wrap" id="how-it-works">
      <div className="section-heading"><div className="eyebrow">A softer kind of tracking</div><h2>Wellbeing is built in<br />the <em>little things.</em></h2><p>A clear view of your habits, without turning your life into a spreadsheet.</p></div>
      <div className="feature-grid">
        <article className="feature-card"><div className="feature-icon feature-icon-green"><Target size={20} /></div><h3>Goals that feel doable</h3><p>Choose the daily targets that matter to you. Adjust them whenever life changes.</p><span className="feature-index">01</span></article>
        <article className="feature-card"><div className="feature-icon feature-icon-peach"><CalendarDays size={20} /></div><h3>Quick daily check-ins</h3><p>Log water, sleep, and movement by hand or use voice to fill in a draft.</p><span className="feature-index">02</span></article>
        <article className="feature-card"><div className="feature-icon feature-icon-blue"><BarChart3 size={20} /></div><h3>Progress you can understand</h3><p>Spot patterns over time with a calm dashboard and simple weekly insights.</p><span className="feature-index">03</span></article>
      </div>
    </section>
    <section className="privacy-band" id="privacy"><div className="wrap privacy-inner"><div className="privacy-badge"><ShieldCheck size={23} /></div><div><div className="eyebrow">Private by design</div><h2>Your health data belongs to <em>you.</em></h2><p>Your personal logs are kept behind your account. This course demo uses sample data until secure sign-in is connected.</p></div><div className="privacy-points"><span><Check size={15} /> Personal account</span><span><Check size={15} /> Private health logs</span><span><Check size={15} /> No OpenAI calls in demo</span></div></div></section>
    <section className="final-cta wrap"><div><span className="eyebrow">Start where you are</span><h2>A healthier routine<br /><em>starts small.</em></h2></div><div><p>One check-in is enough to begin. Make room for better patterns, one day at a time.</p><Link className="button button-dark" to="/signup">Create your account <ArrowRight size={16} /></Link></div></section>
    <footer className="footer wrap"><Brand /><span>© 2026 Wellnest. A course project, made with care.</span><div><Link to="/login">Log in</Link><a href="#privacy">Privacy</a></div></footer>
  </main>
}

function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const isSignup = mode === 'signup'
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(''); setNotice('')
    if (!supabase) { setError('Account storage is not connected yet. You can explore the demo while Supabase is configured.'); return }
    setBusy(true)
    try {
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/app`,
          },
        })
        if (authError) throw authError
        if (data.session) navigate('/app')
        else setNotice('Check your email for a confirmation link, then come back to log in.')
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        navigate('/app')
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.') }
    finally { setBusy(false) }
  }
  return <main className="auth-page">
    <div className="auth-top"><Brand /><Link to="/" className="back-home"><ChevronLeft size={16} /> Back to home</Link></div>
    <div className="auth-layout"><div className="auth-story"><div className="eyebrow"><span className="eyebrow-dot" /> Your space to feel well</div><h1>Make a little<br /><em>room for you.</em></h1><p>A private space to set the goals that matter and notice the progress you’re making.</p><div className="auth-quote"><span>“</span><p>Small steps, repeated kindly, can change the shape of a day.</p><small>THE WELLNEST APPROACH</small></div><div className="auth-decoration"><span /><span /><span /><span /><span /></div></div>
      <div className="auth-panel"><div className="auth-panel-heading"><span className="auth-mark"><Leaf size={19} /></span><h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2><p>{isSignup ? 'A few details and your space is ready.' : 'Pick up right where you left off.'}</p></div>
        {isSupabaseConfigured ? <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && <label>Your name<input autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="How should we greet you?" required /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required /></label>
          {error && <div className="form-message error-message">{error}</div>}{notice && <div className="form-message success-message">{notice}</div>}
          <button className="button button-dark auth-submit" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'} <ArrowRight size={16} /></button>
          {!isSignup && <div className="forgot-password"><Link to="/forgot-password">Forgot password?</Link></div>}
          <div className="auth-secure"><LockKeyhole size={14} /> Your account and health logs are private.</div>
        </form> : <div className="setup-message"><div className="setup-icon"><LockKeyhole size={19} /></div><strong>Secure sign-in is being connected</strong><p>Personal data entry will open once the Supabase project is configured. Until then, you can explore the sample dashboard.</p><Link className="button button-dark auth-submit" to="/app?demo=1">Explore sample dashboard <ArrowRight size={16} /></Link></div>}
        <div className="auth-switch">{isSignup ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New to Wellnest? <Link to="/signup">Create account</Link></>}</div>
      </div></div>
    <div className="auth-bottom"><span>© 2026 Wellnest</span><span><ShieldCheck size={14} /> Your data stays yours</span></div>
  </main>
}

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(''); setNotice('')
    if (!supabase) { setError('Password recovery is not connected yet. Please try again later.'); return }
    setBusy(true)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (resetError) throw resetError
      setNotice('If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder.')
    } catch (e) { setError(e instanceof Error ? e.message : 'We could not send the reset email. Please try again.') }
    finally { setBusy(false) }
  }
  return <main className="auth-page">
    <div className="auth-top"><Brand /><Link to="/login" className="back-home"><ChevronLeft size={16} /> Back to login</Link></div>
    <div className="auth-layout"><div className="auth-story"><div className="eyebrow"><span className="eyebrow-dot" /> A fresh start</div><h1>Let’s get you<br /><em>back in.</em></h1><p>Enter the email connected to your Wellnest account. We’ll send a secure link to choose a new password.</p><div className="auth-quote"><span>“</span><p>A small reset can make room for what comes next.</p><small>THE WELLNEST APPROACH</small></div><div className="auth-decoration"><span /><span /><span /><span /><span /></div></div>
      <div className="auth-panel"><div className="auth-panel-heading"><span className="auth-mark"><LockKeyhole size={19} /></span><h2>Reset your password</h2><p>We’ll email you a link to create a new one.</p></div>
        <form className="auth-form" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
          {error && <div className="form-message error-message">{error}</div>}{notice && <div className="form-message success-message">{notice}</div>}
          <button className="button button-dark auth-submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'} <ArrowRight size={16} /></button>
          <div className="auth-secure"><LockKeyhole size={14} /> The link can only be used to reset your account password.</div>
        </form>
        <div className="auth-switch">Remembered it? <Link to="/login">Log in</Link></div>
      </div></div>
    <div className="auth-bottom"><span>© 2026 Wellnest</span><span><ShieldCheck size={14} /> Your data stays yours</span></div>
  </main>
}

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [recoveryReady, setRecoveryReady] = useState(false)
  const [checkingLink, setCheckingLink] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase) { setCheckingLink(false); setError('Password recovery is not connected yet.'); return }
    let alive = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (alive && event === 'PASSWORD_RECOVERY' && session) {
        setRecoveryReady(true)
        setCheckingLink(false)
        setError('')
      }
    })
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!alive || recoveryReady) return
      if (sessionError) setError('This reset link is invalid or expired. Request a new one.')
      else if (data.session) setRecoveryReady(true)
      else setError('This reset link is invalid or expired. Request a new one.')
      setCheckingLink(false)
    })
    return () => { alive = false; subscription.unsubscribe() }
  }, [recoveryReady])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(''); setNotice('')
    if (!supabase || !recoveryReady) { setError('Open the password reset link from your email first.'); return }
    if (password !== confirmPassword) { setError('The passwords do not match.'); return }
    setBusy(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      setNotice('Your password has been updated. You can continue to your private dashboard.')
    } catch (e) { setError(e instanceof Error ? e.message : 'We could not update your password. Request a fresh link and try again.') }
    finally { setBusy(false) }
  }

  return <main className="auth-page">
    <div className="auth-top"><Brand /><Link to="/login" className="back-home"><ChevronLeft size={16} /> Back to login</Link></div>
    <div className="auth-layout"><div className="auth-story"><div className="eyebrow"><span className="eyebrow-dot" /> Your space, protected</div><h1>A password<br /><em>that’s yours.</em></h1><p>Choose a new password to get back to your private Wellnest space.</p><div className="auth-quote"><span>“</span><p>Taking care of your account is part of taking care of you.</p><small>THE WELLNEST APPROACH</small></div><div className="auth-decoration"><span /><span /><span /><span /><span /></div></div>
      <div className="auth-panel"><div className="auth-panel-heading"><span className="auth-mark"><LockKeyhole size={19} /></span><h2>Choose a new password</h2><p>Use at least 8 characters.</p></div>
        {checkingLink ? <div className="reset-link-status"><span className="spinner" /> Checking your secure link…</div> : recoveryReady ? <form className="auth-form" onSubmit={submit}>
          <label>New password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required /></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter it again" required /></label>
          {error && <div className="form-message error-message">{error}</div>}{notice && <div className="form-message success-message">{notice}</div>}
          {notice ? <button type="button" className="button button-dark auth-submit" onClick={() => navigate('/app')}>Continue to Wellnest <ArrowRight size={16} /></button> : <button className="button button-dark auth-submit" disabled={busy}>{busy ? 'Updating…' : 'Save new password'} <Check size={16} /></button>}
        </form> : <div className="reset-link-status"><p>{error || 'This reset link is invalid or expired.'}</p><Link className="button button-dark auth-submit" to="/forgot-password">Request another link <ArrowRight size={16} /></Link></div>}
        <div className="auth-switch">Back to <Link to="/login">log in</Link></div>
      </div></div>
    <div className="auth-bottom"><span>© 2026 Wellnest</span><span><ShieldCheck size={14} /> Your data stays yours</span></div>
  </main>
}

function ProtectedApp() {
  const location = useLocation()
  const demo = new URLSearchParams(location.search).get('demo') === '1'
  const [loading, setLoading] = useState(Boolean(supabase && !demo))
  const [user, setUser] = useState<{ id: string; email: string } | null>(null)
  useEffect(() => {
    if (!supabase || demo) { setLoading(false); return }
    let alive = true
    supabase.auth.getUser().then(({ data }) => { if (alive) { setUser(data.user ? { id: data.user.id, email: data.user.email ?? '' } : null); setLoading(false) } })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ? { id: session.user.id, email: session.user.email ?? '' } : null))
    return () => { alive = false; subscription.unsubscribe() }
  }, [demo])
  if (demo) return <AppArea demo userEmail="demo@wellnest.app" />
  if (loading) return <div className="loading-page"><span className="spinner" /> Checking your account…</div>
  if (!isSupabaseConfigured) return <SetupRequired />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <AppArea demo={false} userId={user.id} userEmail={user.email} />
}

function SetupRequired() {
  return <main className="setup-page"><Brand /><div className="setup-card"><span className="setup-icon"><LockKeyhole size={22} /></span><div className="eyebrow">Account setup</div><h1>Your private space<br /><em>is almost ready.</em></h1><p>Connect the Supabase project and publish its row-security migration to enable personal accounts. You can still explore the read-only sample dashboard in the meantime.</p><Link className="button button-dark" to="/app?demo=1">Open sample dashboard <ArrowRight size={16} /></Link><Link className="text-link" to="/">Return to landing page</Link></div></main>
}

type View = 'overview' | 'daily-log' | 'goals' | 'progress' | 'settings'

function AppArea({ demo, userId, userEmail }: { demo: boolean; userId?: string; userEmail: string }) {
  const navigate = useNavigate()
  const [view, setView] = useState<View>('overview')
  const [logs, setLogs] = useState<HabitLog[]>(demo ? demoLogs : [])
  const [goals, setGoals] = useState<HealthGoals>(defaultGoals)
  const [loadingData, setLoadingData] = useState(!demo)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => {
    if (demo || !supabase || !userId) { setLoadingData(false); return }
    let alive = true
    Promise.all([
      supabase.from('habit_logs').select('*').order('log_date', { ascending: true }),
      supabase.from('health_goals').select('water_ml,sleep_hours,exercise_minutes').maybeSingle(),
    ]).then(([logResult, goalResult]) => {
      if (!alive) return
      if (logResult.error) setToast('Could not load your logs. Check the Supabase migration and RLS setup.')
      else setLogs((logResult.data ?? []) as HabitLog[])
      if (goalResult.data) setGoals(goalResult.data as HealthGoals)
      setLoadingData(false)
    })
    return () => { alive = false }
  }, [demo, userId])

  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(''), 4000); return () => clearTimeout(id) } }, [toast])
  const currentLog = logs.find((log) => log.log_date === today()) ?? { log_date: today(), water_ml: 0, sleep_hours: 0, exercise_minutes: 0, exercise_type: '', note: '' }
  const saveLog = async (entry: HabitLog) => {
    if (demo || !supabase || !userId) { setToast('This is a sample dashboard. Your changes are not saved.'); return }
    const payload = { ...entry, user_id: userId }
    const { data, error } = await supabase.from('habit_logs').upsert(payload, { onConflict: 'user_id,log_date' }).select().single()
    if (error) { setToast(error.message); return }
    setLogs((previous) => [...previous.filter((item) => item.log_date !== data.log_date), data as HabitLog].sort((a, b) => a.log_date.localeCompare(b.log_date)))
    setToast('Daily check-in saved. Nice work showing up.')
    setView('overview')
  }
  const saveGoals = async (nextGoals: HealthGoals) => {
    if (demo || !supabase || !userId) { setToast('This is a sample dashboard. Your changes are not saved.'); return }
    const { error } = await supabase.from('health_goals').upsert({ ...nextGoals, user_id: userId }, { onConflict: 'user_id' })
    if (error) { setToast(error.message); return }
    setGoals(nextGoals); setToast('Your goals have been updated.')
  }
  const signOut = async () => { if (supabase && !demo) await supabase.auth.signOut(); navigate('/') }
  const labels: Record<View, string> = { overview: 'Overview', 'daily-log': 'Daily check-in', goals: 'My goals', progress: 'Your progress', settings: 'Settings' }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Brand /></div>
      <div className="side-user"><div className="user-avatar">{demo ? 'D' : userEmail.charAt(0).toUpperCase()}</div><div className="user-meta"><strong>{demo ? 'Demo account' : userEmail.split('@')[0]}</strong><span>{demo ? 'Sample workspace' : 'Personal space'}</span></div><ChevronDown size={14} /></div>
      {demo && <div className="demo-ribbon"><Sparkles size={13} /> DEMO MODE</div>}
      <div className="nav-caption">YOUR SPACE</div>
      <nav className="side-nav">
        <SideButton icon={<BarChart3 size={17} />} label="Overview" active={view === 'overview'} onClick={() => { setView('overview'); setMobileNav(false) }} />
        <SideButton icon={<Plus size={17} />} label="Daily check-in" active={view === 'daily-log'} onClick={() => { setView('daily-log'); setMobileNav(false) }} />
        <SideButton icon={<Target size={17} />} label="My goals" active={view === 'goals'} onClick={() => { setView('goals'); setMobileNav(false) }} />
        <SideButton icon={<TrendingUp size={17} />} label="Your progress" active={view === 'progress'} onClick={() => { setView('progress'); setMobileNav(false) }} />
      </nav>
      <div className="sidebar-bottom"><div className="side-tip"><div className="tip-illustration">✺</div><strong>A gentle reminder</strong><p>Progress isn't always a straight line. Just keep checking in.</p></div><SideButton icon={<Settings size={17} />} label="Settings" active={view === 'settings'} onClick={() => setView('settings')} /><button className="side-button" onClick={signOut}><LogOut size={17} /><span>{demo ? 'Exit demo' : 'Sign out'}</span></button><div className="side-help"><CircleHelp size={15} /> Help & support</div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
    <main className="app-main">
      <header className="app-topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20} /></button><div className="breadcrumbs"><span>My space</span><ChevronRight size={14} /><strong>{labels[view]}</strong></div><div className="topbar-right">{demo && <span className="demo-pill"><span /> Sample data</span>}<button className="date-pill"><CalendarDays size={15} /> {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</button><div className="topbar-avatar">{demo ? 'D' : userEmail.charAt(0).toUpperCase()}</div></div></header>
      <div className="app-content">
        {loadingData ? <div className="loading-card"><span className="spinner" /> Getting your health space ready…</div> : <>
          {view === 'overview' && <Dashboard logs={logs} goals={goals} demo={demo} onNavigate={setView} />}
          {view === 'daily-log' && <DailyLog initial={currentLog} demo={demo} onSave={saveLog} />}
          {view === 'goals' && <GoalsPage goals={goals} demo={demo} onSave={saveGoals} />}
          {view === 'progress' && <ProgressPage logs={logs} goals={goals} />}
          {view === 'settings' && <SettingsPage demo={demo} email={userEmail} onSignOut={signOut} />}
        </>}
        <footer className="app-footer"><span>Take what helps. Leave what doesn't.</span><span><LockKeyhole size={13} /> Your personal space</span></footer>
      </div>
    </main>
    {toast && <div className="toast-message"><CheckCircle2 size={17} /> {toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={15} /></button></div>}
  </div>
}

function SideButton({ icon, label, active, onClick }: { icon: ReactNode; label: string; active: boolean; onClick: () => void }) {
  return <button className={`side-button ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span>{active && <span className="active-mark" />}</button>
}

function Dashboard({ logs, goals, demo, onNavigate }: { logs: HabitLog[]; goals: HealthGoals; demo: boolean; onNavigate: (view: View) => void }) {
  const current = logs.find((log) => log.log_date === today()) ?? { log_date: today(), water_ml: 0, sleep_hours: 0, exercise_minutes: 0, exercise_type: '', note: '' }
  const checkedIn = current.water_ml > 0 || current.sleep_hours > 0 || current.exercise_minutes > 0
  const seven = logs.slice(-7)
  const chartData = seven.map((log) => ({ day: new Date(`${log.log_date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' }), water: log.water_ml / 1000, sleep: log.sleep_hours, movement: log.exercise_minutes }))
  const insight = localInsight(seven)
  return <>
    <div className="page-welcome"><div><div className="eyebrow"><span className="eyebrow-dot" /> {landingDay}</div><h1>Good day, {demo ? 'friend' : 'there'} <span className="wave-emoji">✦</span></h1><p>Every check-in is a way of showing up for yourself.</p></div><button className="button button-dark" onClick={() => onNavigate('daily-log')}><Plus size={17} /> Log today's habits</button></div>
    {demo && <div className="demo-banner"><div className="demo-banner-icon"><Sparkles size={18} /></div><div><strong>You’re looking at a sample wellness space</strong><span>Explore the dashboard and check-in flow. Demo changes aren’t saved to an account.</span></div><span className="demo-banner-tag">DEMO</span></div>}
    <section className="overview-grid">
      <div className="panel today-panel"><div className="panel-heading"><div><span className="panel-kicker">TODAY AT A GLANCE</span><h2>Your daily rhythm</h2></div><button className="icon-button" onClick={() => onNavigate('daily-log')} aria-label="Edit today's check-in"><ArrowRight size={17} /></button></div><div className="daily-metrics">
        <MetricRing title="Water" value={current.water_ml} target={goals.water_ml} unit="ml" display={`${(current.water_ml / 1000).toFixed(1)} L`} icon={<Droplets size={16} />} tone="mint" />
        <MetricRing title="Sleep" value={current.sleep_hours} target={goals.sleep_hours} unit="hrs" display={`${Number(current.sleep_hours).toFixed(1)} hrs`} icon={<Moon size={16} />} tone="lavender" />
        <MetricRing title="Movement" value={current.exercise_minutes} target={goals.exercise_minutes} unit="min" display={`${current.exercise_minutes} min`} icon={<Footprints size={16} />} tone="peach" />
      </div><div className={`checkin-status ${checkedIn ? 'status-done' : ''}`}><span className="status-icon">{checkedIn ? <Check size={13} /> : <Plus size={13} />}</span><span>{checkedIn ? 'Today’s check-in is underway' : 'Your check-in is still open'}</span><button onClick={() => onNavigate('daily-log')}>{checkedIn ? 'Edit' : 'Add details'} <ArrowRight size={13} /></button></div></div>
      <div className="panel week-panel"><div className="panel-heading"><div><span className="panel-kicker">LAST 7 DAYS</span><h2>A week in motion</h2></div><button className="select-chip" onClick={() => onNavigate('progress')}>This week <ChevronDown size={13} /></button></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 10, right: 2, left: -24, bottom: 0 }}><defs><linearGradient id="movementFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4d806a" stopOpacity={0.21} /><stop offset="95%" stopColor="#4d806a" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="#edf0e9" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#939b91', fontSize: 11 }} dy={9} /><YAxis hide domain={[0, 'dataMax + 8']} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e8ebe3', fontSize: 12, boxShadow: '0 8px 24px #192a1712' }} formatter={(value: number) => [`${value} min`, 'Movement']} /><Area type="monotone" dataKey="movement" stroke="#4d806a" strokeWidth={2.5} fill="url(#movementFill)" activeDot={{ r: 5, fill: '#4d806a', stroke: '#fff', strokeWidth: 2 }} /></AreaChart></ResponsiveContainer></div><div className="chart-legend"><span><i /> Movement minutes</span><button onClick={() => onNavigate('progress')}>See all progress <ArrowRight size={13} /></button></div></div>
    </section>
    <section className="lower-grid"><div className="panel insight-panel"><div className="insight-head"><div className="insight-icon"><Sparkles size={18} /></div><div><span className="panel-kicker">A MOMENT TO NOTICE</span><h2>{demo ? 'A little perspective' : 'Your weekly reflection'}</h2></div><span className="demo-label">{demo ? 'SAMPLE' : 'LOCAL'}</span></div><p>{insight}</p><div className="insight-bottom"><span><span className="insight-leaf">✳</span> A gentle reflection on your habits</span><button onClick={() => onNavigate('progress')}>View details <ArrowRight size={13} /></button></div></div><div className="panel goal-summary"><div className="panel-heading"><div><span className="panel-kicker">YOUR INTENTIONS</span><h2>Goals that matter</h2></div><button className="icon-button" onClick={() => onNavigate('goals')} aria-label="Edit goals"><ArrowRight size={17} /></button></div><div className="goal-list"><GoalRow label="Water" value={`${(goals.water_ml / 1000).toFixed(1)} L`} sub="each day" icon={<Droplets size={16} />} tone="mint" /><GoalRow label="Sleep" value={`${goals.sleep_hours} hrs`} sub="each night" icon={<Moon size={16} />} tone="lavender" /><GoalRow label="Movement" value={`${goals.exercise_minutes} min`} sub="each day" icon={<Footprints size={16} />} tone="peach" /></div><button className="goal-edit-link" onClick={() => onNavigate('goals')}>Adjust my goals <ArrowRight size={13} /></button></div></section>
    <div className="bottom-nudge"><div className="nudge-sun">☼</div><span><strong>Remember:</strong> This is your journey, and your pace is the right pace.</span><button onClick={() => onNavigate('daily-log')}>Check in <ArrowRight size={13} /></button></div>
  </>
}

function MetricRing({ title, value, target, unit, display, icon, tone }: { title: string; value: number; target: number; unit: string; display: string; icon: ReactNode; tone: string }) {
  const percent = Math.max(0, Math.min(100, target > 0 ? (Number(value) / target) * 100 : 0))
  return <div className="metric-ring"><div className={`ring-visual ${tone}`} style={{ '--progress': `${percent * 3.6}deg` } as CSSProperties}><div className="ring-center"><span className={`ring-icon ${tone}`}>{icon}</span><b>{Math.round(percent)}<small>%</small></b></div></div><strong>{title}</strong><span className="metric-number">{display}</span><small className="metric-target">of {target.toLocaleString()} {unit}</small></div>
}

function GoalRow({ label, value, sub, icon, tone }: { label: string; value: string; sub: string; icon: ReactNode; tone: string }) {
  return <div className="goal-row"><span className={`goal-icon ${tone}`}>{icon}</span><span className="goal-label">{label}<small>{sub}</small></span><strong>{value}</strong></div>
}

function DailyLog({ initial, demo, onSave }: { initial: HabitLog; demo: boolean; onSave: (entry: HabitLog) => Promise<void>; }) {
  const [form, setForm] = useState<HabitLog>({ ...initial })
  const [transcript, setTranscript] = useState('')
  const [voiceError, setVoiceError] = useState('')
  const [listening, setListening] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = (field: keyof HabitLog, value: string | number) => setForm((previous) => ({ ...previous, [field]: value }))
  const listen = () => { setVoiceError(''); setListening(true); startVoiceCapture((text) => { setTranscript(text); setForm((previous) => parseHabitTranscript(text, previous)); setListening(false) }, (message) => { setVoiceError(message); setListening(false) }) }
  const submit = async (event: FormEvent) => { event.preventDefault(); setSaving(true); await onSave(form); setSaving(false) }
  return <div className="form-page"><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> A MOMENT FOR YOURSELF</div><h1>Daily check-in</h1><p>A quick note on how today is going. You can always change it later.</p></div><span className="today-chip"><CalendarDays size={15} /> {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</span></div>
    <div className="form-layout"><form className="panel checkin-form" onSubmit={submit}>
      <div className="voice-card"><div className="voice-card-top"><div className="voice-icon"><AudioLines size={18} /></div><div><strong>Want to say it instead?</strong><span>Speak naturally, then review what we picked up.</span></div></div><button type="button" className={`voice-button ${listening ? 'listening' : ''}`} onClick={listen}><Mic size={16} /> {listening ? 'Listening…' : 'Use voice'}</button><span className="voice-privacy"><LockKeyhole size={12} /> Your voice is used to fill this form. Nothing is sent to OpenAI.</span>{transcript && <div className="transcript-preview"><span>HEARD</span><p>“{transcript}”</p><button type="button" onClick={() => setTranscript('')} aria-label="Clear transcript"><X size={14} /></button></div>}{voiceError && <p className="inline-error">{voiceError}</p>}</div>
      <div className="form-section-title"><span>01</span><div><h2>Your daily habits</h2><p>Approximate numbers are absolutely fine.</p></div></div>
      <div className="habit-field"><div className="field-title"><span className="field-icon field-water"><Droplets size={17} /></span><div><strong>Water</strong><small>How much water did you drink?</small></div></div><div className="input-suffix"><input type="number" min="0" max="10000" step="50" value={form.water_ml || ''} onChange={(e) => set('water_ml', Number(e.target.value))} placeholder="0" /><span>ml</span></div><div className="quick-options">{[500, 1500, 2000, 2500].map((n) => <button type="button" key={n} className={form.water_ml === n ? 'quick-active' : ''} onClick={() => set('water_ml', n)}>{n >= 1000 ? `${n / 1000} L` : `${n} ml`}</button>)}</div></div>
      <div className="habit-field"><div className="field-title"><span className="field-icon field-sleep"><Moon size={17} /></span><div><strong>Sleep</strong><small>How many hours did you sleep?</small></div></div><div className="input-suffix"><input type="number" min="0" max="24" step="0.1" value={form.sleep_hours || ''} onChange={(e) => set('sleep_hours', Number(e.target.value))} placeholder="0.0" /><span>hrs</span></div><div className="range-line"><input aria-label="Sleep hours" type="range" min="0" max="12" step="0.5" value={form.sleep_hours} onChange={(e) => set('sleep_hours', Number(e.target.value))} /><div><span>0 hrs</span><span>12 hrs</span></div></div></div>
      <div className="habit-field"><div className="field-title"><span className="field-icon field-move"><Footprints size={17} /></span><div><strong>Movement</strong><small>Minutes of exercise or movement?</small></div></div><div className="input-suffix"><input type="number" min="0" max="1440" step="1" value={form.exercise_minutes || ''} onChange={(e) => set('exercise_minutes', Number(e.target.value))} placeholder="0" /><span>min</span></div><div className="exercise-types">{['Walk', 'Run', 'Yoga', 'Strength', 'Other'].map((type) => <button type="button" key={type} className={form.exercise_type === type ? 'type-selected' : ''} onClick={() => set('exercise_type', form.exercise_type === type ? '' : type)}>{type}</button>)}</div></div>
      <div className="habit-field notes-field"><label className="field-title" htmlFor="daily-note"><span className="field-icon field-note"><Heart size={17} /></span><span><strong>Anything else?</strong><small>A note about how you felt today (optional).</small></span></label><textarea id="daily-note" rows={3} maxLength={500} value={form.note} onChange={(e) => set('note', e.target.value)} placeholder="Today felt…" /></div>
      {demo && <div className="demo-save-note"><Sparkles size={15} /> This is a sample workspace. Saving is disabled in demo mode.</div>}
      <div className="form-footer"><span><LockKeyhole size={13} /> Your check-in is private to your account.</span><button className="button button-dark" disabled={saving || demo}>{demo ? 'Demo only' : saving ? 'Saving…' : 'Save check-in'} {!demo && <Check size={16} />}</button></div>
    </form><aside className="checkin-aside"><div className="aside-note"><div className="aside-sun">☼</div><h3>There’s no perfect<br />way to check in.</h3><p>Every detail you choose to log helps you notice your patterns with a little more kindness.</p><div className="aside-sig">— Your Wellnest space</div></div><div className="aside-goals"><span className="panel-kicker">TODAY’S INTENTIONS</span><GoalRow label="Water" value={`${(defaultGoals.water_ml / 1000).toFixed(1)} L`} sub="daily target" icon={<Droplets size={15} />} tone="mint" /><GoalRow label="Sleep" value={`${defaultGoals.sleep_hours} hrs`} sub="nightly target" icon={<Moon size={15} />} tone="lavender" /><GoalRow label="Movement" value={`${defaultGoals.exercise_minutes} min`} sub="daily target" icon={<Footprints size={15} />} tone="peach" /></div></aside></div>
  </div>
}

function GoalsPage({ goals, demo, onSave }: { goals: HealthGoals; demo: boolean; onSave: (goals: HealthGoals) => Promise<void> }) {
  const [form, setForm] = useState(goals)
  const [saving, setSaving] = useState(false)
  useEffect(() => setForm(goals), [goals])
  const update = (key: keyof HealthGoals, value: number) => setForm((old) => ({ ...old, [key]: value }))
  const submit = async (e: FormEvent) => { e.preventDefault(); setSaving(true); await onSave(form); setSaving(false) }
  return <div className="form-page"><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR NORTH STAR</div><h1>Goals that feel like you</h1><p>Choose a few gentle intentions. They’re here to guide you, never grade you.</p></div><span className="today-chip"><Target size={15} /> Personal goals</span></div><form className="panel goals-form" onSubmit={submit}><div className="goals-intro"><div className="goals-spark"><Target size={21} /></div><div><h2>Set your daily intentions</h2><p>Start with a number that feels realistic for your routine.</p></div></div>
    <GoalSlider label="Water" subtitle="Daily water intake" value={form.water_ml} min={500} max={4000} step={250} unit="ml" icon={<Droplets size={18} />} color="mint" onChange={(v) => update('water_ml', v)} />
    <GoalSlider label="Sleep" subtitle="Hours of sleep each night" value={form.sleep_hours} min={4} max={12} step={0.5} unit="hrs" icon={<Moon size={18} />} color="lavender" onChange={(v) => update('sleep_hours', v)} />
    <GoalSlider label="Movement" subtitle="Minutes of movement each day" value={form.exercise_minutes} min={0} max={120} step={5} unit="min" icon={<Footprints size={18} />} color="peach" onChange={(v) => update('exercise_minutes', v)} />
    <div className="goals-bottom"><span><Heart size={14} /> You can change your intentions at any time.</span><button className="button button-dark" disabled={saving || demo}>{demo ? 'Sample goals' : saving ? 'Saving…' : 'Save my goals'} {!demo && <Check size={16} />}</button></div>{demo && <div className="demo-save-note"><Sparkles size={15} /> Changes are disabled in this sample workspace.</div>}</form></div>
}

function GoalSlider({ label, subtitle, value, min, max, step, unit, icon, color, onChange }: { label: string; subtitle: string; value: number; min: number; max: number; step: number; unit: string; icon: ReactNode; color: string; onChange: (value: number) => void }) {
  return <div className="goal-slider"><div className="goal-slider-header"><div className="goal-slider-name"><span className={`field-icon field-${color}`}>{icon}</span><span><strong>{label}</strong><small>{subtitle}</small></span></div><div className="goal-value">{value}<small> {unit}</small></div></div><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /><div className="range-labels"><span>{min} {unit}</span><span>{max} {unit}</span></div></div>
}

function ProgressPage({ logs, goals }: { logs: HabitLog[]; goals: HealthGoals }) {
  const data = logs.slice(-7)
  const average = (key: keyof HabitLog) => data.length ? data.reduce((sum, item) => sum + Number(item[key] || 0), 0) / data.length : 0
  const avgWater = average('water_ml'); const avgSleep = average('sleep_hours'); const avgMove = average('exercise_minutes')
  const summary = localInsight(data)
  return <div className="form-page"><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> PATTERNS OVER PERFECTION</div><h1>Your progress, at a glance</h1><p>A simple look at the habits you’ve been building over the last week.</p></div><span className="today-chip"><CalendarDays size={15} /> Last 7 days</span></div><div className="progress-stat-grid"><ProgressStat label="Average water" value={`${(avgWater / 1000).toFixed(1)} L`} note={`Goal: ${(goals.water_ml / 1000).toFixed(1)} L`} icon={<Droplets size={18} />} tone="mint" percent={Math.min(100, avgWater / goals.water_ml * 100)} /><ProgressStat label="Average sleep" value={`${avgSleep.toFixed(1)} hrs`} note={`Goal: ${goals.sleep_hours} hrs`} icon={<Moon size={18} />} tone="lavender" percent={Math.min(100, avgSleep / goals.sleep_hours * 100)} /><ProgressStat label="Movement days" value={`${data.filter((log) => log.exercise_minutes > 0).length} days`} note={`${Math.round(avgMove)} min avg/day`} icon={<Footprints size={18} />} tone="peach" percent={Math.min(100, data.filter((log) => log.exercise_minutes > 0).length / 7 * 100)} /></div><div className="panel progress-chart-panel"><div className="panel-heading"><div><span className="panel-kicker">A WEEK IN MOTION</span><h2>Movement minutes</h2></div><span className="chart-legend"><i /> Daily total</span></div><div className="progress-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.map((log) => ({ ...log, day: new Date(`${log.log_date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }) }))} margin={{ top: 12, right: 14, left: -12, bottom: 0 }}><defs><linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d28666" stopOpacity={0.24} /><stop offset="95%" stopColor="#d28666" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid stroke="#edf0e9" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#939b91', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#a0a79d', fontSize: 11 }} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e8ebe3', fontSize: 12 }} formatter={(v: number) => [`${v} min`, 'Movement']} /><Area type="monotone" dataKey="exercise_minutes" stroke="#c87f61" strokeWidth={2.5} fill="url(#progressFill)" /></AreaChart></ResponsiveContainer></div></div><div className="panel reflection-card"><div className="insight-icon"><Sparkles size={18} /></div><div><span className="panel-kicker">LOCAL SAMPLE REFLECTION</span><h2>A few things to notice</h2><p>{summary}</p><small>Generated locally from this week’s log. No OpenAI request was made.</small></div></div></div>
}

function ProgressStat({ label, value, note, icon, tone, percent }: { label: string; value: string; note: string; icon: ReactNode; tone: string; percent: number }) {
  return <div className="panel progress-stat"><div className={`goal-icon ${tone}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small>{note}</small><div className="progress-track"><i style={{ width: `${percent}%` }} /></div></div>
}

function SettingsPage({ demo, email, onSignOut }: { demo: boolean; email: string; onSignOut: () => void }) {
  return <div className="form-page"><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR SPACE, YOUR CHOICES</div><h1>Settings</h1><p>Manage your Wellnest space and privacy preferences.</p></div></div><div className="panel settings-card"><div className="settings-section"><div className="settings-avatar">{demo ? 'D' : email.charAt(0).toUpperCase()}</div><div><span className="panel-kicker">ACCOUNT</span><h2>{demo ? 'Sample account' : email.split('@')[0]}</h2><p>{demo ? 'Demo mode — changes are not saved' : email}</p></div></div><div className="settings-row"><div><strong>Health data privacy</strong><span>Your private health logs are protected by database row-level policies.</span></div><span className="settings-status"><ShieldCheck size={14} /> {demo ? 'Sample data' : 'Protected'}</span></div><div className="settings-row"><div><strong>AI summaries</strong><span>{demo ? 'Sample insights are generated locally. No API requests.' : 'Local summaries only. No OpenAI API is configured.'}</span></div><span className="settings-status settings-off"><span /> Demo mode</span></div><div className="settings-row"><div><strong>Smartwatch connection</strong><span>Health Connect support is planned as a separate Android companion.</span></div><span className="coming-soon">Coming later</span></div><button className="button button-outline settings-signout" onClick={onSignOut}><LogOut size={15} /> {demo ? 'Exit sample dashboard' : 'Sign out'}</button></div></div>
}

export default App
