# RBAC Company Portal

A very small full-stack learning project for JWT authentication and role-based access control.

This version stores the JWT in an HTTP-only cookie. React does not read the token directly. The browser sends the cookie automatically when Axios uses `withCredentials: true`.

## Folder Structure

```txt
rbac fullstack/
  app.js
  server.js
  .env
  src/
    config/db.js
    controllers/authController.js
    middlewares/authMiddleware.js
    middlewares/roleMiddleware.js
    models/user.js
    routes/authRoutes.js
    routes/pageRoutes.js
  frontend/
    src/
      api/axios.js
      components/ProtectedRoute.jsx
      pages/
```

## Roles

- `admin`: dashboard, admin page, manager page, viewer page
- `manager`: dashboard, manager page, viewer page
- `viewer`: dashboard, viewer page

## Backend API

- `POST /register`
- `POST /login`
- `POST /logout`
- `GET /profile`
- `GET /pages/admin`
- `GET /pages/manager`
- `GET /pages/viewer`
- `GET /admin/users`
- `PATCH /admin/users/:id/role`

Login and register set this cookie:

```txt
token=YOUR_JWT_TOKEN
```

The cookie is `httpOnly`, so frontend JavaScript cannot read it. This is safer than storing the JWT in `localStorage`.

## Run

Start MongoDB locally first.

Backend:

```bash
npm install
npm start
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open:

```txt
http://localhost:5173
```
