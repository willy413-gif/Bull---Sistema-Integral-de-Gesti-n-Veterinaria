/* eslint-disable prettier/prettier */
export default () => ({
  redis: {
    host: process.env.CACHE_HOST,
    port: process.env.CACHE_PORT,
    db: process.env.CACHE_DB,
    password: process.env.CACHE_PASSWORD,
  },
});
