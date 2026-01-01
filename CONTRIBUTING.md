# Contributing to Premium Writing Application

Thank you for your interest in contributing to this project! This guide will help you understand the codebase and contribute effectively.

## 🎯 Project Philosophy

This is **production-ready code**, not a demo or template. Every line of code should be:
- **Secure**: No security shortcuts or placeholders
- **Performant**: Optimized for real-world usage
- **Maintainable**: Clear, well-documented, and modular
- **Portable**: Works on any platform without cloud lock-in

## 🏗️ Architecture Overview

### Backend (FastAPI)
- **Location**: `/backend/app/`
- **Language**: Python 3.11+ with type hints
- **Framework**: FastAPI (async)
- **Database**: PostgreSQL with async SQLAlchemy
- **Authentication**: JWT + OAuth 2.0
- **Security**: Custom Double-Lock protocol

### Frontend (Next.js)
- **Location**: `/frontend/`
- **Language**: TypeScript
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **State**: Zustand
- **API Client**: Axios with RSA encryption

## 📁 Code Organization

### Backend Structure
```
backend/app/
├── api/              # API endpoints
│   ├── auth.py       # Authentication routes
│   └── dependencies.py  # Middleware & auth checks
├── core/             # Core functionality
│   ├── config.py     # Settings & env vars
│   ├── database.py   # DB connection & sessions
│   └── security.py   # Double-Lock encryption
├── models/           # SQLAlchemy ORM models
│   └── user.py       # User table definition
├── schemas/          # Pydantic validation schemas
│   └── auth.py       # Request/response models
├── services/         # Business logic layer
│   ├── user_service.py   # User operations
│   └── oauth_service.py  # OAuth handling
└── main.py           # FastAPI app initialization
```

### Frontend Structure
```
frontend/
├── app/              # Next.js pages (App Router)
│   ├── auth/setup/   # Post-OAuth setup
│   ├── dashboard/    # Protected dashboard
│   ├── layout.tsx    # Root layout
│   └── page.tsx      # Landing page
├── components/       # React components
│   ├── AuthModal.tsx # Auth UI
│   └── SetupForm.tsx # User setup
└── lib/              # Utilities & helpers
    ├── api.ts        # API client
    ├── store.ts      # State management
    └── utils.ts      # Helper functions
```

## 🎨 Code Style Guidelines

### Python (Backend)

**Naming Conventions:**
```python
# Classes: PascalCase
class UserService:
    pass

# Functions/Methods: snake_case
async def get_user_by_id(user_id: int) -> User:
    pass

# Constants: UPPER_SNAKE_CASE
JWT_ALGORITHM = "HS256"

# Private methods: _leading_underscore
def _internal_helper():
    pass
```

**Type Hints:**
```python
# Always use type hints
from typing import Optional, List

async def create_user(
    db: AsyncSession,
    email: str,
    username: Optional[str] = None,
) -> User:
    pass
```

**Async/Await:**
```python
# Use async for I/O operations
async def get_user(db: AsyncSession, user_id: int) -> User:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()
```

**Error Handling:**
```python
# Specific exceptions
from fastapi import HTTPException, status

if not user:
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="User not found"
    )
```

### TypeScript (Frontend)

**Naming Conventions:**
```typescript
// Components: PascalCase
export default function AuthModal() {}

// Functions: camelCase
function handleSubmit() {}

// Constants: UPPER_SNAKE_CASE or camelCase
const API_URL = 'http://localhost:8000/api';
const maxRetries = 3;

// Interfaces/Types: PascalCase
interface UserResponse {
  id: number;
  username: string;
}
```

**Type Safety:**
```typescript
// Always define types/interfaces
interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

// Use proper typing
const [user, setUser] = useState<User | null>(null);
```

**React Hooks:**
```typescript
// Custom hooks start with 'use'
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  return { user, setUser };
}
```

## 🔒 Security Guidelines

### Never Commit Secrets
```bash
# Always in .gitignore
.env
.env.local
*.pem
*.key
```

### Password Handling
```python
# NEVER log or store plain passwords
# ✅ Correct:
decrypted_password = rsa_manager.decrypt_password(encrypted_password)
hashed_password = hash_password(decrypted_password)
user.hashed_password = hashed_password

# ❌ Wrong:
print(f"Password: {decrypted_password}")  # NEVER
logging.info(f"User password: {password}")  # NEVER
```

### Input Validation
```python
# Use Pydantic schemas
class SignInRequest(BaseModel):
    identifier: str = Field(..., min_length=3, max_length=100)
    encrypted_password: str
    
    @validator('identifier')
    def validate_identifier(cls, v):
        # Custom validation
        return v.strip()
```

### SQL Injection Prevention
```python
# ✅ Use ORM (parameterized queries)
user = await db.execute(select(User).where(User.id == user_id))

# ❌ Never use string concatenation
query = f"SELECT * FROM users WHERE id = {user_id}"  # DANGEROUS!
```

