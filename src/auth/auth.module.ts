// Importa el decorador @Module para definir un módulo de NestJS.
import { Module } from '@nestjs/common';

// Importa JwtModule para poder generar y verificar tokens JWT.
import { JwtModule } from '@nestjs/jwt';

// Importa el controlador que manejará las rutas de autenticación.
import { AuthController } from './auth.controller';

// Importa el servicio que contiene la lógica de autenticación.
import { AuthService } from './auth.service';

// Importa el servicio encargado de enviar correos electrónicos.
import { EmailService } from './email.service';

// Importa el módulo de usuarios para poder utilizar UsuariosService.
import { UsuariosModule } from 'src/usuarios/usuarios.module';

// Define AuthModule como un módulo de NestJS.
// Los módulos permiten organizar la aplicación por funcionalidades.
@Module({
  // Importa otros módulos cuyos servicios necesita AuthModule.
  imports: [
    // Permite utilizar los servicios exportados por UsuariosModule,
    // principalmente UsuariosService.
    UsuariosModule,

    // Registra el módulo JWT para poder inyectar JwtService.
    // Las opciones de configuración se pueden definir posteriormente
    // al generar los tokens.
    JwtModule.register({}),
  ],

  // Registra los controladores que pertenecen a este módulo.
  // AuthController contiene las rutas como login, registro, logout, etc.
  controllers: [AuthController],

  // Registra los servicios que NestJS debe crear y administrar.
  providers: [
    // Contiene la lógica principal de autenticación.
    AuthService,

    // Contiene la lógica para enviar correos electrónicos.
    EmailService,
  ],
})

// Define el módulo encargado de la autenticación.
export class AuthModule {}
