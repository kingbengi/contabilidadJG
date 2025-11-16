import { createJournalEntry, AccountingError } from '../accountingService'
import prisma from '../../lib/prisma'

describe('accountingService.createJournalEntry', () => {
  const userId = process.env.TEST_USER_ID || ''

  beforeAll(async () => {
    // ensure there is a user to attribute entries to - use first user
    const u = await prisma.user.findFirst()
    if (u) {
    // assign to global test vars
    ;(global as any).testUserId = u.id
    }
    // find account ids for Cash and Sales seeded in prisma/seed.ts
    // ensure accounts exist (upsert by code)
    const cash = await prisma.account.upsert({
      where: { code: '1000' },
      update: {},
      create: { code: '1000', name: 'Cash', type: 'Asset' },
    })
    const sales = await prisma.account.upsert({
      where: { code: '4000' },
      update: {},
      create: { code: '4000', name: 'Sales', type: 'Revenue' },
    })
    ;(global as any).testAccountCash = cash.id
    ;(global as any).testAccountSales = sales.id
  })

  it('should create a balanced journal entry', async () => {
    const payload = {
      createdBy: (global as any).testUserId,
      description: 'Test balanced entry',
      lines: [
        { accountId: (global as any).testAccountCash, debit: 100, credit: 0 },
        { accountId: (global as any).testAccountSales, debit: 0, credit: 100 },
      ],
    }

    const entry = await createJournalEntry(payload as any)
    expect(entry).toHaveProperty('id')
    expect(entry.lines.length).toBe(2)
  })

  it('should reject unbalanced entry', async () => {
    const payload = {
      createdBy: (global as any).testUserId,
      description: 'Test unbalanced entry',
      lines: [
        { accountId: (global as any).testAccountCash, debit: 50, credit: 0 },
        { accountId: (global as any).testAccountSales, debit: 0, credit: 100 },
      ],
    }

    await expect(createJournalEntry(payload as any)).rejects.toThrow(AccountingError)
  })

  afterAll(async () => {
    // cleanup created test entries (by description)
    await (prisma as any).journalLine.deleteMany({ where: { journalEntry: { description: { contains: 'Test ' } } } })
    await (prisma as any).journalEntry.deleteMany({ where: { description: { contains: 'Test ' } } })
  })
})
