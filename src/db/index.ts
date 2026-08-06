// Importa Drizzle ORM para conectarse a una base de datos Neon mediante HTTP.
import { drizzle } from 'drizzle-orm/neon-http';

// Importa el cliente de conexión para bases de datos Neon.
import { neon } from '@neondatabase/serverless';

// Importa el esquema (tablas y tipos) de la base de datos.
import * as schema from './schema';

// Crea la conexión a la base de datos utilizando la variable de entorno DATABASE_URL.
// El operador ! indica a TypeScript que DATABASE_URL no será null ni undefined
const sql = neon(process.env.DATABASE_URL!);

// Crea la instancia de Drizzle ORM asociada a la conexión y al esquema.
// Esta instancia se utilizará para realizar consultas a la base de datos.
export const db = drizzle(sql, { schema });
