# Production Checklist

- Set unique access and refresh JWT secrets.
- Set MongoDB Atlas IP and connection configuration.
- Set `CORS_ORIGIN` to the exact Vercel origin.
- Configure Cloudinary credentials.
- Deploy the client with `/api/v1` pointed to the Render API origin.
- Ensure refresh cookies use `Secure` and `SameSite=None` in production.
- Enable HTTPS at both client and server origins.
- Run seed data only in a disposable environment.
- Review Mongoose indexes and rate limits.
- Configure error monitoring and log retention.
