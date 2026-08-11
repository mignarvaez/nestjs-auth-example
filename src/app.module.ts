import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { JwtModule } from '@nestjs/jwt';
import { RolesGuard } from './common/guards/roles.guard';
import { TareasModule } from './tareas/tareas.module';
import { AdministradorModule } from './administrador/administrador.module';
// @Module() organiza la aplicación en módulos y define
// qué componentes pertenecen a cada uno y cómo se relacionan.
@Module({
  imports: [
    // Configura el rate limiting (límite de peticiones) de la aplicación.
    // En este caso, cada cliente puede realizar como máximo 20 peticiones
    // durante un período de 60 segundos (1 minuto).
    ThrottlerModule.forRoot([
      {
        // Tiempo durante el cual se cuentan las peticiones.
        // 60000 milisegundos = 60 segundos = 1 minuto.
        ttl: 60000,

        // Número máximo de peticiones permitidas durante el período definido en ttl.
        // Si se supera este límite, NestJS responde con HTTP 429 (Too Many Requests).
        limit: 20,
      },
    ]),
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

    // Registrar el módulo de tareas
    TareasModule,

    // Registra el módulo de administración que permite listar todos los usuarios
    // y eliminar usuario por id
    AdministradorModule,
  ],

  // Registra componentes que estarán disponibles a nivel global.
  providers: [
    {
      // APP_GUARD indica que este Guard se ejecutará globalmente
      // en las rutas de la aplicación.
      provide: APP_GUARD,

      // Indica qué clase se utilizará como Guard.
      // ThrottlerGuard se encarga de controlar el número
      // de peticiones que puede realizar un cliente.
      useClass: ThrottlerGuard,
    },
    // Registra JwtAuthGuard como Guard global.
    // Esto hace que todas las rutas requieran autenticación
    // por defecto, excepto aquellas marcadas con @Public().
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Registra RolesGuard como Guard global.
    // Esto hace que las rutas puedan requerir un rol específico
    // mediante el decorador @Roles().
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
