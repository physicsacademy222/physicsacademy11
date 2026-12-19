/**
 * Physics Academy — Razorpay Webhook Handler (/api/razorpay-webhook)
 *
 * Verifies webhook signatures using RAZORPAY_WEBHOOK_SECRET and validates
 * `payment.captured` and `order.paid` events idempotently against the official package catalogue.
 *
 * Note: Because no external database is used, authoritative purchase recovery queries
 * Razorpay's persistent Orders & Payments API via /api/restore-purchase, and browser
 * persistence uses the HMAC-SHA256 signed HttpOnly `pa_purchases` cookie.
 *
 * Configure in Razorpay Dashboard -> Settings -> Webhooks:
 *   URL: https://www.physicsacademy.online/api/razorpay-webhook
 *   Events: payment.captured, order.paid
 *   Secret: set matching RAZORPAY_WEBHOOK_SECRET in Vercel environment variables.
 */
'use strict';

const {
  verifyWebhookSignature,
  extractPackageFromOrderOrPayment
} = require('./_lib/purchase-auth');

async function readRawBody(req) {
  if (typeof req.rawBody === 'string' || Buffer.isBuffer(req.rawBody)) {
    return req.rawBody;
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length > 0) {
    return Buffer.concat(chunks);
  }
  if (req.body && typeof req.body === 'object') {
    return Buffer.from(JSON.stringify(req.body), 'utf8');
  }
  return Buffer.from('');
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({
      error: 'RAZORPAY_WEBHOOK_SECRET is not configured on server.'
    });
  }

  const signature = req.headers['x-razorpay-signature'] || req.headers['X-Razorpay-Signature'] || '';
  if (!signature) {
    return res.status(400).json({ error: 'Missing X-Razorpay-Signature header.' });
  }

  try {
    const rawBodyBuf = await readRawBody(req);
    const rawBodyStr = rawBodyBuf.toString('utf8');

    if (!verifyWebhookSignature(rawBodyStr, signature, webhookSecret)) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBodyStr || '{}');
    const eventType = String(event.event || '');

    if (eventType !== 'payment.captured' && eventType !== 'order.paid') {
      return res.status(200).json({ received: true, ignored: true, event: eventType });
    }

    const payment = event.payload && event.payload.payment ? event.payload.payment.entity : null;
    const order = event.payload && event.payload.order ? event.payload.order.entity : null;
    const matched = extractPackageFromOrderOrPayment(payment, order);

    if (!matched || !matched.catalog) {
      return res.status(200).json({
        received: true,
        event: eventType,
        matched: false,
        note: 'Verified event received; no catalogue package metadata present.'
      });
    }

    const paidPaise = Number((payment && payment.amount) || (order && order.amount_paid) || 0);
    const currency = String((payment && payment.currency) || (order && order.currency) || '').toUpperCase();
    const validAmount = currency === 'INR' && paidPaise === matched.catalog.amountPaise;

    console.info('[pa-webhook]', JSON.stringify({
      event: eventType,
      paymentId: payment && payment.id,
      orderId: (payment && payment.order_id) || (order && order.id),
      packageSlug: matched.catalog.slug,
      productType: matched.catalog.productType,
      amountPaise: paidPaise,
      currency,
      validAmount
    }));

    return res.status(200).json({
      received: true,
      event: eventType,
      matched: true,
      packageSlug: matched.catalog.slug,
      productType: matched.catalog.productType,
      validAmount
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Webhook processing error' });
  }
}

handler.config = {
  api: {
    bodyParser: false
  }
};

module.exports = handler;
