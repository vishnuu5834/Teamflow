# DevFlow Architecture

```mermaid
flowchart LR
  Browser[React 18 Client] -->|REST Axios| API[Express API]
  Browser <-->|Socket.IO| API
  API --> Mongo[(MongoDB)]
  API --> Cloudinary[(Cloudinary)]
  API --> Email[Development Email Console / SMTP]
```

## Layers

- Client: React Router, TanStack Query, Zustand, Tailwind
- Server: route -> Zod validation -> controller -> service -> Mongoose model
- Real-time: authenticated Socket.IO rooms for users and project members
- Database: MongoDB Atlas in production
