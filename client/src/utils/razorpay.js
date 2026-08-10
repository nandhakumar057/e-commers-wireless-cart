import { paymentAPI } from '../api/index.js';

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

const loadScript = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout. Check your connection.'));
    document.body.appendChild(script);
  });

/**
 * Runs the full payment flow for an order.
 * Returns { success, order, mock }.
 */
export async function payForOrder({ amount, orderId, currency = 'INR', onMock }) {
  const { data } = await paymentAPI.createOrder(amount, orderId, currency);

  // ---- Mock mode (no Razorpay keys configured on the server) ----
  if (data.mock) {
    if (onMock) onMock(data.order);
    await new Promise((r) => setTimeout(r, 1200)); // simulate processing
    const { data: verified } = await paymentAPI.verify({
      orderId,
      razorpayOrderId: data.order.id,
      razorpayPaymentId: `mock_pay_${Date.now()}`,
      razorpaySignature: 'mock_signature',
      mock: true,
    });
    return { success: true, order: verified.order, mock: true };
  }

  // ---- Real Razorpay ----
  const user = JSON.parse(localStorage.getItem('persist:shopsphere') || '{}');
  let authUser = {};
  try {
    authUser = JSON.parse(user.auth || '{}')?.user || {};
  } catch {
    authUser = {};
  }

  await loadScript();

  return new Promise((resolve, reject) => {
    const options = {
      key: data.keyId,
      amount: data.order.amount,
      currency: data.order.currency || 'INR',
      name: 'ShopSphere',
      description: `Order ${orderId}`,
      image: 'https://picsum.photos/seed/shopsphere-logo/200/200',
      order_id: data.order.id,
      prefill: {
        name: authUser.name || '',
        email: authUser.email || '',
        contact: authUser.mobile || '',
      },
      theme: { color: '#4f46e5' },
      handler: async (response) => {
        try {
          const { data: verified } = await paymentAPI.verify({
            orderId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          resolve({ success: true, order: verified.order, mock: false });
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: async () => {
          await paymentAPI.failed(orderId, 'Payment window closed');
          resolve({ success: false, cancelled: true });
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', async (response) => {
      await paymentAPI.failed(orderId, response.error?.description || 'Payment failed');
      reject(new Error(response.error?.description || 'Payment failed'));
    });
    rzp.open();
  });
}
