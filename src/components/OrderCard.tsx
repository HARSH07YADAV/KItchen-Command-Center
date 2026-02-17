'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Phone, Instagram, MessageCircle, Check, 
  MoreVertical, Calendar, AlertCircle, DollarSign
} from 'lucide-react'
import { Order, STATUS_CONFIG, PRIORITY_CONFIG, SOURCE_CONFIG } from '@/lib/types'
import { format, isToday, isTomorrow, isPast } from 'date-fns'

interface OrderCardProps {
  order: Order
  onStatusChange: (id: string, status: string) => void
  onPaymentToggle: (id: string, isPaid: boolean) => void
  onDelete: (id: string) => void
  onClick: () => void
}

export default function OrderCard({ order, onStatusChange, onPaymentToggle, onDelete, onClick }: OrderCardProps) {
  const [showMenu, setShowMenu] = useState(false)

  const pickupDate = new Date(order.pickupDate)
  const isDeadlineToday = isToday(pickupDate)
  const isDeadlineTomorrow = isTomorrow(pickupDate)
  const isOverdue = isPast(pickupDate) && order.status !== 'PICKED_UP' && order.status !== 'CANCELLED'

  const getDeadlineColor = () => {
    if (isOverdue) return 'bg-red-500'
    if (isDeadlineToday) return 'bg-orange-500'
    if (isDeadlineTomorrow) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getDeadlineBg = () => {
    if (isOverdue) return 'bg-red-50 border-red-200'
    if (isDeadlineToday) return 'bg-orange-50 border-orange-200'
    if (isDeadlineTomorrow) return 'bg-yellow-50 border-yellow-200'
    return 'bg-white border-gray-200'
  }

  const statusConfig = STATUS_CONFIG[order.status]
  const priorityConfig = PRIORITY_CONFIG[order.priority]
  const sourceConfig = SOURCE_CONFIG[order.source]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.01 }}
      className={`relative rounded-xl border-2 p-4 cursor-pointer transition-all ${getDeadlineBg()}`}
      onClick={onClick}
    >
      <div className="absolute top-0 left-0 w-2 h-full rounded-l-xl">
        <div className={`w-full h-full rounded-l-xl ${getDeadlineColor()}`} />
      </div>

      <div className="flex justify-between items-start mb-3 pl-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityConfig.bg} ${priorityConfig.color}`}>
              {priorityConfig.label}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
              {statusConfig.label}
            </span>
          </div>
          <h3 className="font-bold text-gray-800">{order.cakeName}</h3>
          <p className="text-sm text-gray-500">{order.cakeSize} • {order.cakeFlavor}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-pink-600">₹{order.price}</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <MoreVertical className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {showMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute right-4 top-12 bg-white rounded-lg shadow-lg border p-2 z-10"
          onClick={e => e.stopPropagation()}
        >
          <div className="space-y-1">
            {(['CONFIRMED', 'BAKING', 'READY', 'PICKED_UP', 'CANCELLED'] as const).map((status) => (
              <button
                key={status}
                onClick={() => {
                  onStatusChange(order.id, status)
                  setShowMenu(false)
                }}
                className={`w-full text-left px-3 py-1.5 text-sm rounded hover:bg-gray-100 ${order.status === status ? 'bg-pink-50 text-pink-600' : ''}`}
              >
                {STATUS_CONFIG[status].label}
              </button>
            ))}
            <hr className="my-1" />
            <button
              onClick={() => {
                onDelete(order.id)
                setShowMenu(false)
              }}
              className="w-full text-left px-3 py-1.5 text-sm rounded text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        </motion.div>
      )}

      <div className="pl-2 space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-gray-600">
            <Calendar className="w-4 h-4" />
            <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
              {format(pickupDate, 'MMM d')}
              {order.pickupTime && ` at ${order.pickupTime}`}
            </span>
            {isOverdue && <AlertCircle className="w-4 h-4 text-red-500 ml-1" />}
          </div>
          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">
            {sourceConfig.icon} {sourceConfig.label}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            {order.customer.phone && <Phone className="w-4 h-4" />}
            {order.customer.instagram && <Instagram className="w-4 h-4" />}
            {order.customer.whatsapp && <MessageCircle className="w-4 h-4" />}
            <span className="text-sm">{order.customer.name}</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation()
              onPaymentToggle(order.id, !order.isPaid)
            }}
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition-all ${
              order.isPaid
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-600 hover:bg-green-50'
            }`}
          >
            {order.isPaid ? (
              <>
                <Check className="w-4 h-4" />
                Paid
              </>
            ) : (
              <>
                <DollarSign className="w-4 h-4" />
                Unpaid
              </>
            )}
          </button>
        </div>

        {order.notes && (
          <p className="text-xs text-gray-500 bg-gray-50 rounded p-2 mt-2">
            📝 {order.notes}
          </p>
        )}
      </div>
    </motion.div>
  )
}