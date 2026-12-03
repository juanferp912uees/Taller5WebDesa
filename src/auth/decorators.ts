import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity.js';

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

export interface UsuarioAutenticado {
  sub: number;
  email: string;
  rol: Rol;
}

// Marca una ruta que no requiere token.
export const Public = () => SetMetadata(IS_PUBLIC, true);

// Restringe una ruta a los roles indicados.
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);

export const UsuarioActual = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UsuarioAutenticado => {
    const request = context.switchToHttp().getRequest<{
      usuario: UsuarioAutenticado;
    }>();
    return request.usuario;
  },
);
