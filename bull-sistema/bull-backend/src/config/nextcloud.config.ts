export default () => ({
  nextcloud: {
    url: process.env.NEXTCLOUD_URL || 'http://localhost:8080',
    user: process.env.NEXTCLOUD_USER || 'nextcloud_user',
    password: process.env.NEXTCLOUD_PASSWORD || 'BullAdmin2024@Secure!',
    basePath:
      process.env.PATH_BASE_NEXTCLOUD ||
      '/remote.php/dav/files/nextcloud_user/',
  },
});
