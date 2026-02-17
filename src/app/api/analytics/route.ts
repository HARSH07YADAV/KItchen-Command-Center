import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: { customer: true },
    })

    const totalRevenue = orders
      .filter(o => o.isPaid)
      .reduce((sum, o) => sum + o.price, 0)

    const pendingRevenue = orders
      .filter(o => !o.isPaid && o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.price, 0)

    const cakeCounts: Record<string, number> = {}
    orders.forEach(order => {
      cakeCounts[order.cakeName] = (cakeCounts[order.cakeName] || 0) + 1
    })

    const popularCakes = Object.entries(cakeCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    const statusCounts: Record<string, number> = {}
    orders.forEach(order => {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayOrders = orders.filter(o => {
      const pickup = new Date(o.pickupDate)
      pickup.setHours(0, 0, 0, 0)
      return pickup.getTime() === today.getTime()
    })

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowOrders = orders.filter(o => {
      const pickup = new Date(o.pickupDate)
      pickup.setHours(0, 0, 0, 0)
      return pickup.getTime() === tomorrow.getTime()
    })

    const thisWeekOrders = orders.filter(o => {
      const pickup = new Date(o.pickupDate)
      const weekStart = new Date(today)
      weekStart.setDate(weekStart.getDate() - weekStart.getDay())
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)
      return pickup >= weekStart && pickup <= weekEnd
    })

    const thisWeekRevenue = thisWeekOrders
      .filter(o => o.isPaid)
      .reduce((sum, o) => sum + o.price, 0)

    const recentCustomers = await prisma.customer.findMany({
      include: { orders: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const topCustomers = Object.entries(
      orders.reduce((acc, o) => {
        acc[o.customerId] = (acc[o.customerId] || 0) + o.price
        return acc
      }, {} as Record<string, number>)
    )
      .map(([id, total]) => {
        const customer = orders.find(o => o.customerId === id)?.customer
        return {
          id,
          name: customer?.name || 'Unknown',
          total,
          orderCount: orders.filter(o => o.customerId === id).length,
        }
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)

    return NextResponse.json({
      totalRevenue,
      pendingRevenue,
      thisWeekRevenue,
      totalOrders: orders.length,
      todayOrders: todayOrders.length,
      tomorrowOrders: tomorrowOrders.length,
      popularCakes,
      statusCounts,
      recentCustomers,
      topCustomers,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}