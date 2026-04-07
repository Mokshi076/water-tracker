const mongoose = require('mongoose');

const usageSchema = new mongoose.Schema({
  date: String,
  category: String,
  amount: Number,
  note: String,
  householdId: {
    type: String,
    default: 'default'
  }
}, { timestamps: true });

module.exports = mongoose.model('Usage', usageSchema);