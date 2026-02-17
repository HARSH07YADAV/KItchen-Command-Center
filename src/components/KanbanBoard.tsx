'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import { Order } from '@/lib/types'
import OrderCard from './OrderCard'

interface KanbanBoardProps {
  orders: Order[]
  onStatusChange: (id: string, status: string) => void
  onPaymentToggle: (id: string, isPaid: boolean) => void
  onDelete: (id: string) => void
  onOrderClick: (order: Order) => void
}

const COLUMNS = [
  { status: 'PENDING', label: 'Pending', color: 'gray' },
  { status: 'CONFIRMED', label: 'Confirmed', color: 'blue' },
  { status: 'BAKING', label: 'Baking', color: 'orange' },
  { status: 'READY', label: 'Ready', color: 'green' },
  { status: 'PICKED_UP', label: 'Picked Up', color: 'purple' },
]

export default function KanbanBoard({ orders, onStatusChange, onPaymentToggle, onDelete, onOrderClick }: KanbanBoardProps) {
  const [draggedOrder, setDraggedOrder] = useState<Order | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent, order: Order) => {
    setDraggedOrder(order)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, status: string) => {
    e.preventDefault()
    setDragOverColumn(status)
  }

  const handleDragLeave = () => {
    setDragOverColumn(null)
  }

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault()
    if (draggedOrder && draggedOrder.status !== status) {
      onStatusChange(draggedOrder.id, status)
    }
    setDraggedOrder(null)
    setDragOverColumn(null)
  }

  const getColumnBg = (status: string, isOver: boolean) => {
    if (isOver) return 'bg-pink-50 border-pink-300'
    switch (status) {
      case 'PENDING': return 'bg-gray-50'
      case 'CONFIRMED': return 'bg-blue-50'
      case 'BAKING': return 'bg-orange-50'
      case 'READY': return 'bg-green-50'
      case 'PICKED_UP': return 'bg-purple-50'
      default: return 'bg-gray-50'
    }
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 px-2">
      {COLUMNS.map((column) => {
        const columnOrders = orders.filter(o => o.status === column.status)
        const isOver = dragOverColumn === column.status

        return (
          <div
            key={column.status}
            className={`flex-shrink-0 w-72 rounded-xl p-3 transition-all ${getColumnBg(column.status, isOver)}`}
            onDragOver={(e) => handleDragOver(e, column.status)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.status)}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${
                  column.status === 'PENDING' ? 'bg-gray-400' :
                  column.status === 'CONFIRMED' ? 'bg-blue-400' :
                  column.status === 'BAKING' ? 'bg-orange-400' :
                  column.status === 'READY' ? 'bg-green-400' :
                  'bg-purple-400'
                }`} />
                <h3 className="font-semibold text-gray-700">{column.label}</h3>
              </div>
              <span className="bg-white px-2 py-0.5 rounded-full text-sm text-gray-500 shadow-sm">
                {columnOrders.length}
              </span>
            </div>

            <div className="space-y-3 min-h-[200px]">
              <AnimatePresence>
                {columnOrders.map((order) => (
                  <motion.div
                    key={order.id}
                    layout
                    draggable
                    onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, order)}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <GripVertical className="absolute left-1 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <OrderCard
                      order={order}
                      onStatusChange={onStatusChange}
                      onPaymentToggle={onPaymentToggle}
                      onDelete={onDelete}
                      onClick={() => onOrderClick(order)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )
      })}
    </div>
  )
}