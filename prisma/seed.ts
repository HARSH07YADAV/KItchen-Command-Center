import { PrismaClient } from '@prisma/client'
import { addDays, setHours, setMinutes } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
  await prisma.order.deleteMany()
  await prisma.cakePreset.deleteMany()
  await prisma.customer.deleteMany()

  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        name: 'Priya Sharma',
        phone: '+91 98765 43210',
        whatsapp: '+91 98765 43210',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Rahul Mehta',
        phone: '+91 98765 43211',
        instagram: '@rahul.mehta',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Anjali Patel',
        phone: '+91 98765 43212',
        whatsapp: '+91 98765 43212',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Vikram Singh',
        phone: '+91 98765 43213',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Sneha Gupta',
        phone: '+91 98765 43214',
        instagram: '@sneha.cakes',
      },
    }),
  ])

  const cakePresets = await Promise.all([
    prisma.cakePreset.create({
      data: {
        name: 'Birthday Cake',
        description: 'Classic birthday cake with custom design',
        basePrice: 800,
        sizes: 'SMALL,MEDIUM,LARGE,XL',
        flavors: 'Chocolate,Vanilla,Red Velvet,Black Forest,Butterscotch',
      },
    }),
    prisma.cakePreset.create({
      data: {
        name: 'Wedding Cake',
        description: 'Multi-tier elegant wedding cake',
        basePrice: 3000,
        sizes: 'MEDIUM,LARGE,XL',
        flavors: 'Vanilla,Red Velvet,Chocolate',
      },
    }),
    prisma.cakePreset.create({
      data: {
        name: 'Cupcakes',
        description: '12 decorated cupcakes',
        basePrice: 600,
        sizes: 'SMALL',
        flavors: 'Chocolate,Vanilla,Red Velvet',
      },
    }),
    prisma.cakePreset.create({
      data: {
        name: 'Photo Cake',
        description: 'Cake with edible photo print',
        basePrice: 1500,
        sizes: 'MEDIUM,LARGE',
        flavors: 'Vanilla,Chocolate',
      },
    }),
    prisma.cakePreset.create({
      data: {
        name: 'Designer Cake',
        description: 'Custom 3D sculpted cake',
        basePrice: 2500,
        sizes: 'MEDIUM,LARGE,XL',
        flavors: 'Chocolate,Vanilla,Red Velvet',
      },
    }),
  ])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const orders = [
    {
      customerId: customers[0].id,
      cakePresetId: cakePresets[0].id,
      cakeName: 'Birthday Cake',
      cakeSize: 'MEDIUM',
      cakeFlavor: 'Chocolate',
      customMessage: 'Happy 25th Birthday Rahul!',
      quantity: 1,
      price: 1200,
      isPaid: true,
      status: 'CONFIRMED',
      priority: 'HIGH',
      pickupDate: today,
      pickupTime: '14:00',
      notes: 'No nuts please - allergic',
      source: 'WHATSAPP',
    },
    {
      customerId: customers[1].id,
      cakePresetId: cakePresets[3].id,
      cakeName: 'Photo Cake',
      cakeSize: 'LARGE',
      cakeFlavor: 'Vanilla',
      customMessage: 'Happy Anniversary Mom & Dad',
      quantity: 1,
      price: 2500,
      isPaid: false,
      status: 'PENDING',
      priority: 'URGENT',
      pickupDate: today,
      pickupTime: '10:00',
      notes: 'Photo sent on WhatsApp',
      source: 'INSTAGRAM',
    },
    {
      customerId: customers[2].id,
      cakePresetId: cakePresets[2].id,
      cakeName: 'Cupcakes',
      cakeSize: 'SMALL',
      cakeFlavor: 'Red Velvet',
      quantity: 2,
      price: 1200,
      isPaid: true,
      status: 'BAKING',
      priority: 'NORMAL',
      pickupDate: addDays(today, 1),
      pickupTime: '16:00',
      source: 'WHATSAPP',
    },
    {
      customerId: customers[3].id,
      cakePresetId: cakePresets[4].id,
      cakeName: 'Designer Cake',
      cakeSize: 'LARGE',
      cakeFlavor: 'Chocolate',
      customMessage: 'Spider-Man Theme',
      quantity: 1,
      price: 4000,
      isPaid: false,
      status: 'PENDING',
      priority: 'NORMAL',
      pickupDate: addDays(today, 2),
      pickupTime: '11:00',
      notes: "Kid's 6th birthday - spiderman colors red and blue",
      source: 'PHONE',
    },
    {
      customerId: customers[4].id,
      cakePresetId: cakePresets[0].id,
      cakeName: 'Birthday Cake',
      cakeSize: 'XL',
      cakeFlavor: 'Black Forest',
      customMessage: 'Happy Retirement Dad!',
      quantity: 1,
      price: 2000,
      isPaid: true,
      status: 'READY',
      priority: 'HIGH',
      pickupDate: today,
      pickupTime: '18:00',
      source: 'WHATSAPP',
    },
    {
      customerId: customers[0].id,
      cakePresetId: cakePresets[1].id,
      cakeName: 'Wedding Cake',
      cakeSize: 'XL',
      cakeFlavor: 'Vanilla',
      customMessage: 'A & P Forever',
      quantity: 1,
      price: 6000,
      isPaid: false,
      status: 'CONFIRMED',
      priority: 'URGENT',
      pickupDate: addDays(today, 5),
      pickupTime: '09:00',
      notes: '3-tier with fresh flowers, white and pink theme',
      source: 'WALK_IN',
    },
    {
      customerId: customers[1].id,
      cakePresetId: cakePresets[0].id,
      cakeName: 'Birthday Cake',
      cakeSize: 'SMALL',
      cakeFlavor: 'Butterscotch',
      customMessage: 'Get Well Soon!',
      quantity: 1,
      price: 800,
      isPaid: true,
      status: 'PICKED_UP',
      priority: 'LOW',
      pickupDate: addDays(today, -1),
      pickupTime: '15:00',
      source: 'PHONE',
    },
  ]

  for (const order of orders) {
    await prisma.order.create({ data: order as any })
  }

  console.log('✅ Seeded database with sample data')
  console.log(`   - ${customers.length} customers`)
  console.log(`   - ${cakePresets.length} cake presets`)
  console.log(`   - ${orders.length} orders`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })