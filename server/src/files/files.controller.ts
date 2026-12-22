import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Req,
  Res,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import {
  serveFile,
  StorageDisk,
  StorageFileNotFoundError,
} from '@nestjs/storage';
import type { Request, Response } from 'express';
import { FilesService } from './files.service.js';

@Controller('files')
export class FilesController {
  constructor(
    private readonly files: FilesService,
    private readonly disk: StorageDisk,
  ) {}

  @Get('signatures/:name')
  @Can.Anyone()
  async signature(
    @Param('name') name: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!/^[0-9a-f-]{36}\.png$/.test(name)) throw new NotFoundException();
    try {
      return await serveFile(this.disk, this.files.key(name), {
        req,
        res,
        disposition: 'inline',
      });
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) {
        throw new NotFoundException('ไม่พบไฟล์ลายเซ็น');
      }
      throw error;
    }
  }
}
