# MLM Frontend Application - Complete Guide

## 📋 Overview

A comprehensive **React + TypeScript** web portal and **Progressive Web App (PWA)** for Multi-Level Marketing management, built with modern technologies and best practices.

## 🏗️ Architecture

### Technology Stack

- **Framework**: React 18.2 with TypeScript 5.2
- **State Management**: Redux Toolkit 2.0
- **UI Library**: Material-UI (MUI) 5.14
- **Build Tool**: Vite 5.0
- **HTTP Client**: Axios 1.6
- **Forms**: Formik 2.4 + Yup 1.3
- **Charts**: Recharts 2.10
- **Date Handling**: date-fns 3.0
- **PWA**: vite-plugin-pwa 0.17

### Folder Structure

```
frontend/
├── public/                      # Static assets
│   ├── manifest.json           # PWA manifest
│   ├── pwa-192x192.png        # PWA icons
│   └── pwa-512x512.png
├── src/
│   ├── components/             # Reusable components
│   │   └── layouts/
│   │       ├── AuthLayout.tsx
│   │       └── DashboardLayout.tsx
│   ├── pages/                  # Page components
│   │   ├── auth/
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── dashboard/
│   │   │   └── Dashboard.tsx
│   │   ├── investments/
│   │   │   ├── Investments.tsx
│   │   │   ├── CreateInvestment.tsx
│   │   │   └── InvestmentDetail.tsx
│   │   ├── commissions/
│   │   │   └── Commissions.tsx
│   │   ├── network/
│   │   │   └── Network.tsx
│   │   ├── profile/
│   │   │   └── Profile.tsx
│   │   ├── members/           # Admin only
│   │   │   └── Members.tsx
│   │   └── payouts/           # Admin only
│   │       └── PayoutBatches.tsx
│   ├── services/              # API layer
│   │   └── api.ts
│   ├── store/                 # Redux store
│   │   ├── index.ts
│   │   ├── hooks.ts
│   │   └── slices/
│   │       └── authSlice.ts
│   ├── types/                 # TypeScript types
│   │   └── index.ts
│   ├── utils/                 # Utilities
│   │   └── axios.ts
│   ├── App.tsx                # Main app component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on `http://localhost:8080`

### Installation

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## 📱 Features

### 1. Authentication System

**Files**: 
- `src/pages/auth/Login.tsx`
- `src/pages/auth/Register.tsx`
- `src/store/slices/authSlice.ts`

**Features**:
- JWT-based authentication with refresh tokens
- Secure password validation (8+ chars, uppercase, lowercase, number, special char)
- Auto token refresh on expiry
- Remember me functionality
- Multi-step registration form

**Login Flow**:
1. User enters email and password
2. API validates credentials
3. Access token (1 hour) and refresh token (7 days) returned
4. Tokens stored in localStorage
5. User redirected to dashboard

### 2. Role-Based Dashboard

**File**: `src/components/layouts/DashboardLayout.tsx`

**Roles**:
- **ADMIN**: Full system access
- **BDU**: Level 2, can recruit, fixed 2% commission
- **IBU**: Levels 3-7, can recruit
- **SUBSCRIBER**: Level 7, cannot recruit

**Navigation Items by Role**:
```typescript
ADMIN:       Dashboard, Investments, Commissions, Network, Members, Payouts
BDU/IBU:     Dashboard, Investments, Commissions, Network
SUBSCRIBER:  Dashboard, Investments, Commissions
```

### 3. Dashboard

**File**: `src/pages/dashboard/Dashboard.tsx`

**Features**:
- Real-time statistics cards
- Earnings breakdown (Direct, Passive, Returns)
- Interactive charts (Bar, Pie, Line)
- Investment progress tracking
- Upcoming payouts calendar
- Network size metrics

**Key Metrics**:
- Total Invested
- Total Earnings (Paid + Pending)
- Network Size (Total + Active)
- Team Investment

### 4. Investment Management

**Files**:
- `src/pages/investments/Investments.tsx`
- `src/pages/investments/CreateInvestment.tsx`
- `src/pages/investments/InvestmentDetail.tsx`

