# Social Media Feed

A modern, production-ready full-stack social media feed application built with React 19, Node.js, Express, and MongoDB. This project demonstrates senior-level development practices with clean code, performance optimizations, and a scalable architecture.

![Tech Stack](https://img.shields.io/badge/React-19-blue)
![Tech Stack](https://img.shields.io/badge/Node.js-20+-green)
![Tech Stack](https://img.shields.io/badge/TypeScript-5.7-blue)
![Tech Stack](https://img.shields.io/badge/MongoDB-Latest-brightgreen)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 🚀 Features

### Core Functionality
- **Authentication & Authorization**
  - User registration and login with JWT (httpOnly cookies)
  - Protected routes and API endpoints
  - Profile management with avatar and bio
  - Secure password hashing with bcryptjs

- **Social Feed**
  - Infinite scroll feed with posts from followed users
  - Create posts with text (up to 500 chars) and up to 4 images
  - Like/Unlike posts with optimistic updates
  - Comment on posts with real-time updates
  - Explore page for discovering new content

- **User Interactions**
  - Follow/Unfollow users
  - View user profiles with posts grid
  - Real-time notifications (likes, comments, follows)
  - Search users by username or email

- **Modern UI/UX**
  - Responsive design (mobile-first)
  - Dark mode support
  - Loading skeletons
  - Optimistic updates for better UX
  - Toast notifications
  - Form validation with Zod + React Hook Form

### Technical Highlights
- **Frontend**
  - React 19 with hooks only
  - TypeScript (strict mode)
  - Vite for fast builds
  - Tailwind CSS v4 + shadcn/ui components
  - Zustand for state management
  - React Router v7
  - Axios with interceptors
  - Infinite scroll with Intersection Observer

- **Backend**
  - Node.js 20+ with Express
  - MongoDB with Mongoose
  - JWT authentication with refresh tokens
  - Image upload with Multer
  - Rate limiting for security
  - CORS, Helmet for security
  - Comprehensive error handling

## 📋 Prerequisites

- Node.js 20+ and npm
- MongoDB (local or MongoDB Atlas)
- Git

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd social-media-feed
```

### 2. Install dependencies

From the root directory:

```bash
npm run install:all
```

Or install separately:

```bash
# Root dependencies
npm install

# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ../client
npm install
```

### 3. Environment Setup

#### Backend (.env)

Create `server/.env` file:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb://localhost:27017/social-media-feed
# Or for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/social-media-feed

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# CORS
CLIENT_URL=http://localhost:5173

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

#### Frontend (.env)

Create `client/.env` file:

```env
VITE_API_URL=http://localhost:4000/api
```

### 4. Run the application

#### Option 1: Run both servers together (from root)

```bash
npm run dev
```

#### Option 2: Run separately

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:4000

## 📁 Project Structure

```
social-media-feed/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   ├── ui/         # shadcn/ui components
│   │   │   ├── feed/       # Feed-related components
│   │   │   └── ...
│   │   ├── pages/          # Page components
│   │   ├── store/          # Zustand stores
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/            # Utilities & API client
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
│
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # Express routes
│   │   ├── middleware/     # Custom middleware
│   │   ├── utils/          # Utility functions
│   │   └── index.ts        # Entry point
│   ├── uploads/            # Uploaded images
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/:username` - Get user profile
- `PUT /api/users/profile` - Update own profile
- `POST /api/users/:id/follow` - Follow/Unfollow user
- `GET /api/users/search?q=...` - Search users

### Posts
- `GET /api/posts/feed` - Get feed (paginated)
- `GET /api/posts/explore` - Get explore feed
- `GET /api/posts/user/:username` - Get user's posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/Unlike post

### Comments
- `GET /api/posts/:id/comments` - Get post comments
- `POST /api/posts/:id/comments` - Add comment
- `DELETE /api/posts/comments/:commentId` - Delete comment

### Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

## 🚢 Deployment

### Frontend (Vercel/Netlify)

1. Build the frontend:
```bash
cd client
npm run build
```

2. Deploy the `dist` folder to Vercel or Netlify

3. Update environment variables:
   - `VITE_API_URL` - Your backend API URL

### Backend (Render/Railway)

1. Set up MongoDB Atlas (recommended for production)

2. Deploy to Render or Railway:
   - Connect your GitHub repository
   - Set build command: `cd server && npm install && npm run build`
   - Set start command: `cd server && npm start`
   - Add environment variables from `.env`

3. Update CORS settings:
   - Set `CLIENT_URL` to your frontend URL

### Environment Variables for Production

**Backend:**
- Use strong, unique `JWT_SECRET` and `JWT_REFRESH_SECRET`
- Set `NODE_ENV=production`
- Use MongoDB Atlas connection string
- Set `CLIENT_URL` to your frontend domain

**Frontend:**
- Set `VITE_API_URL` to your backend API URL

## 📧 Contact

- telegram: https://t.me/ledeking
- twitter:  https://x.com/ledeking_
