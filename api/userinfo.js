export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const accessToken = body.access_token || ''
    const ONEID_URL = process.env.ONEID_URL || 'https://uat-edu.id.th'
    const userInfoUrl = `${ONEID_URL.replace(/\/$/, '')}/oauth2/v1/userinfo`

    const startTime = Date.now()
    const uRes = await fetch(userInfoUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    })
    const duration = Date.now() - startTime
    const uText = await uRes.text()
    let uJson = uText
    try { uJson = JSON.parse(uText) } catch (e) {}

    return res.status(200).json({
      status: uRes.status,
      statusText: uRes.statusText,
      durationMs: duration,
      targetUrl: userInfoUrl,
      authHeader: `Bearer ${accessToken}`,
      data: uJson
    })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
