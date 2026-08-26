import React, { useState, useEffect, useRef } from 'react'
import {
  Globe,
  Copy,
  Check,
  ShieldCheck,
  Compass,
  KeyRound,
  Send,
  Loader2,
  Sparkles,
  Search,
  Terminal,
  AlertCircle,
  FileJson,
  CheckCircle2,
  UserCheck,
  User,
  Building2,
  BadgeCheck,
  Calendar,
  CreditCard,
  Briefcase,
  Sliders,
  Hash,
  RefreshCw,
  Layers,
  ArrowRight
} from 'lucide-react'

export default function App() {
  const [currentUrl, setCurrentUrl] = useState(window.location.href)
  const [pathname, setPathname] = useState(window.location.pathname)

  // Sync route and URL changes
  useEffect(() => {
    const handleUrlChange = () => {
      setCurrentUrl(window.location.href)
      setPathname(window.location.pathname)
    }

    handleUrlChange()

    window.addEventListener('popstate', handleUrlChange)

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
  }, [])

  // Navigation route switcher
  const navigateTo = (path) => {
    history.pushState({}, '', path)
  }

  const isSsoPage = pathname.startsWith('/edu-ssoticket')

  return (
    <main className="app-container">
      {/* Top Header Navigation */}
      <header className="header">
        <div className="header-badge">
          <span className="status-dot"></span>
          {isSsoPage ? 'Page 2: OAuth SSO Flow (/edu-ssoticket)' : 'Page 1: Current URL Inspector (/)'}
        </div>
        <h1 className="title">
          {isSsoPage ? 'OAuth SSO Ticket Flow' : 'Current URL Inspector'}
        </h1>
        <p className="subtitle">
          {isSsoPage
            ? 'Page 2: Dedicated OAuth2 SSO ticket authentication & userinfo profile flow.'
            : 'Page 1: Shows current page address, parses URL parameters, and analyzes link structures.'
          }
        </p>

        {/* Top 2-Page Navigation Bar */}
        <nav className="nav-tabs" style={{ marginTop: '1.5rem' }}>
          <button
            onClick={() => navigateTo('/')}
            className={`nav-tab-btn ${!isSsoPage ? 'active' : ''}`}
          >
            <Compass size={18} />
            Page 1: Show Current URL
          </button>
          <button
            onClick={() => navigateTo('/edu-ssoticket')}
            className={`nav-tab-btn ${isSsoPage ? 'active' : ''}`}
          >
            <KeyRound size={18} />
            Page 2: Flow OAuth with sso-ticket
          </button>
        </nav>
      </header>

      {/* PAGE 1: SHOW CURRENT URL */}
      {!isSsoPage && <Page1UrlInspector currentUrl={currentUrl} navigateTo={navigateTo} />}

      {/* PAGE 2: FLOW OAUTH WITH SSO-TICKET */}
      {isSsoPage && <Page2OAuthSSO currentUrl={currentUrl} navigateTo={navigateTo} />}

      {/* Footer */}
      <footer className="footer">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
          <span>Security verified: Isolated 2-Page Architecture & OAuth2 Integration</span>
        </div>
        <p>Single Page React App • Split Pages: Page 1 (URL) & Page 2 (OAuth SSO)</p>
      </footer>
    </main>
  )
}

/* ========================================================================== */
/* PAGE 1: SHOW CURRENT URL INSPECTOR                                         */
/* ========================================================================== */
function Page1UrlInspector({ currentUrl, navigateTo }) {
  const [copied, setCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [inspectMode, setInspectMode] = useState('live') // 'live' | 'custom'
  const [customInput, setCustomInput] = useState('')
  const [customError, setCustomError] = useState('')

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

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setToastMessage('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2500)
      setTimeout(() => setToastMessage(''), 3000)
    }).catch(() => {
      setToastMessage('Failed to copy')
    })
  }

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
    history.pushState({}, '', '/')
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
    <>
      {/* Hero Card displaying Main URL */}
      <section className="hero-card">
        <div className="hero-card-header">
          <span className="hero-label">
            <Globe size={16} className="text-cyan" />
            Detected Page Address (Page 1)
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
              <Terminal size={14} /> Custom Input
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

      {/* Query Parameters Table */}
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
            <button onClick={() => navigateTo('/edu-ssoticket?sso-ticket=ticket_sample_demo_123')} className="action-btn" style={{ borderColor: 'var(--accent-indigo)', color: 'var(--accent-cyan)' }}>
              <KeyRound size={15} /> Switch to Page 2 with Sample sso-ticket
            </button>
            <button onClick={pushTestParams} className="action-btn">
              <Sliders size={15} /> Inject General Query Params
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

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast">
          <CheckCircle2 size={18} style={{ color: 'var(--accent-emerald)' }} />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  )
}

