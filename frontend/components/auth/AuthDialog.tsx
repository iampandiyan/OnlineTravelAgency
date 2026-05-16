'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/AuthContext'
import api from '@/lib/axios'

type Step = 'phone' | 'otp'

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
}

export default function AuthDialog({ open, onOpenChange }: Props) {
  const { login } = useAuth()
  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const reset = () => {
    setStep('phone')
    setPhone('')
    setOtp('')
    setError('')
  }

  const handleOpenChange = (v: boolean) => {
    if (!v) reset()
    onOpenChange(v)
  }

  const sendOtp = async () => {
    if (!/^\+?[1-9]\d{7,14}$/.test(phone.trim())) {
      setError('Enter a valid phone number')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/send-otp', { phone: phone.trim() })
      setStep('otp')
    } catch {
      setError('Failed to send OTP. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      setError('OTP must be 6 digits')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await api.post<{ token: string }>('/auth/verify-otp', {
        phone: phone.trim(),
        otp,
      })
      login(res.data.token)
      handleOpenChange(false)
    } catch {
      setError('Invalid OTP. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle>
            {step === 'phone' ? 'Sign in / Register' : 'Enter OTP'}
          </DialogTitle>
        </DialogHeader>

        {step === 'phone' ? (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">
              Enter your phone number to receive a one-time password.
            </p>
            <Input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendOtp()}
              autoFocus
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <Button onClick={sendOtp} disabled={loading} className="w-full">
              {loading ? 'Sending…' : 'Send OTP'}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">
              OTP sent to <span className="font-medium text-foreground">{phone}</span>.
              Use <span className="font-mono font-medium text-foreground">123456</span> in demo mode.
            </p>
            <Input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && verifyOtp()}
              autoFocus
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <Button onClick={verifyOtp} disabled={loading} className="w-full">
              {loading ? 'Verifying…' : 'Verify & Sign In'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs"
              onClick={() => { setStep('phone'); setError('') }}
            >
              Change phone number
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
