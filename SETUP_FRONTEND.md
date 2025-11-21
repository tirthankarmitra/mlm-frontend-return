# MLM Frontend - Setup Instructions

## 🚀 Quick Setup Guide

Follow these steps to get the frontend application running on your machine.

## 📍 Project Location

This is a **standalone frontend project** located at:
```
/Users/tirthankarmitra/mlm-frontend/
```

The backend API is a separate project at:
```
/Users/tirthankarmitra/mlm-backend/
```

## Prerequisites

Make sure you have the following installed:

- **Node.js**: Version 18 or higher
  ```bash
  node --version  # Should show v18.x.x or higher
  ```

- **npm**: Comes with Node.js
  ```bash
  npm --version   # Should show 9.x.x or higher
  ```

- **Backend API**: Spring Boot application must be running on `http://localhost:8080`

## Step-by-Step Installation

### 1. Navigate to Frontend Directory

```bash
cd /Users/tirthankarmitra/mlm-frontend
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages:
- React 18.2
- TypeScript 5.2
- Material-UI 5.14
- Redux Toolkit 2.0
- Vite 5.0
- And 30+ other dependencies

**Expected time**: 2-3 minutes

### 3. Create Environment File

```bash
cp .env.example .env
```

Then edit `.env` if your backend is running on a different URL:

```env
# Default configuration (works if backend is on localhost:8080)
VITE_API_URL=http://localhost:8080/api/v1

# If backend is elsewhere, update accordingly:
# VITE_API_URL=https://your-backend-url.com/api/v1
```

### 4. Start Development Server

```bash
npm run dev
```

You should see output like:

```
  VITE v5.0.8  ready in 1234 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### 5. Open in Browser

Navigate to: **http://localhost:3000**

You should see the MLM Portal login page with a beautiful gradient background.

## 🔗 Backend Setup

Before running the frontend, ensure the backend is running:

### Start Backend

```bash
# In a separate terminal
cd /Users/tirthankarmitra/mlm-backend
mvn spring-boot:run
```

The backend API will be available at `http://localhost:8080`

### Verify Backend is Running

```bash
curl http://localhost:8080/actuator/health
```

Should return:
```json
{"status":"UP"}
```

## 🧪 Verify Installation

### Test Login

Use these default credentials (after running database migrations):

**Admin Account**:
```
Email: admin@mlm.com
Password: Admin@123
```

**BDU Account**:
```
Email: bdu001@mlm.com  
Password: Bdu@123456
```

### Check Features

After logging in, verify:

1. ✅ Dashboard loads with statistics
2. ✅ Navigation sidebar is visible
3. ✅ Can navigate to different pages
4. ✅ Profile page shows user information
5. ✅ Charts are rendering correctly

## 📱 PWA Installation (Optional)

### Desktop (Chrome/Edge)

1. Look for the install icon (⊕) in the address bar
2. Click "Install MLM Portal"
3. The app will open in a standalone window

### Mobile (iOS Safari)

1. Tap the Share button
2. Select "Add to Home Screen"
3. Tap "Add"
4. App icon appears on home screen

### Mobile (Android Chrome)

1. Tap the menu (⋮)
2. Select "Add to Home screen"
3. Tap "Add"
4. App icon appears on home screen

## 🏗️ Build for Production

### Build the Application

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

**Output**:
```
✓ 1234 modules transformed.
dist/index.html                   2.34 kB │ gzip:  1.23 kB
dist/assets/index-abc123.css     45.67 kB │ gzip: 12.34 kB
dist/assets/index-def456.js     234.56 kB │ gzip: 78.90 kB
✓ built in 12.34s
```

### Preview Production Build

```bash
npm run preview
```

Opens at `http://localhost:4173`

## 🐛 Troubleshooting

### Issue: Port 3000 is already in use

**Solution 1**: Kill the process using port 3000
```bash
# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Solution 2**: Use a different port
```bash
npm run dev -- --port 3001
```

### Issue: npm install fails

**Solution**: Clear npm cache and reinstall
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Issue: TypeScript errors

**Solution**: Run type checking
```bash
npm run type-check
```

Fix any type errors shown.

### Issue: API requests fail (CORS)

**Symptoms**: Console shows CORS errors

**Solution**: Ensure backend has CORS configured for `http://localhost:3000`

In Spring Boot backend (`SecurityConfig.java`):
```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.addAllowedOrigin("http://localhost:3000");
    configuration.addAllowedMethod("*");
    configuration.addAllowedHeader("*");
    configuration.setAllowCredentials(true);
    // ... rest of config
}
```

### Issue: Page is blank after login

**Symptoms**: Login succeeds but shows blank page

**Solution**: Check browser console for errors

Common causes:
1. Backend not running
2. API endpoint mismatch
3. Missing data in database
4. JavaScript error

**Debug**:
```bash
# Open browser DevTools (F12)
# Check Console tab for errors
# Check Network tab for failed requests
```

### Issue: Charts not displaying

**Solution**: Ensure data is returned from API

```bash
# Test dashboard API manually:
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:8080/api/v1/dashboard/summary
```

