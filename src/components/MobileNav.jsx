import { useMemo, useState } from 'react'
import { FiBarChart2, FiCreditCard, FiDollarSign, FiGrid, FiList, FiMoreHorizontal, FiPieChart, FiPlusCircle } from 'react-icons/fi'

const primaryNavItems = [
  {
    id: 'overview',
    label: 'Home',
    icon: <FiGrid size={18} />,
  },
  {
    id: 'budgets',
    label: 'Budget',
    icon: <FiPieChart size={18} />,
  },
  {
    id: 'transactions',
    label: 'Txns',
    icon: <FiList size={18} />,
  },
  {
    id: 'analytics',
    label: 'Stats',
    icon: <FiBarChart2 size={18} />,
  },
]

const secondaryNavItems = [
  {
    id: 'cards',
    label: 'Cards',
    icon: <FiCreditCard size={18} />,
  },
  {
    id: 'savings',
    label: 'Savings',
    icon: <FiDollarSign size={18} />,
  },
  {
    id: 'add-account',
    label: 'Add Account',
    icon: <FiPlusCircle size={18} />,
  },
]

export default function MobileNav({ activeSection, onNavigate }) {
  const [moreOpen, setMoreOpen] = useState(false)
  const isSecondaryActive = useMemo(
    () => secondaryNavItems.some((item) => item.id === activeSection),
    [activeSection]
  )

  const navigateAndClose = (sectionId) => {
    onNavigate(sectionId)
    setMoreOpen(false)
  }

  return (
    <>
      <nav className="mobile-nav">
        {primaryNavItems.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            className={`mobile-nav-item${activeSection === id ? ' active' : ''}`}
            onClick={() => navigateAndClose(id)}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}

        <button
          type="button"
          className={`mobile-nav-item${isSecondaryActive || moreOpen ? ' active' : ''}`}
          onClick={() => setMoreOpen((current) => !current)}
          aria-expanded={moreOpen}
          aria-label="More sections"
        >
          <FiMoreHorizontal size={18} />
          <span>More</span>
        </button>
      </nav>

      {moreOpen ? (
        <div className="mobile-more-overlay" onClick={() => setMoreOpen(false)}>
          <div
            className="mobile-more-sheet"
            role="dialog"
            aria-label="More navigation sections"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mobile-more-head">
              <strong>More sections</strong>
              <button type="button" onClick={() => setMoreOpen(false)}>
                Close
              </button>
            </div>
            <div className="mobile-more-grid">
              {secondaryNavItems.map(({ id, label, icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`mobile-more-item${activeSection === id ? ' active' : ''}`}
                  onClick={() => navigateAndClose(id)}
                >
                  {icon}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
