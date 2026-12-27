# TaskPlanet Social — Mini Social Post App

Full-stack social post application built for the **3W Full Stack Internship Assignment (Task 1)**, inspired by the **TaskPlanet Social Page**.

## Tech Stack
- **Frontend:** React.js (Vite), React Router, Lucide Icons, **Pure CSS (No TailwindCSS)**
- **Backend:** Node.js, Express.js, JWT, `bcryptjs`, Helmet, Rate Limiting
- **Database:** MongoDB (Mongoose) — **strictly 2 collections: `users` & `posts`**

## Folder Structure
```
├── backend/
│   ├── src/
│   │   ├── models/        # User.js (users), Post.js (posts w/ embedded likes & comments)
│   │   ├── middleware/    # auth.js (JWT requireAuth & optionalAuth)
│   │   ├── routes/        # authRoutes.js, postRoutes.js
│   │   ├── scripts/       # seed.js (optional demo data)
│   │   └── server.js      # Express entry point
│   ├── .env.example
│   ├── render.yaml
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/    # Avatar, Navbar, CreatePost, PostCard, LikesModal
    │   ├── context/       # AuthContext
    │   ├── pages/         # FeedPage, LoginPage, SignupPage
    │   ├── utils/         # format.js (timeAgo, initials, image compression)
    │   ├── api.js         # Fetch client
    │   ├── styles.css     # Clean custom CSS (no TailwindCSS)
    │   └── App.jsx
    ├── .env.example
    ├── vercel.json
    ├── netlify.toml
    └── package.json
```

## Features
- Signup & login with email and password (`POST /api/auth/signup`, `POST /api/auth/login`)
- Create posts with text, uploaded image (auto-compressed), image URL, or both
- Public paginated feed (`GET /api/posts?page=1&limit=6&sort=recent&filter=all&search=`)
- Instant optimistic **like/unlike** and **comment** updates saving all usernames inside `posts`
- Click the likes summary to view everyone who liked a post
- Delete your own posts and comments
- Responsive desktop & mobile layout with bottom navigation bar

## Run Locally
```bash
# Backend
cd backend
npm install
cp .env.example .env   # Add MONGO_URI and JWT_SECRET
npm run seed           # Optional demo posts (aarav@demo.com / password123)
npm run dev

# Frontend
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Deploy
- **Database:** MongoDB Atlas (free M0 cluster)
- **Backend:** Render (`rootDir: backend`, build: `npm install`, start: `npm start`)
- **Frontend:** Vercel or Netlify (`rootDir: frontend`, env: `VITE_API_URL=https://<render-url>/api`)
