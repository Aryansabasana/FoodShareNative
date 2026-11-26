# FoodShare – Smart Food Donation & Redistribution Mobile Application

FoodShare connects food donors (restaurants, hotels, supermarkets, event organizers, and households) with receivers and NGOs for safe, timely food redistribution.

## Project Structure

```text
FoodShare/
├── mobile/          # React Native (Expo) JavaScript mobile app
│   ├── assets/
│   └── src/
│       ├── components/
│       ├── screens/
│       │   ├── auth/
│       │   ├── donor/
│       │   ├── receiver/
│       │   ├── ngo/
│       │   └── common/
│       ├── navigation/
│       ├── services/
│       ├── context/
│       ├── hooks/
│       ├── utils/
│       └── constants/
├── backend/         # Node.js + Express + MongoDB REST API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
├── README.md
└── .gitignore
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Update `.env` with your MongoDB connection string (`MONGO_URI`) and `JWT_SECRET`.

### 2. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go or press `a` for Android emulator / `w` for web preview.
