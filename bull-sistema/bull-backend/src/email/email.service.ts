import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly mailerService: MailerService) {}

  async sendPasswordReset(email: string, resetToken: string): Promise<void> {
    try {
      this.logger.log(`📧 Enviando email de recuperación a: ${email}`);

      await this.mailerService.sendMail({
        to: email,
        subject: 'Recuperación de Contraseña - Sistema Bull',
        html: this.getPasswordResetTemplate(resetToken),
      });

      this.logger.log(`✅ Email de recuperación enviado a: ${email}`);
    } catch (error) {
      this.logger.error(`❌ Error enviando email de recuperación:`, error);
      throw new HttpCustomException(500, `Error enviando email: ${email} `);
    }
  }

  async sendVerification(email: string, resetToken: string): Promise<void> {
    try {
      this.logger.log(`📧 Enviando email de verificación a: ${email}`);

      await this.mailerService.sendMail({
        to: email,
        subject: 'Verificación de Email - Sistema Bull',
        html: this.getVericacionTemplate(resetToken),
      });

      this.logger.log(`✅ Email de verificación enviado a: ${email}`);
    } catch (error) {
      this.logger.error(`❌ Error enviando email de verificación:`, error);
      throw new HttpCustomException(500, `Error enviando email: ${email} `);
    }
  }
  private getPasswordResetTemplate(resetToken: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #e74c3c;">🔐 Recuperación de Contraseña</h2>
        <p>Has solicitado restablecer tu contraseña en el Sistema Bull.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="margin: 0 0 10px 0;">Tu código de recuperación es:</p>
          <div style="background: #ffffff; padding: 20px; font-size: 32px; font-weight: bold; letter-spacing: 3px; border: 2px dashed #e74c3c; border-radius: 8px;">
            ${resetToken}
          </div>
        </div>
        
        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107;">
          <p style="margin: 0;"><strong>⚠️ Importante:</strong></p>
          <ul style="margin: 10px 0 0 20px;">
            <li>Este código expira en <strong>15 minutos</strong></li>
            <li>Solo se puede usar una vez</li>
            <li>No compartas este código con nadie</li>
          </ul>
        </div>
        
        <p>Si no solicitaste este cambio, puedes ignorar este email.</p>
        
        <hr style="border: 1px solid #ecf0f1; margin: 30px 0;">
        <small style="color: #7f8c8d;">
          Sistema Bull - Recuperación de Contraseña<br>
          Este es un email automático, no responder.
        </small>
      </div>
    `;
  }

  private getVericacionTemplate(codigo: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3498db;">📧 Verificación de Email</h2>
        <p>Gracias por registrarte en el Sistema Bull. Para completar tu registro, por favor verifica tu email utilizando el siguiente código:</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="margin: 0 0 10px 0;">Tu código de verificación es:</p>
          <div style="background: #ffffff; padding: 20px; font-size: 32px; font-weight: bold; letter-spacing: 3px; border: 2px dashed #3498db; border-radius: 8px;">
            ${codigo}
          </div>
        </div>
        
        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107;">
          <p style="margin: 0;"><strong>⚠️ Importante:</strong></p>
          <ul style="margin: 10px 0 0 20px;">
            <li>Este código expira en <strong>15 minutos</strong></li>
            <li>Solo se puede usar una vez</li>
            <li>No compartas este código con nadie</li>
          </ul>
        </div>
        
        <p>Si no te registraste en el Sistema Bull, puedes ignorar este email.</p>
        
        <hr style="border: 1px solid #ecf0f1; margin: 30px 0;">
        <small style="color: #7f8c8d;">
          Sistema Bull - Verificación de Email<br>
          Este es un email automático, no responder.
        </small>
      </div>
    `;
  }
}
