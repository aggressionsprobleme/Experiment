import express from 'express';
import dotenv from 'dotenv';
import { AmazonSellerAPI } from './services/amazonSellerAPI.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const amazonAPI = new AmazonSellerAPI({
  sellingPartnerId: process.env.SELLING_PARTNER_ID,
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID,
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  awsRegion: process.env.AWS_REGION || 'eu-west-1',
  refreshToken: process.env.REFRESH_TOKEN,
});

// Umsatz-Endpoints
app.get('/api/sales/revenue', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const revenue = await amazonAPI.getRevenue(startDate, endDate);
    res.json(revenue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/sales/orders', async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    const orders = await amazonAPI.getOrders(startDate, endDate, status);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/sales/summary', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const summary = await amazonAPI.getSalesSummary(days);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Nachrichten-Endpoints
app.get('/api/messages', async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;
    const messages = await amazonAPI.getMessages(limit, offset);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/messages/unread', async (req, res) => {
  try {
    const unread = await amazonAPI.getUnreadMessages();
    res.json(unread);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/messages/:recipientId', async (req, res) => {
  try {
    const { recipientId } = req.params;
    const { subject, body } = req.body;
    const result = await amazonAPI.sendMessage(recipientId, subject, body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Gesundheitsprüfung
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Amazon Seller Central API läuft auf Port ${port}`);
});
