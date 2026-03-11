import { Controller, Post, Put, Delete, Patch, Body, UseGuards, Request, UseInterceptors, UploadedFile, BadRequestException, Get, Param, ParseEnumPipe, ForbiddenException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { CreateServiceDto } from './dto/create-service.dto';
import { ServicesService } from './services.service';

import { UploadImage } from '../../common/decorators/upload-image.decorator';
import { ParsedBody } from '../../common/decorators/parsed-body.decorator';

@Controller('service')
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) {}

    @Post('create')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.FREELANCER, Role.COMPANY)
    @UseInterceptors(FileInterceptor('coverImage'))
    async create(
        @Request() req,
        @ParsedBody() createServiceDto: CreateServiceDto, 
        @UploadImage() coverImage?: Express.Multer.File
    ) {
        return await this.servicesService.create(createServiceDto, req.user, coverImage);
    }

    @Get()
    findAll() {
        return this.servicesService.findAll();
    }

  @Get('filter/:role')
  findAllByRole(@Param('role', new ParseEnumPipe(Role)) role: Role) {
    if (role !== Role.FREELANCER && role !== Role.COMPANY) {
      throw new BadRequestException(
        'El rol para filtrar no es válido. Use "freelancer" o "company".',
      );
    }
    return this.servicesService.findAllByRole([role]);
  }

    @Get('mine')
    @UseGuards(JwtAuthGuard)
    findMyServices(@Request() req) {
        return this.servicesService.findMyServices(req.user._id);
    }

    @Get('user/:userId')
    findByUserId(@Param('userId') userId: string) {
        return this.servicesService.findByUserId(userId);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('coverImage'))
    async update(
        @Param('id') id: string,
        @Request() req,
        @ParsedBody() updateServiceDto: any, // UpdateServiceDto
        @UploadImage() coverImage?: Express.Multer.File,
    ) {
        const service = await this.servicesService.findOne(id);
        const user = req.user;

        if (service.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
            throw new ForbiddenException('You are not allowed to update this service.');
        }

        return this.servicesService.update(id, updateServiceDto, user, coverImage);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async remove(@Param('id') id: string, @Request() req) {
        const service = await this.servicesService.findOne(id);
        const user = req.user;

        if (service.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
            throw new ForbiddenException('You are not allowed to delete this service.');
        }

        return this.servicesService.remove(id);
    }

    @Patch(':id/suspend')
    @UseGuards(JwtAuthGuard)
    async suspend(@Param('id') id: string, @Request() req) {
        const service = await this.servicesService.findOne(id);
        const user = req.user;

        if (service.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
            throw new ForbiddenException('You are not allowed to suspend this service.');
        }

        return this.servicesService.suspend(id);
    }

    @Patch(':id/activate')
    @UseGuards(JwtAuthGuard)
    async activate(@Param('id') id: string, @Request() req) {
        const service = await this.servicesService.findOne(id);
        const user = req.user;

        if (service.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
            throw new ForbiddenException('You are not allowed to activate this service.');
        }

        return this.servicesService.activate(id);
    }
}
