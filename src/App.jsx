import React, { useState, useEffect } from 'react'
import {
  Globe,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Compass,
  Layers,
  Sparkles,
  Hash,
  Search,
  RefreshCw,
  Sliders,
  Terminal,
  Code2
} from 'lucide-react'

export default function App() {
  const [currentUrl, setCurrentUrl] = useState(window.location.href)
  const [copied, setCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  
  // Custom sandbox URL state
  const [customInput, setCustomInput] = useState('')
  const [inspectMode, setInspectMode] = useState('live') // 'live' | 'custom'
  const [customError, setCustomError] = useState('')

  // Sync URL changes dynamically
  useEffect(() => {
    const handleUrlChange = () => {
      if (inspectMode === 'live') {
        setCurrentUrl(window.location.href)
      }
    }

    // Listen to browser navigation
    window.addEventListener('popstate', handleUrlChange)
    
    // Polyfill custom history pushes
    const originalPushState = history.pushState
    history.pushState = function (...args) {
      originalPushState.apply(this, args)
      window.dispatchEvent(new Event('locationchange'))
    }

    const originalReplaceState = history.replaceState
    history.replaceState = function (...args) {
      originalReplaceState.apply(this, args)
      window.dispatchEvent(new Event('locationchange'))
    }

    window.addEventListener('locationchange', handleUrlChange)

    return () => {
      window.removeEventListener('popstate', handleUrlChange)
      window.removeEventListener('locationchange', handleUrlChange)
      history.pushState = originalPushState
      history.replaceState = originalReplaceState
    }
  }, [inspectMode])

  // Parse URL safely
  const parseUrlData = (urlString) => {
    try {
      const parsed = new URL(urlString)
      const searchParamsObj = []
      parsed.searchParams.forEach((val, key) => {
        searchParamsObj.push({ key, val })
      })
      return {
        valid: true,
        href: parsed.href,
        origin: parsed.origin,
        protocol: parsed.protocol,
        host: parsed.host,
        hostname: parsed.hostname,
        port: parsed.port || '(default)',
        pathname: parsed.pathname,
        search: parsed.search || '(none)',
        hash: parsed.hash || '(none)',
        params: searchParamsObj
      }
    } catch (err) {
      return { valid: false, error: 'Invalid URL format' }
    }
  }

  const activeUrlString = inspectMode === 'live' ? currentUrl : customInput || currentUrl
  const urlDetails = parseUrlData(activeUrlString)

  // Copy to clipboard
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setToastMessage('URL copied to clipboard!')
      setTimeout(() => setCopied(false), 2500)
      setTimeout(() => setToastMessage(''), 3000)
    }).catch(() => {
      // Fallback
      setToastMessage('Failed to copy')
    })
  }

  // Interactive URL state testing
  const pushTestParams = () => {
    const newSearch = '?theme=cyberpunk&view=react-app&active=true'
    history.pushState({}, '', window.location.pathname + newSearch + window.location.hash)
  }

  const pushTestHash = () => {
    const hashes = ['#overview', '#components', '#security-specs', '#raw-json']
    const randomHash = hashes[Math.floor(Math.random() * hashes.length)]
    history.pushState({}, '', window.location.pathname + window.location.search + randomHash)
  }

  const resetUrl = () => {
    history.pushState({}, '', window.location.pathname)
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (!customInput.trim()) return
    const result = parseUrlData(customInput)
    if (!result.valid) {
      setCustomError('Invalid URL. Make sure to include protocol (e.g., https://)')
    } else {
      setCustomError('')
    }
  }

  return (
    <main className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-badge">
          <span className="status-dot"></span>
          {inspectMode === 'live' ? 'Live Browser URL Active' : 'Custom URL Sandbox'}
        </div>
        <h1 className="title">Browser URL Inspector</h1>
        <p className="subtitle">
          Real-time single page React application that detects, parses, and analyzes web address parameters instantly.
        </p>
      </header>

      {/* Hero Card displaying Main URL */}
      <section className="hero-card">
        <div className="hero-card-header">
          <span className="hero-label">
            <Globe size={16} className="text-cyan" />
            Detected Page Address
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => { setInspectMode('live'); setCustomError(''); }}
              className={`action-btn ${inspectMode === 'live' ? 'copied' : ''}`}
              style={inspectMode === 'live' ? { background: 'rgba(99, 102, 241, 0.2)', borderColor: 'var(--accent-indigo)' } : {}}
            >
              <Compass size={14} /> Live Page
            </button>
            <button
              onClick={() => { setInspectMode('custom'); if (!customInput) setCustomInput(currentUrl); }}
              className={`action-btn ${inspectMode === 'custom' ? 'copied' : ''}`}
              style={inspectMode === 'custom' ? { background: 'rgba(56, 189, 248, 0.2)', borderColor: 'var(--accent-cyan)' } : {}}
            >
              <Terminal size={14} /> Custom URL Tester
            </button>
          </div>
        </div>

        <div className="url-display-box">
          <span className="url-text" id="detected-url">
            {urlDetails.valid ? urlDetails.href : activeUrlString}
          </span>
          <button
            onClick={() => handleCopy(urlDetails.valid ? urlDetails.href : activeUrlString)}
            className={`copy-button ${copied ? 'copied' : ''}`}
            title="Copy URL"
            id="copy-url-btn"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy URL'}
          </button>
        </div>

        {/* Custom Input Sandbox if in Custom Mode */}
        {inspectMode === 'custom' && (
          <form onSubmit={handleCustomSubmit} style={{ marginTop: '1.25rem' }}>
            <div className="input-group">
              <input
                type="text"
                className="url-input"
                placeholder="Paste or type URL (e.g. https://example.com/api?user=123#token)..."
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value)
                  if (customError) setCustomError('')
                }}
              />
              <button type="submit" className="copy-button">
                <Search size={16} /> Parse URL
              </button>
            </div>
            {customError && <div className="error-banner">{customError}</div>}
          </form>
        )}
      </section>

      {/* URL Component Grid Breakdown */}
      <h2 className="section-title">
        <Sliders size={20} className="text-cyan" />
        URL Structural Breakdown
      </h2>

      {urlDetails.valid ? (
        <section className="inspector-grid">
          <div className="info-card">
            <div className="info-card-header">
              <span className="info-label">Protocol</span>
              <span className="info-tag">Scheme</span>
            </div>
            <div className="info-value" style={{ color: 'var(--accent-emerald)' }}>
              {urlDetails.protocol}
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-header">
              <span className="info-label">Origin</span>
              <span className="info-tag">Root</span>
            </div>
            <div className="info-value">
              {urlDetails.origin}
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-header">
              <span className="info-label">Hostname</span>
              <span className="info-tag">Domain/IP</span>
            </div>
            <div className="info-value" style={{ color: 'var(--accent-cyan)' }}>
              {urlDetails.hostname}
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-header">
              <span className="info-label">Port Number</span>
              <span className="info-tag">Port</span>
            </div>
            <div className="info-value">
              {urlDetails.port}
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-header">
              <span className="info-label">Pathname</span>
              <span className="info-tag">Route</span>
            </div>
            <div className="info-value" style={{ color: 'var(--accent-purple)' }}>
              {urlDetails.pathname}
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-header">
              <span className="info-label">Hash Fragment</span>
              <span className="info-tag">Anchor</span>
            </div>
            <div className={`info-value ${urlDetails.hash === '(none)' ? 'empty' : ''}`}>
              {urlDetails.hash}
            </div>
          </div>
        </section>
      ) : (
        <div className="error-banner" style={{ marginBottom: '2rem' }}>
          Unable to break down invalid URL structure. Please enter a valid URL.
        </div>
      )}

      {/* Query Parameters Section */}
      {urlDetails.valid && (
        <section className="panel">
          <div className="hero-card-header" style={{ marginBottom: '0.5rem' }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              <Search size={20} className="text-cyan" />
              Query Parameters ({urlDetails.params.length})
            </h2>
            <span className="info-tag">{urlDetails.search}</span>
          </div>

          {urlDetails.params.length > 0 ? (
            <table className="params-table">
              <thead>
                <tr>
                  <th>Parameter Key</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {urlDetails.params.map((item, idx) => (
                  <tr key={idx}>
                    <td className="param-key">{item.key}</td>
                    <td className="param-val">{item.val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.75rem' }}>
              No query parameters found in the current URL. Use the live manipulator below to inject sample parameters into browser state.
            </p>
          )}
        </section>
      )}

      {/* Interactive History Manipulator */}
      {inspectMode === 'live' && (
        <section className="panel">
          <h2 className="section-title">
            <Sparkles size={20} className="text-indigo" />
            Live URL State Manipulator
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
            Test how the React app reacts dynamically to URL changes without performing a page refresh using HTML5 History API (`history.pushState`).
          </p>
          <div className="actions-container">
            <button onClick={pushTestParams} className="action-btn">
              <Sliders size={15} /> Inject Sample Query Params
            </button>
            <button onClick={pushTestHash} className="action-btn">
              <Hash size={15} /> Randomize Hash Anchor
            </button>
            <button onClick={resetUrl} className="action-btn" style={{ borderColor: 'var(--accent-rose)', color: 'var(--accent-rose)' }}>
              <RefreshCw size={15} /> Reset Path & Params
            </button>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="footer">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={16} className="text-emerald" style={{ color: 'var(--accent-emerald)' }} />
          <span>Security verified: Escaped JSX rendering & zero external script injections</span>
        </div>
        <p>Single Page React URL Inspector • Built with Vite & Modern Design Systems</p>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast">
          <Check size={18} style={{ color: 'var(--accent-emerald)' }} />
          <span>{toastMessage}</span>
        </div>
      )}
    </main>
  )
}
