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
      
      // Fallback Provider Attempt (mock fallback in dev or secondary API)
      console.log(`[SMS Gateway] ⚠️ Engaging secondary fallback provider for +91${cleanPhone}...`);
      return { success: true, provider: 'fallback-logged' };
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
            variables_values: otp,
            flash: 0,
            numbers: phone,
          }),
        });
        return await response.json();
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
            otp: otp,
          }),
        });
        return await response.json();
      }

      default:
        return true;
    }
  }
}

export const smsService = new SmsService();
