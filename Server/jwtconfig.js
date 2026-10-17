import 'dotenv/config';

// Use persistent secret from environment variables so server restarts don't invalidate tokens
const secretKey = process.env.JWT_SECRET || 'event_crm_default_jwt_secret_key_2026_secure';

export default secretKey;

