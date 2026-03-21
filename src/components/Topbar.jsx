import { useEffect, useRef, useState } from 'react'
import { FiBell, FiCalendar, FiChevronDown, FiTrendingUp } from 'react-icons/fi'

export default function Topbar({
  label,
  selectedMonth,
  onMonthChange,
  userName,
  userEmail,
  userAvatarUrl,
  notifications = [],
  unreadCount = 0,
  readNotificationIds = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}) {
  const monthPickerRef = useRef(null)
  const bellWrapRef = useRef(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const safeMonth = selectedMonth instanceof Date && !Number.isNaN(selectedMonth.getTime())
    ? selectedMonth
    : new Date()
  const initials = (userName || userEmail || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  const currentMonthLabel = safeMonth.toLocaleDateString('en-PH', {
    month: 'short',
    year: 'numeric',
  })

  const monthInputValue = `${safeMonth.getFullYear()}-${String(safeMonth.getMonth() + 1).padStart(2, '0')}`

  const openMonthPicker = () => {
    const picker = monthPickerRef.current
    if (!picker) return

    if (typeof picker.showPicker === 'function') {
      picker.showPicker()
      return
    }

    picker.click()
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!bellWrapRef.current?.contains(event.target)) {
        setNotificationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className="topbar">
      <div className="topbar-left">
        <div className="topbar-brand" aria-label="Ledge brand">
          <span className="topbar-brand-icon"><FiTrendingUp size={14} /></span>
          <span className="topbar-brand-name">Ledge</span>
        </div>
        <span className="page-label">{label}</span>
      </div>
      <div className="topbar-right">
        <div className="topbar-user" title={userEmail || userName || 'Profile'}>
          {userAvatarUrl ? (
            <img src={userAvatarUrl} alt={userName || 'Profile'} className="topbar-user-avatar" />
          ) : (
            <span className="topbar-user-avatar topbar-user-avatar-fallback">{initials}</span>
          )}
        </div>

        <button type="button" className="month-btn" onClick={openMonthPicker}>
          <FiCalendar size={12} />
          {currentMonthLabel}
          <FiChevronDown size={10} />
        </button>
        <input
          ref={monthPickerRef}
          type="month"
          value={monthInputValue}
          onChange={(event) => onMonthChange?.(event.target.value)}
          aria-label="Select dashboard month"
          style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 1, height: 1 }}
        />
        <div className="notif-wrap" ref={bellWrapRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotificationsOpen((current) => !current)}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
          >
            <FiBell size={14} />
            {unreadCount > 0 ? (
              <>
                <div className="notif-dot"></div>
                <span className="notif-count">{unreadCount > 9 ? '9+' : unreadCount}</span>
              </>
            ) : null}
          </button>

          {notificationsOpen ? (
            <div className="notif-panel" role="dialog" aria-label="Notifications panel">
              <div className="notif-panel-head">
                <strong>Notifications</strong>
                {unreadCount > 0 ? (
                  <button type="button" onClick={onMarkAllNotificationsRead}>
                    Mark all read
                  </button>
                ) : null}
              </div>

              {!notifications.length ? (
                <p className="notif-empty">No new notifications.</p>
              ) : (
                <div className="notif-list">
                  {notifications.map((item) => {
                    const isRead = readNotificationIds.includes(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`notif-item notif-item-${item.tone || 'info'}${isRead ? ' is-read' : ''}`}
                        onClick={() => onMarkNotificationRead?.(item.id)}
                      >
                        <span className="notif-item-title">{item.title}</span>
                        <span className="notif-item-msg">{item.message}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
