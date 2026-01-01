# Premium Writing Application 📝

A production-ready, premium desktop writing application with **military-grade Double-Lock encryption** and **zero cloud lock-in**. Built with modern technologies for maximum security, performance, and portability.

## 🌟 Key Features

### 🔐 Double-Lock Security Protocol
- **Phase 1**: Client-side RSA encryption of passwords before transmission
- **Phase 2**: Server-side RSA decryption (in memory only)
- **Phase 3**: Argon2 hashing for database storage
- **Result**: Passwords NEVER transmitted or stored in plain text

### 🚀 Technology Stack
- **Backend**: FastAPI (Python) - High-performance async API
- **Frontend**: Next.js 14 (React) - Modern App Router
- **Database**: PostgreSQL - Production-ready SQL database
- **Authentication**: Google OAuth + JWT HTTPOnly Cookies
- **Deployment**: Docker Compose - One-command deployment

### 🌍 Zero Cloud Lock-In
- No proprietary cloud SDKs (no Firebase, no AWS-specific libraries)
- Deployable on ANY server: Linux, Windows, macOS
- Deployable on ANY cloud: AWS, GCP, Azure, DigitalOcean
- Deployable on your LOCAL PC
- Complete data sovereignty

## 📋 Prerequisites

### Required
- **Docker** and **Docker Compose** (for containerized deployment)
- **Google OAuth Credentials** (for authentication)

### For Local Development (Optional)
- **Backend**: Python 3.11+, PostgreSQL 16+
- **Frontend**: Node.js 20+, npm/yarn

## 🚀 Quick Start (Docker - Recommended)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd premium-writing-app
```

### 2. Set Up Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` and add your Google OAuth credentials:
```env
GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-actual-client-secret
JWT_SECRET_KEY=generate-a-strong-random-secret-here
```

### 3. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Authorized JavaScript origins:
   - `http://localhost:3000`
7. Authorized redirect URIs:
   - `http://localhost:3000/auth/callback/google`
   - `http://localhost:8000/api/auth/google/callback`
8. Copy the **Client ID** and **Client Secret** to your `.env` file

### 4. Launch the Application

```bash
docker-compose up --build
```

This single command will:
- ✅ Start PostgreSQL database
- ✅ Build and start FastAPI backend
- ✅ Build and start Next.js frontend
- ✅ Initialize all database tables
- ✅ Generate RSA encryption keys automatically

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/docs

## 🔧 Local Development (Without Docker)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Start PostgreSQL (ensure it's running on port 5432)

6. Run the backend:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment:
```bash
cp .env.local.example .env.local
# Edit .env.local with your configuration
```

4. Run the frontend:
```bash
npm run dev
```

## 🏗️ Project Structure

```
premium-writing-app/
├── backend/
│   ├── app/
│   │   ├── api/              # API endpoints
│   │   │   ├── auth.py       # Authentication routes
│   │   │   └── dependencies.py
│   │   ├── core/             # Core functionality
│   │   │   ├── config.py     # Configuration
│   │   │   ├── database.py   # Database setup
│   │   │   └── security.py   # Double-Lock implementation
│   │   ├── models/           # Database models
│   │   │   └── user.py
│   │   ├── schemas/          # Pydantic schemas
│   │   │   └── auth.py
│   │   ├── services/         # Business logic
│   │   │   ├── user_service.py
│   │   │   └── oauth_service.py
│   │   └── main.py           # FastAPI application
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── app/                  # Next.js App Router
│   │   ├── auth/
│   │   │   └── setup/
│   │   ├── dashboard/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/           # React components
│   │   ├── AuthModal.tsx     # Authentication UI
│   │   └── SetupForm.tsx
│   ├── lib/                  # Utilities
│   │   ├── api.ts            # API client with RSA
│   │   ├── store.ts          # State management
│   │   └── utils.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── Dockerfile
│   └── .env.local.example
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔐 Security Architecture

### Double-Lock Encryption Protocol

```
CLIENT                          SERVER                      DATABASE
------                          ------                      --------
1. User enters password
   ↓
