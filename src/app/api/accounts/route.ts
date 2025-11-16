import { NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../lib/authOptions'

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({ orderBy: { code: 'asc' } })
    return NextResponse.json({ accounts })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    // Require authenticated user with ADMIN role to create accounts
    const session = await getServerSession(authOptions)
    if (!session || !session.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const body = await req.json()
    const { code, name, type, isActive } = body
    if (!code || !name || !type) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const exists = await prisma.account.findUnique({ where: { code } })
    if (exists) return NextResponse.json({ error: 'Account code already exists' }, { status: 400 })
    const created = await prisma.account.create({ data: { code, name, type, isActive: isActive ?? true } })
    return NextResponse.json({ account: created }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 })
  }
}
