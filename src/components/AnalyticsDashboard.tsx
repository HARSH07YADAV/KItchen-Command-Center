'use client'

import { motion } from 'framer-motion'
import { 
  DollarSign, TrendingUp, Calendar, Users, Cake, Clock
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

interface AnalyticsData {
  totalRevenue: number
  pendingRevenue: number
  thisWeekRevenue: number
  totalOrders: number
  todayOrders: number
  tomorrowOrders: number
  popularCakes: { name: string; count: number }[]
  statusCounts: Record<string, number>
  recentCustomers: { id: string; name: string }[]
  topCustomers: { id: string; name: string; total: number; orderCount: number }[]
}

interface AnalyticsDashboardProps {
  data: AnalyticsData
}

const COLORS = ['#EC4899', '#F97316', '#8B5CF6', '#10B981', '#3B82F6']

export default function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const statusData = Object.entries(data.statusCounts).map(([name, value]) => ({
    name: name.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
    value,
  }))

  const revenueCardClass = "bg-white rounded-xl p-4 shadow-sm border border-gray-100"
  const statCardClass = "bg-gradient-to-br from-pink-50 to-orange-50 rounded-xl p-4 border border-pink-100"

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={statCardClass}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Today</p>
              <p className="text-2xl font-bold text-pink-600">{data.todayOrders}</p>
              <p className="text-xs text-gray-400">orders</p>
            </div>
            <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
              <Calendar className="w-5 h-5 text-pink-500" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={statCardClass}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tomorrow</p>
              <p className="text-2xl font-bold text-orange-600">{data.tomorrowOrders}</p>
              <p className="text-xs text-gray-400">orders</p>
            </div>
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-500" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={statCardClass}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">This Week</p>
              <p className="text-2xl font-bold text-green-600">₹{data.thisWeekRevenue.toLocaleString()}</p>
              <p className="text-xs text-gray-400">revenue</p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={statCardClass}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold text-purple-600">{data.totalOrders}</p>
              <p className="text-xs text-gray-400">all time</p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Cake className="w-5 h-5 text-purple-500" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={revenueCardClass}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700">Revenue Summary</h3>
            <DollarSign className="w-5 h-5 text-green-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-sm text-gray-500">Collected</p>
              <p className="text-xl font-bold text-green-600">₹{data.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-xl font-bold text-red-600">₹{data.pendingRevenue.toLocaleString()}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className={revenueCardClass}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700">Order Status</h3>
          </div>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className={revenueCardClass}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700">Popular Cakes</h3>
            <Cake className="w-5 h-5 text-pink-500" />
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.popularCakes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#EC4899" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className={revenueCardClass}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700">Top Customers</h3>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <div className="space-y-3">
            {data.topCustomers.slice(0, 5).map((customer, index) => (
              <div key={customer.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-2">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-orange-400' :
                    'bg-gray-300'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{customer.name}</p>
                    <p className="text-xs text-gray-500">{customer.orderCount} orders</p>
                  </div>
                </div>
                <span className="font-semibold text-pink-600">₹{customer.total.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}