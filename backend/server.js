const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Allow app to accept JSON

// API Routes
app.use('/api', require('./routes'));

app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
});