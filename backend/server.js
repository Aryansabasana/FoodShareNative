const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Basic middleware
app.use(cors());
app.use(express.json());

// Health check route to confirm the backend server is running
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'FoodShare API server is running',
  });
});

app.listen(PORT, () => {
  console.log(`FoodShare backend server running on port ${PORT}`);
});
