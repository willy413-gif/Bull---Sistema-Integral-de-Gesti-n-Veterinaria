import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { LoginDto } from './login.dto';

describe('LoginDto', () => {
  it('debe ser válido con email y password correctos', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'test@example.com',
      password: 'password123',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('debe fallar si el email no es válido', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'email-invalido',
      password: 'password123',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints?.isEmail).toBeDefined();
  });

  it('debe fallar si el password está vacío', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'test@example.com',
      password: '',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints?.isNotEmpty).toBeDefined();
  });

  it('debe fallar si el password no está presente', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'test@example.com',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints?.isNotEmpty).toBeDefined();
  });

  it('debe ser válido con captchaToken opcional', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'test@example.com',
      password: 'password123',
      captchaToken: 'captcha-token-123',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('debe fallar si captchaToken no es string', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'test@example.com',
      password: 'password123',
      captchaToken: 12345, // Número en lugar de string
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
