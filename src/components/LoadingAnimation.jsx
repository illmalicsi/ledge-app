export default function LoadingAnimation({ text = 'Loading...' }) {
  return (
    <div className="loading-container">
      <div className="loading-spinner">
        <div className="spinner-orb"></div>
        <div className="spinner-orb spinner-orb-2"></div>
        <div className="spinner-orb spinner-orb-3"></div>
      </div>
      {text && <p className="loading-text">{text}</p>}
    </div>
  )
}
