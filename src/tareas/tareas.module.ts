// Importa el decorador Module de NestJS,
// utilizado para definir un módulo.
import { Module } from '@nestjs/common';

// Importa el controlador que manejará
// las peticiones HTTP relacionadas con las tareas.
import { TareasController } from './tareas.controller';

// Importa el servicio que contiene
// la lógica de negocio de las tareas.
import { TareasService } from './tareas.service';

// Define el módulo de Tareas.
@Module({
  // Registra el controlador encargado de recibir
  // las peticiones HTTP de /tareas.
  controllers: [TareasController],

  // Registra TareasService como provider para que
  // NestJS pueda crearlo e inyectarlo donde sea necesario.
  providers: [TareasService],
})
export class TareasModule {}
