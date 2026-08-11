// Importa SetMetadata, que permite asociar información personalizada
// a un controlador o método de NestJS.
import { SetMetadata } from '@nestjs/common';

// Define la clave que se utilizará para identificar las rutas públicas.
export const IS_PUBLIC_KEY = 'isPublic';

// Crea un decorador personalizado llamado @Public().
// Cuando se utiliza, marca la ruta con el metadata "isPublic: true".
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
