// Importa herramientas de NestJS necesarias para crear un Guard
// y lanzar un error cuando el usuario no tenga permisos.
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

// Reflector permite leer metadata creada mediante decoradores
// como @Roles().
import { Reflector } from '@nestjs/core';

// Importa el tipo Role y la clave utilizada para almacenar
// la metadata de los roles.
import { type Role, ROLES_KEY } from '../decorators/roles.decorator';

// Importa los tipos Request y Usuario para indicar
// qué estructura tienen los datos utilizados.
import { Request } from 'express';
import { Usuario } from 'src/db/schema';

// Permite que NestJS pueda crear e inyectar esta clase
// mediante su sistema de inyección de dependencias.
@Injectable()
export class RolesGuard implements CanActivate {
  // Inyecta Reflector para poder leer la metadata
  // de los decoradores @Roles().
  constructor(private reflector: Reflector) {}

  // Método que NestJS ejecuta para decidir si una petición
  // puede continuar hacia el controlador.
  canActivate(context: ExecutionContext): boolean {
    // Obtiene los roles requeridos por la ruta.
    //
    // getAllAndOverride busca primero la metadata del método
    // y después la del controlador.
    //
    // Por ejemplo:
    // @Roles('admin')
    // listarUsuarios() { ... }
    //
    // requiredRoles sería:
    // ['admin']
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si la ruta no tiene roles definidos,
    // no se necesita comprobar ningún rol.
    // Se permite continuar.
    if (!requiredRoles || requiredRoles.length === 0) return true;

    // Obtiene el usuario que JwtAuthGuard previamente
    // colocó dentro del objeto request.
    const { usuario } = context
      .switchToHttp()
      .getRequest<Request & { usuario: Usuario }>();

    // Comprueba si el rol del usuario está incluido
    // entre los roles permitidos por la ruta.
    const hasRole = requiredRoles.includes(usuario.rol);

    // Si el usuario no tiene ninguno de los roles requeridos,
    // se rechaza la petición con un error HTTP 403 Forbidden.
    if (!hasRole) {
      throw new ForbiddenException(
        'No tienes permisos para acceder a este recurso',
      );
    }

    // El usuario tiene el rol necesario,
    // por lo que NestJS permite continuar hacia el controlador.
    return true;
  }
}
