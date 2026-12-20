import { Body, CanActivate, Controller, ExecutionContext, Get, HttpCode, Injectable, Post, Put, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { Request } from "express";
import { LoginDto, PasswordDto } from "./auth.dto";
import { checkPassword, hashPassword } from "./password";
import { PrismaService } from "./prisma.service";

type AuthedRequest = Request & { adminId: number };

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const [kind, token] = (req.headers.authorization ?? "").split(" ");
    if (kind !== "Bearer" || !token) throw new UnauthorizedException();
    try {
      req.adminId = (await this.jwt.verifyAsync<{ sub: number }>(token)).sub;
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private db: PrismaService, private jwt: JwtService) {}

  /** Returns a bearer token for the dashboard. Limited to 5 tries a minute per IP. */
  @Post("login")
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  async login(@Body() body: LoginDto) {
    const admin = await this.db.admin.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!admin || !checkPassword(body.password, admin.password)) throw new UnauthorizedException("Wrong email or password");
    return { token: await this.jwt.signAsync({ sub: admin.id }) };
  }

  @Get("me")
  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  async me(@Req() req: AuthedRequest) {
    const admin = await this.db.admin.findUnique({ where: { id: req.adminId }, select: { id: true, email: true } });
    if (!admin) throw new UnauthorizedException();
    return admin;
  }

  @Put("password")
  @ApiBearerAuth()
  @UseGuards(AdminGuard, ThrottlerGuard)
  async password(@Req() req: AuthedRequest, @Body() body: PasswordDto) {
    const admin = await this.db.admin.findUnique({ where: { id: req.adminId } });
    if (!admin || !checkPassword(body.current, admin.password)) throw new UnauthorizedException("Current password is wrong");
    await this.db.admin.update({ where: { id: admin.id }, data: { password: hashPassword(body.next) } });
    return { ok: true };
  }
}
