import { Controller, Get, Header, Req, UnauthorizedException } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import type { Request } from 'express';
import { auth } from './auth.js';
import { AppService } from './app.service.js';

@Controller('count')
export class AppController {
  // Nest supplies the service; this is dependency injection.
  constructor(private readonly appService: AppService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async increment(@Req() request: Request): Promise<{ count: number }> {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    if (!session) throw new UnauthorizedException();
    return this.appService.increment(session.user.id);
  }
}
