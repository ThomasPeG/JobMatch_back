import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, ProjectDocument } from './schemas/project.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { Role } from '../../common/enums/role.enum';
import { User, UserDocument } from '../../users/schemas/user.schema'; // Import User schema

import { CloudinaryService } from '../../cloudinary/cloudinary.service';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private cloudinaryService: CloudinaryService,
  ) {}

  async create(createProjectDto: CreateProjectDto, user: UserDocument, coverImage?: Express.Multer.File): Promise<Project> {
    if (user.role !== Role.CLIENT) {
      throw new Error('Only CLIENT users can create projects.');
    }

    const projectData: Partial<Project> = {
      ...createProjectDto,
      createdBy: user._id,
    };

    if (coverImage) {
      const uploadResult = await this.cloudinaryService.uploadImage(coverImage);
      projectData.coverImage = uploadResult.secure_url;
    }

  // Create project
  const savedProject = await this.projectModel.create(projectData);

  // Add project reference to user
  await this.userModel.findByIdAndUpdate(
    user._id,
    { $push: { projects: savedProject._id } },
    { returnDocument: 'after' },
  );

  return savedProject;
}


 async findAll(query?: any): Promise<any> {
  const page = Number(query?.page) || 1;
  const limit = Number(query?.limit) || 10;
  const skip = (page - 1) * limit;

  const [results, total] = await Promise.all([
    this.projectModel
      .find()
      .populate('createdBy', 'fullName email avatar rating')
      .skip(skip)
      .limit(limit)
      .exec(),

    this.projectModel.countDocuments()
  ]);

  return {
    data: results,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  };
}


  async update(
    id: string,
    updateProjectDto: any, // Debería ser UpdateProjectDto
    coverImage?: Express.Multer.File,
  ): Promise<ProjectDocument> {
    const projectToUpdate = await this.projectModel.findById(id);
    if (!projectToUpdate) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    const updateData: Partial<Project> = { ...updateProjectDto };

    if (coverImage) {
      // Si hay una imagen antigua, eliminarla de Cloudinary
      if (projectToUpdate.coverImage) {
        try {
          await this.cloudinaryService.deleteImage(projectToUpdate.coverImage);
        } catch (error) {
          console.error('Failed to delete old project image from Cloudinary:', error);
          // Opcional: no bloquear la actualización si la eliminación falla
        }
      }

      // Subir la nueva imagen
      const uploadResult = await this.cloudinaryService.uploadImage(coverImage);
      updateData.coverImage = uploadResult.secure_url;
    }

    const updatedProject = await this.projectModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true },
    );

    if (!updatedProject) {
      throw new NotFoundException(`Project with ID "${id}" not found during update`);
    }

    return updatedProject;
  }

  async remove(id: string): Promise<{ deleted: boolean; message?: string }> {
    const project = await this.projectModel.findById(id);
    if (!project) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    // Eliminar la imagen de Cloudinary si existe
    if (project.coverImage) {
      try {
        await this.cloudinaryService.deleteImage(project.coverImage);
      } catch (error) {
        console.error(`Failed to delete image from Cloudinary: ${error.message}`);
        // No detenemos el proceso, solo lo registramos
      }
    }

    // Eliminar la referencia del proyecto en el usuario
    await this.userModel.findByIdAndUpdate(project.createdBy, {
      $pull: { projects: project._id },
    });

    // Eliminar el proyecto
    await this.projectModel.findByIdAndDelete(id);

    return { deleted: true };
  }

  async suspend(id: string): Promise<ProjectDocument> {
    const updatedProject = await this.projectModel.findByIdAndUpdate(
      id,
      { status: 'paused' },
      { new: true },
    );

    if (!updatedProject) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    return updatedProject;
  }

  async activate(id: string): Promise<ProjectDocument> {
    const updatedProject = await this.projectModel.findByIdAndUpdate(
      id,
      { status: 'open' }, // Cambiar a 'open' para reactivar
      { new: true },
    );

    if (!updatedProject) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    return updatedProject;
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectModel.findById(id)
      .exec();
    
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    return project;
  }

  async findMyProjects(userId: string): Promise<Project[]> {
    return this.findByUserId(userId);
  }

  async findByUserId(userId: string): Promise<Project[]> {
    return this.projectModel.find({ createdBy: userId }).populate('createdBy').exec();
  }


  async findAllBySearchType(user: UserDocument, query?: any): Promise<any> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};

    // Apply filter based on user role
    if (user.role === Role.FREELANCER || user.role === Role.COMPANY) {
      filter.searchType = user.role;
    } else if (user.role === Role.CLIENT) {
      // Clients should not see projects in this general list, they use "my-projects"
      return { data: [], total: 0, page, limit };
    }
    // Admins will not have any filter applied, seeing all projects

    const [results, total] = await Promise.all([
      this.projectModel
        .find(filter)
        .populate('createdBy')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.projectModel.countDocuments(filter),
    ]);


    return { data: results, pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    } };
  }
}
