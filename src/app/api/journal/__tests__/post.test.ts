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

// Mock NextResponse to avoid dependency on next/server internals in Jest
jest.mock('next/server', () => ({
  NextResponse: {
    json: (payload: any, init?: any) => ({
      status: init?.status ?? 200,
      json: async () => payload,
    }),
  },
}))

const { POST } = require('../[id]/post/route')

import { createJournalEntry } from '../../../../services/accountingService'

describe('POST /api/journal/:id/post', () => {
  beforeAll(async () => {
    // ensure there is a user to attribute entries to - use first user
    const u = await prisma.user.findFirst()
    if (u) (global as any).testUserId = u.id

    // ensure accounts exist
    const cash = await prisma.account.upsert({ where: { code: '1000' }, update: {}, create: { code: '1000', name: 'Cash', type: 'Asset' } })
    const sales = await prisma.account.upsert({ where: { code: '4000' }, update: {}, create: { code: '4000', name: 'Sales', type: 'Revenue' } })
    ;(global as any).testAccountCash = cash.id
    ;(global as any).testAccountSales = sales.id
  })

  afterEach(async () => {
    // cleanup journal lines and entries created in tests
    await (prisma as any).journalLine.deleteMany({ where: { journalEntry: { description: { contains: 'Post test' } } } })
    await (prisma as any).journalEntry.deleteMany({ where: { description: { contains: 'Post test' } } })
  })

  it('marks an existing journal entry as posted', async () => {
    const payload = {
      createdBy: (global as any).testUserId,
      description: 'Post test - to be posted',
      lines: [
        { accountId: (global as any).testAccountCash, debit: 100, credit: 0 },
        { accountId: (global as any).testAccountSales, debit: 0, credit: 100 },
      ],
    }

    const entry = await createJournalEntry(payload as any)
    expect(entry).toHaveProperty('id')

    const req = new MockRequest(`http://localhost/api/journal/${entry.id}/post`, { method: 'POST' })
    const res = await POST(req, { params: { id: entry.id } })
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.entry).toBeDefined()
    // fetch from DB to ensure persisted
    const fromDb = await prisma.journalEntry.findUnique({ where: { id: entry.id } })
    expect(fromDb?.posted).toBe(true)
  })
})
