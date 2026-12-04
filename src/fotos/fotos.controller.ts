import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public, Roles, UsuarioActual } from '../auth/decorators.js';
import type { UsuarioAutenticado } from '../auth/decorators.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { Foto } from './entities/foto.entity.js';
import { FotosService } from './fotos.service.js';
import type { PaginaFotos } from './fotos.service.js';

@Controller('fotos')
@ApiTags('fotos')
export class FotosController {
  constructor(private readonly fotosService: FotosService) {}

  @Public()
  @Get()
  findAll(@Query() filtro: QueryFotosDto): Promise<PaginaFotos> {
    return this.fotosService.findAll(filtro);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Foto> {
    return this.fotosService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  create(
    @Body() dto: CreateFotoDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ): Promise<Foto> {
    return this.fotosService.create(dto, usuario.sub);
  }

  @Patch(':id')
  @ApiBearerAuth()
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFotoDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ): Promise<Foto> {
    return this.fotosService.update(id, dto, usuario);
  }

  @Roles(Rol.ADMIN)
  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.fotosService.remove(id);
  }
}
