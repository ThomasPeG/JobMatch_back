import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from './schemas/service.schema';
import { User, UserDocument } from 'src/users/schemas/user.schema';
import { CreateServiceDto } from './dto/create-service.dto';
import { Role } from 'src/common/enums/role.enum';

import { CloudinaryService } from '../../cloudinary/cloudinary.service';

@Injectable()
export class ServicesService {
    constructor(
        @InjectModel(Service.name) private serviceModel: Model<ServiceDocument>,
        @InjectModel(User.name) private userModel: Model<UserDocument>,
        private cloudinaryService: CloudinaryService,
    ) {}

    async create(createServiceDto: CreateServiceDto, user: UserDocument, coverImage?: Express.Multer.File): Promise<Service> {
        const serviceData: Partial<Service> = {
            ...createServiceDto,
            createdBy: user._id,
        };

        if (coverImage) {
            const uploadResult = await this.cloudinaryService.uploadImage(coverImage);
            serviceData.coverImage = uploadResult.secure_url;
        }

        const createdService = new this.serviceModel(serviceData);
        const savedService = await createdService.save();

        // Add the service ID to the user's services array
        await this.userModel.findByIdAndUpdate(
            user._id,
            { $push: { services: savedService._id } },
            { returnDocument: 'after' }
        );

        return savedService;
    }

    async findAll(): Promise<Service[]> {
        return this.serviceModel.find().populate('createdBy').exec();
    }

    async findAllByRole(roles: Role[]): Promise<Service[]> {
        const users = await this.userModel.find({ role: { $in: roles } }).select('_id').exec();
        const userIds = users.map(user => user._id);
        return this.serviceModel
            .find({ createdBy: { $in: userIds } })
            .populate('createdBy')
            // TODO: Implementar orden por prioridad cuando se añada el feature de pago.
            // El orden sería: .sort({ priority: -1, createdAt: -1 })
            .sort({ createdAt: -1 }) // -1 para orden descendente (más nuevos primero)
            .exec();
    }

    async findMyServices(userId: string): Promise<Service[]> {
        return this.findByUserId(userId);
    }
    async findByUserId(userId: string): Promise<Service[]> {
        return this.serviceModel.find({ createdBy: userId }).populate('createdBy').exec();
    }

    async findOne(id: string): Promise<ServiceDocument> {
        const service = await this.serviceModel.findById(id).exec();
        if (!service) {
            throw new Error('Service not found');
        }
        return service;
    }

    async update(id: string, updateServiceDto: any, user: UserDocument, coverImage?: Express.Multer.File): Promise<Service> {
        const service = await this.findOne(id);

        const updateData: Partial<Service> = { ...updateServiceDto };

        if (coverImage) {
            // Si hay una imagen antigua, eliminarla
            if (service.coverImage) {
                try {
                    await this.cloudinaryService.deleteImage(service.coverImage);
                } catch (error) {
                    console.error('Failed to delete old image from Cloudinary:', error);
                    // No bloquear la actualización si la eliminación falla, solo registrar el error
                }
            }
            // Subir la nueva imagen
            const uploadResult = await this.cloudinaryService.uploadImage(coverImage);
            updateData.coverImage = uploadResult.secure_url;
        }

        const updatedService = await this.serviceModel.findByIdAndUpdate(id, updateData, { new: true });

        if (!updatedService) {
            throw new Error('Service not found');
        }

        return updatedService;
    }

    async activate(id: string): Promise<ServiceDocument> {
        const updatedService = await this.serviceModel.findByIdAndUpdate(
            id,
            { status: 'active' },
            { new: true },
        );

        if (!updatedService) {
            throw new Error('Service not found');
        }

        return updatedService;
    }

    async remove(id: string): Promise<{ deleted: boolean; message?: string }> {
        const service = await this.findOne(id);

        // Eliminar la imagen de Cloudinary si existe
        if (service.coverImage) {
            try {
                await this.cloudinaryService.deleteImage(service.coverImage);
            } catch (error) {
                console.error(`Failed to delete service image from Cloudinary: ${error.message}`);
            }
        }

        // Eliminar la referencia del servicio en el usuario
        await this.userModel.findByIdAndUpdate(service.createdBy, {
            $pull: { services: service._id },
        });

        // Eliminar el servicio
        await this.serviceModel.findByIdAndDelete(id);

        return { deleted: true };
    }

    async suspend(id: string): Promise<ServiceDocument> {
        const updatedService = await this.serviceModel.findByIdAndUpdate(
            id,
            { status: 'paused' },
            { new: true },
        );

        if (!updatedService) {
            throw new Error('Service not found');
        }

        return updatedService;
    }

}