### Issue: Images not loading

**Solution**: Add images to `public/` folder

```bash
# Create required PWA icons
public/
  ├── pwa-192x192.png
  ├── pwa-512x512.png
  └── favicon.ico
```

You can use placeholder images or generate them from your logo.

## 📝 Development Commands

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Type checking
npm run type-check

# Format code (if prettier is added)
npm run format
```

### Hot Module Replacement (HMR)

Vite supports HMR - changes are reflected instantly without full page reload.

Just save your files and see changes immediately!

## 🔧 Configuration Files

### vite.config.ts
- Build configuration
- PWA settings
- Proxy configuration for API
- Path aliases (@/ = src/)

### tsconfig.json
- TypeScript compiler options
- Strict type checking
- Path mappings

### package.json
- Dependencies
- Scripts
- Project metadata

## 📚 Project Structure

```
mlm-frontend/
├── public/              # Static assets
│   └── manifest.json   # PWA manifest
├── src/
│   ├── components/     # Reusable components
│   │   └── layouts/    # Layout components
│   ├── pages/          # Page components
│   │   ├── auth/       # Login, Register
│   │   ├── dashboard/  # Dashboard
│   │   ├── investments/# Investment management
│   │   ├── commissions/# Commission tracking
│   │   ├── network/    # Network visualization
│   │   ├── profile/    # User profile
│   │   ├── members/    # Member management (Admin)
│   │   └── payouts/    # Payout batches (Admin)
│   ├── services/       # API services
│   ├── store/          # Redux store
│   ├── types/          # TypeScript types
│   ├── utils/          # Utilities
│   └── App.tsx         # Main component
├── FRONTEND_GUIDE.md   # Comprehensive documentation
├── FRONTEND_SUMMARY.md # Project overview
├── SETUP_FRONTEND.md   # This file
├── README.md           # Quick start
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 🎯 Next Steps

1. ✅ Install dependencies
2. ✅ Start backend API
3. ✅ Start frontend dev server
4. ✅ Test login
5. ✅ Explore features
6. 📝 Customize as needed
7. 🚀 Deploy to production

## 🌐 Deployment

### Option 1: Netlify

```bash
# Build
npm run build

# Deploy
npx netlify-cli deploy --prod --dir=dist
```

### Option 2: Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Option 3: AWS S3 + CloudFront

```bash
# Build
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront
aws cloudfront create-invalidation \
    --distribution-id YOUR_DIST_ID \
    --paths "/*"
```

### Environment Variables for Production

Create `.env.production`:
```env
VITE_API_URL=https://api.yourdomain.com/api/v1
```

Build with production env:
```bash
npm run build
```

## 🔐 Security Notes

### Before Deploying to Production:

1. ✅ Update `VITE_API_URL` to production API URL
2. ✅ Enable HTTPS (required for PWA)
3. ✅ Configure CORS on backend for production domain
4. ✅ Enable rate limiting
5. ✅ Add security headers
6. ✅ Test all functionality
7. ✅ Run security audit: `npm audit`

### Production Checklist

- [ ] All API endpoints tested
- [ ] Authentication working
- [ ] File uploads working
- [ ] Charts rendering
- [ ] Responsive on all devices
- [ ] PWA installable
- [ ] Error handling working
- [ ] Loading states present
- [ ] No console errors
- [ ] Performance optimized

## 📞 Getting Help

### Resources

- **React Docs**: https://react.dev
- **Material-UI**: https://mui.com
- **Redux Toolkit**: https://redux-toolkit.js.org
- **Vite**: https://vitejs.dev
- **TypeScript**: https://www.typescriptlang.org

### Documentation Files

- **README.md** - Quick overview and getting started
- **SETUP_FRONTEND.md** - This file (detailed setup)
- **FRONTEND_GUIDE.md** - Comprehensive feature guide
- **FRONTEND_SUMMARY.md** - Complete project summary

### Common Commands Reference

```bash
# Install a new package
npm install package-name

# Remove a package
npm uninstall package-name

# Update all packages
npm update

# Check for outdated packages
npm outdated

# Run security audit
npm audit

# Fix security issues
npm audit fix
```

## 🔄 Full System Startup

To run the complete MLM system:

### Terminal 1: Backend
```bash
cd /Users/tirthankarmitra/mlm-backend
mvn spring-boot:run
```

### Terminal 2: Frontend
```bash
cd /Users/tirthankarmitra/mlm-frontend
npm run dev
```

### Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **H2 Database**: http://localhost:8080/h2-console (if enabled)

## ✅ Success Criteria

Your installation is successful if:

1. ✅ `npm run dev` starts without errors
2. ✅ Browser opens to http://localhost:3000
3. ✅ Login page is visible and styled correctly
4. ✅ Can login with test credentials
5. ✅ Dashboard loads with data
6. ✅ Navigation works
7. ✅ No console errors

If all checks pass, you're ready to use the application! 🎉

---

**Project Location**: `/Users/tirthankarmitra/mlm-frontend/`
**Backend Location**: `/Users/tirthankarmitra/mlm-backend/`

**Happy Coding! 🚀**
