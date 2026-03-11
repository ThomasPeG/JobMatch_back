import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Schema as MongooseSchema } from 'mongoose';
import { User, Location, LocationSchema } from 'src/users/schemas/user.schema';

export type ProjectDocument = Project & Document;

export enum ProjectStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
}
@Schema({ _id: false })
class Budget {
  @Prop({ type: Number, required: false })
  amount: number | null;

  @Prop({ required: true })
  isPriceHidden: boolean;
}

@Schema({ _id: false })
class Deadline {
  @Prop({ type: String, required: false })
  date: string | null;

  @Prop({ required: true })
  asap: boolean;
}

@Schema({ _id: false })
class Modality {
  @Prop({ enum: ['remote', 'on-site', 'hybrid'], required: true })
  type: 'remote' | 'on-site' | 'hybrid';

  @Prop({ type: LocationSchema, required: false })
  location?: Location;
}


@Schema({ timestamps: true })
export class Project {

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy: mongoose.Types.ObjectId;

  @Prop({ type: String, default: null })
  coverImage: string | null;;


  @Prop({ enum: ['freelancer', 'company', 'both'], required: true })
  searchType: 'freelancer' | 'company' | 'both';

  @Prop({ enum: ['public', 'private'], required: true, default: 'public' })
  privacy: 'public' | 'private';

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], required: true })
  categories: string[];

  @Prop({ type: Budget, required: true })
  budget: Budget;

  @Prop({ type: Deadline, required: true })
  deadline: Deadline;

  @Prop({ type: Modality, required: false })
  modality?: Modality;

  @Prop([String])
  requirements: string[];

  // @Prop({ enum: ['internal_chat', 'email'], required: true })
  // preferredContactMethod: 'internal_chat' | 'email';

  @Prop({ type: String, enum: ProjectStatus, default: ProjectStatus.OPEN })
  status: ProjectStatus;

}

export const ProjectSchema = SchemaFactory.createForClass(Project);

// Index for search
ProjectSchema.index({ title: 'text', description: 'text', category: 'text', requirements: 'text' });
