import { useState } from 'react'

export default function ProfileModal({
  initialFullName,
  initialAvatarUrl,
  email,
  busy,
  status,
  onClose,
  onSave,
  onUploadAvatar,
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

  return (
    <div className="profile-modal-overlay" role="dialog" aria-modal="true" aria-label="Edit profile">
      <form className="profile-modal" onSubmit={submit}>
        <div className="profile-modal-head">
          <div className="profile-modal-identity">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar preview" className="profile-avatar-preview" />
            ) : (
              <div className="profile-avatar-preview profile-avatar-preview-fallback">
                {(fullName || email || 'U')
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join('')
                  .toUpperCase()}
              </div>
            )}
            <div>
              <h3>Edit profile</h3>
              <p>Update your personal details and profile image.</p>
            </div>
          </div>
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
              {uploadBusy ? 'Uploading...' : 'Choose file'}
            </label>
            <span className="profile-file-name" title={selectedFileName}>{selectedFileName}</span>
          </div>
          <input
            id="profile-avatar-file"
            className="profile-file-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={busy || uploadBusy}
          />
          <p className="profile-modal-help">Select an image to upload directly to your avatar storage.</p>
        </div>

        {uploadError ? <p className="profile-modal-status profile-modal-status-error">{uploadError}</p> : null}

        {status ? <p className="profile-modal-status">{status}</p> : null}

        <div className="profile-modal-actions">
          <button type="button" className="profile-btn profile-btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="profile-btn" disabled={busy || uploadBusy}>
            {busy ? 'Saving...' : uploadBusy ? 'Uploading...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
