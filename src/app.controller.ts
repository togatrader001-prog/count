import { Controller, ForbiddenException, Get, Header, Post, Req, UnauthorizedException } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import type { Request } from 'express';
import { auth } from './auth.js';
import { AppService } from './app.service.js';

@Controller('count')
export class AppController {
  // Nest supplies the service; this is dependency injection.
  constructor(private readonly appService: AppService) {}

  @Get('current')
@Header('Cache-Control', 'no-store')
async getCurrentCount(@Req() request: Request): Promise<{ count: number }> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) throw new UnauthorizedException();

  return this.appService.getCount(session.user.id);
}
  @Post()
  @Header('Cache-Control', 'no-store')
  async increment(@Req() request: Request): Promise<{ count: number }> {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    if (!session) throw new UnauthorizedException();
    const allowedOrigins = [process.env.BETTER_AUTH_URL];
    if (process.env.NODE_ENV !== 'production') allowedOrigins.push('http://localhost:5173');
    if (!request.headers.origin || !allowedOrigins.includes(request.headers.origin)) {
      throw new ForbiddenException();
    }
    return this.appService.increment(session.user.id);
  }
}
