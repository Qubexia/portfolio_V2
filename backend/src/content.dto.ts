import { Type } from "class-transformer";
import { Allow, ArrayMaxSize, IsArray, IsIn, IsInt, IsNumber, IsObject, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateBy, ValidateNested } from "class-validator";
import type { Overlay } from "./overlay";

export class DraftDto {
  /** The overlay: only what differs from the original content. */
  @IsObject() data: Overlay;
}

export class PublishDto extends DraftDto {
  /** How many changes it has. */
  @IsInt() @Min(0) n: number;
  /** Names of the first changes, shown in the list of versions. */
  @IsArray() @ArrayMaxSize(6) @IsString({ each: true }) @MaxLength(300, { each: true }) what: string[];
}

export class ConfDto {
  /** Ready replies: [name, text]. */
  @IsOptional() @IsArray() @ArrayMaxSize(30) @ValidateBy({ name: "reply", validator: { validate: (x) => Array.isArray(x) && x.length === 2 && x.every((t) => typeof t === "string" && t.length <= 8000), defaultMessage: () => "tpl must hold [name, text] pairs" } }, { each: true }) tpl?: string[][];
  /** The example messages were removed. */
  @IsOptional() @IsIn([true]) noSample?: true;
}

export class TalkDto {
  @IsIn(["user", "bot"]) r: "user" | "bot";
  @IsString() @MaxLength(4000) t: string;
}

/** What a visitor sends from the form or the assistant. */
export class NewLeadDto {
  @IsString() @MaxLength(200) name: string;
  /** Email or phone, to answer them. */
  @IsString() @Matches(/\S/) @MaxLength(200) to: string;
  @IsArray() @ArrayMaxSize(9) @IsString({ each: true }) @MaxLength(40, { each: true }) what: string[];
  @IsString() @MaxLength(40) stage: string;
  @IsString() @MaxLength(40) when: string;
  @IsString() @MaxLength(4000) note: string;
  @IsIn(["ar", "en"]) lang: "ar" | "en";
  @IsIn(["form", "chat"]) src: "form" | "chat";
  @IsOptional() @IsArray() @ArrayMaxSize(24) @ValidateNested({ each: true }) @Type(() => TalkDto) talk?: TalkDto[];
}

/** What a client writes on the website's /review page. */
export class NewReviewDto {
  @IsString() @Matches(/\S/) @MaxLength(100) name: string;
  @IsString() @MaxLength(120) role: string;
  @IsString() @MaxLength(120) work: string;
  @IsString() @MinLength(10) @MaxLength(2000) text: string;
  /** Email or phone. Only the team sees it. */
  @IsString() @Matches(/\S/) @MaxLength(200) contact: string;
  /** They agreed to have it published. */
  @IsIn([true]) agree: true;
}

/** A review copied from another site. It needs the address of the original, so anyone can check it. */
export class CopiedReviewDto {
  @IsString() @Matches(/\S/) @MaxLength(100) name: string;
  @IsString() @MaxLength(120) role: string;
  @IsString() @MaxLength(120) work: string;
  @IsString() @Matches(/\S/) @MaxLength(2000) text: string;
  @IsIn(["mostaql", "other"]) src: "mostaql" | "other";
  @IsString() @MaxLength(500) @Matches(/^https:\/\/[^\s"<>]+$/) url: string;
  /** Milliseconds: when the client wrote it. */
  @IsNumber() at: number;
}

export class ReviewStateDto {
  @IsIn(["on", "off"]) st: "on" | "off";
}

export class NoteDto {
  @IsString() @MaxLength(4000) t: string;
  @IsNumber() at: number;
}

/** A whole message as the dashboard keeps it. */
export class LeadDto {
  @IsString() @MaxLength(200) name: string;
  @IsString() @MaxLength(200) to: string;
  @IsString() @MaxLength(20) src: string;
  @IsArray() @ArrayMaxSize(9) @IsString({ each: true }) @MaxLength(40, { each: true }) what: string[];
  @IsString() @MaxLength(40) stage: string;
  @IsString() @MaxLength(40) when: string;
  @IsString() @MaxLength(4000) note: string;
  @IsOptional() @IsIn(["ar", "en"]) lang?: "ar" | "en";
  @IsOptional() @IsArray() @ArrayMaxSize(24) @ValidateNested({ each: true }) @Type(() => TalkDto) talk?: TalkDto[];
  @IsIn(["new", "doing", "sent", "won", "closed"]) st: string;
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ValidateNested({ each: true }) @Type(() => NoteDto) notes?: NoteDto[];
  @IsOptional() @Matches(/^(\d{4}-\d{2}-\d{2})?$/) due?: string;
  @IsOptional() @IsString() @MaxLength(200) who?: string;
  @IsOptional() @IsString() @MaxLength(8000) reply?: string;
  /** Milliseconds. */
  @IsNumber() at: number;
  /** The replies sent, as the API gave them. Ignored: only sending adds to them. */
  @Allow() sent?: unknown;
  /** The client's answers. Ignored in the same way. */
  @Allow() got?: unknown;
}

export class SeenDto {
  /** The answers that were on the screen. One that came in meanwhile stays new. */
  @IsArray() @ArrayMaxSize(500) @IsString({ each: true }) ids: string[];
}

export class ReplyDto {
  /** Made once for each reply. The same key never sends twice. */
  @IsUUID() key: string;
  @IsString() @Matches(/\S/) @MaxLength(8000) text: string;
}

/** What a visitor did on the website. No name, no address, no text they wrote. */
export class HitDto {
  @IsIn(["view", "act", "stay"]) k: "view" | "act" | "stay";
  /** The page without its language. */
  @Matches(/^\/(projects|(work|services)\/[\w-]{1,80})?$/) p: string;
  @IsIn(["ar", "en"]) lang: "ar" | "en";
  /** The page before the website, and the name in ?utm_source. */
  @IsOptional() @IsString() @MaxLength(2000) from?: string;
  @IsOptional() @IsString() @MaxLength(60) tag?: string;
  /** live (opened a project's own site), chat, form (began to fill it), lead (sent it), whatsapp, mail, social */
  @IsOptional() @IsIn(["live", "chat", "form", "lead", "whatsapp", "mail", "social"]) a?: string;
  /** Seconds the page was on the screen. */
  @IsOptional() @IsInt() @Min(1) @Max(1800) n?: number;
}

export class StatsDto {
  @IsOptional() @Type(() => Number) @IsIn([7, 30, 90]) days: number = 30;
}

export class MissDto {
  @IsString() @Matches(/\S/) @MaxLength(2000) q: string;
}
