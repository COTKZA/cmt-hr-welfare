import { applyDecorators } from '@nestjs/common';
import { Matches, MaxLength } from 'class-validator';

/** PNG data URL drawn in the browser. */
export const IsSignature = () =>
  applyDecorators(
    MaxLength(400_000),
    Matches(/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/, {
      message: 'signature must be a PNG data URL',
    }),
  );
