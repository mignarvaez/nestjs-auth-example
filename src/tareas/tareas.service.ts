// Se pueden crear componentes de nestjs usando el nestjs cli. Por ejemplo.
// Para crear un módulo: nest generate mo tareas
// Para crear un servicio sin el archivo de pruebas (--no-spec): nest g s tareas --no-spec
// Para crear un controlador sin archivo de pruebas: nest g co tareas --no-spec
//
// Importa Injectable para permitir que NestJS gestione este servicio
// mediante su sistema de inyección de dependencias.
//
// NotFoundException devuelve un error HTTP 404 cuando una tarea
// no existe.
//
// ForbiddenException devuelve un error HTTP 403 cuando el usuario
// no tiene permiso para realizar una operación.
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

// Importa la instancia de conexión a la base de datos.
import { db } from 'src/db';

// Importa la definición de la tabla "tareas" de Drizzle.
import { tareas } from 'src/db/schema';

// Importa operadores de Drizzle:
// eq() permite comparar valores.
// and() permite combinar varias condiciones.
import { eq, and } from 'drizzle-orm';

// Importa el DTO utilizado para validar los datos
// necesarios para crear una tarea.
import { CrearTareaDto } from './dto/crear-tarea.dto';

// @Injectable() permite que NestJS pueda crear e inyectar
// automáticamente una instancia de este servicio.
@Injectable()
export class TareasService {
  // Busca todas las tareas pertenecientes a un usuario.
  async encontrarTareasPorUsuario(usuarioId: string) {
    // Consulta la tabla tareas y devuelve únicamente
    // las tareas cuyo usuarioId coincida con el usuario recibido.
    return db.query.tareas.findMany({
      where: eq(tareas.usuarioId, usuarioId),
    });
  }

  // Crea una nueva tarea asociada al usuario indicado.
  async crear(usuarioId: string, dto: CrearTareaDto) {
    // Inserta una nueva fila en la tabla tareas.
    //
    // ...dto copia los datos recibidos del DTO.
    // usuarioId establece quién es el dueño de la tarea.
    //
    // .returning() hace que PostgreSQL devuelva
    // la tarea recién creada.
    const [tarea] = await db
      .insert(tareas)
      .values({ ...dto, usuarioId })
      .returning();

    // Devuelve la tarea creada.
    return tarea;
  }

  // Actualiza una tarea.
  //
  // Recibe:
  // id        → ID de la tarea.
  // usuarioId → ID del usuario que intenta modificarla.
  // data      → Datos que se quieren actualizar.
  async actualizar(
    id: string,
    usuarioId: string,
    data: Partial<CrearTareaDto>,
  ) {
    // Busca la tarea por su ID.
    const tarea = await db.query.tareas.findFirst({
      where: eq(tareas.id, id),
    });

    // Si la tarea no existe, devuelve HTTP 404.
    if (!tarea) {
      throw new NotFoundException('Tarea no encontrada');
    }

    // Comprueba que el usuario que realiza la petición
    // sea el propietario de la tarea.
    if (tarea.usuarioId !== usuarioId) {
      // Si no es el propietario, devuelve HTTP 403.
      throw new ForbiddenException('No eres el dueño de la tarea');
    }

    // Actualiza la tarea en la base de datos.
    const [tareaActualizada] = await db
      .update(tareas)

      // Actualiza únicamente los datos recibidos.
      // También actualiza la fecha de modificación.
      .set({
        ...data,
        updatedAt: new Date(),
      })

      // Comprueba nuevamente que tanto el ID de la tarea
      // como el usuario propietario coincidan.
      //
      // Esto añade una segunda capa de seguridad directamente
      // en la consulta SQL.
      .where(and(eq(tareas.id, id), eq(tareas.usuarioId, usuarioId)))

      // Devuelve la tarea después de actualizarla.
      .returning();

    // Devuelve la tarea actualizada.
    return tareaActualizada;
  }

  // Elimina una tarea perteneciente al usuario indicado.
  async eliminar(id: string, usuarioId: string) {
    // Busca la tarea por su ID.
    const tarea = await db.query.tareas.findFirst({
      where: eq(tareas.id, id),
    });

    // Si la tarea no existe, devuelve HTTP 404.
    if (!tarea) {
      throw new NotFoundException('Tarea no encontrada');
    }

    // Comprueba que el usuario sea el propietario
    // de la tarea que intenta eliminar.
    if (tarea.usuarioId !== usuarioId) {
      // Si no es el propietario, devuelve HTTP 403.
      throw new ForbiddenException('Tu no eres el dueño de esta tarea');
    }

    // Elimina la tarea utilizando su ID.
    await db.delete(tareas).where(eq(tareas.id, id));

    // Devuelve un mensaje indicando que la operación
    // se realizó correctamente.
    return {
      message: 'Tarea eliminada exitosamente',
    };
  }
}
