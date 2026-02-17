'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Mic, MicOff, Calendar, Clock, User, Phone, 
  Instagram, MessageCircle, DollarSign, Cake, FileText
} from 'lucide-react'
import { 
  DEFAULT_CAKE_SIZES, 
  DEFAULT_CAKE_FLAVORS, 
  DEFAULT_CAKE_PRESETS,
  CakePreset,
  OrderSource,
  Priority
} from '@/lib/types'

interface QuickOrderFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (order: Record<string, unknown>) => void
  cakePresets: CakePreset[]
}

interface SpeechRecognitionEvent {
  results: Array<{ 0: { transcript: string } }>
}

interface SpeechRecognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: (event: SpeechRecognitionEvent) => void
  onend: () => void
  start: () => void
  stop: () => void
}

export default function QuickOrderForm({ isOpen, onClose, onSubmit, cakePresets }: QuickOrderFormProps) {
  const [step, setStep] = useState(1)
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerInstagram: '',
    customerWhatsapp: '',
    cakePresetId: '',
    cakeName: '',
    cakeSize: 'MEDIUM',
    cakeFlavor: 'Chocolate',
    customMessage: '',
    quantity: 1,
    price: 0,
    pickupDate: '',
    pickupTime: '',
    notes: '',
    source: 'WHATSAPP' as OrderSource,
    priority: 'NORMAL' as Priority,
  })

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const win = window as unknown as { 
        SpeechRecognition?: new () => SpeechRecognition
        webkitSpeechRecognition?: new () => SpeechRecognition 
      }
      const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition
      if (SpeechRecognitionAPI) {
        const recognition: SpeechRecognition = new SpeechRecognitionAPI()
        recognition.continuous = false
        recognition.interimResults = true
        recognition.lang = 'en-US'

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const transcriptText = Array.from(event.results)
            .map((result) => result[0].transcript)
            .join('')
          setFormData(prev => ({ ...prev, notes: transcriptText }))
        }

        recognition.onend = () => {
          setIsListening(false)
        }
        recognitionRef.current = recognition
      }
    }
  }, [])

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      recognitionRef.current?.start()
      setIsListening(true)
    }
  }

  const handlePresetSelect = (preset: CakePreset | typeof DEFAULT_CAKE_PRESETS[0]) => {
    setFormData(prev => ({
      ...prev,
      cakePresetId: 'id' in preset ? preset.id : '',
      cakeName: preset.name,
      price: preset.basePrice * (DEFAULT_CAKE_SIZES.find(s => s.value === prev.cakeSize)?.multiplier || 1),
    }))
    setStep(3)
  }

  const handleSizeChange = (size: string) => {
    const multiplier = DEFAULT_CAKE_SIZES.find(s => s.value === size)?.multiplier || 1
    const basePrice = cakePresets.find(p => p.id === formData.cakePresetId)?.basePrice || 
                      DEFAULT_CAKE_PRESETS.find(p => p.name === formData.cakeName)?.basePrice || 0
    setFormData(prev => ({
      ...prev,
      cakeSize: size,
      price: basePrice * multiplier,
    }))
  }

  const handleSubmit = async () => {
    await onSubmit(formData)
    setFormData({
      customerName: '',
      customerPhone: '',
      customerInstagram: '',
      customerWhatsapp: '',
      cakePresetId: '',
      cakeName: '',
      cakeSize: 'MEDIUM',
      cakeFlavor: 'Chocolate',
      customMessage: '',
      quantity: 1,
      price: 0,
      pickupDate: '',
      pickupTime: '',
      notes: '',
      source: 'WHATSAPP',
      priority: 'NORMAL',
    })
    setStep(1)
    onClose()
  }

  const quickDates = [
    { label: 'Today', value: new Date().toISOString().split('T')[0] },
    { label: 'Tomorrow', value: new Date(Date.now() + 86400000).toISOString().split('T')[0] },
    { label: 'Day After', value: new Date(Date.now() + 172800000).toISOString().split('T')[0] },
  ]

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          className="bg-white w-full sm:w-[480px] max-h-[90vh] rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="bg-gradient-to-r from-pink-500 to-orange-400 p-4 flex justify-between items-center">
            <h2 className="text-white font-bold text-lg">Quick Order</h2>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <X size={24} />
            </button>
          </div>

          <div className="p-4 overflow-y-auto max-h-[calc(90vh-60px)]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <p className="text-gray-600 text-sm mb-4">Choose cake type (tap to select)</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(cakePresets.length > 0 ? cakePresets : DEFAULT_CAKE_PRESETS).map((preset) => (
                      <motion.button
                        key={'id' in preset ? preset.id : preset.name}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handlePresetSelect(preset)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          formData.cakeName === preset.name
                            ? 'border-pink-500 bg-pink-50'
                            : 'border-gray-200 hover:border-pink-300'
                        }`}
                      >
                        <Cake className="w-6 h-6 text-pink-500 mb-2" />
                        <p className="font-semibold text-gray-800">{preset.name}</p>
                        <p className="text-sm text-gray-500">From ₹{preset.basePrice}</p>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <p className="text-gray-600 text-sm">Customer details</p>
                  
                  <div className="flex gap-2">
                    {(['WHATSAPP', 'INSTAGRAM', 'PHONE'] as OrderSource[]).map((src) => (
                      <button
                        key={src}
                        onClick={() => setFormData(prev => ({ ...prev, source: src }))}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                          formData.source === src
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {src === 'WHATSAPP' && <MessageCircle className="w-4 h-4 inline mr-1" />}
                        {src === 'INSTAGRAM' && <Instagram className="w-4 h-4 inline mr-1" />}
                        {src === 'PHONE' && <Phone className="w-4 h-4 inline mr-1" />}
                        {src}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Customer name"
                        value={formData.customerName}
                        onChange={e => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>

                    {formData.source === 'WHATSAPP' && (
                      <div className="relative">
                        <MessageCircle className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="WhatsApp number"
                          value={formData.customerWhatsapp}
                          onChange={e => setFormData(prev => ({ ...prev, customerWhatsapp: e.target.value }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                      </div>
                    )}

                    {formData.source === 'INSTAGRAM' && (
                      <div className="relative">
                        <Instagram className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Instagram handle"
                          value={formData.customerInstagram}
                          onChange={e => setFormData(prev => ({ ...prev, customerInstagram: e.target.value }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                      </div>
                    )}

                    {formData.source === 'PHONE' && (
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Phone number"
                          value={formData.customerPhone}
                          onChange={e => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 py-3 bg-gray-100 rounded-xl font-medium text-gray-600"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      disabled={!formData.customerName}
                      className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-xl font-medium disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <p className="text-gray-600 text-sm">Size & Flavor</p>

                  <div className="grid grid-cols-2 gap-2">
                    {DEFAULT_CAKE_SIZES.map((size) => (
                      <button
                        key={size.value}
                        onClick={() => handleSizeChange(size.value)}
                        className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                          formData.cakeSize === size.value
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {DEFAULT_CAKE_FLAVORS.slice(0, 6).map((flavor) => (
                      <button
                        key={flavor}
                        onClick={() => setFormData(prev => ({ ...prev, cakeFlavor: flavor }))}
                        className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                          formData.cakeFlavor === flavor
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {flavor}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      placeholder="Price"
                      value={formData.price || ''}
                      onChange={e => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 py-3 bg-gray-100 rounded-xl font-medium text-gray-600"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(4)}
                      className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-xl font-medium"
                    >
                      Next
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <p className="text-gray-600 text-sm">Pickup Date & Time</p>

                  <div className="flex gap-2">
                    {quickDates.map((qd) => (
                      <button
                        key={qd.label}
                        onClick={() => setFormData(prev => ({ ...prev, pickupDate: qd.value }))}
                        className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                          formData.pickupDate === qd.value
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {qd.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      value={formData.pickupDate}
                      onChange={e => setFormData(prev => ({ ...prev, pickupDate: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>

                  <div className="relative">
                    <Clock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="time"
                      value={formData.pickupTime}
                      onChange={e => setFormData(prev => ({ ...prev, pickupTime: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>

                  <div className="relative">
                    <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <textarea
                      placeholder="Notes (e.g., 'No nuts', 'Birthday message: Happy 30th!')"
                      value={formData.notes}
                      onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent min-h-[80px]"
                    />
                    <button
                      onClick={toggleVoice}
                      className={`absolute right-3 top-3 p-1 rounded-full ${
                        isListening ? 'bg-red-500 text-white' : 'text-gray-400 hover:text-pink-500'
                      }`}
                    >
                      {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="flex gap-2">
                    {(['LOW', 'NORMAL', 'HIGH', 'URGENT'] as Priority[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => setFormData(prev => ({ ...prev, priority: p }))}
                        className={`flex-1 py-2 px-2 rounded-xl text-xs font-medium transition-all ${
                          formData.priority === p
                            ? p === 'URGENT' ? 'bg-red-500 text-white' : 
                              p === 'HIGH' ? 'bg-orange-500 text-white' :
                              p === 'LOW' ? 'bg-gray-500 text-white' : 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <div className="bg-gradient-to-r from-pink-50 to-orange-50 rounded-xl p-4 mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-700">{formData.cakeName}</span>
                      <span className="font-bold text-lg text-pink-600">₹{formData.price}</span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {formData.cakeSize} • {formData.cakeFlavor} • {formData.quantity}x
                    </p>
                    <p className="text-sm text-gray-500">
                      {formData.pickupDate} {formData.pickupTime && `at ${formData.pickupTime}`}
                    </p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setStep(3)}
                      className="flex-1 py-3 bg-gray-100 rounded-xl font-medium text-gray-600"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={!formData.pickupDate || !formData.customerName}
                      className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-xl font-bold disabled:opacity-50"
                    >
                      Create Order
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}