import { useState } from 'react'

const categoryOptions = [
  { value: 'food', label: 'Food' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'transport', label: 'Transport' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'other', label: 'Other' },
]

const getToday = () => new Date().toISOString().slice(0, 10)

export default function AddExpenseModal({ busy, status, onClose, onSave }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food')
  const [date, setDate] = useState(getToday)
  const [notes, setNotes] = useState('')

  const submit = (event) => {
    event.preventDefault()
    onSave({
      title,
      amount,
      category,
      date,
      notes,
    })
  }

  return (
    <div className="expense-modal-overlay" role="dialog" aria-modal="true" aria-label="Add expense">
      <form className="expense-modal" onSubmit={submit}>
        <div className="expense-modal-head">
          <h3>Add expense</h3>
          <p>Save a new expense to Supabase and update your dashboard immediately.</p>
        </div>

        <div className="expense-modal-grid">
          <div className="expense-modal-field expense-modal-field-wide">
            <label htmlFor="expense-title">Title</label>
            <input
              id="expense-title"
              type="text"
              placeholder="Grab delivery"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div className="expense-modal-field">
            <label htmlFor="expense-amount">Amount</label>
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <div className="expense-modal-field">
            <label htmlFor="expense-date">Date</label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>

          <div className="expense-modal-field expense-modal-field-wide">
            <label htmlFor="expense-category">Category</label>
            <select
              id="expense-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="expense-modal-field expense-modal-field-wide">
            <label htmlFor="expense-notes">Notes</label>
            <textarea
              id="expense-notes"
              rows="4"
              placeholder="Optional details about this expense"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
        </div>

        {status ? <p className="expense-modal-status expense-modal-status-error">{status}</p> : null}

        <div className="expense-modal-actions">
          <button type="button" className="profile-btn profile-btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="profile-btn" disabled={busy}>
            {busy ? 'Saving...' : 'Save expense'}
          </button>
        </div>
      </form>
    </div>
  )
}