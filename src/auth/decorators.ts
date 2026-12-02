import { SetMetadata } from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity.js';

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

// Marca una ruta que no requiere token.
export const Public = () => SetMetadata(IS_PUBLIC, true);

// Restringe una ruta a los roles indicados.
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);