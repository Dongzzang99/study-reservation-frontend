const TOSS_PAYMENTS_SCRIPT_URL = 'https://js.tosspayments.com/v1/payment'

let tossPaymentsScriptPromise = null

export const loadTossPayments = () => {
  if (window.TossPayments) {
    return Promise.resolve(window.TossPayments)
  }

  if (tossPaymentsScriptPromise) {
    return tossPaymentsScriptPromise
  }

  tossPaymentsScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')

    script.src = TOSS_PAYMENTS_SCRIPT_URL
    script.async = true
    script.onload = () => resolve(window.TossPayments)
    script.onerror = () => reject(new Error('Failed to load Toss Payments SDK.'))

    document.head.appendChild(script)
  })

  return tossPaymentsScriptPromise
}
