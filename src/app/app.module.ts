import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { QuestionarioModule } from '../module/questionario/questionario.module.js';

@Module({
  imports: [QuestionarioModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}