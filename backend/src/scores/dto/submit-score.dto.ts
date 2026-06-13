import { IsInt, IsString, Max, Min } from 'class-validator';

export class SubmitScoreDto {
  @IsString()
  gameId: string;

  @IsInt()
  @Min(0)
  @Max(99999999)
  score: number;
}
