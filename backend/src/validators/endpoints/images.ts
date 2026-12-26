import { z } from 'zod';

export const imageUrlSchema = z
	.string()
	.url('Image must be a valid URL.')
	.refine((value) => {
		const protocol = new URL(value).protocol;
		return protocol === 'http:' || protocol === 'https:';
	});

type ImageQueryShape<N extends number> = N extends 0
  ? {} : N extends 1
    ? { image1: typeof imageUrlSchema }
    : N extends 2
      ? { image1: typeof imageUrlSchema; image2: typeof imageUrlSchema }
      : N extends 3
        ? {
            image1: typeof imageUrlSchema;
            image2: typeof imageUrlSchema;
            image3: typeof imageUrlSchema;
          }
        : N extends 4
          ? {
              image1: typeof imageUrlSchema;
              image2: typeof imageUrlSchema;
              image3: typeof imageUrlSchema;
              image4: typeof imageUrlSchema;
            }
          : N extends 5
            ? {
                image1: typeof imageUrlSchema;
                image2: typeof imageUrlSchema;
                image3: typeof imageUrlSchema;
                image4: typeof imageUrlSchema;
                image5: typeof imageUrlSchema;
              }
            : Record<string, typeof imageUrlSchema>;

export function imageQuerySchema<const N extends number>(count: N) {
	if (!Number.isInteger(count) || count < 1) throw new Error('Image count must be a positive integer.');
	const shape: Record<string, typeof imageUrlSchema> = {};

	for (let i = 1; i <= count; i++) {
		shape[`image${i}`] = imageUrlSchema;
	}

	return z.object(shape).strict() as z.ZodObject<ImageQueryShape<N>>;
}

export const textSchema = z.object({
	text: z
		.string({ error: 'text must be a string.' })
		.trim()
		.min(1, { error: 'text is required.' }),
});

export const colourSchema = z.object({
	colour: z
		.string({ error: 'text must be a string.' })
		.trim()
		.min(1, { error: 'text is required.' }),
});