## 📝 Adding New Features

### Backend: Add New API Endpoint

1. **Define Schema** (`backend/app/schemas/your_feature.py`):
```python
from pydantic import BaseModel

class FeatureRequest(BaseModel):
    name: str
    description: str

class FeatureResponse(BaseModel):
    id: int
    name: str
    created_at: datetime
    
    class Config:
        from_attributes = True
```

2. **Create Service** (`backend/app/services/feature_service.py`):
```python
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.feature import Feature

class FeatureService:
    @staticmethod
    async def create_feature(db: AsyncSession, data: dict) -> Feature:
        feature = Feature(**data)
        db.add(feature)
        await db.commit()
        await db.refresh(feature)
        return feature
```

3. **Add API Route** (`backend/app/api/feature.py`):
```python
from fastapi import APIRouter, Depends
from app.api.dependencies import get_current_active_user

router = APIRouter(prefix="/features", tags=["Features"])

@router.post("/", response_model=FeatureResponse)
async def create_feature(
    request: FeatureRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    feature = await FeatureService.create_feature(db, request.dict())
    return FeatureResponse.model_validate(feature)
```

4. **Register Router** (`backend/app/main.py`):
```python
from app.api import feature

app.include_router(feature.router, prefix="/api")
```

### Frontend: Add New Component

1. **Create Component** (`frontend/components/YourComponent.tsx`):
```typescript
'use client';

import { useState } from 'react';

interface YourComponentProps {
  title: string;
  onSubmit: (data: any) => void;
}

export default function YourComponent({ title, onSubmit }: YourComponentProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ value });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>{title}</h2>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="px-4 py-2 border-2 border-gray-300 rounded-xl"
      />
      <button type="submit">Submit</button>
    </form>
  );
}
```

2. **Use Component**:
```typescript
import YourComponent from '@/components/YourComponent';

<YourComponent
  title="My Feature"
  onSubmit={(data) => console.log(data)}
/>
```

## 🧪 Testing

### Backend Testing (Future)
```python
# tests/test_auth.py
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_signin(client: AsyncClient):
    response = await client.post("/api/auth/signin", json={
        "identifier": "testuser",
        "encrypted_password": "...",
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
```

### Frontend Testing (Future)
```typescript
// __tests__/AuthModal.test.tsx
import { render, screen } from '@testing-library/react';
import AuthModal from '@/components/AuthModal';

test('renders auth modal', () => {
  render(<AuthModal isOpen={true} onClose={() => {}} />);
  expect(screen.getByText('Sign In')).toBeInTheDocument();
});
```

## 🐛 Debugging

### Backend Debugging
```bash
# View backend logs
docker-compose logs -f backend

# Access backend container
docker-compose exec backend bash

# Run Python REPL in context
docker-compose exec backend python
>>> from app.core.database import engine
>>> print(engine)
```

### Frontend Debugging
```bash
# View frontend logs
docker-compose logs -f frontend

# Access frontend container
docker-compose exec frontend sh

# Check Next.js build
docker-compose exec frontend npm run build
```

### Database Debugging
```bash
# Access database
docker-compose exec db psql -U writing_user -d writing_app

# List tables
\dt

# Query users
SELECT id, username, email FROM users;

# Exit
\q
```

## 📦 Dependencies

### Adding Backend Dependencies
```bash
# Add to requirements.txt
echo "package-name==1.0.0" >> backend/requirements.txt

# Rebuild
docker-compose up --build backend
```

### Adding Frontend Dependencies
```bash
# Access frontend container
docker-compose exec frontend sh

# Install package
npm install package-name

# Or manually add to package.json and rebuild
```

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Update environment variables for production
- [ ] Set `COOKIE_SECURE=true`
- [ ] Set `ENVIRONMENT=production`
- [ ] Generate strong `JWT_SECRET_KEY`
- [ ] Configure production Google OAuth URLs
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Enable database encryption at rest
- [ ] Implement rate limiting
- [ ] Set up monitoring and logging
- [ ] Test all authentication flows
- [ ] Verify CORS configuration
- [ ] Review security headers

## 📞 Getting Help

- **Documentation**: Check README.md, SETUP_GUIDE.md
- **API Docs**: http://localhost:8000/api/docs
- **Logs**: `docker-compose logs -f`

## 🎯 Pull Request Guidelines

1. **Branch naming**: `feature/your-feature` or `fix/your-fix`
2. **Commits**: Clear, descriptive messages
3. **Testing**: Test your changes thoroughly
4. **Documentation**: Update relevant docs
5. **Code style**: Follow existing patterns
6. **Security**: No secrets in code
7. **Performance**: No performance regressions

## 📄 License

This is proprietary software. All rights reserved.

---

**Thank you for contributing to make this application better!** 🙏
