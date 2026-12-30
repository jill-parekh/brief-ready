import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Activity, ArrowDownToLine, ArrowRight, Bell, BriefcaseBusiness, Check,
  CheckCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3,
  FileText, Globe2, LayoutDashboard, LogOut, Menu, MessageSquare, Mic,
  Moon, MoreHorizontal, Paperclip, Plus, Search, Send, Settings, ShieldCheck,
  Sparkles, Star, Sun, Upload, UserRound, Wallet, X,
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import './App.css'

type Role = 'Client' | 'Freelancer' | 'Admin'
type View = 'Overview' | 'Description' | 'Roadmap' | 'Messages' | 'Ratings' | 'Create / Update Brief' | 'Your Projects' | 'Timeline' | 'Profile / Settings' | 'Portfolio' | 'Client Requests' | 'Submit Project' | 'Freelancer Requests'
type Stage = { id: string; name: string; start: string; deadline: string; progress: number; files: string[] }
type Project = { id: string; name: string; client: string; freelancer: string; category: string; status: string; budget: string; deadline: string; progress: number; stages: Stage[]; sample?: boolean }
type Brief = { idea: string; fields: Record<string, string>; resolved: string[] }
type User = { name: string; email: string; age: string; gender: string; website: string; language: string; role: Role }
type Message = { text: string; time: string; mine: boolean }

const briefDefaults = {
  'Project overview': '', 'Project purpose': '', 'Target audience': '', 'Website or application type': '',
  'Required pages': '', 'Required features': '', 'Design and layout preferences': '', 'Content requirements': '',
  'Technical requirements': '', Integrations: '', Deliverables: '', Deadline: '', Budget: '',
  'Hosting and domain responsibility': '', 'Maintenance requirements': '',
}
const seedProject: Project = {
  id: 'sample-01', name: 'Northstar storefront', client: 'Mira Patel', freelancer: 'Alex Morgan', category: 'E-commerce',
  status: 'In progress', budget: '$4,800', deadline: '2026-10-24', progress: 53, sample: true,
  stages: [
    { id: 'planning', name: 'Project initiation', start: '2026-09-01', deadline: '2026-09-04', progress: 100, files: [] },
    { id: 'frontend', name: 'Frontend development', start: '2026-09-05', deadline: '2026-09-14', progress: 100, files: [] },
    { id: 'api', name: 'API integration', start: '2026-09-15', deadline: '2026-09-19', progress: 80, files: [] },
    { id: 'database', name: 'Database development', start: '2026-09-20', deadline: '2026-09-24', progress: 60, files: [] },
    { id: 'backend', name: 'Backend development', start: '2026-09-25', deadline: '2026-10-03', progress: 45, files: [] },
    { id: 'testing', name: 'Testing and debugging', start: '2026-10-04', deadline: '2026-10-16', progress: 0, files: [] },
    { id: 'delivery', name: 'Final delivery', start: '2026-10-17', deadline: '2026-10-24', progress: 0, files: [] },
  ],
}
const roles: { role: Role; detail: string; icon: typeof UserRound }[] = [
  { role: 'Client', detail: 'Shape an idea into a clear brief.', icon: BriefcaseBusiness },
  { role: 'Freelancer', detail: 'Find projects that fit your craft.', icon: UserRound },
  { role: 'Admin', detail: 'Review and support the community.', icon: ShieldCheck },
]
const clientNavigation: View[] = ['Overview', 'Create / Update Brief', 'Your Projects', 'Timeline', 'Messages', 'Ratings']
const freelancerNavigation: View[] = ['Description', 'Overview', 'Roadmap', 'Messages', 'Ratings']
const adminNavigation: View[] = ['Overview', 'Freelancer Requests']
const colors = ['#a8b5a0', '#f3cf55', '#d95b49', '#b4a8c8', '#d8d1c3']

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) as T : initial } catch { return initial }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)) }, [key, value])
  return [value, setValue] as const
}

