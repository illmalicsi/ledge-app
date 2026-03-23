import { useEffect, useMemo, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import BalanceCard from './components/BalanceCard.jsx'
import StatsRow from './components/StatsRow.jsx'
import BudgetProgress from './components/BudgetProgress.jsx'
import RecentTransactions from './components/RecentTransactions.jsx'
import MobileNav from './components/MobileNav.jsx'
import { supabase } from './lib/supabase.js'
import AuthLanding from './components/AuthLanding.jsx'
import AddExpenseModal from './components/AddExpenseModal.jsx'
import AddBudgetModal from './components/AddBudgetModal.jsx'
import AddAccountModal from './components/AddAccountModal.jsx'
import ProfileModal from './components/ProfileModal.jsx'
import coachVideo from './assets/Video_Generation_Grabbing_Money.mp4'
import {
  FiBriefcase,
  FiCreditCard,
  FiDollarSign,
  FiHome,
  FiPlusCircle,
  FiMoon,
  FiSun,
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
    heading: 'Money movement & insights',
    description: 'Track inflows, spending trends, and compare categories.',
  },
  cards: {
    label: 'Accounts',
    heading: 'Manage your accounts',
    description: 'View cards, savings goals, and add new accounts.',
  },
}

const categoryColors = {
  food: '#d4a843',
  groceries: '#f0956a',
  transport: '#5b9fd4',
  entertainment: '#8b7fc7',
  shopping: '#4a7c59',
  other: '#b0ada6',
}

const categoryIconKeys = {
  food: 'shopping',
  groceries: 'shopping',
  transport: 'transport',
  entertainment: 'entertainment',
  shopping: 'shopping',
  other: 'shopping',
}

const moneyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 2,
})

const formatMoney = (value) => moneyFormatter.format(Number(value || 0))

const normalizeCategory = (value) => (value || 'other').trim().toLowerCase() || 'other'

const formatCategoryLabel = (value) =>
  normalizeCategory(value)
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

const getTransactionSortTime = (transaction) => {
  const createdAt = transaction.created_at ? new Date(transaction.created_at).getTime() : 0
  if (!Number.isNaN(createdAt) && createdAt > 0) return createdAt

  const date = transaction.date ? new Date(transaction.date).getTime() : 0
  return Number.isNaN(date) ? 0 : date
}

const sortTransactionsByLatest = (items) =>
  [...items].sort((left, right) => getTransactionSortTime(right) - getTransactionSortTime(left))

const isSameMonthAs = (dateValue, monthReference) => {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return false

  return date.getFullYear() === monthReference.getFullYear() && date.getMonth() === monthReference.getMonth()
}

const parseMonthInputValue = (value) => {
  const match = /^(\d{4})-(\d{2})$/.exec(value || '')
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null

  return new Date(year, month - 1, 1)
}

