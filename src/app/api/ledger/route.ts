import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getLedgerForAccount } from '@/services/accountingService'

const Query = z.object({
  accountId: z.string().min(1),
  from: z.string().optional(),
  to: z.string().optional(),
})

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const q = Object.fromEntries(url.searchParams.entries())
    const parsed = Query.safeParse(q)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid query' }, { status: 400 })

    const { accountId, from, to } = parsed.data
    const ledger = await getLedgerForAccount(accountId, from, to)
    return NextResponse.json({ ledger })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
