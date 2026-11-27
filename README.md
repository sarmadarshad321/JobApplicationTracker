# 🚀 JobTrack - Full-Stack Job Application Tracker

A production-ready, feature-rich full-stack web application designed to help job seekers manage their job hunt, organize application pipelines, schedule interviews, and visualize momentum with interactive analytics. Built with modern technologies and deployed on Vercel and Render.

---

## ✨ Key Features

### Core Functionality
- **User Authentication**: Secure JWT-based registration and login with encrypted passwords
- **Job Application Management**: Full CRUD operations for tracking applications
- **Smart Dashboard**: Real-time metrics, charts, and analytics
- **Search & Filter**: Advanced filtering by status, priority, source, tags, and date ranges
- **Activity Timeline**: Complete audit trail of all application changes
- **Multiple Views**: 
  - Dashboard with analytics
  - Kanban board with drag-and-drop
  - Calendar view for interview scheduling
  - List view with advanced filters

### Advanced Features
- **Dark Mode**: Fully implemented dark theme with localStorage persistence
- **Kanban Board**: Drag-and-drop interface to manage application pipeline
- **Interview Calendar**: Monthly calendar view to track interview dates
- **Activity Logging**: Automatic tracking of all job application changes
- **Export Options**: Download reports in PDF or CSV format
- **Archive System**: Soft-delete functionality to archive completed applications
- **Priority Management**: High/Medium/Low priority levels for applications
- **Tags System**: Custom tags for better organization
- **Source Tracking**: Track where you found each job (LinkedIn, Indeed, Referral, etc.)
- **Contact Management**: Store contact person details for each application
- **Advanced Analytics**:
  - Response rate (interviews/total applications)
  - Success rate (offers/total applications)
  - Average time from application to interview
  - Applications by source breakdown
  - Applications by priority distribution
  - Weekly and monthly trends

### Progressive Web App (PWA)
- **Installable**: Add to home screen on mobile devices
- **Offline Ready**: Service worker for basic offline functionality
- **Mobile Optimized**: Fully responsive design for all screen sizes

---

## 🏗️ Architecture & Tech Stack

| Layer | Technology | Key Libraries |
| :--- | :--- | :--- |
| **Frontend** | React 18 (Vite SPA) | React Router v6, Axios, Tailwind CSS, Recharts, Lucide Icons, React Hot Toast |
| **Backend** | Node.js + Express (CommonJS) | Mongoose, CORS, Dotenv, Bcrypt.js, JsonWebToken, Helmet, Morgan, Express-Rate-Limit |
| **Database** | MongoDB Atlas | MongoDB Mongoose ODM with compound indexing |
| **Deployment** | Render (Backend) + Vercel (Frontend) | Free tier production setup with CORS & rewrite support |

---

## 📁 Monorepo Folder Structure

```text
job-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection logic
│   ├── controllers/
│   │   ├── authController.js     # User registration, login, profile, password
│   │   └── jobController.js      # Job CRUD, metrics aggregation, search/sort/filter
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification & req.user attachment
│   │   └── errorMiddleware.js    # 404 handler & central error handling
│   ├── models/
│   │   ├── Job.js                # Job application schema with user reference & indexing
│   │   └── User.js               # User schema with bcrypt pre-save hashing
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes with rate limiting
│   │   └── jobRoutes.js          # /api/jobs routes with JWT protection
│   ├── .env.example              # Backend environment template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                 # Express entry point, security headers, CORS
├── frontend/
│   ├── public/
│   │   └── favicon.svg           # Application SVG icon
│   ├── src/
│   │   ├── components/
│   │   │   ├── DeleteModal.jsx   # Deletion modal dialog
│   │   │   ├── Layout.jsx        # Sidebar + Navbar responsive shell
│   │   │   ├── Navbar.jsx        # Top mobile header with hamburger
│   │   │   ├── ProtectedRoute.jsx# JWT route authentication guard
│   │   │   ├── Sidebar.jsx       # SaaS sidebar navigation
│   │   │   └── Skeleton.jsx      # Shimmer loading skeleton components
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global auth state & JWT token handling
│   │   ├── pages/
│   │   │   ├── AddEditJobPage.jsx# Job creation and edit form
│   │   │   ├── DashboardPage.jsx # Metrics cards, donut chart & monthly bar chart
│   │   │   ├── JobsPage.jsx      # Search, filter, sort, pagination, quick status
│   │   │   ├── LoginPage.jsx     # User authentication page
│   │   │   ├── ProfilePage.jsx   # User details & change password
│   │   │   └── RegisterPage.jsx  # User signup page
│   │   ├── services/
│   │   │   └── api.js            # Axios client with interceptors & auto-logout
│   │   ├── App.jsx               # Routes setup & toast notification host
│   │   ├── index.css             # Tailwind base styles & custom scrollbars
│   │   └── main.jsx              # React DOM entry point
│   ├── .env.example              # Frontend environment template
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json               # SPA client routing rewrite rule for Vercel
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 💻 Local Development Setup

### 1. Prerequisites
- Node.js >= 18.0.0
- npm or yarn
- Free MongoDB Atlas account (or local MongoDB daemon)

### 2. Configure Backend
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env from template
cp .env.example .env
```

