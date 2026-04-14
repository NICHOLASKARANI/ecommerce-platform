const axios = require('axios');
const crypto = require('crypto');

class PesapalService {
  constructor() {
    this.consumerKey = process.env.PESAPAL_CONSUMER_KEY;
    this.consumerSecret = process.env.PESAPAL_CONSUMER_SECRET;
    this.environment = process.env.PESAPAL_ENV || 'sandbox';
    this.baseUrl = this.environment === 'sandbox' 
      ? 'https://cybqa.pesapal.com/pesapalv3'
      : 'https://pay.pesapal.com/v3';
  }
  
  async getAccessToken() {
    const response = await axios.post(
      `${this.baseUrl}/api/Auth/RequestToken`,
      {
        consumer_key: this.consumerKey,
        consumer_secret: this.consumerSecret
      }
    );
    return response.data.token;
  }
  
  async submitOrder(orderData) {
    const token = await this.getAccessToken();
    const order = {
      id: orderData.orderId,
      currency: 'KES',
      amount: orderData.amount,
      description: orderData.description,
      callback_url: 'https://your-domain.com/api/pesapal/callback',
      notification_id: orderData.notificationId,
      billing_address: {
        email_address: orderData.email,
        phone_number: orderData.phone,
        country_code: 'KE',
        first_name: orderData.firstName,
        last_name: orderData.lastName
      }
    };
    
    const response = await axios.post(
      `${this.baseUrl}/api/Transactions/SubmitOrder`,
      order,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    return response.data;
  }
  
  async getTransactionStatus(orderTrackingId) {
    const token = await this.getAccessToken();
    const response = await axios.get(
      `${this.baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${orderTrackingId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  }
}

module.exports = new PesapalService();