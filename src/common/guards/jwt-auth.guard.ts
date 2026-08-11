// Importa herramientas de NestJS para crear un Guard
// y lanzar errores de autenticación.
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

// Permite consultar metadata definida mediante decoradores,
// por ejemplo, la metadata creada por @Public().
import { Reflector } from '@nestjs/core';

// Servicio utilizado para verificar tokens JWT.
import { JwtService } from '@nestjs/jwt';

// Permite obtener la clave secreta JWT desde las variables de entorno.
import { ConfigService } from '@nestjs/config';

// Clave utilizada para identificar las rutas marcadas como públicas.
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

// Servicio utilizado para buscar usuarios en la base de datos.
import { UsuariosService } from 'src/usuarios/usuarios.service';

// Tipo que representa un usuario de la base de datos.
import { Usuario } from 'src/db/schema';

// Indica a NestJS que esta clase puede ser inyectada como dependencia.
//
// CanActivate indica que esta clase funciona como un Guard,
// es decir, decide si una petición puede continuar o no.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  // Inyecta las dependencias necesarias para comprobar la autenticación.
  constructor(
    // Permite consultar metadata de los decoradores.
    private reflector: Reflector,

    // Permite verificar los tokens JWT.
    private jwtService: JwtService,

    // Permite obtener JWT_ACCESS_SECRET desde .env.
    private configService: ConfigService,

    // Permite buscar el usuario en la base de datos.
    private usuariosService: UsuariosService,
  ) {}

  // Método principal del Guard.
  //
  // NestJS ejecuta este método antes de permitir que una petición
  // llegue al controlador.
  //
  // true  → permite continuar.
  // false → bloquea la petición.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Comprueba si el controlador o método tiene el decorador @Public().
    //
    // getAllAndOverride() busca primero en el método y después
    // en la clase.
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si la ruta es pública, no necesitamos comprobar el JWT.
    if (isPublic) {
      return true;
    }

    // Cambia el contexto a HTTP y obtiene la petición actual.
    //
    // Se indica a TypeScript que Request también contiene
    // una propiedad "usuario".
    const request = context
      .switchToHttp()
      .getRequest<Request & { usuario: Usuario }>();

    // Extrae el Access Token del encabezado Authorization.
    const token = this.obtenerTokenDelEncabezado(request);

    // Si no se recibió ningún token, rechaza la petición.
    if (!token) {
      throw new UnauthorizedException('No se proporciono un token de acceso');
    }

    // Define la estructura esperada del contenido del JWT.
    let payload: {
      sub: string;
      email: string;
      rol: string;
    };

    try {
      // Verifica que el JWT sea válido utilizando la clave secreta.
      //
      // Si el token está manipulado, es inválido o está expirado,
      // verifyAsync() lanzará una excepción.
      payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_ACCESS_SECRET'),
      });
    } catch {
      // Si la verificación falla, rechaza la petición.
      throw new UnauthorizedException('Token de acceso invalido o expirado');
    }

    // Busca en la base de datos al usuario cuyo ID está
    // almacenado en el campo "sub" del JWT.
    const usuario = await this.usuariosService.encontrarPorId(payload.sub);

    // Si el usuario ya no existe en la base de datos,
    // aunque el JWT sea válido, se rechaza la petición.
    if (!usuario) {
      throw new UnauthorizedException('El usuario ya no existe');
    }

    // Guarda el usuario autenticado dentro de la petición.
    //
    // Esto permite que posteriormente otros componentes
    // puedan acceder a request.usuario.
    request.usuario = usuario;

    // Indica a NestJS que la petición está autenticada
    // y puede continuar hacia el controlador.
    return true;
  }

  // Extrae el JWT del encabezado Authorization.
  //
  // El formato esperado es:
  //
  // Authorization: Bearer <token>
  private obtenerTokenDelEncabezado(request: Request): string | undefined {
    // Obtiene el encabezado Authorization y lo divide por espacios.
    //
    // Ejemplo:
    //
    // "Bearer abc123"
    //
    // se convierte en:
    //
    // ["Bearer", "abc123"]
    const [type, token] =
      (
        request.headers as unknown as Record<string, string>
      ).authorization?.split(' ') ?? [];

    // Comprueba que el tipo sea "Bearer".
    //
    // Si es correcto, devuelve el token.
    // Si no, devuelve undefined.
    return type === 'Bearer' ? token : undefined;
  }
}