**Features**:
- Create new investments (₹500 - ₹5,00,000)
- Upload payment proof (PDF, JPG, PNG)
- Admin approval workflow
- Track investment status
- View expected returns (14% monthly for 10 months)
- Filter by status, date range

**Investment Flow**:
1. Member creates investment request
2. Uploads payment proof
3. Status: PENDING
4. Admin reviews and approves/rejects
5. On approval:
   - Member activated (if first investment)
   - Direct commissions calculated
   - 10-month return schedule created
   - Passive commission schedule created
   - Notifications sent

### 5. Commission Tracking

**File**: `src/pages/commissions/Commissions.tsx`

**Three Types**:

1. **Direct Commissions** (Weekly payout)
   - Parent: 8%
   - Grandparent: 3%
   - Level +3: 1%
   - Level +4: 0.5%
   - Level +5: 0.5%
   - BDU: 2% (fixed from all)

2. **Passive Commissions** (Monthly payout)
   - 20% of monthly returns distributed:
   - Level +1: 50% of 20%
   - Level +2: 20% of 20%
   - Level +3: 10% of 20%
   - Level +4: 5% of 20%
   - Level +5: 5% of 20%
   - Level +6: 10% of 20%

3. **Investment Returns** (Monthly payout)
   - 14% of investment amount
   - Paid for 10 months
   - Total: 140% returns

**Features**:
- Tabbed interface for each type
- Filter by status (Pending, Scheduled, Paid)
- Summary cards showing totals
- Detailed transaction history
- Payment status tracking

### 6. Network Visualization

**File**: `src/pages/network/Network.tsx`

**Features**:
- View downline members (2 levels deep)
- Network statistics:
  - Total members
  - Active members
  - Team investment
  - Level breakdown
- Member details table
- Hierarchical view
- Performance metrics

### 7. Profile Management

**File**: `src/pages/profile/Profile.tsx`

**Features**:
- Edit personal information
- Update bank details
- View KYC status
- See sponsor information
- Account activation date
- Member code and level

**Editable Fields**:
- Name
- Phone
- Address
- Bank account details

### 8. Admin Features

#### Member Management
**File**: `src/pages/members/Members.tsx`

**Features**:
- View all members (paginated)
- Filter by type, status, level
- Search by name, email, code
- View KYC status
- Suspend/activate members

#### Payout Batches
**File**: `src/pages/payouts/PayoutBatches.tsx`

**Features**:
- View payout batches
- Process weekly direct commission payouts
- Process monthly returns and passive payouts
- Track batch status
- View payout history

**Batch Types**:
- **WEEKLY_DIRECT**: Fridays
- **MONTHLY_RETURNS_PASSIVE**: 1st of month

## 🔐 Security

### Authentication

**Token Management**:
```typescript
// Access token stored in localStorage
localStorage.setItem('accessToken', token);

// Axios interceptor adds token to requests
config.headers.Authorization = `Bearer ${token}`;

// Auto refresh on 401
if (error.response?.status === 401) {
  const newToken = await refreshToken();
  // Retry original request
}
```

**Protected Routes**:
```typescript
function ProtectedRoute({ children }) {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" />;
}
```

### Input Validation

**Formik + Yup**:
```typescript
const validationSchema = Yup.object({
  email: Yup.string()
    .email('Invalid email')
    .required('Email is required'),
  password: Yup.string()
    .min(8, 'Min 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, 
             'Must contain uppercase, lowercase, number, special char')
    .required('Password is required'),
});
```

## 📱 PWA Features

### Configuration

**File**: `vite.config.ts`

```typescript
VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'MLM Management System',
    short_name: 'MLM Portal',
    theme_color: '#1976d2',
    icons: [
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' }
    ]
  }
})
```

### Service Worker

**Features**:
- Automatic updates
- Offline capability
- API response caching
- Background sync
- Install prompt

### Installation

**Desktop**:
1. Click install icon in address bar
2. Click "Install"

