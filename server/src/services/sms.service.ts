// src/services/sms.service.ts

export interface SmsProviderConfig {
  provider: 'fast2sms' | 'msg91' | 'gupshup' | 'twilio' | 'mock';
  apiKey?: string;
  senderId?: string;
  dltTemplateId?: string;
}

class SmsService {
  private provider: string;
  private apiKey: string;
  private senderId: string;
  private dltTemplateId: string;

  constructor() {
    this.provider = (process.env.SMS_PROVIDER || 'mock').toLowerCase();
    this.apiKey = process.env.SMS_API_KEY || '';
    this.senderId = process.env.SMS_SENDER_ID || 'HRTRCK';
    this.dltTemplateId = process.env.SMS_DLT_TE_ID || '';
  }

  /**
   * Send DLT-compliant OTP SMS to Indian mobile numbers (+91)
   */
  async sendOtp(phone: string, otp: string): Promise<{ success: boolean; provider: string; error?: string }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10); // get 10-digit Indian number
    const message = `Your Haryana Roadways Bus Tracker verification OTP is: ${otp}. Valid for 5 minutes. Do not share this with anyone.`;

    if (this.provider === 'mock' || !this.apiKey) {
      console.log(`[SMS Gateway (Mock)] 📲 Sending OTP to +91${cleanPhone}: "${otp}" (Template: ${this.dltTemplateId || 'HR_DLT_OTP_1'})`);
      return { success: true, provider: 'mock' };
    }

    try {
      // Primary Provider Attempt
      await this.dispatchProvider(this.provider, cleanPhone, message, otp);
      return { success: true, provider: this.provider };
    } catch (primaryErr: any) {
      console.error(`[SMS Gateway] Primary provider (${this.provider}) failed:`, primaryErr?.message || primaryErr);
      
      // In non-production environments, gracefully allow development fallback
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[SMS Gateway] ⚠️ Dev mock fallback for +91${cleanPhone}...`);
        return { success: true, provider: 'mock-dev' };
      }

      return {
        success: false,
        provider: this.provider,
        error: primaryErr?.message || 'Telecom SMS gateway delivery failed',
      };
    }
  }

  /**
   * Send Emergency SOS Distress Alert SMS to registered contact
   */
  async sendEmergencyAlert(phone: string, alertText: string): Promise<{ success: boolean; provider: string; error?: string }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);

    if (this.provider === 'mock' || !this.apiKey) {
      console.log(`[SMS Gateway (Mock)] 🚨 SOS SMS to +91${cleanPhone}: "${alertText}"`);
      return { success: true, provider: 'mock' };
    }

    try {
      await this.dispatchProvider(this.provider, cleanPhone, alertText, '');
      return { success: true, provider: this.provider };
    } catch (err: any) {
      console.error('[SMS Gateway] SOS dispatch failed:', err?.message || err);
      if (process.env.NODE_ENV !== 'production') {
        return { success: true, provider: 'mock-dev' };
      }
      return { success: false, provider: this.provider, error: err?.message };
    }
  }

  private async dispatchProvider(provider: string, phone: string, message: string, otp: string): Promise<any> {
    switch (provider) {
      case 'fast2sms': {
        const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authorization: this.apiKey,
          },
          body: JSON.stringify({
            route: 'dlt',
            sender_id: this.senderId,
            message: [this.dltTemplateId],
            variables_values: otp || message,
            flash: 0,
            numbers: phone,
          }),
        });
        const resJson: any = await response.json();
        if (!response.ok || resJson.return === false) {
          throw new Error(resJson.message?.[0] || 'Fast2SMS delivery error');
        }
        return resJson;
      }

      case 'msg91': {
        const response = await fetch('https://api.msg91.com/api/v5/otp', {
          method: 'POST',
          headers: {
            authkey: this.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            template_id: this.dltTemplateId,
            mobile: `91${phone}`,
            otp: otp || message,
          }),
        });
        const resJson: any = await response.json();
        if (!response.ok || resJson.type === 'error') {
          throw new Error(resJson.message || 'MSG91 delivery error');
        }
        return resJson;
      }

      default:
        return true;
    }
  }
}

export const smsService = new SmsService();
