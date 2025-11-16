import prisma from '../../../../lib/prisma'

// Minimal Request mock for calling App Router route handlers in tests
class MockRequest {
  private _body: string | undefined
  constructor(_url: string, opts?: any) {
    this._body = opts?.body
  }
  async json() {
    return this._body ? JSON.parse(this._body) : null
  }
}

jest.mock('next-auth', () => ({
  getServerSession: jest.fn(),
}))

import { getServerSession } from 'next-auth'

// Expose MockRequest as global Request before importing Next.js server helpers
(global as any).Request = MockRequest

// Minimal Response mock used by next/server during import in tests
class MockResponse {
  body: any
  init: any
  status: number
  constructor(body?: any, init?: any) {
    this.body = body
    this.init = init
    this.status = init?.status ?? 200
  }
  async json() {
    if (typeof this.body === 'string') return JSON.parse(this.body)
    return this.body
  }
}
(global as any).Response = MockResponse

// import the route after mocking globals
// Mock NextResponse to avoid dependency on next/server internals in Jest
jest.mock('next/server', () => ({
  NextResponse: {
    json: (payload: any, init?: any) => ({
      status: init?.status ?? 200,
      json: async () => payload,
    }),
  },
}))

const { POST } = require('../route')

describe('POST /api/accounts (role enforcement)', () => {
  const TEST_CODE = 'TST-999'

  afterEach(async () => {
    // cleanup created account if exists
    await prisma.account.deleteMany({ where: { code: TEST_CODE } })
  })

  it('allows ADMIN to create account', async () => {
    ;(getServerSession as jest.Mock).mockResolvedValue({ user: { id: 'u1', role: 'ADMIN' } })
    const req = new MockRequest('http://localhost/api/accounts', {
      method: 'POST',
      body: JSON.stringify({ code: TEST_CODE, name: 'Test Account', type: 'ASSET' }),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    const json = await res.json()
    expect(res.status).toBe(201)
    expect(json.account).toBeDefined()
    expect(json.account.code).toBe(TEST_CODE)
  })

  it('denies non-ADMIN users', async () => {
    ;(getServerSession as jest.Mock).mockResolvedValue({ user: { id: 'u2', role: 'VIEWER' } })
    const req = new MockRequest('http://localhost/api/accounts', {
      method: 'POST',
      body: JSON.stringify({ code: TEST_CODE, name: 'Test Account 2', type: 'ASSET' }),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    const json = await res.json()
    expect(res.status).toBe(403)
    expect(json.error).toBe('Forbidden')
  })
})
