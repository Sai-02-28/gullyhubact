import { Controller, Get, Patch, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('role') role?: string) {
    return this.usersService.findAllWithFilter({ search, role });
  }

  @Get('me')
  me(@CurrentUser() user: any) { return user; }

  @Patch('me/profile')
  updateProfile(@CurrentUser() user: any, @Body() body: { name?: string; email?: string }) {
    return this.usersService.update(user.id, body);
  }

  @Patch('me/password')
  updatePassword(@CurrentUser() user: any, @Body() body: { currentPassword: string; newPassword: string }) {
    return this.usersService.updatePassword(user.id, body.currentPassword, body.newPassword);
  }
}
