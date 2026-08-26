export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const ssoTicket = body.sso_ticket || body['sso-ticket'] || ''

    const ONEID_URL = process.env.ONEID_URL || 'https://uat-edu.id.th'
    const ONEID_CLIENT_ID = process.env.ONEID_CLIENT_ID || '019f02d5-9091-74dd-8a5f-c4942ba8c8ad'
    const ONEID_CLIENT_SECRET = process.env.ONEID_CLIENT_SECRET || 'fa1296578995baf2741949b91e49b878f9888d54f3e9ea2e120c82ba663fd17e'

    const basicAuth = Buffer.from(`${ONEID_CLIENT_ID}:${ONEID_CLIENT_SECRET}`).toString('base64')
    const tokenUrl = `${ONEID_URL.replace(/\/$/, '')}/oauth2/v1/token`
    const userInfoUrl = `${ONEID_URL.replace(/\/$/, '')}/oauth2/v1/userinfo`

    const formParams = new URLSearchParams()
    formParams.append('grant_type', 'urn:eduid:params:oauth:grant-type:sso-ticket')
    formParams.append('sso_ticket', ssoTicket)

    const startTime = Date.now()
    const apiRes = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: formParams.toString()
    })
    const duration = Date.now() - startTime

    const resText = await apiRes.text()
    let jsonOutput = resText
    try { jsonOutput = JSON.parse(resText) } catch (e) {}

    let accessToken = null
    if (typeof jsonOutput === 'object' && jsonOutput !== null) {
      accessToken = jsonOutput.access_token || (jsonOutput.data && jsonOutput.data.access_token) || jsonOutput.token
    }

    let userInfoDetails = null
    if (accessToken) {
      try {
        const uStart = Date.now()
        const uRes = await fetch(userInfoUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        })
        const uDuration = Date.now() - uStart
        const uText = await uRes.text()
        let uJson = uText
        try { uJson = JSON.parse(uText) } catch (e) {}

        userInfoDetails = {
          status: uRes.status,
          statusText: uRes.statusText,
          durationMs: uDuration,
          targetUrl: userInfoUrl,
          authHeader: `Bearer ${accessToken}`,
          data: uJson
        }
      } catch (uErr) {
        userInfoDetails = { status: 500, error: uErr.message, targetUrl: userInfoUrl }
      }
    }

    return res.status(200).json({
      status: apiRes.status,
      statusText: apiRes.statusText,
      durationMs: duration,
      requestDetails: {
        targetUrl: tokenUrl,
        authHeaderPreview: `Basic ${basicAuth.substring(0, 15)}...`,
        rawAuthHeader: `Basic ${basicAuth}`,
        body: formParams.toString(),
        grantType: 'urn:eduid:params:oauth:grant-type:sso-ticket',
        ssoTicket: ssoTicket
      },
      data: jsonOutput,
      userInfo: userInfoDetails
    })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
