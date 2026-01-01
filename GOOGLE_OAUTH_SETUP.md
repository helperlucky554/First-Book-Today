# Google OAuth Setup - Detailed Guide

This guide provides step-by-step instructions with screenshots descriptions for setting up Google OAuth credentials for your Premium Writing Application.

## 📋 Prerequisites

- A Google account (Gmail)
- 5 minutes of your time

## 🚀 Step-by-Step Guide

### Step 1: Access Google Cloud Console

1. Open your browser and go to: **https://console.cloud.google.com/**
2. Sign in with your Google account if not already signed in

### Step 2: Create a New Project

1. **Click** the project dropdown at the top of the page (next to "Google Cloud")
2. **Click** "NEW PROJECT" button in the top-right of the dialog
3. **Enter** project details:
   - **Project name**: "Premium Writing App" (or any name you prefer)
   - **Organization**: Leave as default (No organization)
   - **Location**: Leave as default
4. **Click** "CREATE"
5. **Wait** 10-20 seconds for the project to be created
6. **Select** your new project from the dropdown

### Step 3: Enable Google+ API

1. In the left sidebar, **click** "APIs & Services" → "Library"
   - Or use the search bar at the top: type "API Library"
2. **Search** for "Google+ API"
3. **Click** on "Google+ API" in the results
4. **Click** the blue "ENABLE" button
5. **Wait** for it to enable (5-10 seconds)

### Step 4: Configure OAuth Consent Screen

1. In the left sidebar, **click** "APIs & Services" → "OAuth consent screen"
2. **Select** "External" user type
   - This allows anyone with a Google account to sign in
3. **Click** "CREATE"

4. **Fill in** the OAuth consent screen form:

   **App Information:**
   - App name: `Premium Writing App`
   - User support email: Select your email from dropdown
   - App logo: (Optional - skip for now)

   **App Domain:**
   - Application home page: `http://localhost:3000` (for development)
   - Application privacy policy link: (Skip for now)
   - Application terms of service link: (Skip for now)

   **Authorized domains:**
   - Leave empty for now (only needed for production)

   **Developer contact information:**
   - Email addresses: Enter your email

5. **Click** "SAVE AND CONTINUE"

6. **Scopes screen:**
   - **Click** "ADD OR REMOVE SCOPES"
   - **Select** these scopes:
     - `.../auth/userinfo.email`
     - `.../auth/userinfo.profile`
     - `openid`
   - **Click** "UPDATE"
   - **Click** "SAVE AND CONTINUE"

