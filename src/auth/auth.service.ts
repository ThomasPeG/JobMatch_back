import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from '../users/schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findOneByEmail(email);
    if (user && user.password && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user._id, role: user.role };
    const token = this.jwtService.sign(payload);

    // Return the full user object, letting the schema's `toJSON` transform handle the password.
    const userObject = user.toObject ? user.toObject() : { ...user };

    return {
      token,
      user: userObject,
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findOneByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const user = await this.usersService.create({
      email: registerDto.email,
      password: registerDto.password,
      fullName: registerDto.fullName,
      role: registerDto.role,
    });

    // Auto-login after register
    return this.login(user);
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.findOneByEmail(forgotPasswordDto.email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const token = crypto.randomBytes(20).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour

    await this.usersService.updateUserInternal(user._id as unknown as string, {
      resetPasswordToken: token,
      resetPasswordExpires: expires,
    });

    // TODO: Send email with token
    return { message: 'Password reset email sent', token }; // Returning token for dev purposes
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const user = await this.usersService.findOneByResetToken(resetPasswordDto.token);
    if (!user) {
      throw new BadRequestException('Password reset token is invalid or has expired');
    }

    user.password = resetPasswordDto.newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    await user.save();
    return { message: 'Password has been reset' };
  }

  async validateGoogleUser(details: any) {
    const user = await this.usersService.findOneByEmail(details.email);
    if (user) return user;

    // Create new user from Google
    const newUser = await this.usersService.create({
      email: details.email,
      password: '', // Google users don't have a password initially
      fullName: details.fullName || '',
      role: Role.CLIENT, // Default role for Google users
    });
    return newUser;
  }
}
