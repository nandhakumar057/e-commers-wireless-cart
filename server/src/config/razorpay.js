import Razorpay from 'razorpay';
import { config, razorpayConfigured } from './index.js';

let instance = null;
if (razorpayConfigured) {
  instance = new Razorpay({
    key_id: config.razorpay.keyId,
    key_secret: config.razorpay.keySecret,
  });
  console.log('💳 Razorpay configured (live mode)');
} else {
  console.log('💳 Razorpay keys missing — running in MOCK payment mode (no real charges).');
}

export const razorpayInstance = instance;
