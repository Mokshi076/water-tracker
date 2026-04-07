const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');


const app = express();
const PORT = 5001; // ✅ fixed to 5001

app.use(cors());
app.use(express.json());



// ─── In-Memory Store ─────────────────────────────────────
let usageLog = [];
let households = [
  { id: 'default', name: 'My Household', members: 4, goal: 200 }
];

// ─── Helpers ─────────────────────────────────────────────
const CATEGORIES = ['drinking', 'cooking', 'bathing', 'laundry', 'garden', 'toilet', 'other'];

function getDateString(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

function generateSeedData() {
  const entries = [];
  for (let i = 5; i >= 0; i--) {
    const date = getDateString(i);
    CATEGORIES.forEach(cat => {
      entries.push({
        id: uuidv4(),
        date,
        category: cat,
        amount: Math.floor(Math.random() * 50) + 10,
        householdId: 'default',
        createdAt: new Date().toISOString()
      });
    });
  }
  return entries;
}

usageLog = generateSeedData();

// ─── Routes ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Water Tracker API running on port 5001 🚀' });
});
app.get('/api/usage', (req, res) => {
  res.json({ success: true, data: usageLog });
});
app.get('/api/stats', (req, res) => {
  try {
    const total = usageLog.reduce((sum, e) => sum + (e.amount || 0), 0);

    res.json({
      success: true,
      data: {
        today: total,
        yesterday: 0,
        avg7: Math.round(total / 7),
        avg30: Math.round(total / 30),
        goal: 200,
        goalStatus: total > 200 ? 'over' : 'under',
        savingsPotential: 50,
        dailyTrend: [],
        categoryBreakdown: [],
        totalEntries: usageLog.length
      }
    });

  } catch (error) {
    console.error("Stats Error:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error"
    });
  }
});
app.post('/api/usage', (req, res) => {
  const { date, category, amount } = req.body;

  if (!date || !category || !amount) {
    return res.status(400).json({ success: false, error: 'Missing fields' });
  }

  const entry = {
    id: uuidv4(),
    date,
    category,
    amount,
    householdId: 'default',
    createdAt: new Date().toISOString()
  };

  usageLog.push(entry);
  res.status(201).json({ success: true, data: entry });
});

app.delete('/api/usage/:id', (req, res) => {
  usageLog = usageLog.filter(e => e.id !== req.params.id);
  res.json({ success: true });
});

// ─── SAFE SERVER START ───────────────────────────────────
const server = app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

// 🔥 Handle port already in use error properly
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use.`);
    console.log('👉 Close previous server or run this command:');
    console.log('   netstat -ano | findstr :5001');
  } else {
    console.error('Server error:', err);
  }
});