// Marca la clase como un servicio inyectable de NestJS.
import { Injectable } from '@nestjs/common/';

// Importa la instancia de la base de datos configurada con Drizzle ORM.
import { db } from 'src/db';

// Importa la definición de la tabla usuarios.
import { usuarios } from 'src/db/schema';

// Importa el operador de igualdad para construir consultas SQL.
import { eq } from 'drizzle-orm';

// Importa el tipo utilizado para insertar un nuevo usuario.
import { NuevoUsuario } from 'src/db/schema';

@Injectable()
export class UsuariosService {
  // Busca un usuario por su correo electrónico.
  async encontrarPorEmail(email: string) {
    return db.query.usuarios.findFirst({
      // WHERE email = ?
      where: eq(usuarios.email, email),
    });
  }

  // Busca un usuario por su identificador.
  async encontrarPorId(id: string) {
    return db.query.usuarios.findFirst({
      // WHERE id = ?
      where: eq(usuarios.id, id),
    });
  }

  // Busca un usuario por su token de verificacion
  async encontrarPorVerificationToken(token: string) {
    return db.query.usuarios.findFirst({
      // where verificationToken = ?
      where: eq(usuarios.verificationToken, token),
    });
  }

  // Busca un usuario por su token de reseteo
  async encontrarPorResetToken(token: string) {
    return db.query.usuarios.findFirst({
      // where resetToken = ?
      where: eq(usuarios.resetToken, token),
    });
  }

  // Inserta un nuevo usuario en la base de datos.
  async crear(data: NuevoUsuario) {
    // Inserta el registro y devuelve el usuario creado.
    // [] es desestructuración de arreglos (Array Destructuring) de JavaScript.
    // Toma el primer elemento del arreglo y lo guarda en la variable usuario.
    const [usuario] = await db.insert(usuarios).values(data).returning();

    return usuario;
  }

  // Actualiza los datos de un usuario existente.
  async actualizar(id: string, data: Partial<typeof usuarios.$inferInsert>) {
    // Actualiza únicamente los campos recibidos y la fecha de modificación, y devuelve el usuario.
    // [] es desestructuración de arreglos (Array Destructuring) de JavaScript.
    // Toma el primer elemento del arreglo y lo guarda en la variable usuario.
    const [usuario] = await db
      .update(usuarios)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      // WHERE id = ?
      .where(eq(usuarios.id, id))
      .returning();

    return usuario;
  }

  // Obtiene todos los usuarios de la base de datos.
  async listarTodos() {
    return db.query.usuarios.findMany();
  }

  // Elimina un usuario por su identificador.
  async eliminar(id: string) {
    await db.delete(usuarios).where(eq(usuarios.id, id));
  }
}
