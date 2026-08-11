// Importa decoradores de NestJS para crear controladores,
// definir rutas y obtener información de las peticiones.
// 2:13:37
import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Res,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

// Importa decoradores de Swagger para documentar
// las rutas de autenticación en /api/docs.
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiCookieAuth,
} from '@nestjs/swagger';

// Importa los tipos Request y Response de Express.
// "type" indica que solo se utilizan como tipos de TypeScript.
import type { Request, Response } from 'express';

// Importa el servicio que contiene la lógica de autenticación.
import { AuthService } from './auth.service';

// Importa los DTO utilizados para validar los datos recibidos.
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';

// Importa el decorador que indica que una ruta
// no necesita autenticación mediante JWT.
import { Public } from 'src/common/decorators/public.decorator';

// Importa el decorador personalizado que obtiene
// el usuario autenticado desde la petición.
import { UsuarioActual } from 'src/common/decorators/usuario-actual.decorator';

// Importa el tipo Usuario de la base de datos.
import type { Usuario } from 'src/db/schema';

// Agrupa las rutas de este controlador bajo la etiqueta "Auth"
// en la documentación de Swagger.
@ApiTags('Auth')
// Define el prefijo de las rutas de este controlador.
// Por ejemplo, @Post('login') será /auth/login.
// Como main.ts utiliza app.setGlobalPrefix('api'),
// la ruta completa será /api/auth/login.
@Controller('Auth')
export class AuthController {
  // Inyecta AuthService para poder utilizar su lógica
  // de registro, login, logout, generación de tokens, etc.
  constructor(private authService: AuthService) {}

  // POST /api/auth/registrar
  //
  // @Public() indica que esta ruta no requiere JWT.
  // Es necesario porque un usuario todavía no está autenticado
  // cuando intenta crear su cuenta.
  @Public()
  @Post('registrar')

  // Describe esta operación en Swagger.
  @ApiOperation({
    summary: 'Registrar un nuevo usuario',
  })

  // @Body() obtiene el cuerpo de la petición HTTP
  // y lo convierte/valida utilizando RegistroDto.
  async registrar(@Body() dto: RegistroDto) {
    // Delega el registro al AuthService.
    return this.authService.registrar(dto);
  }

  // GET /api/auth/verificar-email?token=...
  //
  // Esta ruta es pública porque el usuario todavía
  // no necesita estar autenticado para verificar su email.
  @Public()
  @Get('verificar-email')

  // Describe la operación en Swagger.
  @ApiOperation({
    summary: 'Verificar email y auto-login',
  })
  async verificarEmail(
    // Obtiene el parámetro "token" de la URL.
    //
    // Ejemplo:
    // /api/auth/verificar-email?token=abc123
    //
    // token tendrá el valor "abc123".
    @Query('token') token: string,

    // Obtiene el objeto Response de Express.
    //
    // passthrough: true permite modificar la respuesta
    // sin tomar el control completo de ella.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Delega la verificación del email al AuthService.
    return this.authService.verificarEmail(token, res);
  }

  // POST /api/auth/login
  //
  // Login es público porque el usuario necesita
  // poder autenticarse antes de tener un Access Token.
  @Public()
  @Post('login')

  // Fuerza el código HTTP de respuesta a 200 OK.
  @HttpCode(HttpStatus.OK)

  // Describe la operación en Swagger.
  @ApiOperation({
    summary: 'Login y acceso + refresh token',
  })
  async login(
    // Obtiene los datos enviados en el body
    // y los valida mediante LoginDto.
    @Body() dto: LoginDto,

    // Permite que AuthService establezca la cookie
    // que contiene el Refresh Token.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Delega el proceso de login al AuthService.
    return this.authService.login(dto, res);
  }

  // POST /api/auth/refresh
  //
  // Esta ruta también es pública porque no utiliza
  // el Access Token para autenticarse.
  // Utiliza el Refresh Token almacenado en una cookie.
  @Public()
  @Post('refresh')

  // Devuelve HTTP 200 OK explícitamente.
  @HttpCode(HttpStatus.OK)

  // Indica a Swagger que esta operación utiliza
  // autenticación mediante una cookie.
  @ApiCookieAuth()

  // Describe la operación en Swagger.
  @ApiOperation({
    summary: 'Refrescar token de acceso usando la cookie refresh token',
  })
  async refresh(
    // Obtiene la petición HTTP completa.
    @Req() req: Request,

    // Obtiene la respuesta para poder establecer
    // una nueva cookie de Refresh Token.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Obtiene las cookies enviadas por el navegador.
    //
    // Record<string, string> indica que se trata de un objeto
    // cuyas propiedades son nombres de cookies y cuyos valores
    // son strings.
    const cookies = req.cookies as Record<string, string>;

    // Obtiene específicamente la cookie "refresh_token".
    const refreshToken = cookies.refresh_token;

    // Envía el Refresh Token al AuthService para validarlo
    // y generar un nuevo Access Token.
    return this.authService.refrescar(refreshToken, res);
  }

  // POST /api/auth/logout
  //
  // Cierra la sesión del usuario autenticado e invalida su Refresh Token.
  // Esta ruta no usa @Public, pues el usuario debe estar logeado para deslogearse.
  @Post('logout')

  // Devuelve HTTP 200 OK.
  @HttpCode(HttpStatus.OK)

  // Indica en Swagger que esta operación utiliza Bearer Token.
  @ApiBearerAuth()

  // Describe la operación en Swagger.
  @ApiOperation({
    summary: 'Logout e invalidación del refresh token',
  })
  async logout(
    // Obtiene el usuario autenticado desde request.usuario
    // mediante el decorador personalizado @UsuarioActual().
    @UsuarioActual() usuario: Usuario,

    // Obtiene la respuesta HTTP para poder eliminar
    // la cookie del Refresh Token.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Envía el ID del usuario al AuthService
    // para invalidar su Refresh Token.
    return this.authService.logout(usuario.id, res);
  }

  // GET /api/auth/me
  //
  // Esta ruta NO tiene @Public(), por lo que el JwtAuthGuard
  // comprobará automáticamente el Access Token.
  @Get('me')

  // Indica en Swagger que esta ruta requiere
  // autenticación mediante Bearer Token.
  @ApiBearerAuth()

  // Describe la operación en Swagger.
  @ApiOperation({
    summary: 'Obtener el usuario que está logeado',
  })
  me(
    // Obtiene el usuario que el JwtAuthGuard previamente
    // colocó en request.usuario.
    @UsuarioActual() usuario: Usuario,
  ) {
    // Devuelve únicamente los datos que queremos exponer
    // del usuario autenticado.
    return {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
      verificado: usuario.verificado,
    };
  }
}
