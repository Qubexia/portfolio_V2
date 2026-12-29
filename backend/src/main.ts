import "dotenv/config";
import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { HttpAdapterHost, NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { mkdirSync } from "fs";
import { resolve } from "path";
import { AppModule } from "./app.module";
import { PrismaErrorsFilter } from "./prisma-errors.filter";
import { UPLOAD_DIR } from "./uploads.controller";

async function main() {
  for (const k of ["DATABASE_URL", "JWT_SECRET"]) if (!process.env[k]) throw new Error(k + " is not set (see .env.example)");
  if (process.env.JWT_SECRET!.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");

  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });
  app.setGlobalPrefix("api");
  app.useBodyParser("json", { limit: "3mb" }); // a draft can hold every text of the site
  app.enableCors({ origin: (process.env.CORS_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean) });
  app.set("trust proxy", 1); // behind nginx: rate limits per real client IP
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new PrismaErrorsFilter(app.get(HttpAdapterHost).httpAdapter));

  mkdirSync(UPLOAD_DIR, { recursive: true });
  // Any origin may read images: the site draws them on canvas, which needs CORS.
  app.useStaticAssets(resolve(UPLOAD_DIR), { prefix: "/uploads", maxAge: "30d", immutable: true, setHeaders: (res) => res.setHeader("Access-Control-Allow-Origin", "*") });

  const doc = new DocumentBuilder().setTitle("BLACKCODE API").setDescription("What the dashboard changes on the BLACKCODE website, and what visitors send.").setVersion("2.0").addBearerAuth().build();
  SwaggerModule.setup("docs", app, SwaggerModule.createDocument(app, doc), { swaggerOptions: { persistAuthorization: true } });

  const port = Number(process.env.PORT) || 4000;
  await app.listen(port, process.env.HOST || "::");
  console.log(`API on http://localhost:${port}/api  ·  Swagger on http://localhost:${port}/docs`);
}
main();
