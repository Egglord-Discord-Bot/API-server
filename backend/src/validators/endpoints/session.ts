import { pageSchema } from '..';
import { z } from 'zod';

export const historySchema = z.object({ page: pageSchema });