/* ========================================================================== */
/* PAGE 2: FLOW OAUTH WITH SSO-TICKET (/edu-ssoticket)                        */
/* ========================================================================== */
function Page2OAuthSSO({ currentUrl, navigateTo }) {
  const [copied, setCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const [ssoTicket, setSsoTicket] = useState('')
  const [ssoLoading, setSsoLoading] = useState(false)
  const [ssoResponse, setSsoResponse] = useState(null)
  const [ssoError, setSsoError] = useState('')

  const [userInfoResponse, setUserInfoResponse] = useState(null)
  const [userInfoLoading, setUserInfoLoading] = useState(false)

  const autoExecutedRef = useRef('')
  const oneIdUrl = import.meta.env.ONEID_URL || 'https://uat-edu.id.th'

  const getUserProfile = (userInfoResp) => {
    if (!userInfoResp || !userInfoResp.data) return null
    const payload = userInfoResp.data
    if (payload.status === 'Success' && payload.data) {
      return payload.data
    }
    if (typeof payload.data === 'object' && payload.data !== null && payload.data.first_name) {
      return payload.data
    }
    if (payload.first_name) {
      return payload
    }
    return null
  }

  const getAccessTokenFromResponse = (resp) => {
    if (!resp || !resp.data) return null
    if (typeof resp.data === 'object') {
      return resp.data.access_token || (resp.data.data && resp.data.data.access_token) || resp.data.token || null
    }
    return null
  }

  const fetchUserInfo = async (token) => {
    if (!token || !token.trim()) return

    setUserInfoLoading(true)
    setUserInfoResponse(null)

    try {
      const res = await fetch('/api/userinfo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ access_token: token.trim() })
      })

      const data = await res.json()
      setUserInfoResponse(data)
    } catch (err) {
      console.error(err)
    } finally {
      setUserInfoLoading(false)
    }
  }

  const executeTokenExchange = async (ticketToUse) => {
    const targetTicket = (ticketToUse !== undefined ? ticketToUse : ssoTicket).trim()

    if (!targetTicket) {
      setSsoError('sso-ticket is not found')
      setSsoResponse(null)
      setUserInfoResponse(null)
      return
    }

    setSsoError('')
    setSsoLoading(true)
    setSsoResponse(null)
    setUserInfoResponse(null)

    try {
      const res = await fetch('/api/sso-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ sso_ticket: targetTicket })
      })

      const data = await res.json()
      setSsoResponse(data)

      if (data.userInfo) {
        setUserInfoResponse(data.userInfo)
      } else {
        const extractedToken = getAccessTokenFromResponse(data)
        if (extractedToken) {
          fetchUserInfo(extractedToken)
        }
      }
    } catch (err) {
      setSsoError(`Network Error: ${err.message}`)
    } finally {
      setSsoLoading(false)
    }
  }

  // Parse sso-ticket from query and execute OAuth call immediately if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const ticketVal = params.get('sso-ticket') || params.get('sso_ticket') || params.get('ticket')

    if (ticketVal) {
      setSsoTicket(ticketVal)
      if (autoExecutedRef.current !== ticketVal) {
        autoExecutedRef.current = ticketVal
        executeTokenExchange(ticketVal)
      }
    } else {
      setSsoError('sso-ticket is not found')
      setSsoResponse(null)
      setUserInfoResponse(null)
    }
  }, [currentUrl])

  const loadSampleUserInfoResponse = () => {
    const sampleData = {
      status: 200,
      statusText: 'OK',
      durationMs: 142,
      targetUrl: `${oneIdUrl}/oauth2/v1/userinfo`,
      authHeader: 'Bearer sample_access_token_demo_xyz',
      data: {
        status: 'Success',
        data: {
          birth_date: '1990-01-01',
          department_id: '10',
          first_name: 'สมชาย',
          gender_id: 1,
          ial: 2.1,
          last_name: 'ดีใจ',
          nationality_id: '099',
          passport_number: '',
          person_id: '1234567890123',
          person_type_id: '001',
          position_id: '10002',
          prefix: 'นาย',
          school_id: '1000650000',
          school_name: 'สำนักงานคณะกรรมการการศึกษาขั้นพื้นฐาน',
          account_id: 'xxxxx-xxxxxx-xxxxxx',
          account_type: 'edu-id'
        },
        error_message: '',
        message: 'ok',
        status_code: 200
      }
    }
    setUserInfoResponse(sampleData)
    setSsoError('')
  }

  const injectSampleTicket = () => {
    const sampleTicket = 'ticket_eduid_' + Math.random().toString(36).substring(2, 12)
    history.pushState({}, '', `/edu-ssoticket?sso-ticket=${sampleTicket}`)
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setToastMessage('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2500)
      setTimeout(() => setToastMessage(''), 3000)
    }).catch(() => {
      setToastMessage('Failed to copy')
    })
  }

  const userProfile = getUserProfile(userInfoResponse)
  const isApiLoading = ssoLoading || userInfoLoading

  return (
    <>
      {/* Hero Card displaying Current Page Address (/edu-ssoticket) */}
      <section className="hero-card">
        <div className="hero-card-header">
          <span className="hero-label">
            <Globe size={16} className="text-cyan" />
            Current Page Address (Page 2: /edu-ssoticket)
          </span>
        </div>

        <div className="url-display-box">
          <span className="url-text" id="detected-sso-url">
            {currentUrl}
          </span>
          <button
            onClick={() => handleCopy(currentUrl)}
            className={`copy-button ${copied ? 'copied' : ''}`}
            title="Copy URL"
            id="copy-sso-url-btn"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy URL'}
          </button>
        </div>
      </section>

      {/* Header Info Banner for Page 2 */}
      <section className="panel" style={{ background: 'rgba(15, 23, 42, 0.7)', marginBottom: '2rem' }}>
        <div className="hero-card-header" style={{ marginBottom: '0.5rem' }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            <KeyRound size={20} className="text-cyan" style={{ color: 'var(--accent-cyan)' }} />
            Page 2: Flow OAuth with sso-ticket
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={injectSampleTicket} className="action-btn" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem', borderColor: 'var(--accent-indigo)', color: 'var(--accent-cyan)' }}>
              <Sparkles size={14} /> Inject Sample Ticket
            </button>
            <button onClick={loadSampleUserInfoResponse} className="action-btn" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem', borderColor: 'var(--accent-emerald)', color: 'var(--accent-emerald)' }}>
              <Sparkles size={14} /> Load 200 OK Profile
            </button>
          </div>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Receives <code style={{ color: 'var(--accent-cyan)' }}>sso-ticket</code> query string on route <code style={{ color: 'var(--accent-purple)' }}>/edu-ssoticket</code>, exchanges for OAuth2 token at <code style={{ color: 'var(--accent-emerald)' }}>{oneIdUrl}/oauth2/v1/token</code>, and retrieves user profile from <code style={{ color: 'var(--accent-cyan)' }}>/oauth2/v1/userinfo</code>.
        </p>
      </section>

      {/* LOADING STATE CARD */}
      {isApiLoading && (
        <section className="panel" style={{ textAlign: 'center', padding: '3.5rem 2rem', background: 'rgba(15, 23, 42, 0.85)', border: '1px solid var(--border-active)' }}>
          <Loader2 size={40} className="animate-spin" style={{ margin: '0 auto 1.25rem auto', color: 'var(--accent-cyan)' }} />
          <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Authenticating & Fetching User Data...
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
            Exchanging <code style={{ color: 'var(--accent-cyan)' }}>sso-ticket</code> for OAuth2 access token and retrieving profile data from <code style={{ color: 'var(--accent-emerald)' }}>{oneIdUrl}</code>
          </p>
        </section>
      )}

      {/* ERROR NOTICE BANNER (e.g. sso-ticket is not found) */}
      {!isApiLoading && ssoError && !userProfile && !userInfoResponse && !ssoResponse && (
        <div className="error-banner" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600, padding: '1rem 1.25rem', marginBottom: '2rem' }}>
          <AlertCircle size={20} />
          <span>{ssoError}</span>
        </div>
      )}

      {/* VISUAL USER PROFILE CARD (When 200 OK userProfile is parsed) */}
      {!isApiLoading && userProfile && (
        <section className="hero-card" style={{ background: 'rgba(15, 23, 42, 0.9)', borderColor: 'var(--border-active)' }}>
          <div className="hero-card-header" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--gradient-button)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <User size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {userProfile.prefix ? `${userProfile.prefix} ` : ''}{userProfile.first_name || ''} {userProfile.last_name || ''}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {userProfile.school_name || 'EDU-ID Authenticated User'}
                </p>
              </div>
            </div>
            <span className="status-badge status-badge-success" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
              <BadgeCheck size={16} /> {userProfile.account_type || 'edu-id'}
            </span>
          </div>

          <div className="inspector-grid" style={{ marginBottom: '0.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <div className="info-card">
              <div className="info-card-header">
                <span className="info-label">Full Name</span>
                <User size={14} className="text-cyan" />
              </div>
              <div className="info-value" style={{ color: 'var(--accent-cyan)' }}>
                {userProfile.prefix ? `${userProfile.prefix} ` : ''}{userProfile.first_name} {userProfile.last_name}
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-header">
                <span className="info-label">Person ID (Citizen ID)</span>
                <CreditCard size={14} />
              </div>
              <div className="info-value" style={{ color: 'var(--accent-emerald)' }}>
                {userProfile.person_id || '-'}
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-header">
                <span className="info-label">Account ID</span>
                <KeyRound size={14} />
              </div>
              <div className="info-value">
                {userProfile.account_id || '-'}
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-header">
                <span className="info-label">School / Organization</span>
                <Building2 size={14} />
              </div>
              <div className="info-value" style={{ fontSize: '0.9rem' }}>
                {userProfile.school_name || '-'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                School ID: {userProfile.school_id || '-'}
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-header">
                <span className="info-label">Department & Position</span>
                <Briefcase size={14} />
              </div>
              <div className="info-value" style={{ fontSize: '0.95rem' }}>
                Dept: {userProfile.department_id || '-'} | Pos: {userProfile.position_id || '-'}
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-header">
                <span className="info-label">Birth Date & IAL Level</span>
                <Calendar size={14} />
              </div>
              <div className="info-value" style={{ fontSize: '0.95rem', color: 'var(--accent-purple)' }}>
                {userProfile.birth_date || '-'} (IAL: {userProfile.ial || '-'})
              </div>
            </div>
          </div>
        </section>
      )}

      {/* RAW UserInfo Response JSON Output View */}
      {!isApiLoading && userInfoResponse && (
        <section className="panel">
          <div className="hero-card-header" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                <FileJson size={20} className="text-cyan" />
                UserInfo Response Output (/oauth2/v1/userinfo)
              </h2>
              <span className={`status-badge ${userInfoResponse.status >= 200 && userInfoResponse.status < 300 ? 'status-badge-success' : 'status-badge-error'}`}>
                {userInfoResponse.status} {userInfoResponse.statusText || (userInfoResponse.status === 200 ? 'OK' : 'Error')}
              </span>
            </div>
            {userInfoResponse.durationMs && (
              <span className="info-tag">{userInfoResponse.durationMs} ms</span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleCopy(JSON.stringify(userInfoResponse.data, null, 2))}
              className="action-btn"
              style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}
            >
              <Copy size={14} /> Copy UserInfo JSON
            </button>
          </div>

          <div className="code-container" style={{ borderLeft: '3px solid var(--accent-emerald)' }}>
            {typeof userInfoResponse.data === 'object'
              ? JSON.stringify(userInfoResponse.data, null, 2)
              : String(userInfoResponse.data)
            }
          </div>
        </section>
      )}

      {/* RAW OAuth2 Token Response JSON Output View (if userInfo not available) */}
      {!isApiLoading && ssoResponse && !userInfoResponse && (
        <section className="panel">
          <div className="hero-card-header" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                <FileJson size={20} className="text-cyan" />
                OAuth2 Token Response Output (/oauth2/v1/token)
              </h2>
              <span className={`status-badge ${ssoResponse.status >= 200 && ssoResponse.status < 300 ? 'status-badge-success' : 'status-badge-error'}`}>
                {ssoResponse.status} {ssoResponse.statusText || (ssoResponse.status === 200 ? 'OK' : 'Error')}
              </span>
            </div>
            {ssoResponse.durationMs && (
              <span className="info-tag">{ssoResponse.durationMs} ms</span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleCopy(JSON.stringify(ssoResponse.data, null, 2))}
              className="action-btn"
              style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}
            >
              <Copy size={14} /> Copy Token JSON
            </button>
          </div>

          <div className="code-container">
            {typeof ssoResponse.data === 'object'
              ? JSON.stringify(ssoResponse.data, null, 2)
              : String(ssoResponse.data)
            }
          </div>
        </section>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast">
          <CheckCircle2 size={18} style={{ color: 'var(--accent-emerald)' }} />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  )
}
