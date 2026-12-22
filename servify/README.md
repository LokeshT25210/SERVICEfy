# SERVIFY — Your City, Every Service

**SERVIFY** is a full-stack local service discovery and appointment booking platform connecting customers with verified local professionals (plumbers, electricians, carpenters, painters, mechanics, cleaners, AC technicians, tutors, tech support, and packers & movers).

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS v4, React Router, Axios, Lucide React
- **Backend**: Java 17, Spring Boot 4.0.11, Spring Security (JWT + Role-Based Access Control), Spring Data JPA
- **Database**: MySQL 8.0 (`servify_db`)
- **Security & Integrations**: Server-side SVG CAPTCHA, 6-digit Email OTP verification, BCrypt password hashing, Geolocation & Google Maps discovery, Persistent MySQL Notifications, Emergency 24/7 Dispatch, and Gemini AI Service Assistant (with deterministic fallback matcher).

---

## Project Structure
```
SERVIFY/
├── backend/                  # Spring Boot REST API + JUnit tests + Dockerfile
│   ├── src/main/java/com/servify/
│   ├── src/test/java/com/servify/
│   └── src/main/resources/
├── frontend/                 # React + Vite SPA + Nginx config + Dockerfile
│   └── src/
├── database/schema.sql       # MySQL schema bootstrap
├── docker-compose.yml        # MySQL + Backend + Nginx Frontend stack
├── .env.example              # Production environment variable template
└── README.md
```

---

## 1. Run Locally in VS Code

### Backend (`SERVIFY/backend`)
```powershell
cd SERVIFY\backend
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
# Optional: enable live Gemini AI & real Resend Email OTP delivery
# $env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
# $env:EMAIL_API_KEY="YOUR_RESEND_API_KEY"
# $env:OTP_DEV_PREVIEW="false"
.\mvnw.cmd spring-boot:run
```

### Frontend (`SERVIFY/frontend`)
```powershell
cd SERVIFY\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Demo accounts seeded automatically on startup (password: `Password@123`):
- **Customer**: `anusha@servify.in`
- **Service Provider**: `ramesh@servify.in`
- **Admin**: `admin@servify.in`

---

## 2. Run Automated Tests & Package Builds

```powershell
# Backend JUnit tests + executable JAR
cd SERVIFY\backend
.\mvnw.cmd clean package

# Frontend production bundle
cd ..\frontend
npm run build
```

---

## 3. Production Deployment

### Option A: Docker Compose (Recommended)
1. Copy `.env.example` to `.env` and set strong `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `JWT_SECRET`, and `CLIENT_URL`.
2. Build and start the full stack:
   ```powershell
   docker compose up --build -d
   ```
3. Visit `http://localhost` (Nginx serves the React SPA and proxies `/api/` and `/uploads/` to Spring Boot).

### Option B: Standalone JAR + Static Frontend
1. Build `backend/target/servify-backend-0.0.1-SNAPSHOT.jar` with `.\mvnw.cmd clean package`.
2. Run with production profile:
   ```powershell
   $env:SPRING_PROFILES_ACTIVE="prod"
   $env:DB_HOST="localhost"
   $env:DB_USER="servify"
   $env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
   $env:JWT_SECRET="YOUR_MIN_32_CHAR_SECRET"
   $env:CLIENT_URL="https://your-domain.com"
   java -jar target\servify-backend-0.0.1-SNAPSHOT.jar
   ```
3. Deploy `frontend/dist/` to Vercel, Netlify, or Nginx with `VITE_API_URL` pointing to your backend API URL.
