import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/prisma'

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const entry = await prisma.journalEntry.findUnique({ where: { id }, include: { lines: true } })
    if (!entry) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (entry.posted) return NextResponse.json({ error: 'Already posted' }, { status: 400 })

    const updated = await prisma.journalEntry.update({ where: { id }, data: { posted: true } })
    return NextResponse.json({ entry: updated })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
