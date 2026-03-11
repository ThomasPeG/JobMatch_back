import { Controller, Get, Param, Put, Body, UseGuards, Request, ForbiddenException, UseInterceptors, BadRequestException, ParseEnumPipe } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../common/enums/role.enum';
import { ParsedBody } from '../common/decorators/parsed-body.decorator';
import { UploadImage } from '../common/decorators/upload-image.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('filter/:role')
  findAllByRole(@Param('role', new ParseEnumPipe(Role)) role: Role) {
    if (![Role.FREELANCER, Role.COMPANY, Role.CLIENT].includes(role)) {
      throw new BadRequestException(
        'El rol para filtrar no es válido. Use "freelancer", "company" o "client".',
      );
    }
    return this.usersService.findAllByRole(role);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('avatar'))
  async update(
    @Param('id') id: string,
    @ParsedBody() updateUserDto: UpdateUserDto,
    @Request() req,
    @UploadImage() avatarFile?: Express.Multer.File,
  ) {
    const user = req.user;

    // A user can only update their own profile, unless they are an admin.
    if (user._id.toString() !== id && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You are not allowed to update this profile.');
    }

    return this.usersService.update(id, updateUserDto, avatarFile);
  }
}
