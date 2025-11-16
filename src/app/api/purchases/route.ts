import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '../../../lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../lib/authOptions'

const PurchaseSchema = z.object({
  date: z.string().optional(),
  supplier: z.string().min(1),
  invoiceNumber: z.string().optional(),
  description: z.string().optional(),
  qty5kg: z.number().min(0).default(0),
  qty11kg: z.number().min(0).default(0),
  qty15kg: z.number().min(0).default(0),
  qty45kg: z.number().min(0).default(0),
  price5kg: z.number().min(0).default(0),
  price11kg: z.number().min(0).default(0),
  price15kg: z.number().min(0).default(0),
  price45kg: z.number().min(0).default(0),
  paymentMethod: z.enum(['CONTADO', 'CREDITO']).optional(),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
})

const QuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  supplier: z.string().optional(),
  status: z.string().optional(),
})

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const q = Object.fromEntries(url.searchParams.entries())
    const parsed = QuerySchema.safeParse(q)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
    }

    const where: any = {}
    if (parsed.data.from || parsed.data.to) {
      where.date = {}
      if (parsed.data.from) where.date.gte = new Date(parsed.data.from)
      if (parsed.data.to) where.date.lte = new Date(parsed.data.to)
    }
    if (parsed.data.supplier) {
      where.supplier = { contains: parsed.data.supplier, mode: 'insensitive' }
    }
    if (parsed.data.status) {
      where.status = parsed.data.status
    }

    const purchases = await prisma.purchase.findMany({
      where,
      orderBy: { date: 'desc' },
      include: { createdBy: { select: { name: true } } }
    })

    return NextResponse.json({ purchases })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const parse = PurchaseSchema.safeParse(body)
    if (!parse.success) {
      return NextResponse.json({ error: 'Validation error', details: parse.error.format() }, { status: 400 })
    }

    // Calcular totales
    const totalQuantity = parse.data.qty5kg + parse.data.qty11kg + parse.data.qty15kg + parse.data.qty45kg
    const totalAmount = (parse.data.qty5kg * parse.data.price5kg) +
                       (parse.data.qty11kg * parse.data.price11kg) +
                       (parse.data.qty15kg * parse.data.price15kg) +
                       (parse.data.qty45kg * parse.data.price45kg)

    const purchase = await prisma.purchase.create({
      data: {
        ...parse.data,
        date: parse.data.date ? new Date(parse.data.date) : new Date(),
        dueDate: parse.data.dueDate ? new Date(parse.data.dueDate) : null,
        totalQuantity,
        totalAmount,
        createdById: session.user.id,
      },
    })

    return NextResponse.json({ purchase }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}