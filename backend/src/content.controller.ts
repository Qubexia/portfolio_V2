import { Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { AdminGuard } from "./auth";
import { OrderDto, ProjectDto, SiteDto } from "./content.dto";
import { Prisma, type Project } from "./generated/prisma/client";
import { PrismaService } from "./prisma.service";
import { RevalidateService } from "./revalidate.service";

/** A project as the website reads it: no ids, and empty optional parts left out. */
function publicProject({ id, position, published, createdAt, updatedAt, cover, quote, links, ...p }: Project) {
  const q = quote as { text?: string } | null, l = links as { live?: string; store?: string } | null;
  return {
    ...p,
    ...(cover.length ? { cover } : {}),
    ...(q?.text ? { quote } : {}),
    ...(l?.live || l?.store ? { links } : {}),
  };
}

/** Optional JSON parts: null clears them. */
function data(body: Partial<ProjectDto>) {
  const { quote, links, ...rest } = body;
  return {
    ...rest,
    ...(quote !== undefined ? { quote: quote ?? Prisma.DbNull } : {}),
    ...(links !== undefined ? { links: links ?? Prisma.DbNull } : {}),
  } as Prisma.ProjectUncheckedCreateInput;
}

@ApiTags("public")
@Controller()
export class PublicController {
  constructor(private db: PrismaService) {}

  /** Everything the website needs, in one call. Only published projects, in order. */
  @Get("content")
  async content() {
    const [site, projects] = await Promise.all([
      this.db.site.findUnique({ where: { id: 1 } }),
      this.db.project.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { id: "asc" }] }),
    ]);
    if (!site) throw new NotFoundException("Site not seeded");
    return { ...(site.data as object), projects: projects.map(publicProject) };
  }
}

@ApiTags("site")
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller("site")
export class SiteController {
  constructor(private db: PrismaService, private site: RevalidateService) {}

  @Get()
  async get() {
    return (await this.db.site.findUnique({ where: { id: 1 } }))?.data ?? null;
  }

  @Put()
  async put(@Body() body: SiteDto) {
    const json = body as unknown as Prisma.InputJsonValue;
    const row = await this.db.site.upsert({ where: { id: 1 }, create: { id: 1, data: json }, update: { data: json } });
    this.site.ping();
    return row.data;
  }
}

@ApiTags("projects")
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller("projects")
export class ProjectsController {
  constructor(private db: PrismaService, private site: RevalidateService) {}

  /** All projects, drafts included. */
  @Get()
  list() {
    return this.db.project.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  }

  @Get(":id")
  async one(@Param("id", ParseIntPipe) id: number) {
    const p = await this.db.project.findUnique({ where: { id } });
    if (!p) throw new NotFoundException();
    return p;
  }

  @Post()
  async create(@Body() body: ProjectDto) {
    const last = await this.db.project.aggregate({ _max: { position: true } });
    const p = await this.db.project.create({ data: { ...data(body), position: (last._max.position ?? -1) + 1 } });
    this.site.ping();
    return p;
  }

  @Put("order")
  async order(@Body() body: OrderDto) {
    await this.db.$transaction(body.ids.map((id, position) => this.db.project.update({ where: { id }, data: { position } })));
    this.site.ping();
    return { ok: true };
  }

  @Put(":id")
  async update(@Param("id", ParseIntPipe) id: number, @Body() body: ProjectDto) {
    const p = await this.db.project.update({ where: { id }, data: data(body) });
    this.site.ping();
    return p;
  }

  @Delete(":id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.db.project.delete({ where: { id } });
    this.site.ping();
    return { ok: true };
  }
}
