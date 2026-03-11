import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { ScreenshotService } from '../screenshot/screenshot.service';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private cloudinaryService: CloudinaryService,
    private screenshotService: ScreenshotService,
    private httpService: HttpService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const createdUser = new this.userModel(createUserDto);
    return createdUser.save();
  }

  async findOneByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findAllByRole(role: Role): Promise<UserDocument[]> {
    return this.userModel.find({ role }).sort({ createdAt: -1 }).exec();
  }

  async findOneByResetToken(token: string): Promise<UserDocument | null> {
    return this.userModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    }).exec();
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    avatarFile?: Express.Multer.File,
  ): Promise<UserDocument | null> {
    const { websiteUrl, ...restOfDto } = updateUserDto;
    const updateData: any = { ...restOfDto };

    // 1. Handle Website Screenshot Logic
    if (websiteUrl) {
      const user = await this.userModel.findById(id);
      // Only generate a new screenshot if the URL has changed
      if (!user || user.website?.url !== websiteUrl) {
        // Get the screenshot URL from ApiFlash
        const screenshot = this.screenshotService.create(websiteUrl);

        // Download the image from the ApiFlash URL
        const response = await firstValueFrom(
          this.httpService.get(screenshot.imageUrl, { responseType: 'arraybuffer' }),
        );
        const imageBuffer = response.data;

        // Upload the downloaded image buffer to Cloudinary
        const uploadResult = await this.cloudinaryService.uploadImageFromBuffer(
          imageBuffer,
        );

        // Prepare the website object for MongoDB
        updateData.website = {
          url: websiteUrl,
          image: uploadResult.secure_url,
        };
      }
    }

    // 2. Handle Avatar Upload Logic
    if (avatarFile) {
      const uploadResult = await this.cloudinaryService.uploadImage(avatarFile);
      updateData.avatar = uploadResult.secure_url;
    }

    // 3. Update the user document in MongoDB
    return this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
  }

  async updateUserInternal(id: string, updateData: Partial<User>): Promise<UserDocument | null> {
    return this.userModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }
}
