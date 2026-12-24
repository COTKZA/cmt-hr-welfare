import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  Matches,
  Min,
  validateSync,
} from 'class-validator';

/** Validated at startup; the app does not start when a value is missing or invalid. */
export class Env {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV: string = 'development';

  @IsInt()
  PORT: number = 3000;

  @Matches(/^mysql:\/\//, { message: 'DATABASE_URL must start with mysql://' })
  DATABASE_URL: string;

  /** Public URL of the client, used for CORS and CSRF origin checks. */
  @IsUrl({ require_tld: false })
  FRONTEND_URL: string = 'http://localhost:5173';

  /** Number of proxies in front of the server, used to resolve the client IP. 0 for none. */
  @IsInt()
  @Min(0)
  TRUST_PROXY: number = 0;

  /** Where signature files are stored. */
  @IsString()
  @IsNotEmpty()
  UPLOAD_DIR: string = 'uploads';
}

export function validateEnv(raw: Record<string, unknown>) {
  const env = plainToInstance(Env, raw, {
    enableImplicitConversion: true,
    exposeDefaultValues: true,
  });
  const errors = validateSync(env, { skipMissingProperties: false });
  if (errors.length > 0) {
    // Report constraint messages only; DATABASE_URL contains a password.
    const reasons = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    throw new Error(`Invalid environment: ${reasons.join('; ')}`);
  }
  return env;
}
