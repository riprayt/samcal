# SamCal

SamCal is a modular, lightweight Google Calendar clone built with React and Node.js. It features a clean UI, drag-and-drop event management, multiple calendars, and local data persistence.

## Features

- 📅 **Multiple Views**: Switch between Month, Week, and Day views.
- 🗂️ **Multi-Calendar Support**: Create, toggle, and manage multiple calendars (Personal, Work, etc.).
- 🖱️ **Drag & Drop**: Intuitive drag-and-drop interface for creating and rescheduling events.
- 🎨 **Color Coding**: Organize events with customizable colors and filter by color.
- 🌓 **Dark Mode**: Built-in dark mode support for comfortable viewing at night.
- 💾 **Local Persistence**: Events and calendars are saved locally to JSON files, ensuring data privacy and easy backup.
- ⚡ **Real-time Updates**: Instant UI updates with optimistic rendering.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express
- **Data Storage**: Local JSON files (`server/data/`)

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/samcal.git
   cd samcal
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the application:
   ```bash
   npm run dev
   ```
   This command uses `concurrently` to start both the backend API server (port 3000) and the Vite frontend development server (port 5173).

## Project Structure

```
samcal/
├── src/                  # React Frontend
│   ├── components/       # UI Components (Calendar, Modals, etc.)
│   ├── utils.js          # Helper functions
│   └── App.jsx           # Main Application State
├── server/               # Node.js Backend
│   ├── data/             # JSON Data Storage (events.json, calendars.json)
│   └── utils/            # Backend utilities
├── server.js             # Express API Server
└── package.json          # Project dependencies and scripts
```

## Usage

- **Create Event**: Click on any date or time slot. In Week/Day view, click and drag to set duration.
- **Edit Event**: Click on an existing event to edit details.
- **Move Event**: Drag and drop events to reschedule them (Week/Day view).
- **Manage Calendars**: Use the sidebar to add new calendars or toggle their visibility. Right-click a calendar to delete it.
- **Context Menu**: Right-click on events to duplicate, delete, or change color.

## Configuration

### Cloud Sync (OneDrive / Dropbox)

Create a `.env` file in the root directory to configure your cloud providers. See `.env.example` for reference.

```env
# Server Configuration
PORT=3000
ENCRYPTION_KEY=your-secure-encryption-key

# OneDrive Configuration
ONEDRIVE_CLIENT_ID=your-client-id
ONEDRIVE_CLIENT_SECRET=your-client-secret

# Dropbox Configuration
DROPBOX_APP_KEY=your-app-key
DROPBOX_APP_SECRET=your-app-secret
```

## License

MIT
