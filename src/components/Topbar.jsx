import { FiBell, FiCalendar, FiChevronDown } from 'react-icons/fi'

export default function Topbar({
  label,
  userName,
  userEmail,
  onEditProfile,
  onLogout,
  authBusy,
}) {
  return (
    <div className="topbar">
      <span className="page-label">{label}</span>
      <div className="topbar-right">
        <button className="month-btn">
          <FiCalendar size={12} />
          June 2025
          <FiChevronDown size={10} />
        </button>
        <div className="icon-btn">
          <FiBell size={14} />
          <div className="notif-dot"></div>
        </div>

        <div className="topbar-auth">
          <span className="auth-chip" title={userEmail}>
            {userName ? `${userName} (${userEmail})` : userEmail}
          </span>
          <button type="button" className="auth-btn" onClick={onEditProfile} disabled={authBusy}>
            Edit profile
          </button>
          <button type="button" className="auth-btn" onClick={onLogout} disabled={authBusy}>
            {authBusy ? 'Signing out...' : 'Log out'}
          </button>
        </div>
      </div>
    </div>
  )
}
