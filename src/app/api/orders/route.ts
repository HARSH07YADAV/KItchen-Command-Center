import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        cakePreset: true,
      },
      orderBy: {
        pickupDate: 'asc',
      },
    })
    return NextResponse.json(orders)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      customerName,
      customerPhone,
      customerInstagram,
      customerWhatsapp,
      cakePresetId,
      cakeName,
      cakeSize,
      cakeFlavor,
      customMessage,
      quantity,
      price,
      pickupDate,
      pickupTime,
      notes,
      source,
      priority,
    } = body

    let customer = await prisma.customer.findFirst({
      where: {
        OR: [
          { phone: customerPhone },
          { instagram: customerInstagram },
          { whatsapp: customerWhatsapp },
        ],
      },
    })

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          name: customerName,
          phone: customerPhone,
          instagram: customerInstagram,
          whatsapp: customerWhatsapp,
        },
      })
    }

    const order = await prisma.order.create({
      data: {
        customerId: customer.id,
        cakePresetId,
        cakeName,
        cakeSize,
        cakeFlavor,
        customMessage,
        quantity: quantity || 1,
        price: parseFloat(price),
        pickupDate: new Date(pickupDate),
        pickupTime,
        notes,
        source: source || 'WHATSAPP',
        priority: priority || 'NORMAL',
        status: 'PENDING',
      },
      include: {
        customer: true,
        cakePreset: true,
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}