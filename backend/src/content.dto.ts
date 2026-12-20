import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsBoolean, IsEmail, IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, MaxLength, ValidateNested } from "class-validator";

const LONG = 4000;

export class StatDto {
  @IsNumber() value: number;
  @IsString() @MaxLength(8) suffix: string;
  @IsString() @MaxLength(80) label: string;
}

export class FounderDto {
  @IsString() @MaxLength(80) name: string;
  @IsString() @MaxLength(120) role: string;
  @IsString() @MaxLength(LONG) bio: string;
  @IsArray() @IsString({ each: true }) skills: string[];
}

export class ServiceDto {
  @IsString() @MaxLength(80) title: string;
  @IsString() @MaxLength(LONG) desc: string;
  /** web | mobile | system | design | api | cloud */
  @IsString() @MaxLength(20) icon: string;
}

export class StepDto {
  @IsString() @MaxLength(8) step: string;
  @IsString() @MaxLength(80) title: string;
  @IsString() @MaxLength(LONG) desc: string;
}

export class TestimonialDto {
  @IsString() @MaxLength(LONG) quote: string;
  @IsString() @MaxLength(80) name: string;
  @IsString() @MaxLength(80) company: string;
}

export class SocialDto {
  @IsString() @MaxLength(40) name: string;
  @IsString() @MaxLength(300) url: string;
}

/** Everything on the site except the projects. */
export class SiteDto {
  @IsString() @MaxLength(40) brand: string;
  @IsString() @MaxLength(6) short: string;
  @IsString() @MaxLength(200) tagline: string;
  @IsString() @MaxLength(LONG) subline: string;
  @IsEmail() email: string;
  @IsString() @MaxLength(120) location: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => StatDto) stats: StatDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => FounderDto) founders: FounderDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => ServiceDto) services: ServiceDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => StepDto) process: StepDto[];
  @IsArray() @IsString({ each: true }) stack: string[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => TestimonialDto) testimonials: TestimonialDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => SocialDto) socials: SocialDto[];
}

export class FeatureDto {
  @IsString() @MaxLength(120) title: string;
  @IsString() @MaxLength(LONG) desc: string;
}

export class QuoteDto {
  @IsString() @MaxLength(LONG) text: string;
  @IsString() @MaxLength(80) name: string;
}

export class LinksDto {
  @IsOptional() @IsString() @MaxLength(300) live?: string;
  @IsOptional() @IsString() @MaxLength(300) store?: string;
}

export class ProjectDto {
  /** Lowercase letters, digits and dashes; the page lives at /work/<slug>. */
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) @MaxLength(60) slug: string;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsString() @MaxLength(80) title: string;
  @IsString() @MaxLength(80) category: string;
  @IsIn(["web", "mobile"]) kind: string;
  @IsInt() year: number;
  @Matches(/^#[0-9a-fA-F]{6}$/) color: string;
  @IsArray() @IsString({ each: true }) @ArrayMaxSize(20) tags: string[];
  @IsString() @MaxLength(LONG) desc: string;
  @IsString() @MaxLength(120) client: string;
  @IsString() @MaxLength(120) role: string;
  @IsString() @MaxLength(80) duration: string;
  @IsString() @MaxLength(120) platforms: string;
  @IsString() @MaxLength(LONG) challenge: string;
  @IsString() @MaxLength(LONG) solution: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => FeatureDto) features: FeatureDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => StatDto) results: StatDto[];
  @IsOptional() @ValidateNested() @Type(() => QuoteDto) quote?: QuoteDto | null;
  @IsOptional() @ValidateNested() @Type(() => LinksDto) links?: LinksDto | null;
  /** Image URLs. [0] is the cover and home thumbnail, [1..3] the screens (or [0..2] when cover is set). */
  @IsArray() @IsString({ each: true }) @ArrayMaxSize(12) shots: string[];
  /** Optional images for the main plate, e.g. three phones. */
  @IsArray() @IsString({ each: true }) @ArrayMaxSize(6) cover: string[];
}

export class OrderDto {
  /** Every project id, in the order the site should show them. */
  @IsArray() @IsInt({ each: true }) ids: number[];
}
