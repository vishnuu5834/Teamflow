# DevFlow

DevFlow is a full-stack Jira/Trello-style project management platform.

## Development

```bash
npm install
npm install --prefix client
npm install --prefix server
npm run dev
```

Client: `http://localhost:5173`  
API: `http://localhost:5000/api/v1`  
Health: `http://localhost:5000/api/v1/health`

Copy `.env.example` files in `client/` and `server/` to `.env.local` or `.env` before configuration.

## Seed data

```bash
npm run seed --prefix server
```

Demo login:

- Email: `demo@devflow.app`
- Password: `DemoPass1`

## Deploy

- Client: Vercel using `client/vercel.json`
- Server: Render with Node build `npm install --prefix server && npm run build --prefix server`, start `npm run start --prefix server`
- Database: MongoDB Atlas
- CORS: set `CORS_ORIGIN` to the Vercel origin
- Cookies: set production mode so refresh cookies use `Secure; SameSite=None`
