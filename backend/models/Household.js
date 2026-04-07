const mongoose = require('mongoose');

const householdSchema = new mongoose.Schema({
  name: String,
  members: Number,
  goal: {
    type: Number,
    default: 200
  }
});

module.exports = mongoose.model('Household', householdSchema);