function App() {
  const existingUser = (() => { try { return localStorage.getItem('briefready.user') ? JSON.parse(localStorage.getItem('briefready.user')!) as User : null } catch { return null } })()
  const [screen, setScreen] = useState<'intro' | 'auth' | 'app'>(() => existingUser ? 'app' : localStorage.getItem('briefready.intro') ? 'auth' : 'intro')
  const [user, setUser] = useStored<User | null>('briefready.user', null)
  const [projects, setProjects] = useStored<Project[]>('briefready.projects', [seedProject])
  const [brief, setBrief] = useStored<Brief>('briefready.brief', { idea: '', fields: { ...briefDefaults }, resolved: [] })
  const [view, setView] = useState<View>('Overview')
  const [theme, setTheme] = useStored<'light' | 'dark'>('briefready.theme', 'light')
  const [language, setLanguage] = useStored('briefready.language', 'English')
  const [currency, setCurrency] = useStored('briefready.currency', 'USD')
  const [idea, setIdea] = useState('')
  const [analysisReady, setAnalysisReady] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [notice, setNotice] = useState('')
  const [selectedProject, setSelectedProject] = useState('sample-01')
  const [messages, setMessages] = useStored<Message[]>('briefready.messages', [{ text: 'The first pass looks great. Could we make the product filters a little easier to scan?', time: '10:24 AM', mine: false }])
  const [messageText, setMessageText] = useState('')
  const [tab, setTab] = useState('Clients')
  const [search, setSearch] = useState('')
  const [authRole, setAuthRole] = useState<Role>('Client')
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register')
  const [authError, setAuthError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', age: '', gender: '', website: '', language: 'English', password: '' })
  const [mobileNav, setMobileNav] = useState(false)
  const [portfolioText, setPortfolioText] = useStored('briefready.portfolio', 'I turn thoughtful ideas into useful digital experiences.')

  useEffect(() => {
    if (screen !== 'intro') return
    const timer = window.setTimeout(() => leaveIntro(), 8500)
    return () => window.clearTimeout(timer)
  }, [screen])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const role = user?.role ?? authRole
  const navigation = role === 'Freelancer' ? freelancerNavigation : role === 'Admin' ? adminNavigation : clientNavigation
  const project = projects.find((item) => item.id === selectedProject) ?? projects[0]
  const briefFields = brief.fields
  const completeness = Math.round((Object.values(briefFields).filter((value) => value.trim()).length / Object.keys(briefDefaults).length) * 100)
  const unresolved = Object.entries(briefFields).filter(([key, value]) => !value.trim() && !brief.resolved.includes(key)).map(([key]) => key)

  function leaveIntro() {
    localStorage.setItem('briefready.intro', '1')
    setScreen('auth')
  }
  function authenticate(event: FormEvent) {
    event.preventDefault()
    if (!form.email.includes('@') || !form.password) { setAuthError('Enter a valid email and password to continue.'); return }
    if (authRole === 'Admin' && form.email.toLowerCase() !== 'admin@briefready.local') { setAuthError('Admin access is restricted. Use the local demo admin account.'); return }
    const nextUser = { ...form, name: form.name.trim() || (authRole === 'Admin' ? 'BriefReady Admin' : form.email.split('@')[0]), role: authRole }
    setUser(nextUser)
    setScreen('app')
    setView('Overview')
    setAuthError('')
  }
  function updateBriefField(key: string, value: string) {
    setBrief((current) => ({ ...current, fields: { ...current.fields, [key]: value }, resolved: current.resolved.filter((item) => item !== key) }))
  }
  function analyzeIdea() {
    const text = idea.trim()
    if (!text) { setNotice('Add a few details about your idea first.'); return }
    const nextBrief = { ...briefDefaults, ...brief.fields }
    nextBrief['Project overview'] = text
    nextBrief['Project purpose'] = nextBrief['Project purpose'] || 'Make it easier for people to discover and use the service.'
    nextBrief['Website or application type'] = nextBrief['Website or application type'] || (text.toLowerCase().includes('app') ? 'Mobile application' : 'Responsive website')
    nextBrief['Deliverables'] = nextBrief['Deliverables'] || 'A launch-ready product, source files and handover notes.'
    setBrief({ idea: text, fields: nextBrief, resolved: [] })
    setAnalysisReady(true)
    setView(role === 'Client' ? 'Create / Update Brief' : 'Overview')
    setNotice('Your idea is ready to shape into a brief.')
  }
  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    if (!event.target.files) return
    const incoming = Array.from(event.target.files)
    setFiles((current) => [...current, ...incoming].slice(0, 8))
    event.target.value = ''
  }
  function patchStage(stageId: string, update: Partial<Stage>) {
    setProjects((current) => current.map((item) => item.id !== project?.id ? item : {
      ...item,
      stages: item.stages.map((stage) => stage.id === stageId ? { ...stage, ...update } : stage),
      progress: Math.round(item.stages.reduce((sum, stage) => sum + (stage.id === stageId ? (update.progress ?? stage.progress) : stage.progress), 0) / item.stages.length),
    }))
  }
  function addProject() {
    const id = `project-${Date.now()}`
    const newProject: Project = { id, name: 'Untitled project', client: user?.name ?? 'You', freelancer: 'Not assigned', category: 'Website', status: 'Brief in progress', budget: 'To be confirmed', deadline: 'Not set', progress: 0, stages: [] }
    setProjects((current) => [...current, newProject])
    setBrief({ idea: '', fields: { ...briefDefaults }, resolved: [] })
    setSelectedProject(id)
    setView('Create / Update Brief')
    setNotice('New project created.')
  }
  function sendMessage(event: FormEvent) {
    event.preventDefault()
    if (!messageText.trim()) return
    setMessages((current) => [...current, { text: messageText.trim(), time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), mine: true }])
    setMessageText('')
  }
  function navTo(item: View) {
    setView(item)
    setMobileNav(false)
    if (item === 'Create / Update Brief' && !brief.idea) setAnalysisReady(false)
  }
  function submitRequest(accept: boolean) {
    if (accept && project) {
      setProjects((current) => current.map((item) => item.id === project.id ? { ...item, status: 'In progress', freelancer: user?.name ?? 'You', stages: item.stages.length ? item.stages : seedProject.stages } : item))
      setNotice('Request accepted. The project is now on your roadmap.')
      setView('Overview')
    } else setNotice('Request declined. The client will be notified.')
  }
  function startProject() {
    if (completeness < 45) { setNotice('Add a little more detail before matching with freelancers.'); return }
    setProjects((current) => current.map((item) => item.id === selectedProject ? { ...item, name: brief.fields['Project overview'].slice(0, 38) || 'New project', category: 'Digital product', status: 'Requests sent', progress: 0, stages: seedProject.stages.map((stage) => ({ ...stage, progress: 0 })) } : item))
    setNotice('Brief submitted. Your project is ready for freelancer matching.')
    setView('Your Projects')
  }
  function logout() { setUser(null); localStorage.removeItem('briefready.user'); setScreen('auth'); setView('Overview') }

  if (screen === 'intro') return <Intro onSkip={leaveIntro} />
  if (screen === 'auth' || !user) return <AuthScreen role={authRole} setRole={setAuthRole} mode={authMode} setMode={setAuthMode} form={form} setForm={setForm} onSubmit={authenticate} error={authError} />

  return (
    <div className={`app-shell ${theme}`}>
      <header className="topbar">
        <button className="brand" onClick={() => navTo('Overview')} aria-label="BriefReady home"><span className="brand-mark">b.</span><span>briefready</span></button>
        <div className="header-tools">
          <label className="select-wrap language-select"><Globe2 size={15} /><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Language"><option>English</option><option>Hindi</option><option>Marathi</option><option>Gujarati</option></select><ChevronDown size={13} /></label>
          <label className="select-wrap currency-select"><Wallet size={15} /><select value={currency} onChange={(event) => setCurrency(event.target.value)} aria-label="Currency"><option>USD</option><option>INR</option><option>EUR</option></select><ChevronDown size={13} /></label>
          <button className="icon-button notification-button" title="Notifications" onClick={() => setNotice('You are all caught up.')}><Bell size={18} /><span className="notification-dot" /></button>
          <button className="user-chip" onClick={() => navTo(role === 'Client' ? 'Profile / Settings' : 'Description')}><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="user-chip-name">{user.name}</span><ChevronDown size={14} /></button>
        </div>
        <button className="mobile-menu icon-button" onClick={() => setMobileNav((value) => !value)} aria-label="Toggle navigation"><Menu size={19} /></button>
      </header>
      <div className="workspace">
        <aside className={`left-rail ${mobileNav ? 'mobile-open' : ''}`}>
          <div className="rail-label">WORKSPACE</div>
          <nav aria-label={`${role} navigation`}>
            {navigation.map((item) => <button key={item} className={`nav-item ${view === item ? 'active' : ''}`} onClick={() => navTo(item)}>
              {navIcon(item)}<span>{item}</span>{item === 'Messages' && <span className="nav-count">1</span>}
            </button>)}
          </nav>
          {role === 'Client' && <div className="left-rail-note"><Sparkles size={15} /><span>Your next good project starts with a better brief.</span></div>}
          <button className="logout-link" onClick={logout}><LogOut size={15} /> Log out</button>
        </aside>
        <main className="main-panel" key={view}>
          {view === 'Overview' && (role === 'Admin' ? <AdminOverview projects={projects} /> : <IdeaHome role={role} idea={idea} setIdea={setIdea} onAnalyze={analyzeIdea} analysisReady={analysisReady} brief={brief} onOpenBrief={() => navTo('Create / Update Brief')} files={files} onFiles={handleFiles} onRemoveFile={(index) => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))} projects={projects} onOpenProjects={() => navTo(role === 'Client' ? 'Your Projects' : 'Roadmap')} />)}
          {view === 'Description' && <FreelancerDescription user={user} projects={projects} />}
          {view === 'Create / Update Brief' && <BriefEditor brief={brief} updateField={updateBriefField} completeness={completeness} unresolved={unresolved} onResolve={(field) => setBrief((current) => ({ ...current, fields: { ...current.fields, [field]: 'Not applicable' }, resolved: [...current.resolved, field] }))} onSubmit={startProject} onBack={() => navTo('Overview')} />}
          {view === 'Your Projects' && <ProjectList projects={projects} search={search} setSearch={setSearch} selected={selectedProject} onSelect={setSelectedProject} onAdd={addProject} role={role} />}
          {view === 'Timeline' && <Timeline projects={projects} selected={selectedProject} setSelected={setSelectedProject} role={role} onUpdateStage={patchStage} />}
          {view === 'Roadmap' && <Roadmap projects={projects} selected={selectedProject} setSelected={setSelectedProject} onUpdateStage={patchStage} />}
          {view === 'Messages' && <Messages tab={tab} setTab={setTab} messages={messages} text={messageText} setText={setMessageText} onSend={sendMessage} role={role} />}
          {view === 'Ratings' && <Ratings role={role} />}
          {view === 'Profile / Settings' && <Profile user={user} onSave={(nextUser) => { setUser(nextUser); setNotice('Profile changes saved.') }} onLogout={logout} />}
          {view === 'Portfolio' && <Portfolio value={portfolioText} setValue={setPortfolioText} user={user} />}
          {view === 'Client Requests' && <ClientRequests projects={projects} onAction={submitRequest} />}
          {view === 'Submit Project' && <SubmitProject projects={projects} selected={selectedProject} setSelected={setSelectedProject} onSubmit={() => { setProjects((current) => current.map((item) => item.id === selectedProject ? { ...item, status: 'Awaiting approval' } : item)); setNotice('Project submitted for client approval.') }} />}
          {view === 'Freelancer Requests' && <VerificationRequests onNotice={setNotice} />}
        </main>
        <aside className="right-rail">
          <section className="theme-row"><span>{theme === 'light' ? 'Light mode' : 'Dark mode'}</span><button className={`toggle ${theme === 'dark' ? 'on' : ''}`} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">{theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}<span /></button></section>
          {role === 'Freelancer' && <>
            <button className="rail-profile" onClick={() => navTo('Description')}><span className="avatar avatar-large">{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>Product designer</small></span><ChevronRight size={15} /></button>
            <button className="rail-link" onClick={() => navTo('Portfolio')}><LayoutDashboard size={16} /> Portfolio <ArrowRight size={14} /></button>
            <button className="rail-link" onClick={() => navTo('Client Requests')}><BriefcaseBusiness size={16} /> Client requests <span className="small-count">1</span></button>
            <button className="rail-link" onClick={() => navTo('Submit Project')}><ArrowDownToLine size={16} /> Submit project</button>
            <div className="rail-quote"><span className="quote-mark">“</span><p>Good work begins with a clear understanding.</p><small>THE BRIEFREADY PRINCIPLE</small></div>
          </>}
          {role === 'Client' && <>
            <button className="rail-link profile-settings-link" onClick={() => navTo('Profile / Settings')}><Settings size={16} /> Profile / settings <ArrowRight size={14} /></button>
            <div className="right-tip"><div className="tip-icon"><CircleHelp size={16} /></div><strong>Need a hand?</strong><p>Start with what you know. The brief can get clearer as you go.</p><button onClick={() => navTo('Create / Update Brief')}>Review your brief <ArrowRight size={13} /></button></div>
          </>}
          {role === 'Admin' && <div className="admin-rail-note"><ShieldCheck size={18} /><strong>Admin workspace</strong><p>Verification decisions and documents are restricted to administrators.</p></div>}
          <div className="rail-footer">DEMO WORKSPACE <span>Data saved in this browser</span></div>
        </aside>
      </div>
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
    </div>
  )
}

