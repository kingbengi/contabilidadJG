// Archivo de seed para datos iniciales
// Usar: npx ts-node prisma/seed.ts

require('dotenv').config({ path: '.env' })
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Creando datos iniciales...')

  // Crear usuario admin (contraseña desde ENV o por defecto 'admin123')
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
  const adminHash = await bcrypt.hash(adminPassword, 10)

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Administrador',
      password: adminHash,
      role: 'admin',
    },
  })

  console.log('✅ Usuario admin creado:', admin.email)

  // Crear usuario manager
  const managerPassword = process.env.MANAGER_PASSWORD || 'manager123'
  const managerHash = await bcrypt.hash(managerPassword, 10)

  const manager = await prisma.user.create({
    data: {
      email: 'manager@example.com',
      name: 'Gerente de Ventas',
      password: managerHash,
      role: 'manager',
    },
  })

  console.log('✅ Usuario manager creado:', manager.email)

  // Crear algunas transacciones de ejemplo
  const transaction1 = await prisma.transaction.create({
    data: {
      concept: 'Venta de cilindros 15kg',
      quantity: 50,
      unitPrice: 15000,
      totalAmount: 750000,
      transactionType: 'venta',
      category: 'Ventas',
      client: 'Cliente ABC SPA',
      reference: 'DOC-001',
      createdBy: admin.id,
    },
  })

  console.log('✅ Transacción creada:', transaction1.concept)

  // Crear balance diario
  await prisma.dailyBalance.create({
    data: {
      date: new Date(),
      opening: 0,
      inflow: 750000,
      outflow: 0,
      closing: 750000,
    },
  })

  console.log('✅ Balance diario creado')

  // Seed basic chart of accounts
  const accounts = [
    { code: '1000', name: 'Cash', type: 'Asset' },
    { code: '1100', name: 'Accounts Receivable', type: 'Asset' },
    { code: '2000', name: 'Accounts Payable', type: 'Liability' },
    { code: '3000', name: 'Equity', type: 'Equity' },
    { code: '4000', name: 'Sales', type: 'Revenue' },
    { code: '5000', name: 'Cost of Goods Sold', type: 'Expense' },
  ]

  for (const a of accounts) {
    const exists = await prisma.account.findUnique({ where: { code: a.code } })
    if (!exists) {
      await prisma.account.create({ data: a })
    }
  }

  console.log('✅ Chart of accounts seeded')

  console.log('\n✨ Datos iniciales creados correctamente')
}

main()
  .catch((e) => {
    console.error('❌ Error al crear datos iniciales:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
