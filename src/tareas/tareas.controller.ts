// Importa los decoradores de NestJS necesarios para crear
// el controlador y definir los diferentes endpoints HTTP.
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';

// Importa decoradores de Swagger para documentar
// los endpoints y especificar que requieren autenticación.
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

// Importa el servicio que contiene la lógica de negocio
// relacionada con las tareas.
import { TareasService } from './tareas.service';

// Importa el DTO utilizado para validar los datos
// al crear una tarea.
import { CrearTareaDto } from './dto/crear-tarea.dto';

// Importa el decorador personalizado que obtiene
// el usuario autenticado desde la petición.
import { UsuarioActual } from 'src/common/decorators/usuario-actual.decorator';

// Importa el tipo Usuario solamente como tipo de TypeScript.
import type { Usuario } from 'src/db/schema';

// Importa el dto con campos opciones para actualizar tareas
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto';

// Agrupa estos endpoints bajo la categoría "Tareas" en Swagger.
@ApiTags('Tareas')
// Indica en Swagger que estos endpoints utilizan
// autenticación mediante Bearer Token.
@ApiBearerAuth()
// Define "tareas" como prefijo de todas las rutas
// de este controlador.
@Controller('tareas')
export class TareasController {
  // Inyecta TareasService para poder utilizar
  // su lógica de negocio.
  constructor(private tareasService: TareasService) {}

  // GET /api/tareas
  // Obtiene todas las tareas del usuario autenticado.
  @Get()

  // Describe este endpoint en la documentación de Swagger.
  @ApiOperation({
    summary: 'Obten todas las tareas del usuario actual',
  })
  encontrarTareas(
    // Obtiene el usuario autenticado mediante el decorador personalizado.
    @UsuarioActual() usuario: Usuario,
  ) {
    // Envía el ID del usuario al servicio para obtener
    // únicamente sus tareas.
    return this.tareasService.encontrarTareasPorUsuario(usuario.id);
  }

  // POST /api/tareas
  // Crea una nueva tarea.
  @Post()

  // Describe este endpoint en Swagger.
  @ApiOperation({
    summary: 'Crea una nueva tarea',
  })
  crear(
    // Obtiene el usuario autenticado.
    @UsuarioActual() usuario: Usuario,

    // Obtiene y valida el cuerpo de la petición.
    @Body() dto: CrearTareaDto,
  ) {
    // Envía el ID del usuario y los datos de la tarea
    // al servicio para crearla.
    return this.tareasService.crear(usuario.id, dto);
  }

  // PATCH /api/tareas/:id
  // Actualiza parcialmente una tarea existente.
  @Patch(':id')

  // Describe este endpoint en Swagger.
  @ApiOperation({
    summary: 'Actualizar una tarea',
  })
  actualizar(
    // Obtiene el usuario autenticado.
    @UsuarioActual() usuario: Usuario,

    // Obtiene el parámetro "id" de la URL.
    //
    // Por ejemplo:
    // PATCH /api/tareas/123
    //
    // id = "123"
    @Param('id') id: string,

    // Obtiene el cuerpo de la petición.
    //
    // ActualizarTareaDto contiene los mismos campos que
    // CrearTareaDto, pero todos son opcionales.
    @Body() dto: ActualizarTareaDto,
  ) {
    // Envía al servicio el ID de la tarea,
    // el ID del usuario y los datos a actualizar.
    return this.tareasService.actualizar(id, usuario.id, dto);
  }

  // DELETE /api/tareas/:id
  // Elimina una tarea existente.
  @Delete(':id')

  // Describe este endpoint en Swagger.
  @ApiOperation({
    summary: 'Elimina una tarea',
  })
  eliminar(
    // Obtiene el usuario autenticado.
    @UsuarioActual() usuario: Usuario,

    // Obtiene el ID de la tarea desde la URL.
    @Param('id') id: string,
  ) {
    // Envía el ID de la tarea y el ID del usuario
    // al servicio para realizar la eliminación.
    return this.tareasService.eliminar(id, usuario.id);
  }
}
