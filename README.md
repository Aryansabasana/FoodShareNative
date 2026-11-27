# FoodShare – Smart Food Donation & Redistribution Mobile Application

FoodShare is a full-stack React Native (Expo) + Node.js/Express + MongoDB mobile application designed to reduce food wastage by connecting food donors (restaurants, hotels, event organizers, and households) with individuals and NGOs who need surplus edible food.

---

## Key Features

- **JWT Authentication & Role-Based Access**:
  - Secure registration & login with `bcryptjs` password hashing and JWT tokens stored via `expo-secure-store` (native) / `AsyncStorage` (web).
  - Three distinct roles: **Donor**, **Receiver**, and **NGO**.
- **Donor Features**:
  - Live impact dashboard (`Total Donations`, `Meals Shared`, `Active Donors`).
  - Create, edit, and delete food listings with camera/gallery photo upload (`expo-image-picker`), automatic GPS pickup address detection (`expo-location` reverse geocoding), preparation time, and safe collection deadline.
  - Manage incoming collection requests (**Accept**, **Reject**, **Mark as Collected**) with atomic database quantity decrementing so remaining food quantity can never go negative.
- **Receiver Features**:
  - Home dashboard with live platform stats, **Nearby (Within 10 km)** donations, and **Recently Added** listings.
  - Browse & Filter with **Within 5 km**, **Within 10 km**, **All Areas** GPS radius filtering (Haversine formula), keyword search, category chips, area/city filter, minimum servings, and sorting (`Nearest`, `Newest`, `Expiring Soon`).
  - Send food collection requests, track status (`Pending`, `Accepted`, `Rejected`, `Collected`, `Cancelled`, `Expired`), cancel pending requests, view collection history, and report unsafe listings.
- **NGO Features**:
  - Dedicated NGO Dashboard with bulk pickup counts and largest surplus listings.
  - Reuses the food discovery and request tracking screens with bulk-friendly defaults.
  - **Organization Profile** with simple college-demo verification status (`Pending` → `Verified`).
- **Notifications & Food Safety**:
  - In-app notifications stored in MongoDB for request received, accepted, rejected, collected, and approaching collection deadlines.
  - Local device notifications via `expo-notifications` (plus setup instructions below for remote push notifications).
  - Strict food-only enforcement (rejects medicines/non-food items), automatic expiry syncing, and food safety disclaimers.

---

## Technology Stack

### Mobile App (`mobile/`)
- React Native (`0.88.1`) & Expo SDK `58` (JavaScript / `.jsx`)
- React Navigation (Native Stack + Bottom Tabs)
- `expo-secure-store` & `@react-native-async-storage/async-storage`
- `expo-image-picker` & `expo-location`
- `expo-notifications` & `expo-constants`
- `@expo/vector-icons` (`Ionicons`)

### Backend (`backend/`)
- Node.js & Express.js
- MongoDB & Mongoose (`User`, `Donation`, `Request`, `Notification`)
- `jsonwebtoken` & `bcryptjs`
- `multer` (image upload validation by type & 5 MB size limit)
- `dotenv` & `cors`

---

## Project Structure

```text
FoodShare/
├── backend/
│   ├── config/
│   │   └── db.js                        # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js            # Register, Login, Me
│   │   ├── donationController.js        # Donation CRUD, Stats, 5-10km Distance, Report
│   │   ├── notificationController.js    # In-app notifications & deadline reminders
│   │   ├── requestController.js         # Request creation, cancellation, atomic accept/collect
│   │   └── userController.js            # Profile view/edit & NGO demo verification
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT protect & role authorization
│   │   ├── errorHandler.js              # Centralized JSON error responses
│   │   └── uploadMiddleware.js          # Multer JPG/PNG/WEBP upload (max 5 MB)
│   ├── models/
│   │   ├── Donation.js
│   │   ├── Notification.js
│   │   ├── Request.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── donationRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── requestRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   ├── formatUser.js
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── app/                         # Global layout (_layout.jsx) and app entry (index.jsx)
│   │   ├── components/common/           # AppButton, AppInput, DonationCard, EmptyState, StatusBadge
│   │   ├── constants/                   # colors.js
│   │   ├── context/                     # AuthContext.jsx
│   │   ├── navigation/                  # RootNavigator, DonorTabs, ReceiverTabs, NgoTabs
│   │   ├── screens/
│   │   │   ├── auth/                    # Splash, Onboarding, Welcome, Login, RoleSelection, Signup, ForgotPassword
│   │   │   ├── common/                  # Profile, EditProfile, Notifications, Settings, About, DonationDetails
│   │   │   ├── donor/                   # DonorDashboard, CreateDonation, MyDonations, CollectionRequests, DonationHistory
│   │   │   ├── receiver/                # ReceiverDashboard, AvailableFood, SearchFilter, RequestFood, MyRequests, CollectionHistory
│   │   │   └── ngo/                     # NgoDashboard, OrganizationProfile
│   │   └── services/
│   │       ├── api.js                   # REST fetch functions & Expo host IP auto-detection
│   │       └── notifications.js         # Expo local notification helpers
│   ├── .env.example
│   ├── App.jsx
│   ├── app.json
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ or v24+)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)
- **Expo Go** app on Android/iOS (or Android Studio Emulator)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/foodshare
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
```