function navIcon(item: View) {
  const icons: Partial<Record<View, typeof LayoutDashboard>> = { Overview: LayoutDashboard, Description: UserRound, 'Create / Update Brief': FileText, 'Your Projects': BriefcaseBusiness, Timeline: Activity, Roadmap: Activity, Messages: MessageSquare, Ratings: Star, 'Profile / Settings': Settings, Portfolio: LayoutDashboard, 'Client Requests': BriefcaseBusiness, 'Submit Project': Upload, 'Freelancer Requests': ShieldCheck }
  const Icon = icons[item] ?? LayoutDashboard
  return <Icon size={17} strokeWidth={1.8} />
}

function Intro({ onSkip }: { onSkip: () => void }) {
  return <div className="intro-screen">
    <div className="intro-grain" />
    <div className="intro-top"><span className="intro-brand"><span className="brand-mark">b.</span> briefready</span><button onClick={onSkip}>Skip intro <ArrowRight size={15} /></button></div>
    <div className="intro-scene">
      <div className="book-shadow" />
      <div className="book"><div className="book-cover"><span>FIELD NOTES<br />FOR WHAT'S NEXT</span><i>VOL. 01</i><div className="cover-mark">✳</div></div><div className="book-pages"><div className="scribble">a small idea<br />→ a real thing</div><div className="note-card">PROJECT<br />NOTES<br /><span>make it useful</span></div><div className="wireframe"><span /><span /><span /><span /></div><div className="page-turn" /></div></div>
      <div className="desk-lamp" /><div className="desk-line" />
    </div>
    <div className="intro-caption"><span>EVERYTHING STARTS SOMEWHERE</span><h1>An idea is only<br /><em>the beginning.</em></h1><p>Let's make the next step a little clearer.</p><button className="intro-enter" onClick={onSkip}>Enter BriefReady <ArrowRight size={16} /></button></div>
    <div className="intro-progress"><span /></div>
  </div>
}

