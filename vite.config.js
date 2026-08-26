import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '')

  const ONEID_URL = env.ONEID_URL || 'https://uat-edu.id.th'
  const ONEID_CLIENT_ID = env.ONEID_CLIENT_ID || ''
  const ONEID_CLIENT_SECRET = env.ONEID_CLIENT_SECRET || ''

  return {
    plugins: [
      react(),
      {
        name: 'sso-token-middleware',
        configureServer(server) {
          // Middleware 1: /api/sso-token (Token Exchange + Automatic UserInfo fetch if access_token exists)
          server.middlewares.use('/api/sso-token', async (req, res, next) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.setHeader('Content-Type', 'application/json')
              return res.end(JSON.stringify({ error: 'Method not allowed' }))
            }

            let bodyStr = ''
            req.on('data', chunk => { bodyStr += chunk })
            req.on('end', async () => {
              try {
                const data = JSON.parse(bodyStr || '{}')
                const ssoTicket = data.sso_ticket || data['sso-ticket'] || ''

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
                try {
                  jsonOutput = JSON.parse(resText)
                } catch (e) {
                  // Raw text fallback
                }

                // Check if access_token exists in response data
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
                    userInfoDetails = {
                      status: 500,
                      error: uErr.message,
                      targetUrl: userInfoUrl
                    }
                  }
                }

                res.setHeader('Content-Type', 'application/json')
                res.statusCode = 200
                res.end(JSON.stringify({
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
                }))
              } catch (err) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ error: err.message }))
              }
            })
          })

          // Middleware 2: /api/userinfo (Standalone UserInfo fetch with Bearer token)
          server.middlewares.use('/api/userinfo', async (req, res, next) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.setHeader('Content-Type', 'application/json')
              return res.end(JSON.stringify({ error: 'Method not allowed' }))
            }

            let bodyStr = ''
            req.on('data', chunk => { bodyStr += chunk })
            req.on('end', async () => {
              try {
                const data = JSON.parse(bodyStr || '{}')
                const token = data.access_token || ''
                const userInfoUrl = `${ONEID_URL.replace(/\/$/, '')}/oauth2/v1/userinfo`

                const startTime = Date.now()
                const uRes = await fetch(userInfoUrl, {
                  method: 'GET',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                  }
                })
                const duration = Date.now() - startTime
                const uText = await uRes.text()
                let uJson = uText
                try { uJson = JSON.parse(uText) } catch (e) {}

                res.setHeader('Content-Type', 'application/json')
                res.statusCode = 200
                res.end(JSON.stringify({
                  status: uRes.status,
                  statusText: uRes.statusText,
                  durationMs: duration,
                  targetUrl: userInfoUrl,
                  authHeader: `Bearer ${token}`,
                  data: uJson
                }))
              } catch (err) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ error: err.message }))
              }
            })
          })
        }
      }
    ],
    define: {
      'import.meta.env.ONEID_URL': JSON.stringify(ONEID_URL),
      'import.meta.env.ONEID_CLIENT_ID': JSON.stringify(ONEID_CLIENT_ID),
      'import.meta.env.ONEID_CLIENT_SECRET': JSON.stringify(ONEID_CLIENT_SECRET)
    },
    server: {
      host: '127.0.0.1',
      port: 3000
    }
  }
})