2. Fetch RSA Public Key ─────→ Generate/Load RSA Keys
   ↓
3. RSA Encrypt Password
   (Password encrypted locally)
   ↓
4. Send encrypted password ───→ 5. RSA Decrypt with Private Key
                                  (Password in memory only)
                                  ↓
                                6. Argon2 Hash
                                  (Immediate hashing)
                                  ↓
                               7. Store Hash ────────────→ [Hashed Password]
                                                           (Never plain text)
```

### Authentication Flow

1. User clicks "Sign in with Google"
2. Redirect to Google OAuth
3. User authorizes application
4. Google redirects back with auth code
5. Backend exchanges code for user info
6. Create/retrieve user from database
7. If new user → redirect to setup page
8. User sets username + password (encrypted with Double-Lock)
9. JWT token issued in HTTPOnly cookie
10. User redirected to dashboard

## 🌐 Deployment Options

### Deploy to Your PC
```bash
docker-compose up -d
```

### Deploy to AWS EC2
```bash
# Install Docker on EC2 instance
sudo yum install docker
sudo service docker start
sudo usermod -a -G docker ec2-user

# Clone and run
git clone <repo>
cd premium-writing-app
docker-compose up -d
```

### Deploy to Any Linux Server
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Run application
docker-compose up -d
```

### Deploy to DigitalOcean, Azure, GCP
The process is identical - just install Docker and run `docker-compose up -d`

## 🧪 API Endpoints

### Authentication
- `GET /api/auth/public-key` - Get RSA public key
- `GET /api/auth/google/authorize` - Initiate Google OAuth
- `GET /api/auth/google/callback` - Google OAuth callback
- `POST /api/auth/setup` - Complete user setup after OAuth
- `POST /api/auth/signin` - Sign in with username/password
- `POST /api/auth/signout` - Sign out
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user
- `GET /api/auth/check-username/{username}` - Check username availability

### Health Check
- `GET /health` - Application health status
- `GET /` - API information

## 🔍 Environment Variables

### Backend (.env)
```env
# Database
DATABASE_URL=postgresql+asyncpg://user:pass@db:5432/dbname
SYNC_DATABASE_URL=postgresql://user:pass@db:5432/dbname

# Security (Auto-generated RSA keys will be appended)
JWT_SECRET_KEY=your-secret-key

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback/google

# Application
BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
CORS_ORIGINS=http://localhost:3000
ENVIRONMENT=development
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
```

## 📊 Database Schema

### Users Table
```sql
- id (Integer, Primary Key)
- username (String, Unique)
- email (String, Unique)
- hashed_password (String)
- google_id (String, Unique, Nullable)
- oauth_provider (String, Nullable)
- full_name (String, Nullable)
- avatar_url (Text, Nullable)
- current_book_name (String, Nullable)
- is_active (Boolean)
- is_verified (Boolean)
- created_at (DateTime)
- updated_at (DateTime)
- last_login (DateTime, Nullable)
```

## 🛠️ Development Commands

### Backend
```bash
# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn app.main:app --reload

# Run with custom host/port
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Docker
```bash
# Build and start all services
docker-compose up --build

# Start in detached mode
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild specific service
docker-compose up --build backend
```

## 🔒 Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` templates
2. **Generate strong JWT secrets** - Use cryptographically secure random strings
3. **Use HTTPS in production** - Set `COOKIE_SECURE=true`
4. **Rotate secrets regularly** - Update JWT_SECRET_KEY periodically
5. **Keep dependencies updated** - Run `pip install --upgrade` and `npm update`
6. **Use environment-specific configs** - Different settings for dev/staging/prod
7. **Monitor access logs** - Track authentication attempts
8. **Implement rate limiting** - Prevent brute force attacks (future enhancement)

## 📝 License

This is a proprietary application. All rights reserved.

## 🤝 Support

For issues or questions:
1. Check existing documentation
2. Review API docs at `/api/docs`
3. Check Docker logs: `docker-compose logs`

---

**Built with ❤️ for writers who value security and freedom**
