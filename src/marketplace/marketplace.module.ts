import { Module } from '@nestjs/common';
import { ServicesModule } from './services/services.module';
import { ProjectsModule } from './projects/projects.module';

import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [ServicesModule, ProjectsModule, UsersModule],
  exports: [ServicesModule, ProjectsModule],
})
export class MarketplaceModule {}