function AuthScreen({ role, setRole, mode, setMode, form, setForm, onSubmit, error }: { role: Role; setRole: (role: Role) => void; mode: 'login' | 'register'; setMode: (mode: 'login' | 'register') => void; form: { name: string; email: string; age: string; gender: string; website: string; language: string; password: string }; setForm: (form: { name: string; email: string; age: string; gender: string; website: string; language: string; password: string }) => void; onSubmit: (event: FormEvent) => void; error: string }) {
  return <div className="auth-screen">
    <div className="auth-side-art"><div className="auth-art-top"><span className="brand-mark">b.</span> briefready <span>IDEAS INTO GOOD WORK</span></div><div className="auth-illustration"><div className="paper-shadow" /><div className="paper-sheet"><span>THE FIRST DRAFT</span><div className="paper-lines" /><div className="paper-stamp">START<br />HERE</div></div><div className="sticky-note">what if<br />we made<br />it simpler?</div></div><div className="auth-art-bottom"><span>01 / CLARITY</span><p>A clearer brief is the first step towards better work.</p></div></div>
    <main className="auth-main"><div className="auth-mobile-brand"><span className="brand-mark">b.</span> briefready</div><div className="auth-form-wrap"><div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT CHAPTER</div><h1>Let's bring your<br /><em>ideas to life.</em></h1><p className="auth-subtitle">A clearer brief is the first step towards better work.</p>
      <div className="role-prompt">I'M HERE AS A</div><div className="role-picker">{roles.map(({ role: item, detail, icon: Icon }) => <button key={item} className={`role-option ${role === item ? 'selected' : ''}`} onClick={() => setRole(item)}><Icon size={17} /><span><strong>{item}</strong><small>{detail}</small></span>{role === item && <Check size={15} className="role-check" />}</button>)}</div>
      <form className="auth-form" onSubmit={onSubmit}><div className="auth-mode"><button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create account</button><button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Log in</button></div>
        {mode === 'register' && <label>Full name<input autoComplete="name" placeholder="How should we call you?" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
        <label>Email address<input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        {mode === 'register' && <div className="auth-fields"><label>Age<input type="number" min="18" placeholder="Optional" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} /></label><label>Gender<select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}><option value="">Prefer not to say</option><option>Woman</option><option>Man</option><option>Non-binary</option><option>Self describe</option></select></label></div>}
        {mode === 'register' && <label>Website / portfolio<input type="url" placeholder="https://your-work.com" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} /></label>}
        <label>Password<input required type="password" minLength={6} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder="At least 6 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        <div className="auth-extra"><label className="language-field">Preferred language<select value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })}><option>English</option><option>Hindi</option><option>Marathi</option><option>Gujarati</option></select></label><button type="button" onClick={() => alert('Password reset instructions would be emailed when an authentication service is connected.')}>Forgot password?</button></div>
        {role === 'Admin' && <p className="admin-hint">Protected demo access: use <strong>admin@briefready.local</strong></p>}{error && <p className="form-error">{error}</p>}
        <button className="primary-button auth-submit" type="submit">{mode === 'register' ? 'Create your workspace' : 'Continue to workspace'} <ArrowRight size={16} /></button>
      </form><p className="auth-footnote"><ShieldCheck size={13} /> Demo account data stays on this device.</p>
    </div></main><div className="auth-copyright">BRIEFREADY · A BETTER WAY TO BEGIN</div>
  </div>
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

function IdeaHome({ role, idea, setIdea, onAnalyze, analysisReady, brief, onOpenBrief, files, onFiles, onRemoveFile, projects, onOpenProjects }: { role: Role; idea: string; setIdea: (value: string) => void; onAnalyze: () => void; analysisReady: boolean; brief: Brief; onOpenBrief: () => void; files: File[]; onFiles: (event: ChangeEvent<HTMLInputElement>) => void; onRemoveFile: (index: number) => void; projects: Project[]; onOpenProjects: () => void }) {
  const [listening, setListening] = useState(false)
  return <div className="idea-page"><div className="idea-topline"><span className="eyebrow"><span className="eyebrow-line" /> A SPACE TO START</span><span className="demo-pill"><span /> BROWSER DEMO</span></div><div className="idea-content"><div className="idea-glyph"><span>✳</span></div><h1>What are you<br /><em>building today?</em></h1><p>{role === 'Client' ? 'Turn your idea into a clear brief, then find the right person to build it.' : 'Your next project starts with a clearer idea.'}</p>
      <div className="composer"><textarea value={idea} onChange={(event) => setIdea(event.target.value)} placeholder={role === 'Client' ? "Tell us what you have in mind. It doesn't need to be perfect yet." : 'Describe your idea, project or the work you want to bring to life...'} rows={4} aria-label="Describe your project idea" />
        {files.length > 0 && <div className="attached-files">{files.map((file, index) => <div className="attached-file" key={`${file.name}-${index}`}><FileText size={15} /><span>{file.name}<small>{file.type || 'File'} · {(file.size / 1024).toFixed(0)} KB</small></span><button onClick={() => onRemoveFile(index)} aria-label={`Remove ${file.name}`}><X size={13} /></button></div>)}</div>}
        <div className="composer-bottom"><label className="composer-icon" title="Attach files"><Paperclip size={17} /><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.ppt,.pptx,.txt,.csv,.xlsx,.zip" onChange={onFiles} /></label><span className="composer-hint">PDF, images, documents, spreadsheets</span><div className="composer-actions"><button className={`mic-button ${listening ? 'recording' : ''}`} onClick={() => setListening(!listening)} title={listening ? 'Stop voice input' : 'Voice input'}><Mic size={16} /></button><button className="primary-button analyze-button" onClick={onAnalyze}>Analyze idea <ArrowRight size={15} /></button></div></div>
      </div>
      {listening && <div className="voice-state"><span className="recording-dot" /> Listening... speak your idea, then tap the microphone to stop.</div>}
      {analysisReady && <div className="analysis-result"><div className="analysis-top"><span className="analysis-icon"><Sparkles size={16} /></span><div><strong>Your first pass is ready</strong><small>Editable starting point · add the details only you know</small></div><span className="complexity-pill">Product brief</span></div><div className="analysis-grid"><div><span>PROJECT TYPE</span><strong>{brief.fields['Website or application type'] || 'Digital product'}</strong></div><div><span>DELIVERABLES</span><strong>{brief.fields.Deliverables || 'Defined in full brief'}</strong></div><div><span>NEEDS CLARITY</span><strong>{Object.values(brief.fields).filter((value) => !value).length} brief details</strong></div></div><button className="text-action" onClick={onOpenBrief}>Open & edit full brief <ArrowRight size={14} /></button></div>}
      <div className="idea-footnote"><span><ShieldCheck size={14} /> Your idea stays yours</span><span>Start rough. Get clear as you go.</span></div>
      {projects.some((project) => !project.sample) && <section className="recent-projects"><div className="section-title-row"><h2>Pick up where you left off</h2><button className="text-action" onClick={onOpenProjects}>All projects <ArrowRight size={14} /></button></div>{projects.filter((project) => !project.sample).slice(0, 2).map((item) => <div key={item.id} className="recent-project-row"><span className="recent-project-icon"><FileText size={16} /></span><span><strong>{item.name}</strong><small>{item.status}</small></span><ChevronRight size={15} /></div>)}</section>}
    </div></div>
}

