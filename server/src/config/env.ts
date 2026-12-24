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

/** ค่าที่ระบบต้องใช้จาก environment ตรวจตอนเริ่มระบบ ถ้าไม่ครบจะไม่เริ่มทำงาน */
export class Env {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV: string = 'development';

  @IsInt()
  PORT: number = 3000;

  @Matches(/^mysql:\/\//, { message: 'DATABASE_URL must start with mysql://' })
  DATABASE_URL: string;

  /** ที่อยู่เว็บฝั่ง client ใช้กับ CORS และการตรวจต้นทางของ cookie session */
  @IsUrl({ require_tld: false })
  FRONTEND_URL: string = 'http://localhost:5173';

  /** จำนวน proxy ที่อยู่หน้า server ใช้อ่าน IP จริงของผู้ใช้ 0 = ต่อตรง */
  @IsInt()
  @Min(0)
  TRUST_PROXY: number = 0;

  /** โฟลเดอร์เก็บไฟล์ลายเซ็น */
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
    // แสดงเฉพาะชื่อและเงื่อนไข ไม่แสดงค่า เพราะ DATABASE_URL มีรหัสผ่าน
    const reasons = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    throw new Error(`Invalid environment: ${reasons.join('; ')}`);
  }
  return env;
}