Start the backend server:

```bash
npm run dev
```

Verify in your browser: `http://localhost:5000/api/health`

### 2. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
```

- Scan the QR code using **Expo Go** on your phone (make sure your phone and PC are on the **same Wi-Fi**), or press `a` for Android Emulator.
- `mobile/src/services/api.js` automatically detects your PC's Wi-Fi IP from Expo Go (`Constants.expoConfig.hostUri`) and falls back to `10.0.2.2:5000` on Android Emulator.
- If your network blocks auto-detection, create `mobile/.env` from `mobile/.env.example` and set `EXPO_PUBLIC_API_URL=http://<YOUR_PC_IP>:5000/api`.

---

## REST API Documentation

Base URL: `http://<HOST>:5000/api`  
Protected routes require header: `Authorization: Bearer <JWT_TOKEN>`

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Server & MongoDB connection check |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register `donor`, `receiver`, or `ngo` |
| `POST` | `/auth/login` | Public | Login and receive JWT token + user |
| `GET` | `/auth/me` | Protected | Fetch currently logged-in user |

### Donations
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/donations/stats` | Protected | Live platform & donor impact counts |
| `GET` | `/donations/my-donations` | Donor | List donor's own food donations |
| `GET` | `/donations` | Protected | Active non-expired listings (supports `search`, `category`, `location`, `minServings`, `lat`, `lng`, `maxDistance`, `sort`) |
| `GET` | `/donations/:id` | Protected | View single donation details |
| `POST` | `/donations` | Donor | Create donation (`JSON` or `FormData` with `image`) |
| `PUT` | `/donations/:id` | Donor Owner | Edit active donation |
| `DELETE` | `/donations/:id` | Donor Owner | Delete non-collected donation |
| `POST` | `/donations/:id/report` | Protected | Report unsafe or misleading listing |

### Collection Requests
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/requests` | Receiver / NGO | Request available quantity of food |
| `GET` | `/requests/my-requests` | Receiver / NGO | View own requests and statuses |
| `GET` | `/requests/received` | Donor | View incoming requests for donor listings |
| `PUT` | `/requests/:id/status` | Donor Owner | Update status (`Accepted`, `Rejected`, `Collected`) with atomic quantity check |
| `DELETE` | `/requests/:id` | Receiver / NGO Owner | Cancel a `Pending` request |

### Notifications
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | Protected | Fetch user notifications (auto-generates approaching-deadline alerts for donors) |
| `PUT` | `/notifications/read-all` | Protected | Mark all notifications as read |
| `PUT` | `/notifications/:id/read` | Protected | Mark a single notification as read |

### User & NGO Profile
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/profile` | Protected | Get user profile |
| `PUT` | `/users/profile` | Protected | Update `name`, `phone`, `address`, `organizationName`, and `profileImage` |
| `PUT` | `/users/verify-ngo` | NGO | Complete college-demo NGO verification |

---

## Push Notifications Setup Note

- In **Expo Go**, FoodShare provides full **MongoDB in-app notifications** (`NotificationsScreen`) plus **local system notifications** (`expo-notifications` in `mobile/src/services/notifications.js`) for approaching collection deadlines and test alerts without requiring external credentials.
- To enable **remote push notifications** when the app is closed in production:
  1. Create an **Expo Development Build** (`npx eas build --profile development`) instead of Expo Go.
  2. Configure **Firebase Cloud Messaging (FCM)** credentials for Android (`google-services.json`) and APNs for iOS in your Expo project (`app.json` / EAS).
  3. Store each user's `expoPushToken` from `Notifications.getExpoPushTokenAsync()` in the `User` model and send push payloads via Expo's Push API when creating notifications in `requestController.js` and `notificationController.js`.

---

## Project Viva Quick Guide

- **Login & Session Persistence**: `AuthContext.jsx` calls `POST /api/auth/login`, stores the JWT in `SecureStore`, and restores the session via `GET /api/auth/me` on app launch.
- **Role-Based Navigation**: `RootNavigator.jsx` inspects `user.role` and renders `DonorTabs`, `ReceiverTabs`, or `NgoTabs`, while sharing common screens (`DonationDetails`, `Notifications`, `Profile`, `Settings`, `About`).
- **Over-Allocation Prevention**: Accepting a request uses MongoDB's atomic `Donation.findOneAndUpdate({ _id, status: 'Available', quantity: { $gte: requestedQuantity } }, { $inc: { quantity: -requestedQuantity } })` so concurrent requests cannot allocate more food than remains.
- **5–10 km Nearby Filtering**: `CreateDonationScreen` saves donor GPS coordinates via `expo-location`, and `GET /api/donations` calculates straight-line distance in kilometers using the Haversine formula.
