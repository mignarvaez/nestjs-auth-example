// Importa validadores de class-validator.
// Permiten comprobar que los datos recibidos tengan el formato esperado.
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

// Importa ApiProperty para documentar los campos del DTO en Swagger.
import { ApiProperty } from '@nestjs/swagger';

// DTO utilizado para definir y validar los datos
// necesarios para crear una nueva tarea.
export class CrearTareaDto {
  // Documenta el campo "titulo" en Swagger
  // y proporciona un ejemplo de cómo debe ser.
  @ApiProperty({ example: 'Crear una api' })

  // Valida que titulo sea una cadena de texto.
  @IsString()

  // Valida que titulo no esté vacío.
  @IsNotEmpty()
  titulo: string;

  // Documenta el campo "descripcion" en Swagger.
  //
  // required: false indica en Swagger que este campo
  // no es obligatorio.
  @ApiProperty({
    example: 'Implementar JWT con refresh tokens',
    required: false,
  })

  // Valida que descripcion sea una cadena de texto
  // cuando se proporcione.
  @IsString()

  // Indica que el campo es opcional.
  // Si no se envía, la validación no genera un error.
  @IsOptional()
  descripcion: string;
}
