import { NextRequest, NextResponse } from 'next/server'

export async function GET(_request: NextRequest) {
  try {
    // TODO: Obtener transacciones de la base de datos
  const transactions: Array<Record<string, unknown>> = []
    return NextResponse.json(transactions)
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al obtener transacciones' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    // TODO: Guardar transacción en la base de datos
    return NextResponse.json(
      { message: 'Transacción guardada', payload: data },
      { status: 201 }
    )
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al guardar transacción' },
      { status: 500 }
    )
  }
}
