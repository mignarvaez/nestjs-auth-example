// Importa los tipos de datos y funciones necesarias para definir tablas en PostgreSQL con Drizzle ORM.
import {
  pgTable,
  text,
  timestamp,
  uuid,
  pgEnum,
  boolean,
} from 'drizzle-orm/pg-core';

// Define un tipo ENUM en PostgreSQL para los roles de usuario.
export const usuarioRolEnum = pgEnum('usuario_rol', [
  'usuario',
  'administrador',
]);

// Define la tabla "usuarios".
export const usuarios = pgTable('usuarios', {
  // Identificador único generado automáticamente.
  id: uuid('id').defaultRandom().primaryKey(),

  // Correo electrónico único y obligatorio.
  email: text('email').notNull().unique(),

  // Contraseña cifrada (hash) del usuario.
  passwordHash: text('password_hash').notNull(),

  // Nombre del usuario.
  nombre: text('nombre').notNull(),

  // Rol del usuario (por defecto: "usuario").
  rol: usuarioRolEnum('rol').notNull().default('usuario'),

  // Indica si el usuario verificó su correo electrónico.
  verificado: boolean('verificado').notNull().default(false),

  // Token utilizado para verificar la cuenta.
  verificationToken: text('verification_token'),

  // Fecha de expiración del token de verificación.
  verificationTokenExpiresAt: timestamp('verification_token_expires_at'),

  // Token utilizado para restablecer la contraseña.
  resetToken: text('reset_token'),

  // Fecha de expiración del token de restablecimiento.
  resetTokenExpiresAt: timestamp('reset_token_expires_at'),

  // Hash del Refresh Token almacenado para mantener la sesión.
  refreshTokenHash: text('refresh_token_hash'),

  // Fecha de creación del registro.
  createdAt: timestamp('created_at').defaultNow().notNull(),

  // Fecha de la última actualización del registro.
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Define un tipo ENUM en PostgreSQL para el estado de una tarea.
export const tareaStatusEnum = pgEnum('tarea_status', [
  'pendiente',
  'en_progreso',
  'finalizada',
]);

// Define la tabla "tareas".
export const tareas = pgTable('tareas', {
  // Identificador único generado automáticamente.
  id: uuid('id').defaultRandom().primaryKey(),

  // Título de la tarea.
  titulo: text('titulo').notNull(),

  // Descripción de la tarea (opcional).
  descripcion: text('descripcion'),

  // Estado de la tarea (por defecto: "pendiente").
  status: tareaStatusEnum('status').notNull().default('pendiente'),

  // Identificador del usuario propietario de la tarea.
  usuarioId: uuid('usuario_id')
    .notNull()
    // Relación con la tabla usuarios. Si un usuario se elimina,
    // todas sus tareas también se eliminan.
    .references(() => usuarios.id, { onDelete: 'cascade' }),

  // Fecha de creación del registro.
  createdAt: timestamp('created_at').defaultNow().notNull(),

  // Fecha de la última actualización del registro.
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Tipo TypeScript para representar un usuario obtenido de la base de datos.
export type Usuario = typeof usuarios.$inferSelect;

// Tipo TypeScript para representar un nuevo usuario a insertar.
export type NuevoUsuario = typeof usuarios.$inferInsert;

// Tipo TypeScript para representar una tarea obtenida de la base de datos.
export type Tarea = typeof tareas.$inferSelect;

// Tipo TypeScript para representar una nueva tarea a insertar.
export type NuevaTarea = typeof tareas.$inferInsert;
