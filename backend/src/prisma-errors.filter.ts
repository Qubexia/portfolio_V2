import { ArgumentsHost, Catch, ConflictException, ExceptionFilter, NotFoundException } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { Prisma } from "./generated/prisma/client";

/** Turns "slug taken" into 409 and "row missing" into 404 instead of 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaErrorsFilter extends BaseExceptionFilter implements ExceptionFilter {
  catch(e: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    if (e.code === "P2002") return super.catch(new ConflictException("Already taken: " + String((e.meta?.target as string[] | undefined)?.join(", ") ?? "value")), host);
    if (e.code === "P2025") return super.catch(new NotFoundException(), host);
    return super.catch(e, host);
  }
}