**Mobile**:
1. Open in browser
2. Tap "Add to Home Screen"
3. App icon added to home screen

## 🎨 UI/UX Design

### Theme

**Material-UI Theme**:
```typescript
const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },     // Blue
    secondary: { main: '#dc004e' },   // Pink
    success: { main: '#4caf50' },     // Green
    warning: { main: '#ff9800' },     // Orange
    error: { main: '#f44336' },       // Red
  },
});
```

### Responsive Design

- **Mobile**: < 600px (sm)
- **Tablet**: 600px - 960px (md)
- **Desktop**: > 960px (lg)

**Responsive Grid**:
```typescript
<Grid container spacing={3}>
  <Grid item xs={12} sm={6} md={4}>
    {/* Card */}
  </Grid>
</Grid>
```

### Charts

**Recharts Components**:
- **BarChart**: Earnings breakdown
- **PieChart**: Earnings distribution
- **LineChart**: Growth trends
- **AreaChart**: Network expansion

## 🔌 API Integration

### API Service Layer

**File**: `src/services/api.ts`

**Structure**:
```typescript
export const authApi = {
  login: (data) => axios.post('/auth/login', data),
  register: (data) => axios.post('/auth/register', data),
  logout: () => axios.post('/auth/logout'),
};

export const investmentApi = {
  createInvestment: (data) => axios.post('/investments', data),
  getAllInvestments: (params) => axios.get('/investments', { params }),
  approveInvestment: (id, notes) => axios.put(`/investments/${id}/approve`, { notes }),
};

// ... more API methods
```

### Axios Configuration

**File**: `src/utils/axios.ts`

**Features**:
- Base URL configuration
- Request interceptors (add auth token)
- Response interceptors (handle errors)
- Automatic token refresh
- Error toast notifications

## 📊 State Management

### Redux Store

**File**: `src/store/index.ts`

```typescript
export const store = configureStore({
  reducer: {
    auth: authReducer,
    // Add more reducers as needed
  },
});
```

### Auth Slice

**File**: `src/store/slices/authSlice.ts`

**State**:
```typescript
interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
```

**Actions**:
- `login`: Authenticate user
- `register`: Create new account
- `logout`: Clear credentials
- `updateUser`: Update user info

## 🧪 Testing

### Unit Tests (Coming Soon)

```bash
npm run test
```

### E2E Tests (Coming Soon)

```bash
npm run test:e2e
```

## 📦 Deployment

### Build

```bash
npm run build
```

Output: `dist/` folder

### Serve

Static hosting (Netlify, Vercel, AWS S3):

```bash
# Upload dist/ folder to hosting service
```

### Environment Variables

**Production `.env`**:
```env
VITE_API_URL=https://api.example.com/api/v1
```

## 🔧 Troubleshooting

### Common Issues

1. **API Connection Error**
   - Check backend is running
   - Verify `VITE_API_URL` in `.env`
   - Check CORS settings

2. **Build Fails**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Clear cache: `npm run clean`
   - Check TypeScript errors: `npm run type-check`

3. **PWA Not Installing**
   - Ensure HTTPS (or localhost)
   - Check manifest.json is valid
   - Clear browser cache

## 📝 Best Practices

1. **Code Organization**
   - Keep components small and focused
   - Use TypeScript for type safety
   - Follow naming conventions

2. **Performance**
   - Lazy load routes
   - Optimize images
   - Use React.memo for expensive components
   - Implement virtual scrolling for long lists

3. **Security**
   - Never commit `.env` files
   - Validate all user inputs
   - Sanitize data before display
   - Use HTTPS in production

## 🚀 Future Enhancements

- [ ] Push notifications
- [ ] Real-time updates with WebSocket
- [ ] Advanced analytics dashboard
- [ ] Export reports (PDF, CSV)
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Biometric authentication
- [ ] Voice commands
- [ ] AR member hierarchy visualization

## 📞 Support

For issues or questions:
- Create an issue in the repository
- Contact development team
- Check documentation

---

**Built with ❤️ using React + TypeScript + Material-UI**

