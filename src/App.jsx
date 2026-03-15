import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import BalanceCard from './components/BalanceCard.jsx'
import StatsRow from './components/StatsRow.jsx'
import BudgetProgress from './components/BudgetProgress.jsx'
import RecentTransactions from './components/RecentTransactions.jsx'
import MobileNav from './components/MobileNav.jsx'
import { supabase } from './lib/supabase.js'
import AuthLanding from './components/AuthLanding.jsx'
import ProfileModal from './components/ProfileModal.jsx'
import {
  FiBriefcase,
  FiCreditCard,
  FiDollarSign,
  FiHome,
  FiPlusCircle,
} from 'react-icons/fi'

const sectionMeta = {
  overview: {
    label: 'Overview',
    heading: 'Good morning, Alex',
    description: "You're on track this month - nice work.",
  },
  budgets: {
    label: 'Budgets',
    heading: 'Budgets that still have room',
    description: 'Review overspend risk and move funds before the month closes.',
  },
  transactions: {
    label: 'Transactions',
    heading: 'Recent money movement',
    description: 'Track inflows, recurring charges, and the purchases changing this month.',
  },
  analytics: {
    label: 'Analytics',
    heading: 'Spending trends at a glance',
    description: 'Compare categories, see movement, and spot where habits are shifting.',
  },
  cards: {
    label: 'Cards',
    heading: 'Manage your cards',
    description: 'Check utilization, payment due dates, and which cards are active right now.',
  },
  savings: {
    label: 'Savings',
    heading: 'Savings goals and progress',
    description: 'Keep long-term goals visible and make sure each target is still funded.',
  },
  'add-account': {
    label: 'Add Account',
    heading: 'Connect a new account',
    description: 'Bring in another card, bank, or wallet so this dashboard stays complete.',
  },
}

const accounts = [
  {
    name: 'Everyday card',
    meta: 'Visa ending in 1842',
    value: '$2,140 available',
    tone: 'var(--sky-l)',
    icon: <FiCreditCard size={18} />,
  },
  {
    name: 'Travel card',
    meta: 'Mastercard ending in 7288',
    value: '$940 used / $4,000',
    tone: 'var(--lav-l)',
    icon: <FiBriefcase size={18} />,
  },
  {
    name: 'Joint account',
    meta: 'Main checking balance',
    value: '$3,460.22',
    tone: 'var(--sage-l)',
    icon: <FiDollarSign size={18} />,
  },
]

const savingsGoals = [
  { name: 'Emergency fund', progress: '79%', detail: '$1,582 of $2,000', color: '#4a7c59' },
  { name: 'Summer trip', progress: '42%', detail: '$840 of $2,000', color: '#5b9fd4' },
  { name: 'New laptop', progress: '58%', detail: '$870 of $1,500', color: '#8b7fc7' },
]

const accountOptions = [
  {
    title: 'Bank account',
    detail: 'Sync balances, transfers, and direct deposits.',
    icon: <FiHome size={18} />,
  },
  {
    title: 'Credit card',
    detail: 'Track spend, limits, and payment reminders.',
    icon: <FiCreditCard size={18} />,
  },
  {
    title: 'Manual cash wallet',
    detail: 'Keep off-bank spending reflected in your totals.',
    icon: <FiPlusCircle size={18} />,
  },
]

