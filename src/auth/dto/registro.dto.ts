// Importa decoradores para validar automáticamente los datos recibidos. 59:43
import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';

// Importa decoradores para documentar el DTO en Swagger.
import { ApiProperty } from '@nestjs/swagger';

// DTO (Data Transfer Object) que define y valida los datos
// necesarios para registrar un nuevo usuario.
// Un DTO (Data Transfer Object) es una clase que define qué datos puede recibir o enviar la aplicación
export class RegistroDto {
  // Agrega un ejemplo del campo en la documentación Swagger.
  @ApiProperty({ example: 'Miguel Narváez' })

  // Valida que el valor sea una cadena de texto.
  @IsString()

  // Valida que el campo no esté vacío.
  @IsNotEmpty()

  // Nombre del usuario.
  nombre: string;

  // Agrega un ejemplo del correo en Swagger.
  @ApiProperty({ example: 'miguel@example.com' })

  // Valida que el valor tenga formato de correo electrónico.
  @IsEmail()

  // Correo electrónico del usuario.
  email: string;

  // Agrega un ejemplo y la longitud mínima en Swagger.
  @ApiProperty({ example: 'password123', minLength: 8 })

  // Valida que el valor sea una cadena de texto.
  @IsString()

  // Valida que la contraseña tenga al menos 8 caracteres.
  @MinLength(8)

  // Contraseña del usuario.
  password: string;
}
