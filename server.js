const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// اتصال MongoDB (استخدم Mongo Atlas للـ Vercel)
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const KeySchema = new mongoose.Schema({
  key: String,
  duration: Number,
  usedBy: String,
  expiresAt: Date
});
const Key = mongoose.model('Key', KeySchema);

// التحقق من المفتاح
app.post('/api/verify-key', async (req, res) => {
  const { key } = req.body;
  const found = await Key.findOne({ key });
  if (!found) {
    return res.status(401).json({
      valid: false,
      msg: '🚫 مفتاح وهمي! تواصل مع المطور على واتساب: 22734633 / 54413438'
    });
  }
  if (new Date() > found.expiresAt) {
    return res.status(401).json({
      valid: false,
      msg: '⏳ انتهت الصلاحية. تواصل مع المطور: 22734633 / 54413438'
    });
  }
  res.json({ valid: true, duration: found.duration });
});

// (اختياري) إنشاء مفتاح عبر API للبوت
app.post('/api/create-key', async (req, res) => {
  const { duration, userId } = req.body;
  const newKey = crypto.randomBytes(8).toString('hex');
  const expiresAt = new Date(Date.now() + duration * 60 * 60 * 1000);
  const keyDoc = new Key({ key: newKey, duration, usedBy: userId, expiresAt });
  await keyDoc.save();
  res.json({ key: newKey, expiresAt });
});

module.exports = app;