7. **Test users screen:**
   - **Click** "ADD USERS"
   - **Enter** your Gmail address (the one you're testing with)
   - **Click** "ADD"
   - **Click** "SAVE AND CONTINUE"

8. **Summary screen:**
   - Review your settings
   - **Click** "BACK TO DASHBOARD"

### Step 5: Create OAuth Client ID

1. In the left sidebar, **click** "APIs & Services" → "Credentials"
2. **Click** "CREATE CREDENTIALS" at the top
3. **Select** "OAuth client ID" from the dropdown

4. **Configure** the OAuth client:

   **Application type:**
   - **Select** "Web application"

   **Name:**
   - **Enter** "Premium Writing App Web Client"

   **Authorized JavaScript origins:**
   - **Click** "ADD URI"
   - **Enter**: `http://localhost:3000`
   - **Click** "ADD URI" again
   - **Enter**: `http://localhost:8000`

   **Authorized redirect URIs:**
   - **Click** "ADD URI"
   - **Enter**: `http://localhost:3000/auth/callback/google`
   - **Click** "ADD URI" again
   - **Enter**: `http://localhost:8000/api/auth/google/callback`

5. **Click** "CREATE"

### Step 6: Save Your Credentials

1. A dialog will appear showing your credentials:
   - **Client ID**: Something like `123456789-abcdefg.apps.googleusercontent.com`
   - **Client Secret**: Something like `GOCSPX-abcdefg123456789`

2. **IMPORTANT**: Copy these values immediately!

3. **Option A - Download JSON:**
   - **Click** "DOWNLOAD JSON" button
   - Save the file securely
   - You can extract values from this file later

4. **Option B - Copy manually:**
   - **Click** the copy icon next to Client ID
   - Paste it somewhere safe (e.g., Notepad)
   - **Click** the copy icon next to Client Secret
   - Paste it somewhere safe

5. **Click** "OK" to close the dialog

### Step 7: Configure Your Application

1. **Open** your application's `.env` file:
   ```bash
   # On Mac/Linux:
   nano .env
   
   # On Windows:
   notepad .env
   ```

2. **Paste** your credentials:
   ```env
   GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-your-actual-client-secret
   JWT_SECRET_KEY=generate-a-random-string-here
   ```

3. **Generate** a JWT secret:
   ```bash
   # On Mac/Linux:
   openssl rand -hex 32
   
   # On Windows PowerShell:
   -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
   ```

4. **Save** the file

### Step 8: Test Your Configuration

1. **Start** your application:
   ```bash
   docker-compose up --build
   ```

2. **Open** browser to: http://localhost:3000

3. **Click** "Get Started" → "Continue with Google"

4. **Verify** you see the Google sign-in page with your app name

5. **Sign in** with your test user account

6. **Verify** you're redirected back to your app

## 🔧 For Production Deployment

When deploying to production, you'll need to update your OAuth settings:

### Update Authorized Domains

1. **Go to** OAuth consent screen
2. **Add** your production domain: `yourdomain.com`
3. **Click** "SAVE"

### Update Authorized URIs

1. **Go to** Credentials
2. **Click** on your OAuth client ID
3. **Add** production URIs:

   **Authorized JavaScript origins:**
   - `https://yourdomain.com`
   - `https://api.yourdomain.com`

   **Authorized redirect URIs:**
   - `https://yourdomain.com/auth/callback/google`
   - `https://api.yourdomain.com/api/auth/google/callback`

4. **Click** "SAVE"

### Publish Your App

1. **Go to** OAuth consent screen
2. **Click** "PUBLISH APP"
3. **Click** "CONFIRM"

**Note**: If you only need your app for personal use or a small group, you can leave it in "Testing" mode and just add test users.

## ❓ Troubleshooting

### Error: "redirect_uri_mismatch"

**Problem**: The redirect URI doesn't match what's configured in Google Cloud Console.

**Solution**:
1. Go to Google Cloud Console → Credentials
2. Click your OAuth client ID
3. Verify the **exact** URIs are configured:
   - `http://localhost:3000/auth/callback/google`
   - `http://localhost:8000/api/auth/google/callback`
4. **Important**: No trailing slashes, exact protocol (http vs https)

### Error: "Access blocked: This app's request is invalid"

**Problem**: OAuth consent screen not configured properly.

**Solution**:
1. Go to OAuth consent screen
2. Complete all required fields
3. Add your email as a test user
4. Save changes

### Error: "This app isn't verified"

**Problem**: App is in testing mode and not verified by Google.

**Solution**:
- For development: Click "Advanced" → "Go to [App Name] (unsafe)"
- For production: Submit for Google verification or keep in testing mode with specific test users

### Can't find Google+ API

**Problem**: Google+ API might be deprecated or renamed.

**Solution**:
- Try searching for "Google Identity" or "Google Sign-In API"
- Or proceed without enabling a specific API - OAuth should still work

### Error: "Invalid client"

**Problem**: Client ID or Client Secret is incorrect.

**Solution**:
1. Go to Credentials in Google Cloud Console
2. Click your OAuth client ID
3. Verify Client ID matches exactly
4. Click "RESET SECRET" if needed
5. Update your `.env` file with new values

## 📚 Additional Resources

- **Google OAuth Documentation**: https://developers.google.com/identity/protocols/oauth2
- **Google Cloud Console**: https://console.cloud.google.com/
- **OAuth 2.0 Playground**: https://developers.google.com/oauthplayground/

## ✅ Verification Checklist

Before starting your application, verify:

- [ ] Google Cloud project created
- [ ] Google+ API (or equivalent) enabled
- [ ] OAuth consent screen configured
- [ ] Test user added
- [ ] OAuth client ID created
- [ ] Authorized JavaScript origins added
- [ ] Authorized redirect URIs added (both frontend and backend)
- [ ] Client ID copied to `.env` file
- [ ] Client Secret copied to `.env` file
- [ ] JWT secret generated and added
- [ ] `.env` file saved

---

**You're all set!** Your Google OAuth is configured and ready to use. 🎉