function BriefEditor({ brief, updateField, completeness, unresolved, onResolve, onSubmit, onBack }: { brief: Brief; updateField: (key: string, value: string) => void; completeness: number; unresolved: string[]; onResolve: (key: string) => void; onSubmit: () => void; onBack: () => void }) {
  const [saved, setSaved] = useState(false)
  return <div className="brief-editor"><div className="brief-toolbar"><button className="back-link" onClick={onBack}><ChevronLeft size={15} /> Back to workspace</button><span className="draft-status"><span /> DRAFT SAVED LOCALLY</span></div><PageHeading eyebrow="YOUR PROJECT BRIEF" title="Let's make it clear." subtitle="A good brief leaves room for creativity and removes room for guesswork." />
    <div className="brief-layout"><section className="brief-fields-column"><div className="original-idea"><span className="section-eyebrow">THE IDEA YOU STARTED WITH</span><p>{brief.idea || 'Your original idea will appear here. Start on the overview page to add it.'}</p></div><div className="brief-fields-heading"><h2>The project, in your words</h2><span>EDIT ANYTHING</span></div>{Object.entries(briefDefaults).map(([key]) => <label className="brief-field" key={key}><span>{key}<InfoTag value={brief.fields[key] ?? ''} /></span><textarea value={brief.fields[key] ?? ''} onChange={(event) => updateField(key, event.target.value)} placeholder={placeholderFor(key)} rows={key.includes('overview') || key.includes('features') || key.includes('requirements') ? 3 : 2} /></label>)}<button className="primary-button generate-button" onClick={onSubmit}>Generate complete brief <ArrowRight size={16} /></button></section>
      <aside className="brief-analysis"><div className="analysis-header"><span className="analysis-header-icon"><Sparkles size={16} /></span><div><strong>Brief check</strong><small>Clear beats complicated.</small></div><MoreHorizontal size={18} /></div><div className="completeness"><div className="completeness-title"><span>COMPLETENESS</span><strong>{completeness}%</strong></div><div className="progress-track"><span style={{ width: `${completeness}%` }} /></div><small>{completeness >= 85 ? 'Almost ready to share.' : 'A few useful details will help the right person say yes.'}</small></div><div className="analysis-counts"><div><span className="status-dot confirmed" /><span>Confirmed</span><strong>{Object.values(brief.fields).filter(Boolean).length}</strong></div><div><span className="status-dot unclear" /><span>Unclear</span><strong>{Object.values(brief.fields).filter((value) => value.length > 0 && value.length < 20).length}</strong></div><div><span className="status-dot missing" /><span>Missing</span><strong>{unresolved.length}</strong></div></div><div className="missing-list"><div className="missing-title">A FEW THINGS TO CONSIDER <span>{unresolved.length}</span></div>{unresolved.slice(0, 5).map((field) => <div className="missing-card" key={field}><div className="missing-card-top"><span className="missing-label">MISSING</span><button onClick={() => onResolve(field)} title="Mark as confirmed"><Check size={14} /></button></div><strong>{field}</strong><p>{questionFor(field)}</p><button className="resolve-link" onClick={() => onResolve(field)}>Mark as confirmed <ArrowRight size={12} /></button></div>)}{unresolved.length === 0 && <div className="all-clear"><CheckCheck size={17} /> Everything has a starting point.</div>}</div><div className="analysis-note"><CircleHelp size={15} /><p>Your brief is yours to edit. Nothing is shared until you decide to match.</p></div><button className="save-draft" onClick={() => setSaved(true)}>{saved ? <><Check size={14} /> Draft saved</> : 'Save draft'}</button></aside></div>
  </div>
}
function placeholderFor(field: string) { const map: Record<string, string> = { 'Project overview': 'What are you hoping to make?', 'Project purpose': 'What should this help someone do?', 'Target audience': 'Who is this for?', 'Website or application type': 'Website, mobile app, dashboard...', 'Required pages': 'Which pages or screens are needed?', 'Required features': 'What should people be able to do?', 'Design and layout preferences': 'Any references, styles or preferences?', 'Content requirements': 'Who will provide copy and images?', 'Technical requirements': 'Any tools or platform preferences?', Integrations: 'Payments, CRM, analytics...', Deliverables: 'What should be handed over?', Deadline: 'A date or a rough timeframe', Budget: 'A range is completely fine', 'Hosting and domain responsibility': 'Who will manage hosting and domain?', 'Maintenance requirements': 'What happens after launch?' }; return map[field] ?? 'Add a few details...' }
function questionFor(field: string) { const map: Record<string, string> = { 'Required pages': 'How many pages or screens do you expect?', Budget: 'What investment range feels comfortable?', Deadline: 'When would you ideally like to launch?', 'Target audience': 'Who is this experience for?', Integrations: 'Does this need to connect with other tools?', 'Hosting and domain responsibility': 'Who will own hosting and domain setup?' }; return map[field] ?? `What should a freelancer know about ${field.toLowerCase()}?` }
function InfoTag({ value }: { value: string }) { return <span className={`field-tag ${value ? value.length < 18 ? 'unclear-tag' : 'confirmed-tag' : 'missing-tag'}`}>{value ? value.length < 18 ? 'UNCLEAR' : 'CONFIRMED' : 'MISSING'}</span> }

function ProjectList({ projects, search, setSearch, selected, onSelect, onAdd, role }: { projects: Project[]; search: string; setSearch: (value: string) => void; selected: string; onSelect: (id: string) => void; onAdd: () => void; role: Role }) {
  const [filter, setFilter] = useState('All projects')
  const filters = ['All projects', 'In progress', 'Completed', 'Awaiting approval', 'Requests sent']
  const shown = projects.filter((project) => (filter === 'All projects' || project.status.toLowerCase() === filter.toLowerCase()) && project.name.toLowerCase().includes(search.toLowerCase()))
  return <div className="content-page"><PageHeading eyebrow="YOUR WORK, IN ONE PLACE" title="Your projects" subtitle="The details, progress and people behind every piece of work." action={<button className="primary-button small-primary" onClick={onAdd}><Plus size={16} /> New project</button>} /><div className="project-tools"><div className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects" /></div><div className="filter-tabs">{filters.map((item) => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div><div className="project-grid">{shown.map((project) => <button key={project.id} className={`project-card ${selected === project.id ? 'selected-project' : ''}`} onClick={() => onSelect(project.id)}><div className="project-card-top"><span className="project-symbol"><BriefcaseBusiness size={17} /></span><span className={`status-pill ${project.status === 'In progress' ? 'status-live' : ''}`}>{project.status}</span></div><h3>{project.name}</h3><p>{role === 'Freelancer' ? project.client : project.freelancer}</p><div className="project-card-meta"><span><Clock3 size={13} /> Due {project.deadline}</span><strong>{project.budget}</strong></div><div className="project-progress-label"><span>Progress</span><strong>{project.progress}%</strong></div><div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div>{project.sample && <small className="sample-label">SAMPLE PROJECT</small>}</button>)}{shown.length === 0 && <div className="empty-state"><BriefcaseBusiness size={22} /><strong>No projects match that filter.</strong><p>Create a project or try another search.</p></div>}</div></div>
}

