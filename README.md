# RentEasee — Full-Stack Property Rental & Discovery Platform

A modern full-stack residential property rental and discovery web application connecting **tenants**, **property owners**, and **administrators**. Built with a decoupled three-tier architecture: a React 19 + Vite SPA frontend, an Express.js REST API backend, and PostgreSQL managed with Prisma ORM.

📄 **Project Report:** [`file/RentEasee_Project_Reportnew.pdf`](./file/RentEasee_Project_Reportnew.pdf)

---

## Key Features

- **Curated Home Discovery:** Hero search bar, category grid, location grid, featured listings, how-it-works walkthrough, platform highlights, and testimonials.
- **Multi-Criteria Property Exploration:** Search and filter listings by keyword, city, locality, property type, BHK configuration, furnishing status, price range, and sort order (`price-low`, `price-high`, `rating`).
- **Detailed Property Inspection:** Full pricing breakdown (monthly rent, deposit, maintenance), carpet area, floor, facing, amenities, owner details, image gallery modal, visit scheduling modal, and rent agreement preview modal.
- **Role-Based Authentication:** Secure registration, login, and profile management (`TENANT`, `OWNER`, `ADMIN`) using JWT authentication and `bcryptjs` password hashing.
- **Owner Listing Management:** Create, view (`my-listings`), update, and delete property listings with multi-image uploads (up to 5 images per property via Multer).
- **Saved Properties & Enquiries:** Bookmark/unbookmark favourite homes and submit or track rental enquiries and visit requests (supports guest enquiries via `optionalAuth`).
- **Profile Management:** View and update account details, password, and avatar (supports resized data URLs within the `1mb` JSON payload limit).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React `^19.2.8`, Vite `^8.2.0`, Tailwind CSS `^4.3.3` (`@tailwindcss/vite`), Framer Motion `^13.1.0`, Lucide React `^1.31.0` |
| **Backend** | Node.js (ES Modules), Express `^4.21.2`, CORS `^2.8.5`, dotenv `^16.4.7` |
| **Auth & Uploads** | `jsonwebtoken` `^9.0.2`, `bcryptjs` `^3.0.2`, Multer `^1.4.5-lts.1` |
| **Database** | PostgreSQL, Prisma ORM `^6.4.1` |
| **Tooling** | ESLint `^10.8.0`, Concurrently `^9.1.2` |
| **Deployment** | Vercel (Frontend SPA), Render (Backend API + Managed PostgreSQL) |

---

## Project Structure

```text
RentEase-Website/
├── Backend/
│   ├── config/
│   │   └── prisma.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── enquiryController.js
│   │   ├── propertyController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── enquiryRoutes.js
│   │   ├── propertyRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Avatar, Footer, LiquidSelect, Logo, Navbar, Toast
│   │   │   ├── home/            # HeroSection, SearchBar, CategoryGrid, LocationGrid, etc.
│   │   │   ├── property/        # PropertyCard, PropertyFilters, modals
│   │   │   └── user/            # AuthModal
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── data/                # mockCategories, mockLocations, mockProperties
│   │   ├── pages/               # Home, Explore, PropertyDetail, Dashboard, Saved, Enquiries, Profile
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── file/
│   └── RentEasee_Project_Reportnew.pdf
├── package.json
├── render.yaml
├── vercel.json
└── README.md
```

---

## Database Schema (Prisma + PostgreSQL)

Defined in [`Backend/prisma/schema.prisma`](./Backend/prisma/schema.prisma):

- **`Role` enum:** `TENANT`, `OWNER`, `ADMIN`
- **`User`:** `id` (UUID), `name`, `email` (unique), `password`, `phone`, `role`, `avatar`, relations to owned `properties`, sent `enquiries`, and `savedProperties`
- **`Property`:** `id` (UUID), `title`, `tagline`, `city`, `locality`, `address`, `price`, `deposit`, `maintenance`, `type`, `bhk`, `bathrooms`, `areaSqFt`, `furnishing`, `floor`, `facing`, `availableFrom`, `verified`, `featured`, `rating`, `reviewsCount`, `images[]`, `amenities[]`, `description`, owner metadata, `ownerId` FK (`SetNull` on delete)
- **`Enquiry`:** `id` (UUID), `propertyId` FK (`Cascade` on delete), `propertyTitle`, `senderId` FK (`SetNull` on delete), `senderName`, `senderEmail`, `senderPhone`, `moveInDate`, `message`, `status` (default `"Pending"`)

---

## REST API Endpoints

