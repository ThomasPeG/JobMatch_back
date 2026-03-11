import { Controller, Get, Post, Put, Delete, Patch, Body, Param, UseGuards, Query, Request, UseInterceptors, UploadedFile, ForbiddenException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

import { UploadImage } from '../../common/decorators/upload-image.decorator';
import { ParsedBody } from '../../common/decorators/parsed-body.decorator';

@Controller('project')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post('create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CLIENT)
  @UseInterceptors(FileInterceptor('coverImage'))
  create(
    @ParsedBody() createProjectDto: CreateProjectDto,
    @Request() req,
    @UploadImage() coverImage?: Express.Multer.File,
  ) {
    return this.projectsService.create(createProjectDto, req.user, coverImage);
  }


  @Get()
  findAll(@Query() query: { page?: number; limit?: number }) {
    console.log('query', query);
    return this.projectsService.findAll(query);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMyProjects(@Request() req) {
    return this.projectsService.findMyProjects(req.user._id);
  }

  @Get('user/:userId')
  findByUserId(@Param('userId') userId: string) {
    return this.projectsService.findByUserId(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('coverImage'))
  async update(
    @Param('id') id: string,
    @Request() req,
    @ParsedBody() updateProjectDto: any, // UpdateProjectDto
    @UploadImage() coverImage?: Express.Multer.File,
  ) {
    const project = await this.projectsService.findOne(id);
    const user = req.user;

    if (project.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You are not allowed to update this project.');
    }

    return this.projectsService.update(id, updateProjectDto, coverImage);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @Request() req) {
    const project = await this.projectsService.findOne(id);
    const user = req.user;

    if (project.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You are not allowed to delete this project.');
    }

    return this.projectsService.remove(id);
  }

  @Patch(':id/suspend')
  @UseGuards(JwtAuthGuard)
  async suspend(@Param('id') id: string, @Request() req) {
    const project = await this.projectsService.findOne(id);
    const user = req.user;

    if (project.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You are not allowed to suspend this project.');
    }

    return this.projectsService.suspend(id);
  }

  @Patch(':id/activate')
  @UseGuards(JwtAuthGuard)
  async activate(@Param('id') id: string, @Request() req) {
    const project = await this.projectsService.findOne(id);
    const user = req.user;

    if (project.createdBy.toString() !== user._id.toString() && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You are not allowed to activate this project.');
    }

    return this.projectsService.activate(id);
  }

  @Get('filter/searchType')
  @UseGuards(JwtAuthGuard)
  findAllBySearchType(
    @Request() req,
    @Query() query: { page?: number; limit?: number },
  ) {
    return this.projectsService.findAllBySearchType(req.user, query);
  }
}
