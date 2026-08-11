// Como no se cuenta con un dominio propio, solo se puede usar resend
// registrando un usuario con el correo con el que se realizo el registro en resend.
// Importa el decorador para convertir esta clase en un servicio de NestJS.
import { Injectable } from '@nestjs/common';

// Permite acceder a las variables de entorno y configuración de la aplicación.
import { ConfigService } from '@nestjs/config';

// Importa el cliente de Resend para enviar correos electrónicos.
import { Resend } from 'resend';

// Indica a NestJS que esta clase puede ser utilizada como dependencia.
@Injectable()
export class EmailService {
  // Guarda la instancia de Resend que se utilizará para enviar correos.
  private resend: Resend;

  // Inyecta ConfigService para poder acceder a las variables del archivo .env.
  constructor(private configService: ConfigService) {
    // Crea una instancia de Resend utilizando la API Key almacenada en .env.
    this.resend = new Resend(this.configService.get('RESEND_API_KEY'));
  }

  // Envía un correo para verificar la dirección de email del usuario.
  async enviarEmailVerificacion(email: string, token: string) {
    // Obtiene la URL base de la aplicación desde las variables de entorno.
    const appUrl = this.configService.get<string>('APP_URL');

    // Construye el enlace que utilizará el usuario para verificar su correo.
    const verificationUrl = `${appUrl}/api/auth/verificar-email?token=${token}`;

    // Envía el correo utilizando el servicio de Resend.
    await this.resend.emails.send({
      // Dirección desde la que se envía el correo.
      // Se usa dominio de prueba de resend(onboarding@resend.dev'), con ese dominio,
      // Resend solo permite enviar emails de prueba a la dirección de correo asociada/autorizada a la cuenta
      // de Resend
      from: 'onboarding@resend.dev',

      // Dirección de correo del usuario que recibirá el mensaje.
      to: email,

      // Asunto del correo.
      subject: 'Verifica tu correo',

      // Contenido HTML del correo.
      html: `
        <h2>¡Bienvenido! Por favor verifica tu correo</h2>

        <p>
          Haz click en el enlace de abajo para verificar tu correo.
          Este link expira en 24 horas.
        </p>

        <!-- Enlace generado dinámicamente con el token de verificación. -->
        <a href="${verificationUrl}">Verificar email</a>

        <p>
          Si no creaste una cuenta, ignora este mensaje.
        </p>
      `,
    });
  }

  // Envía un correo para permitir al usuario restablecer su contraseña.
  async enviarEmailReseteoContrasena(email: string, token: string) {
    // Obtiene la URL base de la aplicación desde las variables de entorno.
    const appUrl = this.configService.get<string>('APP_URL');

    // Construye el enlace para restablecer la contraseña.
    const resetUrl = `${appUrl}/api/auth/reset-password?token=${token}`;

    // Envía el correo utilizando el servicio de Resend.
    await this.resend.emails.send({
      // Dirección desde la que se envía el correo.
      from: 'onboarding@resend.dev',

      // Dirección de correo del usuario.
      to: email,

      // Asunto del correo.
      subject: 'Resetea tu contraseña',

      // Contenido HTML del correo.
      html: `
        <h2>Solicitud de reseteo de contraseña</h2>

        <p>
          Haz click en el enlace de abajo para resetear tu contraseña.
          Este link expira en 1 hora.
        </p>

        <!-- Enlace generado dinámicamente con el token de recuperación. -->
        <a href="${resetUrl}">Resetear contraseña</a>

        <p>
          Si no solicitaste resetear una contraseña, ignora este mensaje.
        </p>
      `,
    });
  }
}
