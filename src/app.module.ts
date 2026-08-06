import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsuariosModule } from './usuarios/usuarios.module';
// @Module() organiza la aplicación en módulos y define qué componentes pertenecen a cada uno y cómo se relacionan entre sí.
@Module({
  imports: [
    // Carga las variables de entorno (.env) y las hace disponibles en toda la aplicación.
    ConfigModule.forRoot({
      // Hace que ConfigModule sea global.
      isGlobal: true,

      // Permite expandir referencias entre variables de entorno.
      expandVariables: true,
    }),

    // Registra el módulo de usuarios para que sus servicios puedan utilizarse en la aplicación.
    UsuariosModule,
  ],
})
export class AppModule {}
