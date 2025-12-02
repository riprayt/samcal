const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const { encrypt, decrypt } = require('./server/utils/encryption');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'server/data/events.json');
const CALENDARS_FILE = path.join(__dirname, 'server/data/calendars.json');

app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'dist')));

// API Endpoints
app.get('/api/events', (req, res) => {
  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') return res.json([]);
      return res.status(500).json({ error: 'Failed to read data' });
    }
    try {
      res.json(JSON.parse(data));
    } catch (e) {
      res.json([]);
    }
  });
});

app.post('/api/events', (req, res) => {
  const events = req.body;
  fs.writeFile(DATA_FILE, JSON.stringify(events, null, 2), (err) => {
    if (err) return res.status(500).json({ error: 'Failed to save data' });
    res.json({ success: true });
  });
});

app.get('/api/calendars', (req, res) => {
  fs.readFile(CALENDARS_FILE, 'utf8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') return res.json([{ id: 'default', name: 'Personal', color: 'blue' }]);
      return res.status(500).json({ error: 'Failed to read data' });
    }
    try {
      res.json(JSON.parse(data));
    } catch (e) {
      res.json([{ id: 'default', name: 'Personal', color: 'blue' }]);
    }
  });
});

app.post('/api/calendars', (req, res) => {
  const calendars = req.body;
  fs.writeFile(CALENDARS_FILE, JSON.stringify(calendars, null, 2), (err) => {
    if (err) return res.status(500).json({ error: 'Failed to save data' });
    res.json({ success: true });
  });
});

app.get('/api/config/providers', (req, res) => {
  // Return public configuration or status of providers
  // We don't return secrets here
  res.json({
    onedrive: !!process.env.ONEDRIVE_CLIENT_ID,
    dropbox: !!process.env.DROPBOX_APP_KEY
  });
});

// Example endpoint to get encrypted tokens (in a real app, you'd use a DB)
// This is just a placeholder for the "encrypted" requirement
app.post('/api/auth/token', (req, res) => {
  const { provider, token } = req.body;
  if (!token) return res.status(400).json({ error: 'Token required' });
  
  const encryptedToken = encrypt(token);
  // Save encryptedToken to DB/File...
  console.log(`Encrypted token for ${provider}: ${encryptedToken.iv}:${encryptedToken.content}`);
  
  res.json({ success: true });
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
