import { Module } from '@nestjs/common';
import { AppConfigController } from './app-config.controller';
import { AppConfigService } from './app-config.service';
import { AppAuthModule } from '../app-auth/app-auth.module';

@Module({
  imports: [AppAuthModule],
  controllers: [AppConfigController],
  providers: [AppConfigService],
})
export class AppConfigModule { }
