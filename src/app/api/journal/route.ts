import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createJournalEntry } from '@/services/accountingService'

const LineSchema = z.object({
  accountId: z.string().min(1),
  description: z.string().optional(),
  debit: z.number().nonnegative().optional(),
  credit: z.number().nonnegative().optional(),
})

const JournalSchema = z.object({
  date: z.string().optional(),
  description: z.string().optional(),
  createdById: z.string().min(1),
  lines: z.array(LineSchema).min(2),
})

const QuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  search: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parse = JournalSchema.safeParse(body)
    if (!parse.success) {
      return NextResponse.json({ error: 'Validation error', details: parse.error.format() }, { status: 400 })
    }
    // service expects createdBy (user id) key
    const payload = { ...parse.data, createdBy: parse.data.createdById }

    const entry = await createJournalEntry(payload)
    return NextResponse.json({ entry }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const q = Object.fromEntries(url.searchParams.entries())
    const parsed = QuerySchema.safeParse(q)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
    }
    const entries = await (await import('@/services/accountingService')).getJournalEntries(parsed.data)
    return NextResponse.json({ entries })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
