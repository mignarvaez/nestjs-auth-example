// Importa el decorador IsEmail para validar
// que el valor tenga un formato válido de correo electrónico.
import { IsEmail } from 'class-validator';

// Importa ApiProperty para documentar el campo
// en la documentación de Swagger.
import { ApiProperty } from '@nestjs/swagger';

// DTO que define los datos necesarios para solicitar
// el restablecimiento de una contraseña.
export class ForgotPasswordDto {

  // Documenta el campo "email" en Swagger
  // y muestra un correo de ejemplo.
  @ApiProperty({
    example: 'miguel@example.com',
  })

  // Valida que el email tenga un formato válido.
  @IsEmail()
  email: string;
}
