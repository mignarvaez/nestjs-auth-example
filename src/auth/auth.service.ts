// Importa decoradores y excepciones HTTP de NestJS.
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

// Servicio de NestJS para crear y verificar tokens JWT.
import { JwtService } from '@nestjs/jwt';

// Permite acceder a las variables de configuración del archivo .env.
import { ConfigService } from '@nestjs/config';

// Librería utilizada para generar y comparar hashes de contraseñas y tokens.
import * as bcrypt from 'bcryptjs';

// Librería nativa de Node.js para generar tokens aleatorios seguros.
import * as crypto from 'crypto';

// Servicio encargado de consultar y modificar usuarios en la base de datos.
import { UsuariosService } from 'src/usuarios/usuarios.service';

// Servicio encargado de enviar correos electrónicos.
import { EmailService } from './email.service';

// Importa los tipos de los DTO utilizados para registro y login.
import type { RegistroDto } from './dto/registro.dto';
import type { LoginDto } from './dto/login.dto';

// Importa únicamente el tipo Response de Express.
import type { Response } from 'express';

// Importa el tipo Usuario generado a partir del esquema de Drizzle.
import type { Usuario } from 'src/db/schema';

// Indica a NestJS que esta clase puede ser inyectada como dependencia.
@Injectable()
export class AuthService {
  // Inyecta los servicios necesarios para manejar la autenticación.
  constructor(
    private usuariosService: UsuariosService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  // Registra un nuevo usuario.
  async registrar(dto: RegistroDto) {
    // Busca si ya existe un usuario con el mismo correo.
    const usuarioExistente = await this.usuariosService.encontrarPorEmail(
      dto.email,
    );

    // Si existe, evita crear una cuenta duplicada.
    if (usuarioExistente) {
      throw new ConflictException('Una cuenta con este correo ya existe!');
    }

    // Genera un hash seguro de la contraseña.
    // El número 12 indica el número de rondas de hashing de bcrypt.
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Genera un token aleatorio para verificar el correo electrónico.
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Define la fecha de expiración del token.
    // El token será válido durante 24 horas.
    const verificationTokenExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000,
    );

    // Crea el usuario en la base de datos.
    const usuario = await this.usuariosService.crear({
      email: dto.email,
      nombre: dto.nombre,
      passwordHash,
      verificationToken,
      verificationTokenExpiresAt,
    });

    // Envía el correo de verificación sin esperar a que termine.
    // "void" indica que no necesitamos esperar ni utilizar el resultado.
    // Esto implementa un patrón conocido como fire-and-forget.
    void this.emailService.enviarEmailVerificacion(
      usuario.email,
      verificationToken,
    );

    // Devuelve una respuesta indicando que el registro fue exitoso.
    return {
      message:
        'Registro exitoso, por favor revise su email para verificar su cuenta',
    };
  }

