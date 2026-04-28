import { Controller, Post, Get, Body, Request, UseGuards } from '@nestjs/common';
import { QAService } from './qa.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('qa')
@UseGuards(JwtAuthGuard)
export class QAController {
  constructor(private qa: QAService) {}

  @Post('ask')
  ask(@Body('question') question: string, @Request() req) {
    return this.qa.ask(question, req.user);
  }

  @Get('history')
  history(@Request() req) {
    return this.qa.findHistory(req.user.id);
  }
}
