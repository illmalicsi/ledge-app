import {
  FiBarChart2,
  FiCreditCard,
  FiDollarSign,
  FiGrid,
  FiList,
  FiPieChart,
  FiPlusCircle,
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
    id: 'analytics',
    label: 'Analytics',
    icon: <FiBarChart2 size={16} />,
  },
]

const navAccounts = [
  {
    id: 'cards',
    label: 'Cards',
    icon: <FiCreditCard size={16} />,
  },
  {
    id: 'savings',
    label: 'Savings',
    icon: <FiDollarSign size={16} />,
  },
  {
    id: 'add-account',
    label: 'Add account',
    icon: <FiPlusCircle size={16} />,
  },
]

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
      </div>
    </aside>
  )
}
