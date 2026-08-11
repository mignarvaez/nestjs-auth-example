// Para ejecutar la aplicación en modo dev: pnpm start:dev
// Importa la función para crear la aplicación NestJS.
import { NestFactory } from '@nestjs/core';

// Carga automáticamente las variables de .env para que estén disponibles mediante process.env.
import 'dotenv/config';

// Importa herramientas para validar automáticamente los datos recibidos en las peticiones.
import { ValidationPipe } from '@nestjs/common';

// Permite acceder a las variables de configuración (.env).
import { ConfigService } from '@nestjs/config';

// Importa herramientas para generar documentación automática con Swagger.
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

// Middleware que permite leer y gestionar cookies en las peticiones HTTP.
import cookieParser from 'cookie-parser';

// Filtro personalizado para manejar errores de forma uniforme.
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

// Módulo principal de la aplicación.
import { AppModule } from './app.module';

// Función principal que inicia la aplicación NestJS.
async function bootstrap() {
  // Crea la instancia de la aplicación usando el módulo principal.
  const app = await NestFactory.create(AppModule);

  // Obtiene el servicio de configuración para acceder a variables de entorno.
  const configService = app.get(ConfigService);

  // Habilita el uso de cookies en las peticiones HTTP.
  app.use(cookieParser());

  // Define un prefijo global para todas las rutas de la API.
  // Ejemplo: /users pasa a ser /api/users.
  app.setGlobalPrefix('api');

  // Configura validaciones globales para los DTOs recibidos.
  app.useGlobalPipes(
    new ValidationPipe({
      // Elimina propiedades que no estén definidas en el DTO.
      whitelist: true,

      // Rechaza peticiones que tengan propiedades no permitidas.
      forbidNonWhitelisted: true,

      // Convierte automáticamente los tipos de datos recibidos.
      // Ejemplo: "25" (string) puede convertirse en 25 (number).
      transform: true,
    }),
  );

  // Registra un filtro global para manejar todas las excepciones.
  app.useGlobalFilters(new HttpExceptionFilter());

  // Configura la información que aparecerá en la documentación Swagger.
  const config = new DocumentBuilder()

    // Título de la documentación.
    .setTitle('NestJS Auth example')

    // Descripción general de la API.
    .setDescription('Sistema de autenticación con NestJS')

    // Versión actual de la API.
    .setVersion('1.0')

    // Habilita autenticación mediante Bearer Token (JWT).
    .addBearerAuth()

    // Genera la configuración final de Swagger.
    .build();

  // Genera automáticamente el documento Swagger basado en los controladores.
  const document = SwaggerModule.createDocument(app, config);

  // Expone la documentación Swagger en la ruta /api/docs.
  SwaggerModule.setup('api/docs', app, document);

  // Obtiene el puerto desde las variables de entorno.
  // Si no existe, utiliza el puerto 3000 por defecto.
  const port = configService.get<number>('PORT') ?? 3000;

  // Inicia el servidor HTTP en el puerto configurado.
  await app.listen(port);

  // Muestra en consola la URL donde está disponible la API.
  console.log(
    `Aplicación ejecutandose en la dirección: http://localhost:${port}/api`,
  );

  // Muestra en consola la URL de la documentación Swagger.
  console.log(
    `Documentacion de Swagger en la dirección: http://localhost:${port}/api/docs`,
  );
}

// Ejecuta la función de inicio de la aplicación.
bootstrap();
