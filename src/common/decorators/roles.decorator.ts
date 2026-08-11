// Importa SetMetadata, que permite asociar información
// (metadata) a un controlador o método.
import { SetMetadata } from '@nestjs/common';

// Define los roles permitidos en la aplicación.
// Al utilizar un tipo unión, TypeScript solo permitirá
// estos dos valores.
export type Role = 'usuario' | 'administrador';

// Define el nombre de la metadata donde se guardarán
// los roles asociados a una ruta.
export const ROLES_KEY = 'roles';

// Crea el decorador personalizado @Roles().
//
// ...roles permite recibir uno o varios roles.
//
// Ejemplo:
// @Roles('administrador')
// @Roles('administrador', 'usuario')
//
// Role[] indica que todos los argumentos deben ser
// valores válidos del tipo Role.
// => indica que es una funcion flecha
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
