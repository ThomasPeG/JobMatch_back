import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Role } from '../../common/enums/role.enum';
import { Project } from '../../marketplace/projects/schemas/project.schema';
import { Service } from '../../marketplace/services/schemas/service.schema';

export type UserDocument = User & Document;

@Schema({ _id: false })
export class Rating {
  @Prop({ type: Number, default: 0 })
  average: number;

  @Prop({ type: Number, default: 0 })
  count: number;
}
export const RatingSchema = SchemaFactory.createForClass(Rating);

@Schema({ _id: false })
export class Location {
  @Prop({ required: true })
  country?: string;

  @Prop()
  state?: string;

  @Prop()
  city?: string;

  @Prop({ required: false })
  address?: string;

  @Prop()
  lat?: number;

  @Prop()
  lng?: number;
}
export const LocationSchema = SchemaFactory.createForClass(Location);

@Schema({ _id: false })
class Website {
  @Prop()
  url: string;

  @Prop()
  image: string;
}

const WebsiteSchema = SchemaFactory.createForClass(Website);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  fullName: string;

  @Prop({ required: false })
  password?: string;

  @Prop({ type: String, enum: Role })
  role: Role;

  @Prop()
  avatar: string;

  @Prop()
  bio: string;

  @Prop({ type: [String], required: false })
  professions?: string[];

  @Prop({ type: [String], required: false })
  skills?: string[];

  @Prop({ type: RatingSchema, default: () => ({ average: 0, count: 0 }) })
  rating: Rating;

  @Prop({ type: LocationSchema })
  location?: Location;

  @Prop({ type: WebsiteSchema })
  website?: Website;

  @Prop()
  googleId?: string;

  @Prop()
  stripeCustomerId?: string;
  @Prop()
  resetPasswordToken?: string;

  @Prop()
  resetPasswordExpires?: Date;

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Project' }], required: false })
  projects?: Project[];

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Service' }], required: false })
  services?: Service[];

  @Prop({ type: String})
  category?: string;
  
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre('save', async function () {
  const user = this as UserDocument;
  if (!user.isModified('password')) {
    return;
  }
  if (user.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

UserSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});
