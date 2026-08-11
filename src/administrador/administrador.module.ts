// Importa el decorador Module de NestJS,
// utilizado para definir un módulo.
import { Module } from '@nestjs/common';

// Importa el controlador que manejará
// las peticiones relacionadas con administración.
import { AdministradorController } from './administrador.controller';

// Importa el módulo de usuarios.
// Esto permite utilizar los providers que UsuariosModule
// haya exportado, como UsuariosService.
import { UsuariosModule } from 'src/usuarios/usuarios.module';

// Define el módulo de administración.
@Module({
  // Importa UsuariosModule para poder utilizar
  // sus providers exportados.
  imports: [UsuariosModule],

  // Registra el controlador encargado de recibir
  // las peticiones HTTP de administración.
  controllers: [AdministradorController],
})
export class AdministradorModule {}
