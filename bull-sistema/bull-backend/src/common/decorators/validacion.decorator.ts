import { registerDecorator, ValidationOptions } from 'class-validator';

export function IsFutureDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isFutureDate',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (!(value instanceof Date)) return false;

          // Obtener la fecha actual sin hora
          const today = new Date();
          const todayStr =
            today.getFullYear() +
            '-' +
            String(today.getMonth() + 1).padStart(2, '0') +
            '-' +
            String(today.getDate()).padStart(2, '0');

          // Obtener la fecha del valor sin hora
          const valueStr =
            value.getFullYear() +
            '-' +
            String(value.getMonth() + 1).padStart(2, '0') +
            '-' +
            String(value.getDate()).padStart(2, '0');

          return valueStr > todayStr;
        },
        defaultMessage() {
          return 'La fecha límite debe ser mayor a la fecha actual';
        },
      },
    });
  };
}
