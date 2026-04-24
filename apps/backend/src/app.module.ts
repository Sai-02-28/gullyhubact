import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ManufacturersModule } from './manufacturers/manufacturers.module';
import { EnquiriesModule } from './enquiries/enquiries.module';
import { IndustriesModule } from './industries/industries.module';
import { CategoriesModule } from './categories/categories.module';
import { CapabilitiesModule } from './capabilities/capabilities.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { NotificationsModule } from './notifications/notifications.module';
import { QuotesModule } from './quotes/quotes.module';
import { MessagesModule } from './messages/messages.module';
import { TicketsModule } from './tickets/tickets.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { BuyerProfileModule } from './buyer-profile/buyer-profile.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

@Module({
  imports: [
    PrismaModule, AuthModule, UsersModule,
    ManufacturersModule, EnquiriesModule, IndustriesModule,
    CategoriesModule, CapabilitiesModule, DashboardModule,
    NotificationsModule, QuotesModule, MessagesModule,
    TicketsModule, ShipmentsModule, AuditLogsModule, BuyerProfileModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}
