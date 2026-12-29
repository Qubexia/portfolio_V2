import { SocialController } from "./social.controller";
import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ThrottlerModule } from "@nestjs/throttler";
import { AdminGuard, AuthController } from "./auth";
import { DashboardController, PublicController } from "./content.controller";
import { MailService } from "./mail.service";
import { MailboxService } from "./mailbox.service";
import { PrismaService } from "./prisma.service";
import { RevalidateService } from "./revalidate.service";
import { UploadsController } from "./uploads.controller";
import { VisitsService } from "./visits.service";

@Module({
  imports: [
    JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: "7d" } }),
    // Login and password change. What visitors send has its own limit.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 5 }]),
  ],
  controllers: [SocialController, AuthController, PublicController, DashboardController, UploadsController],
  providers: [PrismaService, RevalidateService, MailService, MailboxService, VisitsService, AdminGuard],
})
export class AppModule {}
