export default () => ({
  pino: {
    level: process.env.PINO_LOGGER_LEVEL || 'info',
    transport:
      process.env.PINO_LOGGER_PRETTY === 'true'
        ? {
            target: 'pino-pretty',
            options: {
              singleLine: true,
            },
          }
        : undefined,
  },
});
