import axios from 'axios';
import { SignatureV4 } from '@aws-sdk/signature-v4';
import { SHA256 } from '@aws-sdk/util-sha256-browser';
import crypto from 'crypto';

export class AmazonSellerAPI {
  constructor(config) {
    this.sellingPartnerId = config.sellingPartnerId;
    this.awsAccessKeyId = config.awsAccessKeyId;
    this.awsSecretAccessKey = config.awsSecretAccessKey;
    this.awsRegion = config.awsRegion;
    this.refreshToken = config.refreshToken;
    this.accessToken = null;
    this.tokenExpireTime = null;
    this.baseUrl = `https://sellingpartnerapi-${this.awsRegion}.amazon.com`;
  }

  async getAccessToken() {
    if (this.accessToken && new Date() < this.tokenExpireTime) {
      return this.accessToken;
    }

    try {
      const response = await axios.post('https://api.amazon.com/auth/o2/token', {
        grant_type: 'refresh_token',
        refresh_token: this.refreshToken,
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
      });

      this.accessToken = response.data.access_token;
      this.tokenExpireTime = new Date(Date.now() + response.data.expires_in * 1000);
      return this.accessToken;
    } catch (error) {
      throw new Error(`Fehler beim Abrufen des Access Tokens: ${error.message}`);
    }
  }

  async makeRequest(method, path, data = null) {
    const token = await this.getAccessToken();
    const url = `${this.baseUrl}${path}`;

    const headers = {
      'x-amz-access-token': token,
      'Content-Type': 'application/json',
    };

    try {
      const config = {
        method,
        url,
        headers,
      };

      if (data) {
        config.data = data;
      }

      const response = await axios(config);
      return response.data;
    } catch (error) {
      throw new Error(
        `API-Fehler: ${error.response?.data?.errors?.[0]?.message || error.message}`
      );
    }
  }

  async getRevenue(startDate, endDate) {
    const path = `/sales/v1/orderMetrics`;
    const params = new URLSearchParams({
      marketplaceIds: process.env.MARKETPLACE_ID || 'A1PA6795UKMFR9',
      interval: 'DAILY',
      granularity: 'DAILY',
    });

    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const fullPath = `${path}?${params.toString()}`;
    return await this.makeRequest('GET', fullPath);
  }

  async getOrders(startDate, endDate, status = null) {
    const params = new URLSearchParams({
      marketplaceIds: process.env.MARKETPLACE_ID || 'A1PA6795UKMFR9',
      pageSize: '100',
    });

    if (startDate) params.append('CreatedAfter', startDate);
    if (endDate) params.append('CreatedBefore', endDate);
    if (status) params.append('OrderStatuses', status);

    const fullPath = `/orders/v0/orders?${params.toString()}`;
    return await this.makeRequest('GET', fullPath);
  }

  async getSalesSummary(days = 30) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);

    try {
      const orders = await this.getOrders(
        startDate.toISOString(),
        endDate.toISOString()
      );

      const totalOrders = orders.Orders?.length || 0;
      let totalRevenue = 0;

      orders.Orders?.forEach((order) => {
        totalRevenue += order.OrderTotal?.Amount || 0;
      });

      return {
        period: {
          days,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
        statistics: {
          totalOrders,
          totalRevenue,
          averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  async getMessages(limit = 10, offset = 0) {
    const params = new URLSearchParams({
      pageSize: Math.min(limit, 100),
      pageIndex: Math.floor(offset / limit) + 1,
    });

    const fullPath = `/messaging/v1/messages?${params.toString()}`;
    return await this.makeRequest('GET', fullPath);
  }

  async getUnreadMessages() {
    const params = new URLSearchParams({
      statuses: 'UNREAD',
    });

    const fullPath = `/messaging/v1/messages?${params.toString()}`;
    return await this.makeRequest('GET', fullPath);
  }

  async sendMessage(recipientId, subject, body) {
    const path = `/messaging/v1/messages`;
    const data = {
      recipientId,
      subject,
      body,
    };

    return await this.makeRequest('POST', path, data);
  }
}
