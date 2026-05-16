'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2Icon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import api from '@/lib/axios'
import { formatDate } from '@/lib/date-utils'

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  bookingId: string
  roomTypeName: string
  checkIn: string
  checkOut: string
  nights: number
  totalAmount: number
}

export default function MockPaymentDialog({
  open,
  onOpenChange,
  bookingId,
  roomTypeName,
  checkIn,
  checkOut,
  nights,
  totalAmount,
}: Props) {
  const router = useRouter()
  const [processing, setProcessing] = useState(false)

  const handleSimulate = async (paymentStatus: 'SUCCESS' | 'FAILURE') => {
    setProcessing(true)
    try {
      await api.post(`/bookings/${bookingId}/verify-payment`, { paymentStatus })
      if (paymentStatus === 'SUCCESS') {
        toast.success('Booking confirmed! Redirecting to My Trips…')
        onOpenChange(false)
        router.push('/my-trips')
      } else {
        toast.error('Payment failed. Your booking has been cancelled.')
        onOpenChange(false)
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm" showCloseButton={!processing}>
        <DialogHeader>
          <DialogTitle>Complete Your Booking</DialogTitle>
        </DialogHeader>

        {/* Booking summary */}
        <div className="divide-y divide-border rounded-md border border-border text-xs">
          <div className="flex justify-between px-3 py-2">
            <span className="text-muted-foreground">Room</span>
            <span className="font-medium text-foreground">{roomTypeName}</span>
          </div>
          <div className="flex justify-between px-3 py-2">
            <span className="text-muted-foreground">Check-in</span>
            <span className="font-medium text-foreground">{formatDate(checkIn)}</span>
          </div>
          <div className="flex justify-between px-3 py-2">
            <span className="text-muted-foreground">Check-out</span>
            <span className="font-medium text-foreground">{formatDate(checkOut)}</span>
          </div>
          <div className="flex justify-between px-3 py-2">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-medium text-foreground">
              {nights} night{nights > 1 ? 's' : ''}
            </span>
          </div>
          <div className="flex justify-between bg-muted/50 px-3 py-2.5">
            <span className="font-semibold text-foreground">Total Amount</span>
            <span className="font-bold text-foreground">
              ₹{Number(totalAmount).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Demo mode: no real payment is processed. Choose a simulation outcome below.
        </p>

        <DialogFooter className="gap-2" showCloseButton={false}>
          <Button
            variant="destructive"
            size="sm"
            className="flex-1"
            disabled={processing}
            onClick={() => handleSimulate('FAILURE')}
          >
            {processing ? <Loader2Icon className="size-3.5 animate-spin" /> : 'Simulate Failure'}
          </Button>
          <Button
            size="sm"
            className="flex-1"
            disabled={processing}
            onClick={() => handleSimulate('SUCCESS')}
          >
            {processing ? <Loader2Icon className="size-3.5 animate-spin" /> : 'Simulate Success'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
