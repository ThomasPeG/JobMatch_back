import { Injectable } from '@nestjs/common';
import { UploadApiErrorResponse, UploadApiResponse, v2 as cloudinary } from 'cloudinary';
import * as stream from 'stream';

@Injectable()
export class CloudinaryService {
  async uploadImage(file: Express.Multer.File): Promise<UploadApiResponse | UploadApiErrorResponse> {
    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        { resource_type: 'image' },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error('No se recibió respuesta de Cloudinary'));
          resolve(result);
        },
      );

      stream.Readable.from(file.buffer).pipe(upload);
    });
  }

  async uploadImageFromBuffer(buffer: Buffer): Promise<UploadApiResponse | UploadApiErrorResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: 'image' },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error('No se recibió respuesta de Cloudinary'));
          resolve(result);
        },
      );

      stream.Readable.from(buffer).pipe(uploadStream);
    });
  }

  async deleteImage(imageUrl: string): Promise<any> {
    const imageName = imageUrl.split('/').pop();
    if (!imageName) {
      // No se pudo obtener el nombre del archivo de la URL
      return;
    }
    const publicId = imageName.split('.')[0];
    if (!publicId) {
      return;
    }

    return new Promise((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error, result) => {
        if (error) {
          console.error('Cloudinary delete error:', error);
          return reject(error);
        }
        resolve(result);
      });
    });
  }
}
