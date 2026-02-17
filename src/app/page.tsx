'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, LayoutGrid, List, BarChart3, Cake, Bell, 
  Search, Sun, Moon, Menu, X, RefreshCw
} from 'lucide-react'
import QuickOrderForm from '@/components/QuickOrderForm'
import OrderCard from '@/components/OrderCard'
import KanbanBoard from '@/components/KanbanBoard'
import AnalyticsDashboard from '@/components/AnalyticsDashboard'
import { Order, CakePreset } from '@/lib/types'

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
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns'

type ViewMode = 'dashboard' | 'kanban' | 'analytics'
type FilterMode = 'all' | 'today' | 'tomorrow' | 'week' | 'unpaid'

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([])
  const [cakePresets, setCakesPresets] = useState<CakePreset[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard')
  const [filterMode, setFilterMode] = useState<FilterMode>('all')
  const [showOrderForm, setShowOrderForm] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      setOrders(data)
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    }
  }, [])

  const fetchCakePresets = useCallback(async () => {
    try {
      const res = await fetch('/api/cake-presets')
      const data = await res.json()
      setCakesPresets(data)
    } catch (error) {
      console.error('Failed to fetch cake presets:', error)
    }
  }, [])

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics')
      const data = await res.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      setIsLoading(true)
      await Promise.all([fetchOrders(), fetchCakePresets(), fetchAnalytics()])
      setIsLoading(false)
    }
    init()
  }, [fetchOrders, fetchCakePresets, fetchAnalytics])

  const handleCreateOrder = async (orderData: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      })
      const newOrder = await res.json()
      setOrders(prev => [...prev, newOrder])
      fetchAnalytics()
    } catch (error) {
      console.error('Failed to create order:', error)
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const updatedOrder = await res.json()
      setOrders(prev => prev.map(o => o.id === id ? updatedOrder : o))
      fetchAnalytics()
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const handlePaymentToggle = async (id: string, isPaid: boolean) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPaid }),
      })
      const updatedOrder = await res.json()
      setOrders(prev => prev.map(o => o.id === id ? updatedOrder : o))
      fetchAnalytics()
    } catch (error) {
      console.error('Failed to update payment:', error)
    }
  }

  const handleDeleteOrder = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return
    try {
      await fetch(`/api/orders/${id}`, { method: 'DELETE' })
      setOrders(prev => prev.filter(o => o.id !== id))
      fetchAnalytics()
    } catch (error) {
      console.error('Failed to delete order:', error)
    }
  }

  const filteredOrders = orders.filter(order => {
    const pickupDate = new Date(order.pickupDate)
    const matchesFilter = 
      filterMode === 'all' ? true :
      filterMode === 'today' ? isToday(pickupDate) :
      filterMode === 'tomorrow' ? isTomorrow(pickupDate) :
      filterMode === 'week' ? isThisWeek(pickupDate) :
      filterMode === 'unpaid' ? !order.isPaid : true

    const matchesSearch = searchQuery === '' || 
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.cakeName.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesFilter && matchesSearch && order.status !== 'CANCELLED' && order.status !== 'PICKED_UP'
  }).sort((a, b) => new Date(a.pickupDate).getTime() - new Date(b.pickupDate).getTime())

  const overdueOrders = orders.filter(o => {
    const isPast = new Date(o.pickupDate) < new Date()
    return isPast && o.status !== 'PICKED_UP' && o.status !== 'CANCELLED'
  })

  const todayOrders = orders.filter(o => isToday(new Date(o.pickupDate)))
  const tomorrowOrders = orders.filter(o => isTomorrow(new Date(o.pickupDate)))

  return (
    <div className={`min-h-screen transition-colors ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <header className={`sticky top-0 z-40 ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-orange-400 rounded-xl flex items-center justify-center">
                <Cake className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Kitchen Command
                </h1>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {todayOrders.length} today • {tomorrowOrders.length} tomorrow
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className={`pl-10 pr-4 py-2 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'} focus:ring-2 focus:ring-pink-500 focus:border-transparent w-48`}
                />
              </div>

              <div className="flex bg-gray-100 rounded-xl p-1">
                {(['dashboard', 'kanban', 'analytics'] as ViewMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      viewMode === mode
                        ? 'bg-white shadow text-pink-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {mode === 'dashboard' && <List className="w-4 h-4 inline mr-1" />}
                    {mode === 'kanban' && <LayoutGrid className="w-4 h-4 inline mr-1" />}
                    {mode === 'analytics' && <BarChart3 className="w-4 h-4 inline mr-1" />}
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-xl ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowOrderForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-xl font-medium shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Quick Order
              </motion.button>
            </div>

            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="md:hidden p-2"
            >
              {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden py-3 space-y-3"
            >
              <input
                type="text"
                placeholder="Search orders..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border bg-gray-50 border-gray-200"
              />
              <div className="flex gap-2">
                {(['dashboard', 'kanban', 'analytics'] as ViewMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => { setViewMode(mode); setShowMobileMenu(false) }}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium ${
                      viewMode === mode ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
              <button
                onClick={() => { setShowOrderForm(true); setShowMobileMenu(false) }}
                className="w-full py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-xl font-medium"
              >
                + Quick Order
              </button>
            </motion.div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {overdueOrders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4"
          >
            <div className="flex items-center gap-2 text-red-600">
              <Bell className="w-5 h-5" />
              <span className="font-medium">{overdueOrders.length} overdue order(s)!</span>
            </div>
          </motion.div>
        )}

        {viewMode === 'dashboard' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {(['all', 'today', 'tomorrow', 'week', 'unpaid'] as FilterMode[]).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setFilterMode(filter)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      filterMode === filter
                        ? 'bg-pink-500 text-white shadow'
                        : darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
              <button
                onClick={() => { fetchOrders(); fetchAnalytics() }}
                className="p-2 rounded-xl bg-white hover:bg-gray-100"
              >
                <RefreshCw className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Cake className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No orders found</p>
                <button
                  onClick={() => setShowOrderForm(true)}
                  className="mt-4 px-4 py-2 bg-pink-500 text-white rounded-xl"
                >
                  Create your first order
                </button>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence>
                  {filteredOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onStatusChange={handleStatusChange}
                      onPaymentToggle={handlePaymentToggle}
                      onDelete={handleDeleteOrder}
                      onClick={() => setSelectedOrder(order)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {viewMode === 'kanban' && (
          <KanbanBoard
            orders={orders}
            onStatusChange={handleStatusChange}
            onPaymentToggle={handlePaymentToggle}
            onDelete={handleDeleteOrder}
            onOrderClick={(order) => setSelectedOrder(order)}
          />
        )}

        {viewMode === 'analytics' && analytics && (
          <AnalyticsDashboard data={analytics} />
        )}
      </main>

      <QuickOrderForm
        isOpen={showOrderForm}
        onClose={() => setShowOrderForm(false)}
        onSubmit={handleCreateOrder}
        cakePresets={cakePresets}
      />

      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{selectedOrder.cakeName}</h2>
                  <p className="text-gray-500">{selectedOrder.cakeSize} • {selectedOrder.cakeFlavor}</p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="font-medium">{selectedOrder.customer.name}</p>
                  {selectedOrder.customer.phone && <p className="text-sm text-gray-600">{selectedOrder.customer.phone}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-sm text-gray-500">Pickup</p>
                    <p className="font-medium">{format(new Date(selectedOrder.pickupDate), 'MMM d, yyyy')}</p>
                    {selectedOrder.pickupTime && <p className="text-sm text-gray-600">{selectedOrder.pickupTime}</p>}
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-bold text-lg text-pink-600">₹{selectedOrder.price}</p>
                    <p className={`text-sm ${selectedOrder.isPaid ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedOrder.isPaid ? 'Paid' : 'Unpaid'}
                    </p>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div className="bg-yellow-50 rounded-xl p-3">
                    <p className="text-sm text-gray-500">Notes</p>
                    <p className="text-gray-700">{selectedOrder.notes}</p>
                  </div>
                )}

                {selectedOrder.customMessage && (
                  <div className="bg-pink-50 rounded-xl p-3">
                    <p className="text-sm text-gray-500">Cake Message</p>
                    <p className="text-gray-700 font-medium">{selectedOrder.customMessage}</p>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => { handlePaymentToggle(selectedOrder.id, !selectedOrder.isPaid); setSelectedOrder(null) }}
                    className={`flex-1 py-2 rounded-xl font-medium ${
                      selectedOrder.isPaid ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                    }`}
                  >
                    {selectedOrder.isPaid ? 'Mark Unpaid' : 'Mark Paid'}
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="flex-1 py-2 bg-gray-100 rounded-xl font-medium text-gray-600"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setShowOrderForm(true)}
        className="fixed bottom-6 right-6 md:hidden w-14 h-14 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full shadow-lg flex items-center justify-center"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>
    </div>
  )
}