function Timeline({ projects, selected, setSelected, role, onUpdateStage }: { projects: Project[]; selected: string; setSelected: (value: string) => void; role: Role; onUpdateStage: (id: string, update: Partial<Stage>) => void }) {
  const project = projects.find((item) => item.id === selected) ?? projects[0]
  return <div className="content-page"><PageHeading eyebrow={role === 'Client' ? 'PROJECT PROGRESS' : 'DELIVERY PLAN'} title="The roadmap" subtitle="A shared view of what is moving, what's next, and when it is due." /><div className="project-selector"><label>PROJECT<select value={project?.id ?? ''} onChange={(event) => setSelected(event.target.value)}>{projects.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select><ChevronDown size={15} /></label><span className="status-pill status-live">{project?.status}</span></div>{project?.stages.length ? <div className="timeline-list">{project.stages.map((stage, index) => <div className="timeline-stage" key={stage.id}><div className="stage-axis"><span className={`stage-node ${stage.progress === 100 ? 'done' : ''}`}>{stage.progress === 100 ? <Check size={13} /> : String(index + 1).padStart(2, '0')}</span>{index < project.stages.length - 1 && <span className="stage-connector" />}</div><div className="stage-body"><div className="stage-title-row"><div><h3>{stage.name}</h3><p>{role === 'Client' ? 'Approved progress update' : 'Project stage'}</p></div><span className={`stage-status ${stage.progress === 100 ? 'done-text' : ''}`}>{stage.progress === 100 ? 'Complete' : stage.progress ? 'In progress' : 'Not started'}</span></div><div className="stage-details"><span><Clock3 size={13} /> {stage.start} → {stage.deadline}</span>{stage.files.length > 0 && <span><FileText size={13} /> {stage.files.length} upload{stage.files.length === 1 ? '' : 's'}</span>}<strong>{stage.progress}%</strong></div>{role !== 'Client' && <div className="stage-edit"><input aria-label={`${stage.name} completion percent`} type="range" min="0" max="100" step="5" value={stage.progress} onChange={(event) => onUpdateStage(stage.id, { progress: Number(event.target.value) })} /><button className="stage-complete" onClick={() => onUpdateStage(stage.id, { progress: stage.progress === 100 ? 0 : 100 })}>{stage.progress === 100 ? 'Reopen stage' : 'Mark complete'}</button><label className="upload-mini"><Upload size={13} /> Upload<input type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) onUpdateStage(stage.id, { files: [...stage.files, file.name] }) }} /></label></div>}<div className="stage-progress"><span style={{ width: `${stage.progress}%` }} /></div></div></div>)}</div> : <div className="empty-state"><Activity size={22} /><strong>Your timeline is waiting for its first stage.</strong><p>Accept a project request to build a delivery plan.</p></div>}</div>
}

function Roadmap({ projects, selected, setSelected, onUpdateStage }: { projects: Project[]; selected: string; setSelected: (value: string) => void; onUpdateStage: (id: string, update: Partial<Stage>) => void }) {
  return <><div className="content-page"><PageHeading eyebrow="YOUR DELIVERY PLAN" title="Roadmap" subtitle="Keep the next step visible, and the finish line in reach." /><div className="roadmap-projects">{projects.map((item) => <button key={item.id} onClick={() => setSelected(item.id)} className={`roadmap-card ${selected === item.id ? 'selected-project' : ''}`}><div className="roadmap-card-head"><div><span className="section-eyebrow">{item.category.toUpperCase()}</span><h3>{item.name}</h3><p>For {item.client}</p></div><strong>{item.progress}%</strong></div><div className="progress-track"><span style={{ width: `${item.progress}%` }} /></div><div className="roadmap-card-bottom"><span>{item.status}</span><span>Due {item.deadline}</span></div></button>)}</div><Timeline projects={projects} selected={selected} setSelected={setSelected} role="Freelancer" onUpdateStage={onUpdateStage} /></div></>
}

function Messages({ tab, setTab, messages, text, setText, onSend, role }: { tab: string; setTab: (value: string) => void; messages: Message[]; text: string; setText: (value: string) => void; onSend: (event: FormEvent) => void; role: Role }) {
  return <div className="content-page"><PageHeading eyebrow="GOOD WORK TAKES CONVERSATION" title="Messages" subtitle="Keep project conversations close to the work." /><div className="message-tabs">{(role === 'Freelancer' ? ['Clients', 'Freelancers'] : ['Clients', 'Freelancers']).map((item) => <button className={tab === item ? 'active' : ''} onClick={() => setTab(item)} key={item}>{item}{item === 'Clients' && <span>1</span>}</button>)}</div><div className="messages-layout"><aside className="conversation-list"><div className="conversation-heading"><strong>{tab}</strong><button title="New message"><Plus size={15} /></button></div><button className="conversation active"><span className="avatar">{tab === 'Clients' ? 'M' : 'J'}</span><span><strong>{tab === 'Clients' ? 'Mira Patel' : 'Jordan Lee'}</strong><small>Northstar storefront</small><small className="conversation-preview">The first pass looks great...</small></span><span className="unread-dot" /></button><div className="conversation-empty">Only accepted connections can message here.</div></aside><section className="chat-panel"><div className="chat-person"><span className="avatar">{tab === 'Clients' ? 'M' : 'J'}</span><span><strong>{tab === 'Clients' ? 'Mira Patel' : 'Jordan Lee'}</strong><small><span className="online-dot" /> Northstar storefront</small></span><button title="Conversation details"><MoreHorizontal size={18} /></button></div><div className="chat-history"><div className="chat-day">TODAY · PROJECT CONVERSATION</div>{messages.map((message, index) => <div key={`${message.time}-${index}`} className={`message-bubble ${message.mine ? 'mine' : ''}`}><p>{message.text}</p><small>{message.time} {message.mine && <CheckCheck size={12} />}</small></div>)}</div><form className="chat-compose" onSubmit={onSend}><button type="button" title="Attach file"><Paperclip size={17} /></button><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message..." /><button type="submit" className="send-button" aria-label="Send message"><Send size={16} /></button></form></section></div></div>
}

function Ratings({ role }: { role: Role }) {
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState('')
  const [submitted, setSubmitted] = useState(false)
  return <div className="content-page"><PageHeading eyebrow="WORK THAT SPEAKS FOR ITSELF" title="Ratings & reviews" subtitle="Thoughtful feedback helps good people find each other." /><div className="rating-summary"><div className="rating-score"><strong>{role === 'Freelancer' ? '4.9' : '—'}</strong><span className="star-row">★★★★★</span><small>{role === 'Freelancer' ? 'Based on 12 client reviews' : 'No reviews yet'}</small></div><div className="rating-bars">{[5, 4, 3, 2, 1].map((star, index) => <div key={star}><span>{star} <Star size={12} /></span><div><i style={{ width: role === 'Freelancer' ? `${[84, 12, 4, 0, 0][index]}%` : '0%' }} /></div><small>{role === 'Freelancer' ? [10, 1, 1, 0, 0][index] : 0}</small></div>)}</div></div>{role === 'Client' && <div className="review-form"><h2>Leave a review</h2><p>Reviews unlock when a project is complete.</p><div className="review-stars">{[1, 2, 3, 4, 5].map((value) => <button key={value} onClick={() => setRating(value)} aria-label={`${value} stars`} className={rating >= value ? 'selected' : ''}><Star size={22} fill={rating >= value ? 'currentColor' : 'none'} /></button>)}</div><textarea value={review} onChange={(event) => setReview(event.target.value)} placeholder="What stood out about working together?" /><button className="primary-button" disabled={!rating || !review.trim()} onClick={() => setSubmitted(true)}>Submit review <ArrowRight size={15} /></button>{submitted && <span className="inline-success"><Check size={14} /> Review saved to this browser.</span>}</div>}{role === 'Freelancer' && <div className="review-card"><span className="avatar">M</span><div><div className="review-card-head"><strong>Mira Patel</strong><span>★★★★★</span><small>Northstar storefront · September 2026</small></div><p>Alex brought structure to a complex project and kept every update clear. The final handoff was thoughtful and easy to use.</p></div></div>}</div>
}