Edit `backend/.env` with your values:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/jobtrack?retryWrites=true&w=majority
JWT_SECRET=super_secret_local_dev_key_at_least_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend in development mode (with nodemon):
```bash
npm run dev
```
> Backend runs at `http://localhost:5000`

---

### 3. Configure Frontend
Open a new terminal window:
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env from template
cp .env.example .env
```

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```
> Frontend runs at `http://localhost:5173`

Open your browser at `http://localhost:5173` to register your account and start tracking jobs.

---

## 🌐 Full Production Deployment Guide

Follow these exact steps to deploy both backend and frontend to free cloud hosts.

### Step 1: MongoDB Atlas Setup
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free shared cluster (e.g. `M0 Sandbox`).
3. **Database Access**:
   - Go to **Security** > **Database Access**.
   - Click **Add New Database User**.
   - Method: **Password**. Enter a username (e.g. `jobtrack_user`) and a secure password.
   - Built-in Role: **Read and write to any database**.
4. **Network Access**:
   - Go to **Security** > **Network Access**.
   - Click **Add IP Address**.
   - Select **Allow Access From Anywhere** (`0.0.0.0/0`). *(Required so Render servers can connect dynamically)*.
5. **Get Connection String**:
   - Click **Database** > **Connect** > **Drivers** (Node.js).
   - Copy the URI:
     ```text
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/jobtrack?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with your database user credentials.

---

### Step 2: Generate a Strong JWT Secret
In your local terminal or bash console, run:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Save the 128-character hexadecimal string; you will use this as `JWT_SECRET` on Render.

---

### Step 3: Deploy Backend on Render
1. Push your repository to GitHub.
2. Sign in to [Render](https://render.com).
3. Click **New +** > **Web Service**.
4. Connect your GitHub repository.
5. Fill in the deployment settings:
   - **Name**: `jobtrack-api`
   - **Region**: Choose closest to your database (e.g. Frankfurt, Oregon)
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
6. Click **Advanced** > **Add Environment Variable**:
   | Key | Value |
   | :--- | :--- |
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` *(Render binds to 10000 by default)* |
   | `MONGO_URI` | `mongodb+srv://user:pass@cluster0.../jobtrack?retryWrites=true&w=majority` |
   | `JWT_SECRET` | *(The generated 64-byte hex string)* |
   | `JWT_EXPIRES_IN`| `7d` |
   | `CLIENT_URL` | `http://localhost:5173` *(Temporary, updated in Step 5)* |
7. Click **Create Web Service**. Wait for the build and deployment logs to say:
   `🚀 JobTrack Server running in production mode on port 10000`
   `🍃 MongoDB Connected: cluster0-shard-00-00.abcde.mongodb.net`
8. Copy your live backend service URL:
   `https://jobtrack-api.onrender.com`

---

