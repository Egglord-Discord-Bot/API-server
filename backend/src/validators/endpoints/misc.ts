import { validateString } from '..';
import { z } from 'zod';

export const animalSchema = z.object({ name: validateString('name').optional() });
export const pokemonSchema = z.object({ pokemon: validateString('pokemon') });
