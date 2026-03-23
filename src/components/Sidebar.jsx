import {
  FiBarChart2,
  FiCreditCard,
  FiDollarSign,
  FiGrid,
  FiList,
  FiMoon,
  FiPieChart,
  FiPlusCircle,
  FiSun,
  FiTrendingUp,
} from 'react-icons/fi'

const navMain = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <FiGrid size={16} />,
  },
  {
    id: 'budgets',
    label: 'Budgets',
    icon: <FiPieChart size={16} />,
  },
  {
    id: 'transactions',
    label: 'Transactions',
    icon: <FiList size={16} />,
  },
  {
    id: 'cards',
    label: 'Accounts',
    icon: <FiCreditCard size={16} />,
  },
]

const navAccounts = []

const getInitials = (name, email) => {
  const trimmed = (name || '').trim()
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean)
    const first = parts[0]?.[0] || ''
    const second = parts[1]?.[0] || ''
    return `${first}${second}`.toUpperCase() || first.toUpperCase()
  }

  const fallback = (email || '').trim()[0] || 'U'
  return fallback.toUpperCase()
}

export default function Sidebar({
  activeSection,
  onNavigate,
  userName,
  userEmail,
  userAvatarUrl,
  onEditProfile,
  darkMode,
  onToggleDarkMode,
}) {
  const initials = getInitials(userName, userEmail)

  return (
    <aside className="sidebar">
      {/* Brand */}
      <button type="button" className="brand brand-button" onClick={() => onNavigate('overview')}>
        <div className="brand-icon">
          <FiTrendingUp size={16} />
        </div>
        <span className="brand-name">Ledge</span>
      </button>

      {/* Main nav */}
      {navMain.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={`nav-item${activeSection === id ? ' active' : ''}`}
          onClick={() => onNavigate(id)}
        >
          {icon}
          {label}
        </button>
      ))}

      {navAccounts.length > 0 && (
        <>
          {/* Accounts section */}
          <div className="nav-section">Accounts</div>
          {navAccounts.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-item${activeSection === id ? ' active' : ''}`}
              onClick={() => onNavigate(id)}
            >
              {icon}
              {label}
            </button>
          ))}
        </>
      )}

      {/* User footer */}
      <div className="sidebar-footer">
        <button type="button" className="user-row user-row-button" onClick={onEditProfile}>
          {userAvatarUrl ? (
            <img src={userAvatarUrl} alt={userName || 'Profile'} className="avatar avatar-photo" />
          ) : (
            <div className="avatar">{initials}</div>
          )}
          <div>
            <div className="user-name">{userName || 'Your account'}</div>
            <div className="user-email">{userEmail || 'No email'}</div>
          </div>
        </button>
        <button
          type="button"
          className="sidebar-theme-toggle"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <FiSun size={16} /> : <FiMoon size={16} />}
        </button>
      </div>
    </aside>
  )
}