function FreelancerDescription({ user, projects }: { user: User; projects: Project[] }) {
  return <div className="content-page"><PageHeading eyebrow="YOUR PROFESSIONAL PROFILE" title="A little about your work." subtitle="Give clients the confidence to start a conversation." action={<span className="verified-badge"><ShieldCheck size={14} /> PROFILE IN PROGRESS</span>} /><div className="profile-hero"><div className="avatar avatar-xl">{user.name.slice(0, 1).toUpperCase()}</div><div><span className="section-eyebrow">INDEPENDENT CREATIVE</span><h2>{user.name}</h2><p>Product designer · Digital experiences</p><span className="skill-chip">Profile completion · 68%</span></div></div><div className="profile-details-grid"><section><span className="section-eyebrow">INTRODUCTION</span><p className="profile-bio">I partner with thoughtful teams to turn early ideas into clear, useful digital products. My approach combines careful discovery, considered design, and an open line of communication.</p><span className="section-eyebrow">AREAS OF EXPERTISE</span><div className="skills-list">{['Product design', 'UI / UX', 'Design systems', 'Prototyping', 'Figma', 'Research'].map((skill) => <span key={skill}>{skill}</span>)}</div></section><section className="verification-box"><div className="verification-title"><ShieldCheck size={18} /><strong>Verification</strong></div><div><span>Identity</span><strong>Not submitted</strong></div><div><span>Resume</span><strong>Not submitted</strong></div><div><span>Portfolio</span><strong>{user.website ? 'Added' : 'Add a link'}</strong></div><button className="text-action">Complete verification <ArrowRight size={14} /></button></section></div><div className="performance-grid"><div><span>PROJECTS</span><strong>{projects.filter((item) => item.status === 'Completed').length}</strong><small>completed</small></div><div><span>ACTIVE</span><strong>{projects.filter((item) => item.status === 'In progress').length}</strong><small>projects</small></div><div><span>CLIENT RATING</span><strong>4.9</strong><small>average</small></div><div><span>HOURS WORKED</span><strong>—</strong><small>tracked soon</small></div></div></div>
}

function Profile({ user, onSave, onLogout }: { user: User; onSave: (user: User) => void; onLogout: () => void }) {
  const [form, setForm] = useState(user)
  return <div className="content-page"><PageHeading eyebrow="YOUR ACCOUNT" title="Profile & settings" subtitle="A few details make the right introductions easier." /><div className="settings-form"><div className="settings-avatar"><span className="avatar avatar-xl">{form.name.slice(0, 1).toUpperCase()}</span><div><strong>Your profile</strong><small>Profile photo upload coming with storage setup</small></div></div><div className="settings-grid"><label>Full name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label>Age<input type="number" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} /></label><label>Preferred language<select value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })}><option>English</option><option>Hindi</option><option>Marathi</option><option>Gujarati</option></select></label><label>Website<input value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://" /></label><label>Company or studio<input placeholder="Optional" /></label></div><div className="settings-actions"><button className="primary-button" onClick={() => onSave(form)}>Save profile <Check size={15} /></button><button className="secondary-button" onClick={() => setForm(user)}>Reset</button><button className="logout-settings" onClick={onLogout}><LogOut size={14} /> Log out</button></div></div></div>
}

function Portfolio({ value, setValue, user }: { value: string; setValue: (value: string) => void; user: User }) {
  const [editing, setEditing] = useState(true)
  return <div className="content-page"><PageHeading eyebrow="YOUR INDEPENDENT PRACTICE" title="Portfolio builder" subtitle="A living page for your work, not another PDF." action={<button className="secondary-button" onClick={() => setEditing(!editing)}>{editing ? 'Preview portfolio' : 'Edit portfolio'}</button>} /><div className="portfolio-preview"><div className="portfolio-cover"><span>SELECTED WORK · 2026</span><h2>Good work<br /><em>starts here.</em></h2><p>{user.name} · Product designer</p><div className="cover-shape" /></div><div className="portfolio-body"><div><span className="section-eyebrow">A NOTE FROM {user.name.split(' ')[0].toUpperCase()}</span>{editing ? <textarea value={value} onChange={(event) => setValue(event.target.value)} /> : <p>{value}</p>}</div><div className="portfolio-work"><span className="section-eyebrow">FEATURED PROJECT</span><div className="portfolio-project-art"><div className="art-window"><span /><span /><span /><i /></div></div><h3>Northstar storefront</h3><p>Product strategy · Interface design · 2026</p></div></div><div className="public-url"><Globe2 size={15} /><span>briefready.work/{user.name.toLowerCase().replaceAll(' ', '-')}</span><button onClick={() => navigator.clipboard?.writeText(`https://briefready.work/${user.name.toLowerCase().replaceAll(' ', '-')}`)}>Copy link</button></div></div></div>
}

