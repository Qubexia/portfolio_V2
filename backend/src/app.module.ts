import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ThrottlerModule } from "@nestjs/throttler";
import { AdminGuard, AuthController } from "./auth";
import { ProjectsController, PublicController, SiteController } from "./content.controller";
import { PrismaService } from "./prisma.service";
import { RevalidateService } from "./revalidate.service";
import { UploadsController } from "./uploads.controller";

@Module({
  imports: [
    JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: "7d" } }),
    // Used only on login and password change.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 5 }]),
  ],
  controllers: [AuthController, PublicController, SiteController, ProjectsController, UploadsController],
  providers: [PrismaService, RevalidateService, AdminGuard],
})
export class AppModule {}