### Step 4: Deploy Frontend on Vercel
1. Sign in to [Vercel](https://vercel.com).
2. Click **Add New...** > **Project** and select your GitHub repository.
3. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click **Edit** and choose `frontend`.
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Expand **Environment Variables**:
   | Key | Value |
   | :--- | :--- |
   | `VITE_API_URL` | `https://jobtrack-api.onrender.com/api` |
   *(Notice the `/api` suffix)*
5. Click **Deploy**.
6. When deployment finishes, Vercel gives you your production URL:
   `https://jobtrack-frontend.vercel.app`

---

### Step 5: Update `CLIENT_URL` on Render and Redeploy
1. Return to your Render dashboard for `jobtrack-api`.
2. Go to **Environment** tab.
3. Update `CLIENT_URL` from `http://localhost:5173` to your Vercel URL:
   ```text
   https://jobtrack-frontend.vercel.app
   ```
4. Click **Save Changes**. Render will automatically trigger a rolling redeploy.

---

### Step 6: Testing the Live API with cURL or Postman

#### 1. Check Root Endpoint
```bash
curl -X GET https://jobtrack-api.onrender.com/
# Response: API is running
```

#### 2. Check Health Endpoint
```bash
curl -X GET https://jobtrack-api.onrender.com/api/health
# Response: {"status":"ok","uptime":12.45,"timestamp":"2026-10-27T18:45:00.000Z"}
```

#### 3. Register a New User
```bash
curl -X POST https://jobtrack-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Rivers","email":"alex@example.com","password":"password123"}'
```
Response:
```json
{
  "_id": "66ce78a1bc40280123456789",
  "name": "Alex Rivers",
  "email": "alex@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsIn..."
}
```

#### 4. Add a Job Application (Using Bearer Token)
```bash
curl -X POST https://jobtrack-api.onrender.com/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{"company":"Stripe","position":"Full Stack Engineer","location":"Remote","status":"Interview","salary":"$140,000"}'
```

#### 5. Get Pipeline Metrics
```bash
curl -X GET https://jobtrack-api.onrender.com/api/jobs/stats \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

---

## 🛠️ Troubleshooting Guide

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **MongoDB Connection Timeout / Error** | Network IP access not set to 0.0.0.0/0 or invalid password characters. | 1. Go to MongoDB Atlas > Network Access > ensure `0.0.0.0/0` is active.<br>2. If your password contains special characters (e.g. `@`, `#`, `/`), URL-encode them or use an alphanumeric password. |
| **CORS Error in Browser Console** | Backend `CLIENT_URL` doesn't match frontend domain. | Set `CLIENT_URL` on Render to your exact Vercel URL (no trailing slash), e.g. `https://jobtrack-frontend.vercel.app`. |
| **401 Unauthorized / Token Expired** | Expired token or missing Bearer prefix in header. | The frontend Axios interceptor automatically removes expired tokens and redirects to `/login`. Sign in again to refresh token. |
| **404 on Page Refresh on Vercel** | React Router SPA deep routes hit Vercel server instead of index.html. | Ensure `vercel.json` exists in `/frontend` with rewrite `[{"source": "/(.*)", "destination": "/index.html"}]`. |
| **Render 50-Second Cold Start Delay** | Render free tier spins down inactive web services after 15 minutes. | This is standard behavior on Render's free tier. The first request takes 30-50s to wake up the server. You can use free uptime monitors (e.g., UptimeRobot) targeting `/api/health` every 10 minutes. |
| **Rate Limiter 429 Error** | Exceeded 20 login/register attempts within 15 minutes. | Wait 15 minutes or adjust `windowMs` and `max` in `backend/routes/authRoutes.js`. |

---

## 🛡️ Security Best Practices Included
- **Encrypted Passwords**: Bcrypt salts and hashes passwords before saving to MongoDB.
- **Header Hardening**: Helmet secures HTTP headers against clickjacking, sniffing, and XSS.
- **Rate Limiting**: Brute-force attacks on `/api/auth/register` and `/api/auth/login` are throttled.
- **Strict Data Isolation**: Every job document requires `user: req.user._id`. Users cannot query, edit, or delete another user's jobs.
- **Token Protection**: JWT validated on every private route; automatic invalidation on 401 response.
