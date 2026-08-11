// Importa createParamDecorator para crear un decorador personalizado
// que pueda utilizarse como parámetro dentro de un controlador.
// ExecutionContext permite acceder al contexto de la petición actual.
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Importa el tipo Request de NestJS.
// Este tipo representa la petición HTTP recibida por la aplicación.
import { Request } from '@nestjs/common';

// Importa el tipo Usuario generado a partir del esquema de Drizzle.
// Representa la estructura de un usuario de la base de datos.
import { Usuario } from 'src/db/schema';

// Crea un nuevo tipo de Request que contiene todas las propiedades
// normales de una petición HTTP y además una propiedad "usuario".
// Esta propiedad normalmente será agregada por un AuthGuard.
type RequestConUsuario = Request & {
  usuario: Usuario;
};

// Crea un decorador de parámetros personalizado llamado UsuarioActual.
// Posteriormente podremos utilizarlo como:
// @UsuarioActual() usuario: Usuario
export const UsuarioActual = createParamDecorator(
  // _data contiene los datos que se podrían pasar al decorador.
  // En este caso no necesitamos ningún dato, por eso se utiliza "_".
  //
  // ctx contiene el contexto de ejecución de NestJS.
  // Permite acceder a la petición HTTP actual.
  (_data: unknown, ctx: ExecutionContext) => {
    // Cambia el contexto a HTTP y obtiene el objeto Request.
    //
    // RequestConUsuario indica a TypeScript que esta petición
    // también contiene la propiedad "usuario".
    const request = ctx.switchToHttp().getRequest<RequestConUsuario>();

    // Devuelve el usuario asociado a la petición
    return request.usuario;
  },
);
