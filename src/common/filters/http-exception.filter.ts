// Importa herramientas de NestJS para crear un filtro global de excepciones.
import {
  ExceptionFilter, // Interfaz que obliga a implementar el método catch().
  Catch, // Decorador que indica qué excepciones manejará el filtro.
  ArgumentsHost, // Permite acceder al contexto de la petición actual.
  HttpException, // Clase base para excepciones HTTP de NestJS.
  HttpStatus, // Contiene códigos HTTP como 500, 404, 400, etc.
} from '@nestjs/common';

// Importa los tipos de Express para tipar la petición y la respuesta HTTP.
import type { Request, Response } from 'express';

// Captura cualquier tipo de excepción lanzada en la aplicación.
@Catch()

// Define un filtro personalizado para manejar errores HTTP.
export class HttpExceptionFilter implements ExceptionFilter {
  // Método ejecutado automáticamente cuando ocurre una excepción.
  catch(exception: unknown, host: ArgumentsHost) {
    // Cambia el contexto de NestJS al contexto HTTP.
    const ctx = host.switchToHttp();

    // Obtiene el objeto Response de Express para enviar la respuesta.
    const response = ctx.getResponse<Response>();

    // Obtiene el objeto Request para acceder a información de la petición.
    const request = ctx.getRequest<Request>();

    // Obtiene el código HTTP del error.
    // Si es una excepción conocida de NestJS usa su código.
    // Si no, responde con error interno 500.
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Obtiene el mensaje original de la excepción.
    // Si no es una excepción HTTP, usa un mensaje genérico.
    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal Server Error';

    // Extrae el mensaje del error.
    // Puede venir como texto directamente o dentro de un objeto.
    // Obtiene el mensaje del error.
    // Si viene como texto lo usa directamente.
    // Si viene como objeto intenta extraer la propiedad message.
    const message =
      typeof exceptionResponse == 'string'
        ? exceptionResponse
        : ((exceptionResponse as Record<string, unknown>).message ??
          exceptionResponse);

    // Envía una respuesta JSON con un formato estándar de error.
    response.status(status).json({
      // Código HTTP del error.
      statusCode: status,

      // Mensaje descriptivo del error.
      message,

      // Fecha y hora en que ocurrió el error.
      timestamp: new Date().toISOString(),

      // Ruta de la petición que generó el error.
      path: request.url,
    });
  }
}
