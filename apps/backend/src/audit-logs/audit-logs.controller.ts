import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuditLogsService } from './audit-logs.service';
@ApiTags('Audit Logs') @ApiBearerAuth() @Controller('audit-logs')
export class AuditLogsController {
  constructor(private svc: AuditLogsService) {}
  @Get() findAll(@Query('entity') entity?: string, @Query('userId') userId?: string, @Query('page') page?: number) { return this.svc.findAll({ entity, userId, page: +page || 1 }); }
}
