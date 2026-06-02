import { apiBaseUrl } from '../firebase';

const STRIPE_PUBLIC_KEY = import.meta.env.VITE_STRIPE_PUBLIC_KEY || '';
const API_BASE_URL = import.meta.env.VITE_FUNCTIONS_BASE_URL || apiBaseUrl || '/api';

export class PaymentGateway {
  constructor(publishableKey = STRIPE_PUBLIC_KEY) {
    this.publishableKey = publishableKey;
  }

  async createPaymentIntent(amount, currency = 'INR', metadata = {}) {
    const response = await fetch(`${API_BASE_URL}/create-payment-intent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency, metadata })
    });
    return response.json();
  }

  async confirmPayment(paymentIntentId, paymentMethodId) {
    const response = await fetch(`${API_BASE_URL}/confirm-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentIntentId, payment_method: paymentMethodId })
    });
    return response.json();
  }

  async createSubscription(customerId, priceId, paymentMethodId, email) {
    const response = await fetch(`${API_BASE_URL}/create-subscription`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId, priceId, payment_method: paymentMethodId, email })
    });
    return response.json();
  }

  async refundPayment(paymentIntentId, amount = null) {
    const response = await fetch(`${API_BASE_URL}/refund-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentIntentId, amount })
    });
    return response.json();
  }
}

/**
 * Task 71: Create social authentication flows
 */
export class SocialAuth {
  static async loginWithGoogle() {
    try {
      const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
      const { auth, googleProvider } = await import('../firebase');
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    }
  }

  static async loginWithGitHub() {
    try {
      const { signInWithPopup, GithubAuthProvider } = await import('firebase/auth');
      const { auth } = await import('../firebase');
      const provider = new GithubAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (error) {
      console.error('GitHub login error:', error);
      throw error;
    }
  }

  static async loginWithFacebook() {
    try {
      const { signInWithPopup, FacebookAuthProvider } = await import('firebase/auth');
      const { auth } = await import('../firebase');
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (error) {
      console.error('Facebook login error:', error);
      throw error;
    }
  }

  static async linkSocialAccount(user, provider) {
    try {
      const { linkWithPopup } = await import('firebase/auth');
      let authProvider;

      if (provider === 'google') {
        const { GoogleAuthProvider } = await import('firebase/auth');
        authProvider = new GoogleAuthProvider();
      } else if (provider === 'github') {
        const { GithubAuthProvider } = await import('firebase/auth');
        authProvider = new GithubAuthProvider();
      }

      if (!authProvider) {
        throw new Error(`Unsupported provider: ${provider}`);
      }

      const result = await linkWithPopup(user, authProvider);
      return result;
    } catch (error) {
      console.error('Link social account error:', error);
      throw error;
    }
  }
}

export default PaymentGateway;
