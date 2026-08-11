// Importa los decoradores necesarios para crear el controlador
// y definir endpoints GET y DELETE.
// Param permite obtener parámetros incluidos en la URL.
import { Controller, Get, Delete, Param } from '@nestjs/common';

// Importa decoradores de Swagger para documentar
// los endpoints y especificar que requieren autenticación.
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

// Importa el servicio que contiene la lógica relacionada
// con los usuarios.
import { UsuariosService } from 'src/usuarios/usuarios.service';

// Importa el decorador personalizado que define
// qué roles pueden acceder a una ruta.
import { Roles } from 'src/common/decorators/roles.decorator';

// Agrupa estos endpoints bajo la categoría "Admin" en Swagger.
@ApiTags('Admin')
// Indica en Swagger que estos endpoints utilizan
// autenticación mediante Bearer Token.
@ApiBearerAuth()
// Define que todas las rutas de este controlador
// requieren el rol "administrador".
//
// Por lo tanto, no es necesario poner @Roles()
// individualmente en cada método.
@Roles('administrador')
// Define "administrador" como prefijo de las rutas
// de este controlador.
@Controller('administrador')
export class AdministradorController {
  // Inyecta UsuariosService para poder utilizar
  // sus métodos relacionados con los usuarios.
  constructor(private usuariosService: UsuariosService) {}

  // GET /api/administrador/usuarios
  // Obtiene todos los usuarios.
  @Get('usuarios')

  // Describe el endpoint en Swagger.
  @ApiOperation({
    summary: 'Lista todos los usuarios - solo el administrador puede hacerlo',
  })
  listarUsuarios() {
    // Delega la operación al servicio de usuarios.
    return this.usuariosService.listarTodos();
  }

  // DELETE /api/administrador/usuarios/:id
  // Elimina un usuario específico.
  @Delete('usuarios/:id')

  // Describe el endpoint en Swagger.
  @ApiOperation({
    summary: 'Elimina un usuario - solo el administrador puede hacerlo',
  })
  eliminar(
    // Obtiene el parámetro "id" de la URL.
    //
    // Ejemplo:
    // DELETE /api/administrador/usuarios/123
    //
    // id = "123"
    @Param('id') id: string,
  ) {
    // Delega la eliminación al servicio de usuarios.
    return this.usuariosService.eliminar(id);
  }
}
