import Stripe from 'stripe'
import { NextRequest } from 'next/server'
import db from '@/utils/db'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const session_id = searchParams.get('session_id')

  if (!session_id) {
    return Response.json({ error: 'Missing session_id' }, { status: 400 })
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id)

    const orderId = session.metadata?.orderId
    const cartId = session.metadata?.cartId

    if (orderId && cartId && session.payment_status === 'paid') {
      await db.order.update({
        where: { id: orderId },
        data: { isPaid: true },
      })

      await db.cart.delete({ where: { id: cartId } })
    }
  } catch (err) {
    console.log(err)
    return Response.json(
      { error: 'Stripe session retrieval failed' },
      { status: 500 }
    )
  }

  return Response.redirect('/orders')
}
