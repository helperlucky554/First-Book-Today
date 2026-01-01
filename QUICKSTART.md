# 🚀 Quick Start - 5 Minutes to Running App

## Prerequisites
- Docker & Docker Compose installed
- Google account (for OAuth setup)

## Steps

### 1️⃣ Get Google OAuth Credentials (2 minutes)

1. Go to: https://console.cloud.google.com/apis/credentials
2. Create project → Enable Google+ API → Create OAuth Client ID
3. **Authorized redirect URIs** (copy exactly):
   ```
   http://localhost:3000/auth/callback/google
   http://localhost:8000/api/auth/google/callback
   ```
4. Save your **Client ID** and **Client Secret**

### 2️⃣ Configure Application (1 minute)

```bash
# Copy environment template
cp .env.example .env

# Edit .env file and paste your Google credentials:
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
JWT_SECRET_KEY=any-random-string-at-least-32-characters
```

### 3️⃣ Launch Application (2 minutes)

```bash
# Start everything
docker-compose up --build -d

# Wait 30 seconds, then check status
docker-compose ps
```

### 4️⃣ Access Application

🌐 Open: **http://localhost:3000**

**First Use:**
1. Click "Get Started"
2. Click "Continue with Google"
3. Sign in with Google
4. Set username (a-z and 0-9 only)
5. Create password (8+ chars, uppercase, lowercase, number)
6. Done! ✨

---

## Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop application
docker-compose down

# Restart
docker-compose restart

# Rebuild
docker-compose up --build
```

## URLs

- **App**: http://localhost:3000
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/api/docs

---

**That's it!** You now have a production-ready writing app with military-grade security. 🔐

For detailed setup, see [SETUP_GUIDE.md](SETUP_GUIDE.md)
