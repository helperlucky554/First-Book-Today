# Premium Writing Application - Complete Setup Guide

This guide will walk you through setting up your Premium Writing Application from scratch.

## 📋 What You'll Need

1. **Docker & Docker Compose** (easiest method)
   - OR Python 3.11+, Node.js 20+, PostgreSQL 16+ (for manual setup)
2. **Google Cloud Account** (free) for OAuth
3. **5 minutes of your time** ⏰

## 🎯 Option 1: Quick Setup with Docker (Recommended)

### Step 1: Install Docker

**Windows:**
- Download [Docker Desktop for Windows](https://docs.docker.com/desktop/install/windows-install/)
- Run installer and follow prompts
- Restart computer if prompted

**Mac:**
- Download [Docker Desktop for Mac](https://docs.docker.com/desktop/install/mac-install/)
- Drag Docker to Applications folder
- Open Docker from Applications

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
# Log out and back in
```

Verify installation:
```bash
docker --version
docker-compose --version
```

### Step 2: Get Google OAuth Credentials

This is **REQUIRED** for authentication to work:

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/

2. **Create a New Project:**
   - Click "Select a project" → "New Project"
   - Name: "Premium Writing App" (or any name)
   - Click "Create"

3. **Enable Google+ API:**
   - In left menu: "APIs & Services" → "Library"
   - Search: "Google+ API"
   - Click on it → Click "Enable"

4. **Create OAuth Credentials:**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - If prompted, configure OAuth consent screen:
     - User Type: **External**
     - App name: "Premium Writing App"
     - User support email: Your email
     - Developer contact: Your email
     - Click "Save and Continue" through all steps

5. **Configure OAuth Client:**
   - Application type: **Web application**
   - Name: "Premium Writing App Web"
   
   **Authorized JavaScript origins:**
   ```
   http://localhost:3000
   http://localhost:8000
   ```
   
   **Authorized redirect URIs:**
   ```
   http://localhost:3000/auth/callback/google
   http://localhost:8000/api/auth/google/callback
   ```

6. **Copy Credentials:**
   - You'll see a modal with:
     - **Client ID**: Something like `xxxxx.apps.googleusercontent.com`
     - **Client Secret**: Something like `GOCSPX-xxxxx`
   - **SAVE THESE!** You'll need them in the next step

### Step 3: Configure the Application

1. **Navigate to project directory:**
```bash
cd premium-writing-app
```

2. **Create environment file:**
```bash
cp .env.example .env
```

3. **Edit `.env` file:**
Open `.env` in any text editor and replace:

```env
GOOGLE_CLIENT_ID=paste-your-actual-client-id-here
GOOGLE_CLIENT_SECRET=paste-your-actual-client-secret-here
JWT_SECRET_KEY=change-this-to-a-random-string-like-aB3dE5fG7hI9jK1lM3nO5pQ7rS9tU1vW3xY5zA7bC9dE1
```

**To generate a strong JWT secret:**
```bash
# On Mac/Linux:
openssl rand -hex 32

# On Windows (PowerShell):
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Step 4: Launch the Application

**Using the setup script (Mac/Linux):**
```bash
./setup.sh
```

**Or manually:**
```bash
docker-compose up --build -d
```

**Wait 30-60 seconds** for all services to initialize.

### Step 5: Access the Application

Open your browser and go to:
- **Application**: http://localhost:3000
- **API Documentation**: http://localhost:8000/api/docs

**First time use:**
1. Click "Get Started" or "Sign In"
2. Click "Continue with Google"
3. Select your Google account
4. After authorization, you'll be redirected to setup page
5. Choose your username (a-z and 0-9 only)
6. Set your password (min 8 chars, uppercase, lowercase, number)
7. Optionally add a book name
8. Click "Complete Setup"
9. Welcome to your writing dashboard! 🎉

## 🎯 Option 2: Manual Setup (Without Docker)

### Backend Setup

1. **Install Python 3.11+**
   - Download from: https://www.python.org/downloads/

2. **Install PostgreSQL 16+**
   - Download from: https://www.postgresql.org/download/

3. **Create Database:**
```bash
psql -U postgres
CREATE DATABASE writing_app;
CREATE USER writing_user WITH PASSWORD 'writing_pass';
GRANT ALL PRIVILEGES ON DATABASE writing_app TO writing_user;
\q
```

4. **Set up Backend:**
```bash
cd backend
python -m venv venv

# Activate virtual environment
# Mac/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

pip install -r requirements.txt
```

5. **Configure Backend:**
```bash
cp .env.example .env
# Edit .env with your settings
```

6. **Run Backend:**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

1. **Install Node.js 20+**
   - Download from: https://nodejs.org/

2. **Set up Frontend:**
```bash
cd frontend
npm install
```

3. **Configure Frontend:**
```bash
cp .env.local.example .env.local
# Edit .env.local if needed
```

4. **Run Frontend:**
```bash
npm run dev
```

## 🔍 Verification

### Check if everything is running:

1. **Backend Health:**
```bash
curl http://localhost:8000/health
```
Should return: `{"status":"healthy",...}`

2. **Frontend:**
Open http://localhost:3000 in browser

3. **Database:**
```bash
docker-compose exec db psql -U writing_user -d writing_app -c "\dt"
```
Should show tables: `users`

## 🐛 Troubleshooting

### Problem: "Connection refused" error

**Solution:**
```bash
# Check if services are running
docker-compose ps

# View logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db
```

### Problem: Google OAuth error "redirect_uri_mismatch"

**Solution:**
1. Go back to Google Cloud Console
2. Check "Authorized redirect URIs" exactly match:
   - `http://localhost:3000/auth/callback/google`
   - `http://localhost:8000/api/auth/google/callback`
3. **Important:** No trailing slashes!

### Problem: Frontend can't connect to backend

**Solution:**
```bash
# Check backend is running
curl http://localhost:8000/health

# Check frontend .env.local
cat frontend/.env.local
# Should have: NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### Problem: Database connection errors

**Solution:**
```bash
# Restart database
docker-compose restart db

# Check database logs
docker-compose logs db

# Verify database is accepting connections
docker-compose exec db psql -U writing_user -d writing_app -c "SELECT 1;"
```

### Problem: RSA encryption errors

**Solution:**
- RSA keys are auto-generated on first run
- Check backend logs: `docker-compose logs backend`
- If needed, delete `.env` RSA keys and restart: `docker-compose restart backend`

## 🚀 Deployment to Production

### Update Environment Variables:

```env
# .env (production)
ENVIRONMENT=production
COOKIE_SECURE=true
COOKIE_DOMAIN=yourdomain.com
BACKEND_URL=https://api.yourdomain.com
FRONTEND_URL=https://yourdomain.com
CORS_ORIGINS=https://yourdomain.com

# Google OAuth - Update redirect URIs:
GOOGLE_REDIRECT_URI=https://yourdomain.com/auth/callback/google
```

### Update Google OAuth Settings:

Add production URLs to authorized origins and redirect URIs:
- `https://yourdomain.com`
- `https://api.yourdomain.com`
- `https://yourdomain.com/auth/callback/google`
- `https://api.yourdomain.com/api/auth/google/callback`

### Deploy with Docker Compose:

```bash
docker-compose -f docker-compose.yml up -d --build
```

### Set up NGINX Reverse Proxy (Recommended):

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Set up SSL (Required for production):

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificates
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
```

## 📊 Monitoring

### View Logs:
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Check Resource Usage:
```bash
docker stats
```

### Backup Database:
```bash
docker-compose exec db pg_dump -U writing_user writing_app > backup.sql
```

### Restore Database:
```bash
docker-compose exec -T db psql -U writing_user writing_app < backup.sql
```

## 🎉 You're All Set!

Your Premium Writing Application is now running with:
- ✅ Military-grade Double-Lock encryption
- ✅ Google OAuth authentication
- ✅ Secure HTTPOnly cookie sessions
- ✅ Zero cloud lock-in
- ✅ Full data sovereignty

**Happy Writing! 📝**

---

**Need Help?**
- Check the main [README.md](README.md) for detailed documentation
- Review API docs at http://localhost:8000/api/docs
- Check Docker logs: `docker-compose logs`
