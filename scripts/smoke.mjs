#!/usr/bin/env node
/**
 * End-to-end smoke against a running Nuxt server (default http://127.0.0.1:3000).
 */
const BASE = process.env.SMOKE_BASE_URL ?? 'http://localhost:3000'
const CONSOLE_TOKEN = process.env.NUXT_CONSOLE_TOKEN ?? 'console-dev-token'

function jar() {
  let cookie = ''
  return {
    async fetch(path, init = {}) {
      const response = await fetch(`${BASE}${path}`, {
        ...init,
        headers: {
          'content-type': 'application/json',
          ...(cookie ? { cookie } : {}),
          ...(init.headers ?? {}),
        },
      })
      const setCookie = response.headers.getSetCookie?.() ?? []
      for (const part of setCookie) {
        const [pair] = part.split(';')
        if (pair?.startsWith('momo_session=')) cookie = pair
      }
      const raw = await response.text()
      const data = raw ? JSON.parse(raw) : {}
      if (!response.ok) {
        const err = new Error(data.statusMessage || data.message || raw || response.statusText)
        err.status = response.status
        err.data = data
        throw err
      }
      return data
    },
    clear() {
      cookie = ''
    },
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function main() {
  const client = jar()

  // Demo normal login
  const normal = await client.fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ msisdn: '0244123456', pin: '1234' }),
  })
  assert(normal.wallet.balanceMinor === 124050, 'expected demo real balance')
  assert(!('mode' in normal.wallet), 'wallet must not expose mode')

  await client.fetch('/api/transfers', {
    method: 'POST',
    body: JSON.stringify({ amountMinor: 1000, counterparty: '0244000001' }),
  })
  const afterSend = await client.fetch('/api/wallet')
  assert(afterSend.wallet.balanceMinor === 123050, 'normal send should debit real')

  await client.fetch('/api/auth/logout', { method: 'POST' })
  client.clear()

  // Covert login
  const covert = await client.fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ msisdn: '0244123456', pin: '7419' }),
  })
  assert(covert.wallet.balanceMinor === 2450, 'expected shadow balance')

  let insufficient = false
  try {
    await client.fetch('/api/transfers', {
      method: 'POST',
      body: JSON.stringify({ amountMinor: 5000, counterparty: '0244000002' }),
    })
  } catch (error) {
    insufficient = error.status === 400
  }
  assert(insufficient, 'over-shadow send should fail')

  await client.fetch('/api/transfers', {
    method: 'POST',
    body: JSON.stringify({ amountMinor: 1000, counterparty: '0244000003' }),
  })
  const afterCovert = await client.fetch('/api/wallet')
  assert(afterCovert.wallet.balanceMinor === 1450, 'shadow should drop after covert send')

  await client.fetch('/api/auth/logout', { method: 'POST' })
  client.clear()

  // Real wallet should also have been debited by covert send
  const again = await client.fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ msisdn: '0244123456', pin: '1234' }),
  })
  assert(again.wallet.balanceMinor === 122050, 'real wallet should reflect covert debit')

  const alerts = await fetch(`${BASE}/api/console/alerts?token=${CONSOLE_TOKEN}`).then((r) =>
    r.json(),
  )
  assert(Array.isArray(alerts.alerts) && alerts.alerts.length >= 2, 'expected covert alerts')

  // Signup + safety
  const phone = `024${String(Date.now()).slice(-7)}`
  client.clear()
  const signup = jar()
  await signup.fetch('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      msisdn: phone,
      fullName: 'Smoke Tester',
      pin: '2468',
      balanceMinor: 100000,
    }),
  })
  await signup.fetch('/api/safety', {
    method: 'POST',
    body: JSON.stringify({
      plan: '3',
      pin: '2468',
      safetyPin: '9753',
      displayKind: 'percent',
      displayValue: 10,
    }),
  })
  await signup.fetch('/api/auth/logout', { method: 'POST' })
  signup.clear()
  const decoy = await signup.fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ msisdn: phone, pin: '9753' }),
  })
  assert(decoy.wallet.balanceMinor === 10000, '10% decoy of GHS 1000')

  console.log('smoke ok')
}

main().catch((error) => {
  console.error('smoke failed:', error.message)
  process.exit(1)
})
