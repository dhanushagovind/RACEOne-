'use client'

import Button from '@/components/ui/Button'
import { CouponCode } from '@/components/ui/CouponCode'
import { Modal } from '@/components/ui/Modal'

interface DistributeCouponModalProps {
  isOpen: boolean
  couponCode: string
  onClose: () => void
  onSendEmail: () => void
  isSendingEmail?: boolean
}

export function DistributeCouponModal({
  isOpen,
  couponCode,
  onClose,
  onSendEmail,
  isSendingEmail = false,
}: DistributeCouponModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Coupon Distributed"
      showHeaderBorder={false}
    >
      <div className="space-y-4">
        <p className="text-gray-600">Coupon distributed successfully. You can now email it to the student.</p>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Coupon Code</p>
          <CouponCode code={couponCode} className="text-base" />
        </div>
        <div className="flex justify-end">
          <Button onClick={onSendEmail} isLoading={isSendingEmail}>
            Send Email
          </Button>
        </div>
      </div>
    </Modal>
  )
}
