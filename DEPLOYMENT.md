# Server Deployment Configuration

## Quick Setup Guide

After pulling from git, configure the following on your server:

### Backend Configuration (`backend/.env`)

```env
PORT=13579
```

**Notes:**
- `PORT`: Backend API port (default: 13579)
- Machines are configured through the web UI, not in `.env` files
- When adding machines, use the server's internal network IP (`192.168.100.3`) for the Broadcast Address

### Frontend Configuration (`frontend/.env`)

```env
REACT_APP_API_HOST=192.168.0.231
REACT_APP_API_PORT=13579
```

**Notes:**
- `REACT_APP_API_HOST`: Use the server's public/internet-facing IP (`192.168.0.231`) for web access
- `REACT_APP_API_PORT`: Must match the `PORT` value in `backend/.env`

## Network Architecture

- **Public IP** (`192.168.0.231`): Used for web access and frontend-backend communication
- **Internal IP** (`192.168.100.3`): Used for Wake-on-LAN packets to target PC

## PM2 Setup

1. **Backend:**
   ```bash
   cd backend
   chmod +x start_backend.sh
   pm2 start ecosystem.config.js
   ```

2. **Frontend:**
   ```bash
   cd frontend
   pm2 start ecosystem.config.js
   ```

3. **Verify:**
   ```bash
   pm2 list
   pm2 logs
   ```

## Files Updated

- `backend/app.py` - Multi-machine API with CRUD operations, reads PORT from .env, CORS enabled
- `backend/machines.json` - Machine storage (created automatically, gitignored)
- `backend/ecosystem.config.js` - Reads .env, uses shell wrapper
- `backend/start_backend.sh` - PM2 wrapper script
- `frontend/src/App.js` - Multi-machine UI with add/remove functionality, uses REACT_APP_API_HOST and REACT_APP_API_PORT
- `frontend/src/App.css` - Updated styles for machine cards and forms
- `frontend/ecosystem.config.js` - Reads .env for API configuration
- `README.md` - Complete documentation updated
- `.gitignore` - Added machines.json
