import { useMemo, useState } from 'react'

const categoryOptions = [
  { value: 'food', label: 'Food' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'transport', label: 'Transport' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'other', label: 'Other' },
]

const fallbackColors = {
  food: '#d4a843',
  groceries: '#f0956a',
  transport: '#5b9fd4',
  entertainment: '#8b7fc7',
  shopping: '#4a7c59',
  other: '#b0ada6',
}

const toCategoryLabel = (value) =>
  (value || 'other')
    .trim()
    .toLowerCase()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

export default function AddBudgetModal({ busy, status, onClose, onSave }) {
  const [category, setCategory] = useState('food')
  const [total, setTotal] = useState('')

  const previewColor = useMemo(() => fallbackColors[category] || fallbackColors.other, [category])

  const submit = (event) => {
    event.preventDefault()
    onSave({
      name: toCategoryLabel(category),
      total,
      color: previewColor,
    })
  }

  return (
    <div className="expense-modal-overlay" role="dialog" aria-modal="true" aria-label="Add budget">
      <form className="expense-modal" onSubmit={submit}>
        <div className="expense-modal-head">
          <h3>Add budget</h3>
          <p>Set a monthly spending cap for a category.</p>
        </div>

        <div className="expense-modal-grid">
          <div className="expense-modal-field expense-modal-field-wide">
            <label htmlFor="budget-category">Category</label>
            <select
              id="budget-category"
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
            <label htmlFor="budget-total">Monthly limit</label>
            <input
              id="budget-total"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={total}
              onChange={(event) => setTotal(event.target.value)}
              required
            />
          </div>
        </div>

        {status ? <p className="expense-modal-status expense-modal-status-error">{status}</p> : null}

        <div className="expense-modal-actions">
          <button type="button" className="profile-btn profile-btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="profile-btn" disabled={busy}>
            {busy ? 'Saving...' : 'Save budget'}
          </button>
        </div>
      </form>
    </div>
  )
}
