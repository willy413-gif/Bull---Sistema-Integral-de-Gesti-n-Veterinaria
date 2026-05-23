/* eslint-disable @typescript-eslint/no-unsafe-return */
// Jest setup file
import 'reflect-metadata';

// Mock global objects and modules that might not be available in test environment
global.console = {
  ...console,
  // Uncomment to disable console logs in tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};

// Mock external services
jest.mock('@nestjs/config', () => ({
  ConfigService: jest.fn().mockImplementation(() => ({
    get: jest.fn((key: string) => {
      // Default config values for tests
      const config = {
        EMAIL_HOST: 'localhost',
        EMAIL_PORT: 587,
        EMAIL_USER: 'test@test.com',
        EMAIL_PASS: 'password',
        REDIS_HOST: 'localhost',
        REDIS_PORT: 6379,
        SUNAT_BASE_URL: 'https://test.sunat.gob.pe',
        RENIEC_BASE_URL: 'https://test.reniec.gob.pe',
      };
      return config[key] || 'test-value';
    }),
  })),
}));

// Mock Redis service
jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    expire: jest.fn(),
    disconnect: jest.fn(),
  }));
});

// Mock file system operations
jest.mock('fs', () => ({
  promises: {
    writeFile: jest.fn(),
    readFile: jest.fn(),
    mkdir: jest.fn(),
    access: jest.fn(),
    unlink: jest.fn(),
  },
  createWriteStream: jest.fn(),
  createReadStream: jest.fn(),
}));