function CardsSection() {
  return (
    <div className="section-stack">
      <div className="info-grid info-grid-compact">
        {accounts.map(({ name, meta, value, tone, icon }) => (
          <article key={name} className="mini-panel mini-panel-card">
            <div className="mini-card-icon" style={{ background: tone }}>
              {icon}
            </div>
            <div className="mini-card-copy">
              <h3>{name}</h3>
              <p>{meta}</p>
            </div>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="two-col">
        <RecentTransactions />
        <div className="panel">
          <div className="panel-hd">
            <span className="panel-title">Card reminders</span>
            <span className="panel-link">Review</span>
          </div>
          <div className="list-stack">
            <div className="list-row">
              <div>
                <div className="list-title">Travel card payment due</div>
                <div className="list-copy">Autopay is scheduled in 3 days.</div>
              </div>
              <span className="list-value">$188</span>
            </div>
            <div className="list-row">
              <div>
                <div className="list-title">Everyday card utilization</div>
                <div className="list-copy">Healthy at 22% of available credit.</div>
              </div>
              <span className="list-value">22%</span>
            </div>
            <div className="list-row">
              <div>
                <div className="list-title">Suspicious charge alerts</div>
                <div className="list-copy">No unusual merchant activity this week.</div>
              </div>
              <span className="list-value list-value-good">Clear</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SavingsSection() {
  return (
    <div className="section-stack">
      <BalanceCard />
      <div className="panel">
        <div className="panel-hd">
          <span className="panel-title">Savings goals</span>
          <span className="panel-link">Adjust</span>
        </div>
        <div className="list-stack">
          {savingsGoals.map(({ name, progress, detail, color }) => (
            <div key={name} className="goal-row">
              <div className="goal-copy">
                <div className="list-title">{name}</div>
                <div className="list-copy">{detail}</div>
              </div>
              <div className="goal-progress">
                <span className="goal-label">{progress}</span>
                <div className="b-track">
                  <div className="b-fill" style={{ width: progress, background: color }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AddAccountSection() {
  return (
    <div className="section-stack">
      <div className="panel empty-panel">
        <div className="empty-hero">
          <div>
            <div className="panel-title">Choose what to connect</div>
            <p className="empty-copy">
              Each account type brings balances and activity into the same dashboard.
            </p>
          </div>
          <button className="add-btn" onClick={() => alert('Connection flow coming soon!')}>
            Start connection
          </button>
        </div>
        <div className="info-grid">
          {accountOptions.map(({ title, detail, icon }) => (
            <article key={title} className="mini-panel">
              <div className="mini-panel-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

function SectionHeader({ heading, description, actionLabel, onAction }) {
  return (
    <div className="greeting-row">
      <div>
        <h2>{heading}</h2>
        <p>{description}</p>
      </div>
      <button className="add-btn" onClick={onAction}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2">
          <path d="M6 1v10M1 6h10" />
        </svg>
        {actionLabel}
      </button>
    </div>
  )
}

function renderSectionContent(section) {
  switch (section) {
    case 'overview':
      return (
        <>
          <BalanceCard />
          <StatsRow />
          <div className="two-col">
            <BudgetProgress />
            <RecentTransactions />
          </div>
        </>
      )
    case 'budgets':
      return (
        <div className="section-stack">
          <BalanceCard />
          <div className="two-col">
            <BudgetProgress />
            <div className="panel">
              <div className="panel-hd">
                <span className="panel-title">Budget notes</span>
                <span className="panel-link">See all</span>
              </div>
              <div className="list-stack">
                <div className="list-row">
                  <div>
                    <div className="list-title">Shopping is over target</div>
                    <div className="list-copy">You have already crossed the planned cap by $10.</div>
                  </div>
                  <span className="list-value list-value-bad">100%</span>
                </div>
                <div className="list-row">
                  <div>
                    <div className="list-title">Transport is stable</div>
                    <div className="list-copy">Usage is down compared with last month.</div>
                  </div>
                  <span className="list-value list-value-good">54%</span>
                </div>
                <div className="list-row">
                  <div>
                    <div className="list-title">Savings transfer on track</div>
                    <div className="list-copy">Only $418 remains to hit the goal.</div>
                  </div>
                  <span className="list-value">$418</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    case 'transactions':
      return (
        <div className="section-stack">
          <StatsRow />
          <RecentTransactions />
        </div>
      )
    case 'analytics':
      return (
        <div className="section-stack">
          <StatsRow />
          <div className="two-col">
            <BalanceCard />
            <div className="panel">
              <div className="panel-hd">
                <span className="panel-title">Insights</span>
                <span className="panel-link">This month</span>
              </div>
              <div className="list-stack">
                <div className="list-row">
                  <div>
                    <div className="list-title">Food is the largest spend category</div>
                    <div className="list-copy">It accounts for roughly a quarter of tracked outflow.</div>
                  </div>
                  <span className="list-value">25%</span>
                </div>
                <div className="list-row">
                  <div>
                    <div className="list-title">Entertainment dropped month over month</div>
                    <div className="list-copy">Streaming and events are down from the prior period.</div>
                  </div>
                  <span className="list-value list-value-good">-3%</span>
                </div>
                <div className="list-row">
                  <div>
                    <div className="list-title">Net savings rate improved</div>
                    <div className="list-copy">You are preserving more income after fixed spending.</div>
                  </div>
                  <span className="list-value list-value-good">+6%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    case 'cards':
      return <CardsSection />
    case 'savings':
      return <SavingsSection />
    case 'add-account':
      return <AddAccountSection />
    default:
      return null
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState('overview')
  const [session, setSession] = useState(null)
  const [authStatus, setAuthStatus] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [profile, setProfile] = useState({ fullName: '', avatarUrl: '' })
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileStatus, setProfileStatus] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (!isMounted) return

      if (error) {
        setAuthStatus(error.message)
        return
      }

      setSession(data.session)
    }

    loadSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const userId = session?.user?.id
    if (!userId) return

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from('users')
        .select('full_name, avatar_url')
        .eq('id', userId)
        .maybeSingle()

      if (error) return

      if (data) {
        setProfile({
          fullName: data.full_name || '',
          avatarUrl: data.avatar_url || '',
        })
      }
    }

    loadProfile()
  }, [session?.user?.id])

  const handleLogin = async (email, password) => {
    setAuthBusy(true)
    setAuthStatus('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) {
      if (error.status === 400) {
        setAuthStatus('Incorrect email or password.')
      } else {
        setAuthStatus(error.message)
      }
    }
    setAuthBusy(false)
  }

  const handleSignup = async (email, password, profile = {}) => {
    const cleanedFirst = profile.firstName?.trim() ?? ''
    const cleanedLast = profile.lastName?.trim() ?? ''
    const fullName = `${cleanedFirst} ${cleanedLast}`.trim()

    setAuthBusy(true)
    setAuthStatus('')
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          first_name: cleanedFirst,
          last_name: cleanedLast,
          full_name: fullName,
        },
      },
    })
    if (error) {
      if (error.status === 422 || error.message.toLowerCase().includes('already')) {
        setAuthStatus('This email is already registered. Log in or reset your password.')
      } else {
        setAuthStatus(error.message)
      }
    } else if (data.session) {
      // Write user row — upsert so it works with or without the DB trigger
      await supabase.from('users').upsert({
        id: data.session.user.id,
        email: data.session.user.email,
        full_name: fullName || null,
      })
      setAuthStatus('')
    } else {
      // Email confirmation is on — user needs to verify first
      setAuthStatus('Check your email to confirm your account.')
    }
    setAuthBusy(false)
  }

  const handlePasswordReset = async (email) => {
    if (!email.trim()) {
      setAuthStatus('Enter your email first, then reset password.')
      return
    }

    setAuthBusy(true)
    setAuthStatus('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    })

    if (error) {
      setAuthStatus(error.message)
    } else {
      setAuthStatus('Password reset link sent. Check your inbox.')
    }
    setAuthBusy(false)
  }

  const handleLogout = async () => {
    setAuthBusy(true)
    setAuthStatus('')

    const { error } = await supabase.auth.signOut()
    if (error) {
      setAuthStatus(error.message)
    } else {
      setAuthStatus('You are logged out.')
      setProfile({ fullName: '', avatarUrl: '' })
    }

    setAuthBusy(false)
  }

  const handleSaveProfile = async ({ fullName, avatarUrl }) => {
    const userId = session?.user?.id
    const email = session?.user?.email
    if (!userId || !email) return

    setProfileBusy(true)
    setProfileStatus('')

    const { error } = await supabase.from('users').upsert({
      id: userId,
      email,
      full_name: fullName,
      avatar_url: avatarUrl || null,
    })

    if (error) {
      setProfileStatus(error.message)
      setProfileBusy(false)
      return
    }

    await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        avatar_url: avatarUrl || null,
      },
    })

    setProfile({ fullName, avatarUrl })
    setProfileStatus('Saved successfully.')
    setProfileBusy(false)
    setTimeout(() => {
      setProfileOpen(false)
      setProfileStatus('')
    }, 500)
  }

  const handleUploadAvatar = async (file) => {
    const userId = session?.user?.id
    if (!userId) {
      throw new Error('You need to be logged in to upload images.')
    }

    const originalName = file.name || 'avatar.jpg'
    const ext = originalName.includes('.') ? originalName.split('.').pop().toLowerCase() : 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`
    const filePath = `${userId}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadError) {
      throw new Error(uploadError.message)
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
    return data.publicUrl
  }

  const actionLabel = activeSection === 'add-account' ? 'Start connection' : 'Add expense'
  const actionHandler =
    activeSection === 'add-account'
      ? () => alert('Connection flow coming soon!')
      : () => alert('Add expense flow coming soon!')

  const userMeta = session?.user?.user_metadata || {}
  const fullNameFromMeta =
    userMeta.full_name || `${userMeta.first_name || ''} ${userMeta.last_name || ''}`.trim()
  const userEmail = session?.user?.email ?? ''
  const userName = profile.fullName || fullNameFromMeta || userEmail.split('@')[0] || 'there'
  const userAvatarUrl = profile.avatarUrl || userMeta.avatar_url || ''
  const firstName = userName.split(/\s+/)[0] || 'there'
  const currentSection =
    activeSection === 'overview'
      ? {
          ...sectionMeta.overview,
          heading: `Good morning, ${firstName}`,
        }
      : sectionMeta[activeSection]

  const isAuthenticated = Boolean(session)

  if (!isAuthenticated) {
    return (
      <AuthLanding
        onLogin={handleLogin}
        onSignup={handleSignup}
        onPasswordReset={handlePasswordReset}
        authBusy={authBusy}
        authStatus={authStatus}
      />
    )
  }

  return (
    <div className="app">
      <div className="shell">
        <Sidebar
          activeSection={activeSection}
          onNavigate={setActiveSection}
          userName={userName}
          userEmail={userEmail}
          userAvatarUrl={userAvatarUrl}
          onEditProfile={() => setProfileOpen(true)}
        />

        <main className="main">
          <Topbar
            label={currentSection.label}
            userName={userName}
            userEmail={userEmail}
            onEditProfile={() => setProfileOpen(true)}
            onLogout={handleLogout}
            authBusy={authBusy}
          />

          <div className="content">
            {authStatus ? <div className="auth-status">{authStatus}</div> : null}
            <SectionHeader
              heading={currentSection.heading}
              description={currentSection.description}
              actionLabel={actionLabel}
              onAction={actionHandler}
            />
            {renderSectionContent(activeSection)}
          </div>
        </main>
      </div>

      <MobileNav activeSection={activeSection} onNavigate={setActiveSection} />

      {profileOpen ? (
        <ProfileModal
          initialFullName={userName}
          initialAvatarUrl={userAvatarUrl}
          email={userEmail}
          busy={profileBusy}
          status={profileStatus}
          onUploadAvatar={handleUploadAvatar}
          onClose={() => {
            if (profileBusy) return
            setProfileOpen(false)
            setProfileStatus('')
          }}
          onSave={handleSaveProfile}
        />
      ) : null}
    </div>
  )
}