function ClientRequests({ projects, onAction }: { projects: Project[]; onAction: (accept: boolean) => void }) {
  const request = projects.find((item) => item.sample) ?? projects[0]
  return <div className="content-page"><PageHeading eyebrow="A NEW COLLABORATION" title="Client requests" subtitle="Read the brief, ask a question, then decide if it's a fit." />{request ? <div className="request-card"><div className="request-head"><span className="request-avatar">M</span><div><strong>{request.client}</strong><small>sent a project request · 2 hours ago</small></div><span className="status-pill">NEW</span></div><span className="section-eyebrow">PROJECT REQUEST</span><h2>{request.name}</h2><p className="request-description">We're looking for a thoughtful e-commerce experience for a small homeware studio. The store should make product discovery simple, feel warm and considered, and make checkout easy on mobile.</p><div className="request-meta"><div><span>CATEGORY</span><strong>{request.category}</strong></div><div><span>BUDGET</span><strong>{request.budget}</strong></div><div><span>DEADLINE</span><strong>{request.deadline}</strong></div></div><div className="request-analysis"><Sparkles size={16} /><div><strong>Brief clarity · 72%</strong><p>Good direction on the audience and visual tone. Product count, payment provider and hosting responsibility could use a quick conversation.</p></div></div><div className="request-skills"><span>Product design</span><span>Frontend</span><span>E-commerce</span></div><div className="request-actions"><button className="secondary-button" onClick={() => onAction(false)}>Decline</button><button className="primary-button" onClick={() => onAction(true)}>Accept request <ArrowRight size={15} /></button></div></div> : <div className="empty-state"><BriefcaseBusiness size={22} /><strong>No client requests yet.</strong><p>New project opportunities will appear here.</p></div>}</div>
}

function SubmitProject({ projects, selected, setSelected, onSubmit }: { projects: Project[]; selected: string; setSelected: (value: string) => void; onSubmit: () => void }) {
  const [description, setDescription] = useState('')
  const [attached, setAttached] = useState<File[]>([])
  return <div className="content-page"><PageHeading eyebrow="READY FOR REVIEW" title="Submit your work" subtitle="Make the handoff easy to understand, use and approve." /><div className="submission-form"><label>PROJECT<select value={selected} onChange={(event) => setSelected(event.target.value)}>{projects.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>COMPLETION NOTE<textarea rows={5} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is included? Anything the client should know to get started?" /></label><label className="upload-zone"><Upload size={20} /><strong>Add final deliverables</strong><span>ZIP, documents, images, source files</span><input type="file" multiple onChange={(event) => event.target.files && setAttached(Array.from(event.target.files))} /></label>{attached.length > 0 && <div className="submission-files">{attached.map((file) => <span key={file.name}><FileText size={14} />{file.name}</span>)}</div>}<button className="primary-button" onClick={() => description.trim() && onSubmit()} disabled={!description.trim()}>Submit for client approval <ArrowRight size={15} /></button></div></div>
}

function AdminOverview({ projects }: { projects: Project[] }) {
  const activity = [{ day: 'Mon', active: 5, done: 2 }, { day: 'Tue', active: 8, done: 4 }, { day: 'Wed', active: 6, done: 3 }, { day: 'Thu', active: 11, done: 5 }, { day: 'Fri', active: 9, done: 7 }, { day: 'Sat', active: 13, done: 6 }, { day: 'Sun', active: 10, done: 8 }]
  const distribution = [{ name: 'In progress', value: projects.filter((project) => project.status === 'In progress').length || 1 }, { name: 'Awaiting approval', value: projects.filter((project) => project.status === 'Awaiting approval').length || 1 }, { name: 'Requests sent', value: projects.filter((project) => project.status === 'Requests sent').length || 1 }]
  return <div className="content-page admin-dashboard"><PageHeading eyebrow="PLATFORM PULSE · LAST 7 DAYS" title="Good morning, admin." subtitle="A clear view of the people and projects shaping BriefReady." action={<select className="date-select"><option>Last 7 days</option><option>Last 30 days</option><option>Last 90 days</option></select>} /><div className="admin-metrics"><div><span>CLIENTS</span><strong>24</strong><small>+3 this week</small></div><div><span>FREELANCERS</span><strong>18</strong><small>2 pending verification</small></div><div><span>ACTIVE PROJECTS</span><strong>{projects.filter((project) => project.status === 'In progress').length}</strong><small>Across all categories</small></div><div><span>COMPLETED</span><strong>{projects.filter((project) => project.status === 'Completed').length}</strong><small>This workspace</small></div></div><div className="admin-chart-grid"><section className="chart-panel"><div className="chart-heading"><div><span className="section-eyebrow">PLATFORM ACTIVITY</span><h2>Projects over time</h2></div><span className="chart-legend"><i /> Active <i className="legend-yellow" /> Completed</span></div><ResponsiveContainer width="100%" height={220}><BarChart data={activity} barGap={5}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e8e2d6" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#89877f', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#89877f', fontSize: 11 }} /><Tooltip /><Bar dataKey="active" fill="#a8b5a0" radius={[3, 3, 0, 0]} /><Bar dataKey="done" fill="#f3cf55" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></section><section className="chart-panel distribution-panel"><div className="chart-heading"><div><span className="section-eyebrow">PROJECT MIX</span><h2>By status</h2></div></div><div className="pie-wrap"><ResponsiveContainer width="55%" height={180}><PieChart><Pie data={distribution} dataKey="value" innerRadius={52} outerRadius={76} paddingAngle={3}>{distribution.map((item, index) => <Cell key={item.name} fill={colors[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="pie-legend">{distribution.map((item, index) => <div key={item.name}><i style={{ background: colors[index] }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div></div></section></div><div className="admin-bottom"><section><div className="section-title-row"><div><span className="section-eyebrow">NEEDS A HUMAN LOOK</span><h2>Verification queue</h2></div><span className="queue-count">2</span></div><div className="queue-row"><span className="avatar">J</span><span><strong>Jordan Lee</strong><small>Product designer · 2 days ago</small></span><span className="status-pill">PENDING</span></div><div className="queue-row"><span className="avatar">S</span><span><strong>Samira Khan</strong><small>Full-stack developer · 4 days ago</small></span><span className="status-pill">PENDING</span></div></section><section className="admin-notice"><Activity size={18} /><span className="section-eyebrow">WORKSPACE NOTE</span><p>Chart activity is illustrative until a shared data service is connected.</p></section></div></div>
}

function VerificationRequests({ onNotice }: { onNotice: (text: string) => void }) {
  const [filter, setFilter] = useState('Pending')
  const [decision, setDecision] = useState('')
  const [reason, setReason] = useState('')
  const people = [{ name: 'Jordan Lee', role: 'Product designer', email: 'jordan.lee@example.com', skills: 'Product design · UI systems · Prototyping', submitted: 'Oct 21, 2026' }, { name: 'Samira Khan', role: 'Full-stack developer', email: 'samira.khan@example.com', skills: 'React · Node.js · PostgreSQL', submitted: 'Oct 19, 2026' }]
  return <div className="content-page"><PageHeading eyebrow="COMMUNITY TRUST" title="Freelancer verification" subtitle="Review credentials with care. Every decision is recorded." /><div className="filter-tabs verification-tabs">{['Pending', 'Approved', 'Rejected'].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected' : ''}>{item}{item === 'Pending' && <span className="tab-count">2</span>}</button>)}</div>{filter === 'Pending' ? <div className="verification-list">{people.map((person) => <div className="verification-card" key={person.email}><div className="verification-card-head"><span className="avatar avatar-large">{person.name.slice(0, 1)}</span><div><h2>{person.name}</h2><p>{person.role} · Applied {person.submitted}</p><small>{person.email}</small></div><span className="status-pill">PENDING</span></div><div className="verification-info"><span><strong>SKILLS</strong>{person.skills}</span><button className="document-link" onClick={() => onNotice('Demo resume preview is not attached.')}>Resume <ArrowDownToLine size={13} /></button><button className="document-link" onClick={() => onNotice('Demo identity document is not attached.')}>Identity proof <ArrowDownToLine size={13} /></button><a href="#portfolio">Portfolio <ArrowRight size={13} /></a></div><div className="verification-actions"><button className="secondary-button reject-button" onClick={() => setDecision(person.email)}>Reject</button><button className="primary-button" onClick={() => onNotice(`${person.name} approved. This demo action is recorded in the current session.`)}>Approve <Check size={15} /></button></div>{decision === person.email && <div className="reject-reason"><label>Reason for rejection<textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Share what needs attention..." /></label><button className="secondary-button" disabled={!reason.trim()} onClick={() => { onNotice('Rejection reason saved.'); setDecision('') }}>Confirm rejection</button></div>}</div>)}</div> : <div className="empty-state"><ShieldCheck size={22} /><strong>No {filter.toLowerCase()} applications in this demo.</strong><p>Decisions will appear here once recorded.</p></div>}</div>
}

export default App
