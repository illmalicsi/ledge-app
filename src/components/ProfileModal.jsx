import { useState } from 'react'
import { FiX } from 'react-icons/fi'

export default function ProfileModal({
  initialFullName,
  initialAvatarUrl,
  email,
  busy,
  logoutBusy,
  status,
  onClose,
  onSave,
  onUploadAvatar,
  onLogout,
}) {
  const [fullName, setFullName] = useState(initialFullName || '')
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl || '')
  const [uploadBusy, setUploadBusy] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [selectedFileName, setSelectedFileName] = useState('No file selected')

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setSelectedFileName(file.name)

    setUploadBusy(true)
    setUploadError('')

    try {
      const uploadedUrl = await onUploadAvatar(file)
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl)
      }
    } catch (error) {
      setUploadError(error.message || 'Upload failed. Try another image.')
    } finally {
      setUploadBusy(false)
      event.target.value = ''
    }
  }

  const submit = (event) => {
    event.preventDefault()
    onSave({ fullName: fullName.trim(), avatarUrl: avatarUrl.trim() })
  }

  const initials = (fullName || email || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  const isBusy = busy || uploadBusy || logoutBusy

  return (
    <div className="profile-modal-overlay" role="dialog" aria-modal="true" aria-label="Edit profile">
      <form className="profile-modal" onSubmit={submit}>
        <div className="profile-modal-topbar">
          <div className="profile-modal-topbar-copy">
            <h2>Profile</h2>
            <p>Review and update your account information.</p>
          </div>
          <button type="button" className="profile-modal-close" onClick={onClose} disabled={isBusy} aria-label="Close profile">
            <FiX size={18} />
          </button>
        </div>

        <div className="profile-modal-body">
          <section className="profile-section-card profile-hero">
            <div className="profile-modal-identity">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar preview" className="profile-avatar-preview" />
              ) : (
                <div className="profile-avatar-preview profile-avatar-preview-fallback">
                  {initials}
                </div>
              )}
              <div className="profile-hero-copy">
                <h3>{fullName || 'Your profile'}</h3>
                <p>{email || 'No email available'}</p>
                <span className="profile-hero-sub">Account owner</span>
              </div>
            </div>
            <span className="profile-pill">Profile settings</span>
          </section>

          <div className="profile-section-grid">
            <section className="profile-section-card profile-section-fields">
              <div className="profile-section-head">
                <h4>Account details</h4>
                <p>These details help keep your account records accurate.</p>
              </div>
              <div className="profile-modal-field">
                <label htmlFor="profile-email">Email</label>
                <input id="profile-email" type="email" value={email || ''} disabled />
              </div>

              <div className="profile-modal-field">
                <label htmlFor="profile-full-name">Full name</label>
                <input
                  id="profile-full-name"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            </section>

            <section className="profile-section-card profile-section-fields">
              <div className="profile-section-head">
                <h4>Profile photo</h4>
                <p>Set your avatar using a public URL or upload from your device.</p>
              </div>

              <div className="profile-modal-field">
                <label htmlFor="profile-avatar">Profile picture URL</label>
                <input
                  id="profile-avatar"
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                />
              </div>

              <div className="profile-modal-field">
                <label htmlFor="profile-avatar-file">Upload profile picture</label>
                <div className="profile-file-row">
                  <label className={`profile-file-btn${busy || uploadBusy ? ' is-disabled' : ''}`} htmlFor="profile-avatar-file">
                    {uploadBusy ? 'Uploading...' : 'Upload image'}
                  </label>
                  <span className="profile-file-name" title={selectedFileName}>{selectedFileName}</span>
                </div>
                <input
                  id="profile-avatar-file"
                  className="profile-file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isBusy}
                />
                <p className="profile-modal-help">PNG/JPG recommended. Large images may take a few seconds to upload.</p>
              </div>
            </section>
          </div>

          <div className="profile-status-stack">
            {uploadError ? <p className="profile-modal-status profile-modal-status-error">{uploadError}</p> : null}

            {status ? <p className="profile-modal-status">{status}</p> : null}
          </div>
        </div>

        <div className="profile-modal-actions">
          <button type="button" className="profile-btn profile-btn-danger" onClick={onLogout} disabled={isBusy}>
            {logoutBusy ? 'Logging out...' : 'Log out'}
          </button>
          <button type="submit" className="profile-btn" disabled={isBusy}>
            {busy ? 'Saving...' : uploadBusy ? 'Uploading...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
