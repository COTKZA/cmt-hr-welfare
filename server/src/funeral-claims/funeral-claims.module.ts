import { Module } from '@nestjs/common';
import { FormRevisionsModule } from '../form-revisions/form-revisions.module.js';
import { FuneralClaimsController } from './funeral-claims.controller.js';
import { FuneralClaimsPolicy } from './funeral-claims.policy.js';
import { FuneralClaimsRepository } from './funeral-claims.repository.js';
import { FuneralClaimsService } from './funeral-claims.service.js';
import {
  FuneralRatesController,
  RelationshipsController,
} from './funeral-rates.controller.js';
import { FuneralRatesService } from './funeral-rates.service.js';

@Module({
  imports: [FormRevisionsModule],
  controllers: [
    FuneralClaimsController,
    RelationshipsController,
    FuneralRatesController,
  ],
  providers: [
    FuneralClaimsService,
    FuneralClaimsRepository,
    FuneralRatesService,
    FuneralClaimsPolicy,
  ],
})
export class FuneralClaimsModule {}
