import prisma from '../lib/prisma'

export type JournalLineInput = {
  accountId: string
  description?: string
  debit?: number
  credit?: number
}

export type JournalEntryInput = {
  date?: string | Date
  description?: string
  createdBy: string
  lines: JournalLineInput[]
}

class AccountingError extends Error {}

export async function createJournalEntry(payload: JournalEntryInput) {
  // Basic validation
  if (!payload.lines || payload.lines.length < 2) {
    throw new AccountingError('An entry must have at least two lines')
  }

  // per-line validation
  for (const l of payload.lines) {
    const debit = Number(l.debit || 0)
    const credit = Number(l.credit || 0)
    if (debit < 0 || credit < 0) throw new AccountingError('Debits and credits must be non-negative')
    if (debit === 0 && credit === 0) throw new AccountingError('Each line must have a non-zero debit or credit')
    if (debit > 0 && credit > 0) throw new AccountingError('A line cannot have both debit and credit greater than zero')
  }

  const totalDebit = payload.lines.reduce((s, l) => s + Number(l.debit || 0), 0)
  const totalCredit = payload.lines.reduce((s, l) => s + Number(l.credit || 0), 0)

  if (Math.abs(totalDebit - totalCredit) > 0.000001) {
    throw new AccountingError('Entry is not balanced: debits != credits')
  }

  // Persist: create entry, then create its lines in a transaction
  const entry = await (prisma as any).journalEntry.create({
    data: {
      date: payload.date ? new Date(payload.date) : undefined,
      description: payload.description,
      createdBy: { connect: { id: payload.createdBy } },
    },
  })

  // create lines using createMany for performance (accepts scalar accountId)
  await (prisma as any).journalLine.createMany({
    data: payload.lines.map((l) => ({
      accountId: l.accountId,
      description: l.description,
      debit: l.debit || 0,
      credit: l.credit || 0,
      journalEntryId: entry.id,
    })),
  })

  const created = await (prisma as any).journalEntry.findUnique({ where: { id: entry.id }, include: { lines: true } })
  return created
}

export async function getJournalEntries(opts: { from?: string; to?: string; search?: string } = {}) {
  const where: any = {}
  if (opts.from || opts.to) {
    where.date = {}
    if (opts.from) where.date.gte = new Date(opts.from)
    if (opts.to) where.date.lte = new Date(opts.to)
  }
  if (opts.search) {
    where.description = { contains: opts.search, mode: 'insensitive' }
  }

  const entries = await (prisma as any).journalEntry.findMany({
    where,
    include: { lines: { include: { account: true } }, createdBy: true },
    orderBy: { date: 'desc' },
  })

  // compute totals per entry
  return entries.map((e: any) => {
    const totalDebit = e.lines.reduce((s: number, l: any) => s + Number(l.debit || 0), 0)
    const totalCredit = e.lines.reduce((s: number, l: any) => s + Number(l.credit || 0), 0)
    return { ...e, totalDebit, totalCredit }
  })
}

export async function getLedgerForAccount(accountId: string, from?: string, to?: string) {
  // opening balance: sum of all debits-credits before `from`
  const openingWhere: any = { accountId }
  if (from) openingWhere.journalEntry = { date: { lt: new Date(from) } }

  const openingAgg = await (prisma as any).journalLine.aggregate({
    where: openingWhere,
    _sum: { debit: true, credit: true },
  })

  const openingDebit = Number(openingAgg._sum.debit || 0)
  const openingCredit = Number(openingAgg._sum.credit || 0)
  const openingBalance = openingDebit - openingCredit

  // movements in range
  const where: any = { accountId }
  if (from || to) {
    where.journalEntry = { date: {} }
    if (from) where.journalEntry.date.gte = new Date(from)
    if (to) where.journalEntry.date.lte = new Date(to)
  }

  const lines = await (prisma as any).journalLine.findMany({
    where,
    include: { journalEntry: true },
    orderBy: { createdAt: 'asc' },
  })

  // running balance
  let running = openingBalance
  const movements = lines.map((l: any) => {
    const debit = Number(l.debit || 0)
    const credit = Number(l.credit || 0)
    running = running + debit - credit
    return {
      id: l.id,
      date: l.journalEntry?.date,
      journalEntryId: l.journalEntryId,
      descriptionEntry: l.journalEntry?.description,
      descriptionLine: l.description,
      debit,
      credit,
      runningBalance: running,
    }
  })

  const finalBalance = running
  return { openingBalance, movements, finalBalance }
}

export { AccountingError }
