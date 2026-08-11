// Importa validadores de class-validator para comprobar
// que los datos recibidos cumplan las condiciones necesarias.
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

// Importa ApiProperty para documentar los campos del DTO en Swagger.
import { ApiProperty } from '@nestjs/swagger';

// DTO que define los datos necesarios para restablecer la contraseña.
export class ResetPasswordDto {
  // Documenta el campo "token" en Swagger.
  @ApiProperty()

  // Valida que el token sea una cadena de texto.
  @IsString()

  // Valida que el token no esté vacío.
  @IsNotEmpty()
  token: string;

  // Documenta el campo "password" en Swagger.
  @ApiProperty()

  // Valida que la contraseña sea una cadena de texto.
  @IsString()

  // Exige que la contraseña tenga como mínimo 8 caracteres.
  @MinLength(8)
  password: string;
}
