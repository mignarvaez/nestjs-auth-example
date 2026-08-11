// Importa PartialType desde @nestjs/swagger.
//
// PartialType permite crear un nuevo DTO a partir de otro DTO,
// haciendo que todas sus propiedades sean opcionales.
// Además, conserva la información necesaria para que Swagger
// pueda mostrar correctamente los campos del DTO.
import { PartialType } from '@nestjs/swagger';

// Importa el DTO utilizado para crear tareas.
import { CrearTareaDto } from './crear-tarea.dto';

// Crea el DTO utilizado para actualizar tareas.
//
// "extends" significa que ActualizarTareaDto hereda
// las propiedades y características de PartialType(CrearTareaDto).
//
// PartialType(CrearTareaDto) toma todos los campos de
// CrearTareaDto y los convierte en opcionales.
export class ActualizarTareaDto extends PartialType(CrearTareaDto) {}
