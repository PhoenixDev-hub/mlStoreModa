import { Matches, MaxLength } from 'class-validator';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class SlugParams {
    @Matches(SLUG_PATTERN)
    @MaxLength(80)
    slug: string;
}
