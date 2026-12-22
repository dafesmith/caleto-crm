import { t } from '@lingui/core/macro';
import { BRAND } from 'twenty-shared/constants';

export const getStandardApplicationDescription = (): string =>
  t`The base data model every ${BRAND.name} workspace runs on.`;
