import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const presets = await prisma.cakePreset.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(presets)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch cake presets' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const preset = await prisma.cakePreset.create({
      data: {
        name: body.name,
        description: body.description,
        basePrice: parseFloat(body.basePrice),
        sizes: body.sizes,
        flavors: body.flavors,
      },
    })
    return NextResponse.json(preset, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create cake preset' }, { status: 500 })
  }
}