# E-Commerce Product Price Comparison Web Application

MERN stack project with:

- Login and register
- Dashboard product search
- Real-time product results using SerpAPI Google Shopping API when API key is added
- Demo product results when API key is empty
- Wishlist add/remove
- MongoDB database
- Clean responsive UI design

## Folder Structure

```txt
price-comparison-app/
  backend/
  frontend/
  docs/
```

## Requirements

Install these first:

- Node.js 18 or above
- MongoDB Community Server or MongoDB Atlas
- VS Code

## Backend Setup

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Backend URL:

```txt
http://localhost:5000
```

### Backend `.env`

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/price_comparison_app
JWT_SECRET=change_this_secret_key
CLIENT_URL=http://localhost:5173
SERPAPI_KEY=
```

For live product search, create a SerpAPI account and add your key:

```env
SERPAPI_KEY=your_api_key_here
```

Without this key, the app will show demo products, so the project still runs successfully.

## Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend URL:

```txt
http://localhost:5173
```

## How to Use

1. Start MongoDB.
2. Start backend using `npm run dev` inside `backend`.
3. Start frontend using `npm run dev` inside `frontend`.
4. Open `http://localhost:5173`.
5. Register a new account.
6. Search product name like `iphone 15`, `samsung mobile`, `laptop`.
7. Click Wishlist to save product.
8. Open Wishlist page to view saved products.

## Own Domain / Own URL Setup

### Local URL

Frontend:

```txt
http://localhost:5173
```

Backend:

```txt
http://localhost:5000
```

### Production Example

Frontend domain:

```txt
https://yourdomain.com
```

Backend API domain:

```txt
https://api.yourdomain.com/api
```

Change frontend `.env`:

```env
VITE_API_URL=https://api.yourdomain.com/api
```

Change backend `.env`:

```env
CLIENT_URL=https://yourdomain.com
```

## Deployment Suggestion

- Frontend: Vercel / Netlify
- Backend: Render / Railway / VPS
- Database: MongoDB Atlas

## Important Note

Real-time price comparison needs a shopping/search API. This project supports SerpAPI. If you need Amazon/Flipkart direct scraping, check each website's terms and conditions before using scraping in production.
