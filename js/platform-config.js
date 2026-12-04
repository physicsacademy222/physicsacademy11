/**
 * Physics Academy — Platform Backend & Payment Gateway Configuration
 * Configure supabaseUrl, supabaseAnonKey, razorpayKeyId, and server endpoints
 * in deployment before enabling live ₹99 INR Test Series payments.
 *
 * Security rule: Never set RAZORPAY_KEY_SECRET or SUPABASE_SERVICE_KEY in client JS.
 */
(function () {
  'use strict';

  const DEFAULT_CONFIG = {
    supabaseUrl: 'https://pikgzmzxcutuywetrect.supabase.co',
    supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpa2d6bXp4Y3V0dXl3ZXRyZWN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NDY4NTEsImV4cCI6MjExMTUyMjg1MX0.pYDY3N0Xx2_A726-BjoA0crpRPU_mng37EhBKkpscI4',
    razorpayKeyId: 'rzp_live_U5xQW2P0PEwRaQ',
    paymentApiBaseUrl: typeof window !== 'undefined' ? window.location.origin : '',
    endpoints: {
      createOrder: '/api/create-order',
      verifyPayment: '/api/verify-payment',
      enrollments: '/api/test-series/enrollments'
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

  window.PA_PLATFORM_CONFIG = merged;

  window.getGatewayDiagnostics = function () {
    const cfg = window.PA_PLATFORM_CONFIG || {};
    const missing = [];
    if (!cfg.razorpayKeyId || !String(cfg.razorpayKeyId).trim()) missing.push('RAZORPAY_KEY_ID');
    if (!cfg.paymentApiBaseUrl || !String(cfg.paymentApiBaseUrl).trim()) missing.push('PAYMENT_API_BASE_URL (/api/create-order & /api/verify-payment)');
    if (!cfg.supabaseUrl || !String(cfg.supabaseUrl).trim()) missing.push('SUPABASE_URL');
    if (!cfg.supabaseAnonKey || !String(cfg.supabaseAnonKey).trim()) missing.push('SUPABASE_ANON_KEY');
    return {
      isPaymentConfigured: Boolean(cfg.razorpayKeyId && cfg.paymentApiBaseUrl && cfg.supabaseUrl && cfg.supabaseAnonKey),
      missing
    };
  };
})();
