# MLM Management System - Frontend

A comprehensive React-based web portal and Progressive Web App (PWA) for Multi-Level Marketing management.

## Features

- 🔐 **Authentication**: Secure JWT-based authentication with refresh tokens
- 📱 **PWA Support**: Installable mobile app experience
- 👥 **Role-Based Access**: Admin, BDU, IBU, and Subscriber roles
- 💰 **Investment Management**: Create, track, and approve investments
- 📊 **Dashboard**: Real-time statistics and analytics
- 🌳 **Network Visualization**: View downline members and hierarchy
- 💵 **Commission Tracking**: Direct, passive, and investment returns
- 👤 **Profile Management**: Update personal and bank details
- 📈 **Charts & Analytics**: Visual representation of earnings and growth

## Tech Stack

- **Framework**: React 18 + TypeScript
- **State Management**: Redux Toolkit
- **UI Library**: Material-UI (MUI)
- **Forms**: Formik + Yup
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **PWA**: vite-plugin-pwa

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8080`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update `.env` with your API URL if different from default

### Development

Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable components
│   └── layouts/        # Layout components
├── pages/              # Page components
│   ├── auth/           # Authentication pages
│   ├── dashboard/      # Dashboard pages
│   ├── investments/    # Investment management
│   ├── commissions/    # Commission tracking
│   ├── network/        # Network visualization
│   ├── profile/        # User profile
│   ├── members/        # Member management (Admin)
│   └── payouts/        # Payout batches (Admin)
├── services/           # API service layer
├── store/              # Redux store and slices
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── App.tsx             # Main app component
└── main.tsx            # App entry point
```

## Key Features by Role

### Admin
- View all members and investments
- Approve/reject investments
- Process payout batches
- Full system access

### BDU (Business Development Unit)
- Create downline members
- Track network performance
- View commissions and earnings
- Make investments

### IBU (Independent Business Unit)
- Create downline members
- Track network performance
- View commissions and earnings
- Make investments

### Subscriber
- View own investments
- Track returns and commissions
- Update profile

## PWA Features

The app is fully installable as a Progressive Web App with:

- Offline capability
- Add to home screen
- App-like experience
- Background sync
- Push notifications (coming soon)

### Installing as PWA

#### Desktop
1. Open the app in Chrome/Edge
2. Click the install icon in the address bar
3. Click "Install"

#### Mobile
1. Open the app in Safari/Chrome
2. Tap the share button
3. Select "Add to Home Screen"

## API Integration

The app communicates with the backend API at `/api/v1`. Key endpoints:

- `/auth/*` - Authentication
- `/members/*` - Member management
- `/investments/*` - Investment operations
- `/commissions/*` - Commission tracking
- `/payouts/*` - Payout management
- `/dashboard/*` - Dashboard data

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: `http://localhost:8080/api/v1`)

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome for Android)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

Copyright © 2025 MLM Management System. All rights reserved.

