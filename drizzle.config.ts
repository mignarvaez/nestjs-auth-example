// Para inicializar la db se usa, estos comandos deben definirse en los scripts de package.json
// en producción: pnpm db:generation
// en desarrollo: pnpm db:push
// con pnpm db:studio se puede inspeccionar la base de datos desde local en la url https://local.drizzle.studio/
// Carga automáticamente las variables de entorno definidas en el archivo .env.
import 'dotenv/config';

// Importa la función para configurar Drizzle Kit (herramienta de migraciones y gestión del esquema).
import { defineConfig } from 'drizzle-kit';

// Exporta la configuración de Drizzle Kit.
export default defineConfig({
  // Ubicación del archivo donde están definidas las tablas y modelos de la base de datos.
  schema: './src/db/schema.ts',

  // Carpeta donde Drizzle generará los archivos de migración.
  out: './drizzle',

  // Motor de base de datos utilizado.
  dialect: 'postgresql',

  // Configuración de conexión a la base de datos.
  dbCredentials: {
    // URL de conexión obtenida desde la variable de entorno DATABASE_URL.
    // El operador ! indica que TypeScript asume que la variable siempre existe.
    url: process.env.DATABASE_URL!,
  },
});
