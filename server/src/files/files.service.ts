import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';

const PNG_HEADER = Buffer.from('89504e470d0a1a0a', 'hex');

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  constructor(private readonly disk: StorageDisk) {}

  /**
   * Stores a signature, then calls `save` with its file name.
   * Deletes the file if `save` fails, so no orphan is left behind.
   */
  async withSignature<T>(
    dataUrl: string,
    save: (name: string) => Promise<T>,
  ): Promise<T> {
    const body = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
    if (!body.subarray(0, PNG_HEADER.length).equals(PNG_HEADER)) {
      throw new BadRequestException('ไฟล์ลายเซ็นไม่ถูกต้อง');
    }
    const name = `${randomUUID()}.png`;
    await this.disk.put(this.key(name), body, { contentType: 'image/png' });
    try {
      return await save(name);
    } catch (error) {
      await this.disk
        .delete(this.key(name))
        .catch((e: unknown) =>
          this.logger.warn('Could not delete an unused signature', { name, e }),
        );
      throw error;
    }
  }

  key(name: string): string {
    return `signatures/${name}`;
  }
}
