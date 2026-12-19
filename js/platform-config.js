/**
 * Physics Academy — Platform Backend & Payment Gateway Configuration
 * Security rule: Never set RAZORPAY_KEY_SECRET or PURCHASE_ACCESS_SIGNING_SECRET in client JS.
 */
(function () {
  'use strict';

  const DEFAULT_CONFIG = {
    razorpayKeyId: 'rzp_live_U5xQW2P0PEwRaQ',
    paymentApiBaseUrl: typeof window !== 'undefined' ? window.location.origin : '',
    endpoints: {
      createOrder: '/api/create-order',
      verifyPayment: '/api/verify-payment',
      purchases: '/api/purchases',
      restorePurchase: '/api/restore-purchase',
      enrollments: '/api/purchases'
    }
  };

  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem('pa_platform_config') || '{}');
  } catch (e) {
    stored = {};
  }

  const envConfig = (typeof window !== 'undefined' && window.PA_ENV_CONFIG) ? window.PA_ENV_CONFIG : {};
  const merged = Object.assign({}, DEFAULT_CONFIG, stored, envConfig, {
    endpoints: Object.assign({}, DEFAULT_CONFIG.endpoints, stored.endpoints || {}, envConfig.endpoints || {})
  });
  // Ensure paymentApiBaseUrl stays bound to current origin so HttpOnly cookies always work
  if (typeof window !== 'undefined' && window.location && window.location.origin && !envConfig.paymentApiBaseUrl) {
    merged.paymentApiBaseUrl = window.location.origin;
  }

  window.PA_PLATFORM_CONFIG = merged;

  window.getGatewayDiagnostics = function () {
    const cfg = window.PA_PLATFORM_CONFIG || {};
    const missing = [];
    if (!cfg.razorpayKeyId || !String(cfg.razorpayKeyId).trim()) missing.push('RAZORPAY_KEY_ID');
    if (!cfg.paymentApiBaseUrl || !String(cfg.paymentApiBaseUrl).trim()) missing.push('PAYMENT_API_BASE_URL (/api/create-order & /api/verify-payment)');
    return {
      isPaymentConfigured: Boolean(cfg.razorpayKeyId && cfg.paymentApiBaseUrl),
      missing
    };
  };
})();
