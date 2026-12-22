import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { randomUUID } from "crypto";
import { diskStorage } from "multer";
import { AdminGuard } from "./auth";

export const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads";
// No SVG: it can carry script.
const TYPES: Record<string, string> = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif", "image/gif": ".gif" };

@ApiTags("uploads")
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller("uploads")
export class UploadsController {
  /** Upload one image (max 10 MB). Returns its site path, e.g. /uploads/x.jpg, which the website forwards to this API. */
  @Post()
  @ApiConsumes("multipart/form-data")
  @ApiBody({ schema: { type: "object", properties: { file: { type: "string", format: "binary" } }, required: ["file"] } })
  @UseInterceptors(FileInterceptor("file", {
    storage: diskStorage({ destination: UPLOAD_DIR, filename: (_req, f, cb) => cb(null, randomUUID() + TYPES[f.mimetype]) }),
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    fileFilter: (_req, f, cb) => cb(TYPES[f.mimetype] ? null : new BadRequestException("Only JPEG, PNG, WebP, AVIF or GIF"), !!TYPES[f.mimetype]),
  }))
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException("No file");
    return { url: "/uploads/" + file.filename };
  }
}
