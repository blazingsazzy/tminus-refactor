# Tminus Crypto Exchange Mobile App

A modern cryptocurrency exchange mobile application built with **React Native**, **Expo**, **TypeScript**, **Redux Toolkit**, and **RTK Query**. The project follows a **Feature-Based Modules Architecture**, making it scalable, maintainable, and easy to extend as new business domains are introduced.

## ✨ Features

- User Authentication (Sign Up, Sign In, OTP Verification)
- Home Dashboard
- Cryptocurrency Markets
- Trading (Buy, Sell, Order Book)
- Wallet Management
- QR Deposit & Scanner
- Activity History
- Profile & Settings
- KYC Flow
- Notifications
- Persistent Authentication

---

## 🏗️ Architecture

The project has been refactored into a **Feature-Based Modules Architecture**, where each business domain is self-contained.

### Feature Modules (`src/features`)

- **auth** – Authentication screens, forms, OTP flow, validation schemas, auth state.
- **home** – Dashboard, quick actions, market overview, QR entry points.
- **kyc** – Identity verification flow, status management, validation schemas.
- **onboarding** – Welcome screens and onboarding experience.
- **profile** – User profile, settings, devices, 2FA, recovery codes.
- **trading** – Trading screens, order books, quotes, market details, APIs.
- **wallet** – Wallet overview, deposits, transactions, balance management.

Each feature exposes a single **Public API** (`index.ts`) to prevent deep imports and enforce module boundaries.

---

## 📁 Project Structure

```text
src/
├── app/               # Thin Expo Router wrappers
├── core/              # Global infrastructure
│   ├── api/
│   ├── store/
│   ├── types/
│   └── utils/
├── features/          # Self-contained business modules
│   ├── auth/
│   ├── home/
│   ├── kyc/
│   ├── onboarding/
│   ├── profile/
│   ├── trading/
│   └── wallet/
└── shared/            # Reusable UI & utilities
    ├── ui/
    ├── hooks/
    └── constants/
```

---

## 🧱 Architectural Principles

### Feature Public API

Each feature exports only its public interface through an `index.ts` barrel file.

```ts
import { SignInScreen } from '@/features/auth';
```

Deep imports into feature internals are discouraged.

---

### Thin Route Wrappers

Files inside `src/app` contain only routing logic.

Example:

```tsx
import { HomeScreen } from '@/features/home';

export default function HomeRoute() {
  return <HomeScreen />;
}
```

All UI and business logic live inside feature modules.

---

### Core vs Shared

**Core (`src/core`)**

Application-wide infrastructure:

- Redux Store
- RTK Query Base API
- Network configuration
- Global types
- Secure storage
- Utilities

**Shared (`src/shared`)**

Reusable presentation layer:

- Buttons
- Inputs
- Typography
- Hooks
- Constants
- Common UI components

---

## 🚀 Tech Stack

- React Native
- Expo
- Expo Router
- TypeScript
- Redux Toolkit
- RTK Query
- Redux Persist
- React Native SVG
- Zod
- React Hook Form

---

## ⚙️ Getting Started

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
EXPO_PUBLIC_API_BASE_URL=https://crypto-api-guwm.onrender.com
```

Start the development server

```bash
npx expo start --clear
```

---

## 📦 Recent Refactor

This project was migrated from a flat architecture to a **Feature-Based Modules Architecture**.

### Changes

- Moved business logic into `src/features`
- Introduced Feature Public API pattern
- Added thin route wrappers
- Moved global infrastructure into `src/core`
- Moved reusable UI into `src/shared`
- Updated TypeScript path aliases
- Removed deprecated top-level folders
- Added `ts-morph` for automated import refactoring

---

## 📈 Current Status

- ✅ Feature-based architecture completed
- ✅ Authentication module
- ✅ Home module
- ✅ Wallet module
- ✅ Trading module
- ✅ Profile module
- ✅ KYC module structure
- 🚧 Backend API integration in progress
- 🚧 Live market data integration pending
- 🚧 Trade execution pending

---

## 📄 License

This project is intended for educational and portfolio purposes unless otherwise specified.
