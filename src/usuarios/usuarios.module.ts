// Importa el decorador Module, utilizado para definir un módulo en NestJS.
import { Module } from '@nestjs/common';

// Importa el servicio que será registrado dentro del módulo.
import { UsuariosService } from './usuarios.service';

// Un módulo es una unidad de organización en NestJS.
// Agrupa componentes relacionados (servicios, controladores, etc.)
// y permite compartirlos con otros módulos de forma organizada.
@Module({
  // Registra UsuariosService en el contenedor de inyección de dependencias.
  // NestJS creará y administrará automáticamente su instancia.
  providers: [UsuariosService],

  // Hace que UsuariosService pueda ser utilizado por otros módulos
  // que importen UsuariosModule.
  exports: [UsuariosService],
})

// Define el módulo de usuarios.
export class UsuariosModule {}
