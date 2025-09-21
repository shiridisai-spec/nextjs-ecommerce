'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

export default function ConfirmedPage() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionId) return
    fetch(`/api/confirmed?session_id=${sessionId}`)
      .then(() => {
        setLoading(false)
        router.push('/orders') // redirect after marking order paid
      })
      .catch(() => setLoading(false))
  }, [sessionId, router])

  return <div>{loading ? 'Processing payment...' : 'Payment confirmed!'}</div>
}
