# Yarış Kazan - Live Quiz Competition App

A comprehensive live quiz competition platform with social responsibility integration, built with React, TypeScript, and Tailwind CSS.

## Features

### 🎯 Live Quiz Competition
- Real-time video streaming integration
- Interactive quiz system with 4-option answers
- Confirmation flow for answer submission
- Automatic participant elimination
- Final round with video call integration

### 👥 User Management
- Complete user registration with email verification
- Detailed user profiles with personal information
- Referral system with unique codes
- City-based user organization

### 📋 Social Responsibility Tasks
- Daily task assignment system
- In-app and external task completion
- Partner organization approval workflow
- Payment integration for task completion

### 💳 Payment System
- Multiple payment methods: Credit Card, Google Pay, Apple Pay, Bank Transfer
- Secure payment processing
- Admin-configurable IBAN settings

### 🎛️ Admin Panel (Turkish)
- Comprehensive dashboard with live statistics
- Question management with CRUD operations
- Task creation and approval system
- Live stream control and host management
- User management and verification
- Push notification system
- Prize scheduling and management

### 📱 Mobile-First Design
- Responsive design optimized for mobile devices
- Dark blue theme with orange accent colors
- Smooth animations and micro-interactions
- Professional UI/UX following modern design principles

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Development**: Hot reload with Vite dev server

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Login Credentials

### Admin Access
- Email: `admin@yariskazan.com`
- Password: `12345`

### Contest Entry
- Contest Password: `YARISKAZAN2025`

## Project Structure

```
src/
├── components/
│   ├── AdminPanel.tsx      # Turkish admin dashboard
│   ├── LiveQuiz.tsx        # Real-time quiz interface
│   ├── LoginForm.tsx       # User authentication
│   ├── RegistrationForm.tsx # User registration
│   ├── UserDashboard.tsx   # Main user interface
│   ├── PromoSlider.tsx     # Promotional content slider
│   └── PaymentModal.tsx    # Payment processing interface
├── App.tsx                 # Main application component
├── main.tsx               # Application entry point
└── index.css              # Global styles and animations
```

## Key Features Implementation

### Live Streaming
- YouTube embed integration
- RTMP stream support
- Admin-controlled stream sources
- Multi-host video call simulation

### Quiz System
- Real-time question delivery
- Answer confirmation workflow
- Time-limited responses
- Participant tracking and elimination

### Social Responsibility
- Task creation and management
- External partner approval system
- Payment integration for task completion
- Progress tracking and reporting

### Admin Control
- Turkish language interface
- Complete content management
- User and question moderation
- Live stream and prize management

## Development Notes

This is a foundation implementation that demonstrates all core functionality. In production, you would integrate:

- Real-time WebSocket connections for live features
- Supabase for database and authentication
- Actual payment processing APIs
- Push notification services
- Video streaming infrastructure
- Mobile app compilation (APK export)

The current implementation uses mock data and simulated real-time features to demonstrate the complete user experience and admin functionality.