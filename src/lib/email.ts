import { Resend } from 'resend'

const apiKey = process.env.RESEND_API_KEY || process.env.Resend_API_KEY

const FROM = process.env.EMAIL_FROM || 'EXC Perfumes <orders@excperfumes.pk>'

export interface OrderEmailData {
  orderId: string
  customerName: string
  email: string
  totalAmount: number
  shippingCost: number
  paymentMethod: string
  items: { name: string; quantity: number; price: number }[]
}

function formatMoney(n: number) {
  return `PKR ${Number(n).toLocaleString()}`
}

function itemsHtml(items: OrderEmailData['items']) {
  return items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;color:#333;">${i.name}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;color:#333;text-align:center;">${i.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;color:#333;text-align:right;">${formatMoney(i.price)}</td>
      </tr>`
    )
    .join('')
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function buildHtml(data: OrderEmailData) {
  const itemsTotal = data.items.reduce((s, i) => s + i.price * i.quantity, 0)
  const grandTotal = data.totalAmount || itemsTotal + (data.shippingCost || 0)

  return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f6f4ef;font-family:Georgia,'Times New Roman',serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;">
    <div style="background:#B8860B;padding:28px 32px;text-align:center;">
      <h1 style="margin:0;color:#ffffff;font-size:26px;letter-spacing:3px;font-weight:bold;">EXC PERFUMES</h1>
      <p style="margin:6px 0 0;color:#fff8e7;font-size:13px;letter-spacing:2px;text-transform:uppercase;">Order Received</p>
    </div>

    <div style="padding:32px;">
      <h2 style="margin:0 0 8px;color:#1a1a1a;font-size:22px;">Thank you, ${data.customerName || 'Customer'}!</h2>
      <p style="margin:0 0 20px;color:#555;font-size:15px;line-height:1.6;">
        We&apos;ve received your order. Our team will review it shortly and you&apos;ll get an update when it&apos;s confirmed.
      </p>

      <div style="background:#faf8f4;border:1px solid #e8e0d0;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0 0 4px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Order ID</p>
        <p style="margin:0;color:#1a1a1a;font-size:20px;font-weight:bold;font-family:monospace;">${data.orderId}</p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;border:1px solid #eee;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#f6f4ef;">
            <th style="padding:12px;text-align:left;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Item</th>
            <th style="padding:12px;text-align:center;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Qty</th>
            <th style="padding:12px;text-align:right;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml(data.items)}
        </tbody>
      </table>

      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        <tr>
          <td style="padding:6px 0;color:#555;">Subtotal</td>
          <td style="padding:6px 0;color:#333;text-align:right;">${formatMoney(itemsTotal)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#555;">Shipping</td>
          <td style="padding:6px 0;color:#333;text-align:right;">${data.shippingCost > 0 ? formatMoney(data.shippingCost) : 'Free'}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;color:#1a1a1a;font-size:18px;font-weight:bold;border-top:2px solid #B8860B;">Total</td>
          <td style="padding:12px 0;color:#B8860B;font-size:18px;font-weight:bold;text-align:right;border-top:2px solid #B8860B;">${formatMoney(grandTotal)}</td>
        </tr>
      </table>

      <div style="background:#f6f4ef;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0 0 6px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Payment Method</p>
        <p style="margin:0;color:#333;font-size:15px;">${data.paymentMethod === 'cod' ? 'Cash on Delivery' : data.paymentMethod === 'bank' ? 'Bank Transfer' : data.paymentMethod || '—'}</p>
      </div>

      <p style="margin:0 0 8px;color:#555;font-size:14px;line-height:1.6;">
        Need help? Reply to this email or contact us anytime.
      </p>
      <p style="margin:0;color:#B8860B;font-size:14px;font-weight:bold;">— The EXC Perfumes Team</p>
    </div>

    <div style="background:#1a1a1a;padding:20px 32px;text-align:center;">
      <p style="margin:0;color:#999;font-size:12px;">EXC Perfumes · Luxury Fragrances · excperfumes.pk</p>
    </div>
  </div>
</body>
</html>`
}

const MAX_ATTEMPTS = 4
const RETRY_DELAYS_MS = [1000, 2500, 5000]

async function attemptSend(data: OrderEmailData): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY missing' }
  }
  if (!data.email || !isValidEmail(data.email)) {
    return { ok: false, error: 'Invalid customer email' }
  }

  const resend = new Resend(apiKey)

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: data.email,
      subject: `Order Received — ${data.orderId} | EXC Perfumes`,
      html: buildHtml(data),
    })

    if (error) {
      return { ok: false, error: error.message }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Send failed' }
  }
}

export async function sendOrderReceivedEmail(data: OrderEmailData): Promise<{ ok: boolean; error?: string }> {
  if (!data.email) {
    console.error(`Order ${data.orderId}: no customer email — cannot send`)
    return { ok: false, error: 'No customer email' }
  }

  let lastError = 'Unknown error'

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const result = await attemptSend(data)

    if (result.ok) {
      console.log(`Order email sent to ${data.email} for ${data.orderId} (attempt ${attempt})`)
      return { ok: true }
    }

    lastError = result.error
    console.error(`Order ${data.orderId} email attempt ${attempt}/${MAX_ATTEMPTS} failed: ${lastError}`)

    if (attempt < MAX_ATTEMPTS) {
      await sleep(RETRY_DELAYS_MS[attempt - 1] ?? 5000)
    }
  }

  console.error(`Order ${data.orderId}: email FAILED after ${MAX_ATTEMPTS} attempts: ${lastError}`)
  return { ok: false, error: lastError }
}