Base URL (local): `http://localhost:5000/api`

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health status and ISO timestamp |
| `POST` | `/api/auth/register` | Public | Register a new tenant or owner account |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and issue JWT |
| `GET` | `/api/auth/me` | JWT | Retrieve logged-in user profile |
| `PUT` | `/api/auth/profile` | JWT | Update profile details, password, or avatar |
| `GET` | `/api/properties` | Public | List, search, sort, and filter properties |
| `POST` | `/api/properties` | JWT | Create a listing (up to 5 images via Multer `images` field) |
| `GET` | `/api/properties/my-listings` | JWT | Retrieve listings owned by the current user |
| `GET` | `/api/properties/:id` | Public | Fetch single property details |
| `PUT` | `/api/properties/:id` | JWT | Update a property listing |
| `DELETE` | `/api/properties/:id` | JWT | Delete a property listing (cascades enquiries) |
| `GET` | `/api/users/saved` | JWT | List bookmarked properties for the current user |
| `POST` | `/api/users/saved/:propertyId` | JWT | Toggle save/unsave state on a property |
| `POST` | `/api/enquiries` | Optional JWT | Submit a property enquiry or visit request |
| `GET` | `/api/enquiries/my-enquiries` | JWT | Retrieve sent and received enquiry history |

Uploaded images are served statically at `/uploads`.

---

## Getting Started (Local Setup)

### Prerequisites

- Node.js 18+ / 20+ and `npm`
- PostgreSQL 14+ (local instance or managed PostgreSQL)

### 1. Clone the repository

```bash
git clone https://github.com/iankitguptaa/RentEasee.git
cd RentEasee
```

### 2. Install dependencies

```bash
npm install
npm --prefix Frontend install
npm --prefix Backend install
```

### 3. Configure environment variables

Create `Backend/.env` based on [`Backend/.env.example`](./Backend/.env.example):

```env
PORT=5000
DATABASE_URL="postgresql://username:password@localhost:5432/rentease?schema=public"
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

*(Optional)* For the frontend, if your backend runs on a custom URL, set `VITE_API_URL` in `Frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Push Prisma schema and seed data

```bash
npm --prefix Backend run prisma:generate
npm --prefix Backend run prisma:push
npm --prefix Backend run prisma:seed
```

### 5. Run the application

From the repository root:

```bash
# Run both Frontend (Vite) and Backend (Express) concurrently
npm start
```

Or run them separately:

```bash
# Frontend dev server (http://localhost:5173)
npm run dev

# Backend server with watch mode (http://localhost:5000)
npm run server:dev
```

### Available Root Scripts

| Command | Description |
| --- | --- |
| `npm start` / `npm run dev:all` | Start Frontend and Backend together via `concurrently` |
| `npm run dev` | Start Vite frontend dev server |
| `npm run build` | Build frontend for production (`Frontend/dist`) |
| `npm run server` | Start Express backend server |
| `npm run server:dev` | Start Express backend in watch mode |
| `npm run backend:build` | Install backend deps, generate Prisma client, and push schema |

---

## Deployment

### Frontend (Vercel)

Configured via [`vercel.json`](./vercel.json):
- **Install command:** `cd Frontend && npm install`
- **Build command:** `cd Frontend && npm run build`
- **Output directory:** `Frontend/dist`
- **Environment variable:** Set `VITE_API_URL` to your deployed backend API URL (e.g. `https://<your-backend>.onrender.com/api`).

### Backend & Database (Render)

Configured via [`render.yaml`](./render.yaml):
- **Root directory:** `Backend`
- **Build command:** `npm install && npx prisma generate && npx prisma db push`
- **Start command:** `npm start`
- **Environment variables:** `NODE_ENV=production`, `PORT=10000`, `DATABASE_URL` (linked to `rentease-db`), `JWT_SECRET` (auto-generated), and `FRONTEND_URL` (set to your deployed Vercel frontend URL for CORS).

---

## Academic Details & Team

Submitted for **Major Project-1 (CA301P)** — Session **2026–27**  
**Master of Computer Application (MCA)**  
Department of Computer Applications, **KIET Group of Institutions, Ghaziabad**  
**Group Number:** 8 (Section-A)

- **Supervisor:** Dr. Ankit Verma (Associate Professor)
- **Co-Supervisor:** Mr. Vijay Kumar (Associate Professor)

**Team Members:**
- Aman Prajapati (`202510116100022`)
- Ankit Kumar (`202510116100032`)
- Alka Singh (`202510116100018`)
- Aarini Goel (`202510116100001`)

---

## Documentation

Full architecture diagrams (UML Use Case, DFD Level 0 & 1, ER Diagram, Sequence Diagram), source code listings, screenshots, and test cases are available in [`file/RentEasee_Project_Reportnew.pdf`](./file/RentEasee_Project_Reportnew.pdf).