const getGreetingByHour = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const savingsGoals = [
  { name: 'Emergency fund', progress: '79%', detail: `${formatMoney(1582)} of ${formatMoney(2000)}`, color: '#4a7c59' },
  { name: 'Summer trip', progress: '42%', detail: `${formatMoney(840)} of ${formatMoney(2000)}`, color: '#5b9fd4' },
  { name: 'New laptop', progress: '58%', detail: `${formatMoney(870)} of ${formatMoney(1500)}`, color: '#8b7fc7' },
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

function formatAccountValue(account) {
  const type = account.type || 'bank'
  const balance = Number(account.balance || 0)
  const creditLimit = Number(account.credit_limit || 0)

  if (type === 'credit_card') {
    return creditLimit > 0
      ? `${formatMoney(balance)} used / ${formatMoney(creditLimit)}`
      : `${formatMoney(balance)} used`
  }

  return `${formatMoney(balance)} balance`
}

function CardsSection({ transactions, accounts = [] }) {
  const typeMeta = {
    bank: { icon: <FiBriefcase size={18} />, tone: 'var(--blue-soft)' },
    credit_card: { icon: <FiCreditCard size={18} />, tone: 'var(--violet-soft)' },
    wallet: { icon: <FiDollarSign size={18} />, tone: 'var(--green-soft)' },
  }

  return (
    <div className="section-stack">
      <div className="info-grid info-grid-compact">
        {!accounts.length ? (
          <div className="list-copy">No accounts added yet.</div>
        ) : (
          accounts.map((account) => {
            const accountType = account.type || 'bank'
            const presentation = typeMeta[accountType] || typeMeta.bank
            const icon = presentation.icon
            const tone = account.color || presentation.tone

            return (
              <article key={account.id} className="mini-panel mini-panel-card">
                <div className="mini-card-icon" style={{ background: tone }}>
                  {icon}
                </div>
                <div className="mini-card-copy">
                  <h3>{account.name}</h3>
                  <p>{account.meta || accountType.replace('_', ' ')}</p>
                </div>
                <strong>{formatAccountValue(account)}</strong>
              </article>
            )
          })
        )}
      </div>
      <div className="two-col">
        <RecentTransactions transactions={transactions} />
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
              <span className="list-value">{formatMoney(188)}</span>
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

function SavingsSection({ balanceCardProps }) {
  return (
    <div className="section-stack">
      <BalanceCard {...balanceCardProps} />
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

const coachMessages = [
  "Nice momentum today. Keep essentials steady, and try a small cap on impulse buys so your savings stays ahead.",
  "Your spending is on track! Consider automating your savings to build wealth effortlessly.",
  "Every peso counts. Review your recent transactions to spot spending patterns and opportunities.",
  "Great job staying within budget! Let's keep this momentum going into next month.",
  "Small consistent actions lead to big results. Keep up the excellent financial discipline.",
  "Your budgets are working hard for you. Stay focused and celebrate these wins!",
  "Time to review your goals? Adjust your budgets now to match your priorities.",
  "Consistency is key to financial success. You're building great habits!",
]

function OverviewCoachCard() {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % coachMessages.length)
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="overview-coach-card">
      <video
        className="overview-coach-video"
        src={coachVideo}
        autoPlay
        muted
        loop
        playsInline
        aria-label="Money coach animation"
      />
      <div className="overview-coach-bubble">
        <strong>Ledge</strong>
        <p>
          {coachMessages[messageIndex]}
        </p>
      </div>
    </div>
  )
}

function AddAccountSection({ onStart }) {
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

function SectionHeader({ heading, description, actionLabel, onAction, showAction = true }) {
  return (
    <div className="greeting-row">
      <div>
        <h2>{heading}</h2>
        <p>{description}</p>
      </div>
      {showAction ? (
        <button className="add-btn" onClick={onAction}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2">
            <path d="M6 1v10M1 6h10" />
          </svg>
          {actionLabel}
        </button>
      ) : null}
    </div>
  )
}

function renderSectionContent(section, dashboardData, options = {}) {
  const { balanceCardProps, budgetProgress, recentTransactions, stats } = dashboardData
  const { accounts = [], onAddAccount, onQuickAddExpense } = options

  switch (section) {
    case 'overview':
      return (
        <>
          <OverviewCoachCard />
          <BalanceCard {...balanceCardProps} />
          <div className="overview-balance-actions">
            <button className="add-btn add-btn-compact" onClick={onQuickAddExpense}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2">
                <path d="M6 1v10M1 6h10" />
              </svg>
              Add expense
            </button>
          </div>
          <StatsRow stats={stats} />
          <div className="two-col">
            <BudgetProgress budgets={budgetProgress} />
            <RecentTransactions transactions={recentTransactions} />
          </div>
        </>
      )
    case 'budgets':
      return (
        <div className="section-stack">
          <BalanceCard {...balanceCardProps} />
          <div className="two-col">
            <BudgetProgress budgets={budgetProgress} />
            <div className="panel">
              <div className="panel-hd">
                <span className="panel-title">Budget notes</span>
                <span className="panel-link">See all</span>
              </div>
              <div className="list-stack">
                <div className="list-row">
                  <div>
                    <div className="list-title">Shopping is over target</div>
                    <div className="list-copy">You have already crossed the planned cap by ₱10.</div>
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
                    <div className="list-copy">Only ₱418 remains to hit the goal.</div>
                  </div>
                  <span className="list-value">₱418</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    case 'transactions':
      return (
        <div className="section-stack">
          <StatsRow stats={stats} />
          <div className="two-col">
            <RecentTransactions transactions={recentTransactions} />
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
      return (
        <div className="section-stack">
          <CardsSection transactions={recentTransactions} accounts={accounts} />
          <SavingsSection balanceCardProps={balanceCardProps} />
          <AddAccountSection onStart={onAddAccount} />
        </div>
      )
    default:
      return null
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState('overview')
  const [session, setSession] = useState(null)
  const [authStatus, setAuthStatus] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [accounts, setAccounts] = useState([])
  const [financeStatus, setFinanceStatus] = useState('')
  const [profile, setProfile] = useState({ fullName: '', avatarUrl: '' })
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileStatus, setProfileStatus] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [readNotificationIds, setReadNotificationIds] = useState([])
  const [expenseOpen, setExpenseOpen] = useState(false)
  const [expenseBusy, setExpenseBusy] = useState(false)
  const [expenseStatus, setExpenseStatus] = useState('')
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [budgetBusy, setBudgetBusy] = useState(false)
  const [budgetStatus, setBudgetStatus] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountBusy, setAccountBusy] = useState(false)
  const [accountStatus, setAccountStatus] = useState('')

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

    const loadTheme = () => {
      const savedTheme = localStorage.getItem('ledge-theme')
      if (savedTheme === 'dark') {
        setDarkMode(true)
        document.documentElement.setAttribute('data-theme', 'dark')
      }
    }

    loadSession()
    loadTheme()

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

  useEffect(() => {
    const userId = session?.user?.id
    if (!userId) return

    let isCurrent = true

    const loadFinanceData = async () => {
      const [transactionsResult, budgetsResult, accountsResult] = await Promise.all([
        supabase
          .from('transactions')
          .select('id, title, amount, kind, category, date, created_at, notes')
          .eq('user_id', userId)
          .order('date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('budgets')
          .select('id, name, color, total')
          .eq('user_id', userId)
          .order('created_at', { ascending: true }),
        supabase
          .from('accounts')
          .select('id, name, meta, type, balance, credit_limit, color, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: true }),
      ])

      if (!isCurrent) return

      const messages = []

      if (transactionsResult.error) {
        messages.push(transactionsResult.error.message)
      } else {
        setTransactions(sortTransactionsByLatest(transactionsResult.data || []))
      }

      if (budgetsResult.error) {
        messages.push(budgetsResult.error.message)
      } else {
        setBudgets(budgetsResult.data || [])
      }

      if (accountsResult.error) {
        messages.push(accountsResult.error.message)
      } else {
        setAccounts(accountsResult.data || [])
      }

      setFinanceStatus(messages.join(' '))
    }

    loadFinanceData()

    return () => {
      isCurrent = false
    }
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
      setProfileOpen(false)
      setProfileStatus('')
      setTransactions([])
      setBudgets([])
      setAccounts([])
      setFinanceStatus('')
      setExpenseOpen(false)
      setExpenseStatus('')
      setBudgetOpen(false)
      setBudgetStatus('')
      setAccountOpen(false)
      setAccountStatus('')
      setProfile({ fullName: '', avatarUrl: '' })
    }

    setAuthBusy(false)
  }

  const handleToggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    if (newDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark')
      localStorage.setItem('ledge-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
      localStorage.setItem('ledge-theme', 'light')
    }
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

  const handleCreateExpense = async ({ title, amount, category, date, notes }) => {
    const userId = session?.user?.id
    if (!userId) {
      setExpenseStatus('You need to be logged in to add expenses.')
      return
    }

    setExpenseBusy(true)
    setExpenseStatus('')

    const payload = {
      user_id: userId,
      title: title.trim(),
      amount: Number(amount),
      kind: 'expense',
      category: normalizeCategory(category),
      date,
      notes: notes.trim() || null,
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert(payload)
      .select('id, title, amount, kind, category, date, created_at, notes')
      .single()

    if (error) {
      setExpenseStatus(error.message)
      setExpenseBusy(false)
      return
    }

    setTransactions((current) => sortTransactionsByLatest([data, ...current]))
    setExpenseBusy(false)
    setExpenseStatus('')
    setExpenseOpen(false)
    setActiveSection('transactions')
  }

  const handleCreateBudget = async ({ name, total, color }) => {
    const userId = session?.user?.id
    if (!userId) {
      setBudgetStatus('You need to be logged in to add budgets.')
      return
    }

    setBudgetBusy(true)
    setBudgetStatus('')

    const payload = {
      user_id: userId,
      name: name.trim(),
      total: Number(total),
      color: color || categoryColors.other,
    }

    const { data, error } = await supabase
      .from('budgets')
      .insert(payload)
      .select('id, name, color, total')
      .single()

    if (error) {
      setBudgetStatus(error.message)
      setBudgetBusy(false)
      return
    }

    setBudgets((current) => [...current, data])
    setBudgetBusy(false)
    setBudgetStatus('')
    setBudgetOpen(false)
    setActiveSection('budgets')
  }

  const handleCreateAccount = async ({ name, type, meta, balance, creditLimit, color }) => {
    const userId = session?.user?.id
    if (!userId) {
      setAccountStatus('You need to be logged in to add accounts.')
      return
    }

    setAccountBusy(true)
    setAccountStatus('')

    const payload = {
      user_id: userId,
      name: name.trim(),
      type,
      meta: meta.trim() || null,
      balance: Number(balance || 0),
      credit_limit: type === 'credit_card' && creditLimit !== '' ? Number(creditLimit) : null,
      color: color || null,
    }

    const { data, error } = await supabase
      .from('accounts')
      .insert(payload)
      .select('id, name, meta, type, balance, credit_limit, color, created_at')
      .single()

    if (error) {
      setAccountStatus(error.message)
      setAccountBusy(false)
      return
    }

    setAccounts((current) => [...current, data])
    setAccountBusy(false)
    setAccountStatus('')
    setAccountOpen(false)
    setActiveSection('cards')
  }

  const dashboardData = useMemo(() => {
    const currentMonthTransactions = transactions.filter((transaction) => isSameMonthAs(transaction.date, selectedMonth))
    const incomeTransactions = currentMonthTransactions.filter((transaction) => transaction.kind === 'income')
    const expenseTransactions = currentMonthTransactions.filter((transaction) => transaction.kind !== 'income')

    const monthIncome = incomeTransactions.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)
    const monthSpending = expenseTransactions.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)

    const budgetProgress = budgets.map((budget) => {
      const budgetKey = normalizeCategory(budget.name)
      const spent = expenseTransactions.reduce((sum, transaction) => {
        return normalizeCategory(transaction.category) === budgetKey
          ? sum + Number(transaction.amount || 0)
          : sum
      }, 0)
      const total = Number(budget.total || 0)
      const pct = total > 0 ? Math.min(100, Math.round((spent / total) * 1000) / 10) : 0

      return {
        ...budget,
        color: budget.color || categoryColors[budgetKey] || categoryColors.other,
        spent,
        total,
        pct,
      }
    })

    const totalBudget = budgetProgress.reduce((sum, budget) => sum + Number(budget.total || 0), 0)
    const totalBudgetSpent = budgetProgress.reduce((sum, budget) => sum + Number(budget.spent || 0), 0)
    const totalBalance = totalBudget - totalBudgetSpent

    const categoryTotals = expenseTransactions.reduce((accumulator, transaction) => {
      const key = normalizeCategory(transaction.category)
      accumulator[key] = (accumulator[key] || 0) + Number(transaction.amount || 0)
      return accumulator
    }, {})

    const stats = Object.entries(categoryTotals)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 3)
      .map(([category, value]) => ({
        label: `${formatCategoryLabel(category)} spend`,
        value: formatMoney(value),
        badge: monthSpending ? `${Math.round((value / monthSpending) * 100)}%` : '--',
        badgeType: 'dn',
        iconKey: categoryIconKeys[category] || 'shopping',
      }))

    return {
      balanceCardProps: {
        totalBalance,
        monthIncome,
        monthSpending,
        monthSaved: monthIncome - monthSpending,
        budgetUsedPct: totalBudget > 0 ? Math.round((totalBudgetSpent / totalBudget) * 100) : 0,
        budgetLeft: Math.max(totalBudget - totalBudgetSpent, 0),
      },
      budgetProgress,
      recentTransactions: currentMonthTransactions.slice(0, 6),
      monthTransactionCount: currentMonthTransactions.length,
      stats,
    }
  }, [budgets, transactions, selectedMonth])

  const notifications = useMemo(() => {
    const monthRef = selectedMonth instanceof Date && !Number.isNaN(selectedMonth.getTime())
      ? selectedMonth
      : new Date()
    const monthLabel = monthRef.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })
    const items = []

    if (financeStatus) {
      items.push({
        id: `finance-${financeStatus}`,
        title: 'Sync issue detected',
        message: financeStatus,
        tone: 'bad',
      })
    }

    if (dashboardData.monthTransactionCount === 0) {
      items.push({
        id: `no-activity-${monthRef.getFullYear()}-${monthRef.getMonth() + 1}`,
        title: 'No activity yet',
        message: `No transactions found for ${monthLabel}.`,
        tone: 'info',
      })
    }

    dashboardData.budgetProgress.forEach((budget) => {
      const pct = Number(budget.pct || 0)
      if (pct >= 100) {
        items.push({
          id: `budget-over-${budget.id}-${monthRef.getFullYear()}-${monthRef.getMonth() + 1}`,
          title: `${budget.name} budget exceeded`,
          message: `Spent ${formatMoney(budget.spent)} out of ${formatMoney(budget.total)} in ${monthLabel}.`,
          tone: 'bad',
        })
      } else if (pct >= 80) {
        items.push({
          id: `budget-risk-${budget.id}-${monthRef.getFullYear()}-${monthRef.getMonth() + 1}`,
          title: `${budget.name} nearing limit`,
          message: `${pct}% used for ${monthLabel}.`,
          tone: 'warn',
        })
      }
    })

    return items.slice(0, 8)
  }, [dashboardData, financeStatus, selectedMonth])

  useEffect(() => {
    setReadNotificationIds((current) =>
      current.filter((notificationId) => notifications.some((item) => item.id === notificationId))
    )
  }, [notifications])

  const unreadNotificationCount = notifications.filter((item) => !readNotificationIds.includes(item.id)).length

  const handleMarkNotificationRead = (notificationId) => {
    setReadNotificationIds((current) =>
      current.includes(notificationId) ? current : [...current, notificationId]
    )
  }

  const handleMarkAllNotificationsRead = () => {
    setReadNotificationIds((current) => {
      const next = new Set(current)
      notifications.forEach((item) => next.add(item.id))
      return Array.from(next)
    })
  }

  const handleMonthChange = (value) => {
    const parsed = parseMonthInputValue(value)
    if (!parsed) return
    setSelectedMonth(parsed)
  }

  const actionLabel =
    activeSection === 'add-account' || activeSection === 'cards'
      ? 'Add account'
      : activeSection === 'budgets'
        ? 'Add budget'
        : 'Add expense'
  const actionHandler =
    activeSection === 'add-account' || activeSection === 'cards'
      ? () => {
          setAccountStatus('')
          setAccountOpen(true)
        }
      : activeSection === 'budgets'
        ? () => {
            setBudgetStatus('')
            setBudgetOpen(true)
          }
      : () => {
          setExpenseStatus('')
          setExpenseOpen(true)
        }

  const showHeaderAction = activeSection !== 'overview'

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
          heading: `${getGreetingByHour()}, ${firstName}`,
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
          darkMode={darkMode}
          onToggleDarkMode={handleToggleDarkMode}
        />

        <main className="main">
          <Topbar
            label={currentSection.label}
            selectedMonth={selectedMonth}
            onMonthChange={handleMonthChange}
            userName={userName}
            userEmail={userEmail}
            userAvatarUrl={userAvatarUrl}
            notifications={notifications}
            unreadCount={unreadNotificationCount}
            readNotificationIds={readNotificationIds}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          />

          <div className="content">
            {authStatus ? <div className="auth-status">{authStatus}</div> : null}
            {financeStatus ? <div className="auth-status">{financeStatus}</div> : null}
            <SectionHeader
              heading={currentSection.heading}
              description={currentSection.description}
              actionLabel={actionLabel}
              onAction={actionHandler}
              showAction={showHeaderAction}
            />
            {renderSectionContent(activeSection, dashboardData, {
              accounts,
              onQuickAddExpense: () => {
                setExpenseStatus('')
                setExpenseOpen(true)
              },
              onAddAccount: () => {
                setAccountStatus('')
                setAccountOpen(true)
              },
            })}
          </div>
        </main>
      </div>

      <MobileNav
        activeSection={activeSection}
        onNavigate={setActiveSection}
        profileOpen={profileOpen}
        onProfileTap={() => {
          setProfileStatus('')
          setProfileOpen(true)
        }}
      />

      {profileOpen ? (
        <ProfileModal
          initialFullName={userName}
          initialAvatarUrl={userAvatarUrl}
          email={userEmail}
          busy={profileBusy}
          logoutBusy={authBusy}
          status={profileStatus}
          onUploadAvatar={handleUploadAvatar}
          onLogout={handleLogout}
          onClose={() => {
            if (profileBusy || authBusy) return
            setProfileOpen(false)
            setProfileStatus('')
          }}
          onSave={handleSaveProfile}
        />
      ) : null}

      {expenseOpen ? (
        <AddExpenseModal
          busy={expenseBusy}
          status={expenseStatus}
          onClose={() => {
            if (expenseBusy) return
            setExpenseOpen(false)
            setExpenseStatus('')
          }}
          onSave={handleCreateExpense}
        />
      ) : null}

      {budgetOpen ? (
        <AddBudgetModal
          busy={budgetBusy}
          status={budgetStatus}
          onClose={() => {
            if (budgetBusy) return
            setBudgetOpen(false)
            setBudgetStatus('')
          }}
          onSave={handleCreateBudget}
        />
      ) : null}

      {accountOpen ? (
        <AddAccountModal
          busy={accountBusy}
          status={accountStatus}
          onClose={() => {
            if (accountBusy) return
            setAccountOpen(false)
            setAccountStatus('')
          }}
          onSave={handleCreateAccount}
        />
      ) : null}
    </div>
  )
}
