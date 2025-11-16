import { IsString, IsIn, IsOptional } from 'class-validator';

export class AddItemDto {
  @IsString()
  contentId: string;

  @IsIn(['movie', 'tvshow'])
  contentType: 'movie' | 'tvshow';

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  posterUrl?: string;
}
