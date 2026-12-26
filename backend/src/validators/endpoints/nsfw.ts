import z from 'zod';

const nsfwImageTypes = ['hentai', 'ass', 'pgif', 'thigh', 'hass', 'boobs', 'hboobs', 'pussy', 'paizuri',
	'pantsu', 'lewdneko', 'feet', 'hyuri', 'hthigh', 'hmidriff', 'anal', 'blowjob', 'gonewild', 'hkitsune', 'tentacle',
	'4k', 'hentai_anal', 'neko', 'holo', 'kemonomimi'];
export const validateNSFWImageType = z.object({
	type: z.enum(nsfwImageTypes, {
  	error: `Name must be one of the following: ${new Intl.ListFormat('en-GB', { style: 'short', type: 'disjunction' }).format(nsfwImageTypes)}.`,
	}),
});