  // Verifica el correo electrónico utilizando el token recibido.
  async verificarEmail(token: string, res: Response) {
    // Busca un usuario que tenga ese token de verificación.
    const usuario =
      await this.usuariosService.encontrarPorVerificationToken(token);

    // Si no existe el usuario o no tiene token, el token no es válido.
    if (!usuario || !usuario.verificationToken) {
      throw new BadRequestException('Token de verificación no válido');
    }

    // Comprueba si el token ya ha expirado.
    if (
      usuario.verificationTokenExpiresAt &&
      usuario.verificationTokenExpiresAt < new Date()
    ) {
      throw new BadRequestException(
        'Token de verificación expirado, solicite uno nuevo',
      );
    }

    // Marca el correo del usuario como verificado.
    // También elimina el token para evitar que pueda reutilizarse.
    await this.usuariosService.actualizar(usuario.id, {
      verificado: true,
      verificationToken: null,
      verificationTokenExpiresAt: null,
    });

    // Genera un nuevo Access Token y Refresh Token.
    const tokens = await this.generarTokens(usuario);

    // Guarda un hash del Refresh Token en la base de datos.
    await this.guardarRefreshToken(usuario.id, tokens.refreshToken);

    // Guarda el Refresh Token en una cookie HTTP.
    this.establecerRefreshTokenCookie(res, tokens.refreshToken);

    // Devuelve el Access Token y los datos básicos del usuario.
    return {
      message: 'Email verificado exitosamente. Ya te encuentras logeado',

      accessToken: tokens.accessToken,

      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol,
      },
    };
  }

  // Autentica un usuario utilizando su correo y contraseña.
  async login(dto: LoginDto, res: Response) {
    // Busca el usuario por su correo electrónico.
    const usuario = await this.usuariosService.encontrarPorEmail(dto.email);

    // Si no existe, rechaza las credenciales.
    if (!usuario) {
      throw new UnauthorizedException('Correo o contraseña invalida');
    }

    // Compara la contraseña recibida con el hash almacenado.
    const passwordMatch = await bcrypt.compare(
      dto.password,
      usuario.passwordHash,
    );

    // Si las contraseñas no coinciden, rechaza el login.
    if (!passwordMatch) {
      throw new UnauthorizedException('Correo o contraseña invalida');
    }

    // Impide iniciar sesión si el correo todavía no ha sido verificado.
    if (!usuario.verificado) {
      throw new UnauthorizedException(
        'Por favor verifique su email antes de logearse',
      );
    }

    // Genera un nuevo Access Token y Refresh Token.
    const tokens = await this.generarTokens(usuario);

    // Guarda el hash del Refresh Token en la base de datos.
    await this.guardarRefreshToken(usuario.id, tokens.refreshToken);

    // Envía el Refresh Token mediante una cookie.
    this.establecerRefreshTokenCookie(res, tokens.refreshToken);

    // Devuelve el Access Token y los datos básicos del usuario.
    return {
      accessToken: tokens.accessToken,

      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol,
      },
    };
  }

  // Genera nuevos tokens utilizando un Refresh Token válido.
  async refrescar(refreshToken: string, res: Response) {
    // Comprueba que se haya enviado un Refresh Token.
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token no enviado');
    }

    // Define la estructura esperada del contenido del JWT.
    let payload: {
      sub: string;
      email: string;
    };

    try {
      // Verifica que el Refresh Token sea válido.
      // Utiliza una clave secreta diferente a la del Access Token.
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });
    } catch {
      // Si el token es inválido o expiró, rechaza la petición.
      throw new UnauthorizedException('Refresh token no valido o expirado');
    }

    // Busca al usuario utilizando el ID almacenado en el JWT.
    const usuario = await this.usuariosService.encontrarPorId(payload.sub);

    // Comprueba que el usuario exista y tenga un Refresh Token almacenado.
    if (!usuario || !usuario.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token no valido');
    }

    // Compara el Refresh Token recibido con su hash almacenado.
    const tokenMatch = await bcrypt.compare(
      refreshToken,
      usuario.refreshTokenHash,
    );

    // Si no coinciden, el token no es válido.
    if (!tokenMatch) {
      throw new UnauthorizedException('Refresh token no valido');
    }

    // Genera nuevos Access y Refresh Tokens.
    const tokens = await this.generarTokens(usuario);

    // Guarda el hash del nuevo Refresh Token.
    await this.guardarRefreshToken(usuario.id, tokens.refreshToken);

    // Reemplaza la cookie con el nuevo Refresh Token.
    this.establecerRefreshTokenCookie(res, tokens.refreshToken);

    // Devuelve únicamente el nuevo Access Token.
    return {
      accessToken: tokens.accessToken,
    };
  }

  // Cierra la sesión del usuario.
  async logout(usuarioId: string, res: Response) {
    // Elimina el hash del Refresh Token almacenado en la base de datos.
    await this.usuariosService.actualizar(usuarioId, {
      refreshTokenHash: null,
    });

    // Elimina la cookie que contiene el Refresh Token.
    res.clearCookie('refresh_token');

    // Informa que la sesión se cerró correctamente.
    return {
      message: 'Logout exitoso!',
    };
  }

  async generarEmailReseteoContrasena(email: string) {
    // Busca en la base de datos un usuario que tenga este email.
    const usuario = await this.usuariosService.encontrarPorEmail(email);

    // Si no existe un usuario con ese email, devuelve igualmente
    // un mensaje genérico y no revela si la cuenta existe.
    if (!usuario) {
      return {
        message:
          'Si una cuenta con ese email existe, un link de reseteo de contraseña ha sido enviado',
      };
    }

    // Genera un token aleatorio de 32 bytes y lo convierte
    // a una cadena hexadecimal para utilizarlo en el enlace de recuperación.
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Define la fecha de expiración del token.
    // El token será válido durante 1 hora.
    const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

    // Guarda el token y su fecha de expiración en la base de datos.
    await this.usuariosService.actualizar(usuario.id, {
      resetToken,
      resetTokenExpiresAt,
    });

    // Envía el email de recuperación sin esperar a que termine.
    // "void" indica que no necesitamos utilizar la Promise devuelta.
    void this.emailService.enviarEmailReseteoContrasena(
      usuario.email,
      resetToken,
    );

    // Devuelve un mensaje genérico para no revelar
    // si existe una cuenta asociada al email proporcionado.
    return {
      message:
        'Si una cuenta con ese email existe, un link de reseteo de contraseña fue enviado',
    };
  }

  async resetearContrasena(token: string, newPassword: string) {
    // Busca al usuario utilizando el token de reseteo recibido.
    const usuario = await this.usuariosService.encontrarPorResetToken(token);

    // Comprueba que el usuario exista y que tenga un token de reseteo.
    // Si no se cumple, el token no es válido.
    if (!usuario || !usuario.resetToken) {
      throw new BadRequestException('Token de reseteo inválido');
    }

    // Comprueba si el token tiene una fecha de expiración
    // y si esa fecha ya pasó.
    if (
      usuario.resetTokenExpiresAt &&
      usuario.resetTokenExpiresAt < new Date()
    ) {
      throw new BadRequestException(
        'Token de reseteo expirado, solicita uno nuevo',
      );
    }

    // Hashea la nueva contraseña antes de almacenarla.
    // El número 12 indica el coste utilizado por bcrypt.
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Actualiza la contraseña del usuario.
    // También elimina el token y su fecha de expiración para
    // evitar que el mismo token pueda utilizarse nuevamente.
    await this.usuariosService.actualizar(usuario.id, {
      passwordHash,
      resetToken: null,
      resetTokenExpiresAt: null,
    });

    // Informa que la contraseña fue cambiada correctamente.
    return {
      message:
        'Contraseña reseteada exitosamente. Ahora puedes logearte nuevamente',
    };
  }

  // Genera un Access Token y un Refresh Token para el usuario.
  private async generarTokens(usuario: Usuario) {
    // Información que se incluirá dentro de ambos JWT.
    const payload = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    // Genera el Access Token.
    // Tiene una duración corta y se utiliza para acceder a la API.
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.get('JWT_ACCESS_EXPIRES_IN'),
    });

    // Genera el Refresh Token.
    // Tiene una duración mayor y permite obtener nuevos Access Tokens.
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN'),
    });

    // Devuelve ambos tokens.
    return {
      accessToken,
      refreshToken,
    };
  }

  // Genera un hash del Refresh Token y lo almacena en la base de datos.
  private async guardarRefreshToken(usuarioId: string, refreshToken: string) {
    // Hashea el Refresh Token antes de almacenarlo.
    // Así no se guarda el token original en la base de datos.
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    // Guarda el hash asociado al usuario.
    await this.usuariosService.actualizar(usuarioId, { refreshTokenHash });
  }

  // Guarda el Refresh Token en una cookie del navegador.
  private establecerRefreshTokenCookie(res: Response, refreshToken: string) {
    // Configura la cookie que almacenará el Refresh Token.
    res.cookie('refresh_token', refreshToken, {
      // Impide que JavaScript del navegador pueda acceder a la cookie.
      httpOnly: true,

      // Solo utiliza HTTPS cuando la aplicación está en producción.
      secure: process.env.NODE_ENV === 'production',

      // Controla cuándo el navegador puede enviar la cookie entre sitios.
      sameSite: 'lax',

      // Define una duración de 7 días para la cookie.
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
