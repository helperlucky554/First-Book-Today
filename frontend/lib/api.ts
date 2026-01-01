import axios, { AxiosInstance } from 'axios';
import JSEncrypt from 'jsencrypt';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class APIClient {
  private client: AxiosInstance;
  private rsaPublicKey: string | null = null;
  private rsaEncrypt: JSEncrypt | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Fetch RSA Public Key from backend (Phase 1 of Double-Lock)
   * Must be called on app initialization
   */
  async fetchPublicKey(): Promise<void> {
    try {
      const response = await this.client.get('/auth/public-key');
      this.rsaPublicKey = response.data.public_key;
      
      // Initialize JSEncrypt with public key
      this.rsaEncrypt = new JSEncrypt();
      this.rsaEncrypt.setPublicKey(this.rsaPublicKey);
      
      console.log('✅ RSA Public Key fetched successfully');
    } catch (error) {
      console.error('❌ Failed to fetch RSA public key:', error);
      throw new Error('Failed to initialize encryption');
    }
  }

  /**
   * Encrypt password using RSA public key (Phase 1 of Double-Lock)
   * Password never leaves client in plain text
   */
  encryptPassword(password: string): string {
    if (!this.rsaEncrypt) {
      throw new Error('RSA encryption not initialized. Call fetchPublicKey() first.');
    }

    const encrypted = this.rsaEncrypt.encrypt(password);
    
    if (!encrypted) {
      throw new Error('Failed to encrypt password');
    }

    return encrypted;
  }

  /**
   * Check if RSA encryption is ready
   */
  isEncryptionReady(): boolean {
    return this.rsaEncrypt !== null && this.rsaPublicKey !== null;
  }

  // ==================== Authentication APIs ====================

  /**
   * Initiate Google OAuth flow
   */
  async initiateGoogleAuth(): Promise<{ authorization_url: string; state: string }> {
    const response = await this.client.get('/auth/google/authorize');
    return response.data;
  }

  /**
   * Complete user setup after Google OAuth
   */
  async setupUserCredentials(data: {
    temp_user_id: number;
    username: string;
    password: string;
    book_name?: string;
  }): Promise<any> {
    const encryptedPassword = this.encryptPassword(data.password);
    
    const response = await this.client.post(`/auth/setup?temp_user_id=${data.temp_user_id}`, {
      username: data.username,
      encrypted_password: encryptedPassword,
      book_name: data.book_name,
    });
    
    return response.data;
  }

  /**
   * Sign in with username/email and password
   */
  async signIn(identifier: string, password: string): Promise<any> {
    const encryptedPassword = this.encryptPassword(password);
    
    const response = await this.client.post('/auth/signin', {
      identifier,
      encrypted_password: encryptedPassword,
    });
    
    return response.data;
  }

  /**
   * Reset password
   */
  async resetPassword(email: string, newPassword: string): Promise<any> {
    const encryptedPassword = this.encryptPassword(newPassword);
    
    const response = await this.client.post('/auth/reset-password', {
      email,
      new_encrypted_password: encryptedPassword,
    });
    
    return response.data;
  }

  /**
   * Sign out
   */
  async signOut(): Promise<any> {
    const response = await this.client.post('/auth/signout');
    return response.data;
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<any> {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  /**
   * Check username availability
   */
  async checkUsernameAvailability(username: string): Promise<{ available: boolean }> {
    const response = await this.client.get(`/auth/check-username/${username}`);
    return response.data;
  }
}

// Export singleton instance
export const apiClient = new APIClient();
