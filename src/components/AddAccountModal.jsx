import { useMemo, useState } from 'react'

const accountTypeOptions = [
  { value: 'bank', label: 'Bank account' },
  { value: 'credit_card', label: 'Credit card' },
  { value: 'wallet', label: 'Wallet' },
]

const defaultColorByType = {
  bank: '#e8f2ff',
  credit_card: '#eeebff',
  wallet: '#e7f6ee',
}

export default function AddAccountModal({ busy, status, onClose, onSave }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('credit_card')
  const [meta, setMeta] = useState('')
  const [balance, setBalance] = useState('0')
  const [creditLimit, setCreditLimit] = useState('')

  const defaultColor = useMemo(() => defaultColorByType[type] || defaultColorByType.bank, [type])

  const submit = (event) => {
    event.preventDefault()
    onSave({
      name,
      type,
      meta,
      balance,
      creditLimit,
      color: defaultColor,
    })
  }

  return (
    <div className="expense-modal-overlay" role="dialog" aria-modal="true" aria-label="Add account">
      <form className="expense-modal" onSubmit={submit}>
        <div className="expense-modal-head">
          <h3>Add account</h3>
          <p>Create a new bank account, card, or wallet for your dashboard.</p>
        </div>

        <div className="expense-modal-grid">
          <div className="expense-modal-field expense-modal-field-wide">
            <label htmlFor="account-name">Account name</label>
            <input
              id="account-name"
              type="text"
              placeholder="Everyday card"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="expense-modal-field">
            <label htmlFor="account-type">Type</label>
            <select id="account-type" value={type} onChange={(event) => setType(event.target.value)}>
              {accountTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="expense-modal-field">
            <label htmlFor="account-balance">Current balance</label>
            <input
              id="account-balance"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={balance}
              onChange={(event) => setBalance(event.target.value)}
              required
            />
          </div>

          <div className="expense-modal-field expense-modal-field-wide">
            <label htmlFor="account-meta">Notes</label>
            <input
              id="account-meta"
              type="text"
              placeholder="Visa ending in 1842"
              value={meta}
              onChange={(event) => setMeta(event.target.value)}
            />
          </div>

          {type === 'credit_card' ? (
            <div className="expense-modal-field expense-modal-field-wide">
              <label htmlFor="account-credit-limit">Credit limit</label>
              <input
                id="account-credit-limit"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={creditLimit}
                onChange={(event) => setCreditLimit(event.target.value)}
              />
            </div>
          ) : null}
        </div>

        {status ? <p className="expense-modal-status expense-modal-status-error">{status}</p> : null}

        <div className="expense-modal-actions">
          <button type="button" className="profile-btn profile-btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="profile-btn" disabled={busy}>
            {busy ? 'Saving...' : 'Save account'}
          </button>
        </div>
      </form>
    </div>
  )
}
