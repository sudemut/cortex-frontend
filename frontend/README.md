# Cortex Frontend

Modern, dark-themed dashboard for Cortex API management system built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Dark Theme**: Modern dark UI matching the design specifications
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Live dashboard with usage metrics and activity feeds
- **API Management**: Complete API key management interface
- **Usage Analytics**: Detailed usage logs and performance metrics
- **Billing Management**: Subscription plans and invoice management
- **Documentation**: Integrated API documentation and examples

## 📋 Pages

1. **Dashboard** (`/`) - Overview with key metrics and recent activity
2. **API Keys** (`/api-keys`) - Manage API keys and access controls
3. **Usage Logs** (`/usage-logs`) - Monitor API usage and performance
4. **Plan & Billing** (`/plan-billing`) - Subscription and billing management
5. **Settings** (`/settings`) - Account settings and preferences
6. **Docs** (`/docs`) - API documentation and examples

## 🛠 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Zustand** - State management
- **Axios** - HTTP client
- **Lucide React** - Icons
- **React Hook Form** - Form handling
- **Recharts** - Data visualization

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Sidebar.tsx     # Navigation sidebar
│   └── Header.tsx      # Top header bar
├── pages/              # Page components
│   ├── Dashboard.tsx   # Dashboard page
│   ├── ApiKeys.tsx     # API keys management
│   ├── UsageLogs.tsx   # Usage analytics
│   ├── PlanBilling.tsx # Billing management
│   ├── Settings.tsx    # Account settings
│   └── Docs.tsx        # Documentation
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## 🎨 Design System

### Colors
- **Primary**: Blue (#3B82F6)
- **Success**: Green (#10B981)
- **Warning**: Yellow (#F59E0B)
- **Error**: Red (#EF4444)
- **Background**: Dark gray (#111827)
- **Surface**: Gray (#1F2937)

### Components
- **Cards**: Rounded containers with subtle borders
- **Buttons**: Primary (blue), Secondary (gray), Success (green)
- **Inputs**: Dark themed with focus states
- **Tables**: Clean, readable data presentation

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_NAME=Cortex
```

### API Integration

The frontend is configured to proxy API requests to the backend at `http://localhost:8000`. Update the proxy configuration in `vite.config.ts` if needed.

## 📱 Responsive Design

The dashboard is fully responsive with breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px  
- **Desktop**: > 1024px

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Code Style

- Use TypeScript for all components
- Follow ESLint configuration
- Use Tailwind CSS for styling
- Implement proper error handling
- Add loading states for async operations

## 🔗 Backend Integration

This frontend is designed to work with the Cortex API backend. Ensure the backend is running on `http://localhost:8000` before starting the frontend.

## 📄 License

This project is part of the Cortex API management system. 