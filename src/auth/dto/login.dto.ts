// Importa decoradores para validar los datos recibidos.
import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

// Importa decoradores para documentar el DTO en Swagger.
import { ApiProperty } from '@nestjs/swagger';

// DTO que define y valida los datos necesarios para iniciar sesión.
export class LoginDto {
  // Documenta el campo en Swagger con un valor de ejemplo.
  @ApiProperty({ example: 'miguel@example.com' })

  // Valida que el valor tenga formato de correo electrónico.
  @IsEmail()

  // Correo electrónico del usuario.
  email: string;

  // Documenta el campo en Swagger con un valor de ejemplo.
  @ApiProperty({ example: 'password123' })

  // Valida que el valor sea una cadena de texto.
  @IsString()

  // Valida que la contraseña no esté vacía.
  @IsNotEmpty()

  // Contraseña del usuario.
  password: string;
}
