require('dotenv').config();

const required = [
  'UMAMI_BASE_URL',
  'UMAMI_USERNAME',
  'UMAMI_PASSWORD',
  'JWT_SECRET',
];

required.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

module.exports = {
  port:          process.env.PORT || 5000,
  corsOrigin:    process.env.CORS_ORIGIN || 'http://localhost:3000',

  umami: {
    baseUrl:   process.env.UMAMI_BASE_URL,
    username:  process.env.UMAMI_USERNAME,
    password:  process.env.UMAMI_PASSWORD,
  },

  jwt: {
    secret:    process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
};
