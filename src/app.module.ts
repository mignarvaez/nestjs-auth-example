import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { JwtModule } from '@nestjs/jwt';
// @Module() organiza la aplicación en módulos y define
// qué componentes pertenecen a cada uno y cómo se relacionan.
@Module({
  imports: [
    // Carga las variables de entorno (.env).
    ConfigModule.forRoot({
      // Hace que ConfigModule esté disponible globalmente,
      // sin necesidad de importarlo en cada módulo.
      isGlobal: true,

      // Permite utilizar variables de entorno dentro de otras variables.
      expandVariables: true,
    }),

    // Registra JwtModule de forma global, permitiendo utilizar
    // JwtService desde cualquier módulo sin importar JwtModule nuevamente.
    JwtModule.register({
      global: true,
    }),

    // Registra el módulo de usuarios para que sus servicios
    // puedan ser utilizados por otros módulos que los necesiten.
    UsuariosModule,

    // Registra el módulo de autenticación, que contiene
    // la lógica relacionada con registro, login y tokens.
    AuthModule,
  ],

  // Registra componentes que estarán disponibles a nivel global.
  providers: [
    // Registra JwtAuthGuard como Guard global.
    // Esto hace que todas las rutas requieran autenticación
    // por defecto, excepto aquellas marcadas con @Public().
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
