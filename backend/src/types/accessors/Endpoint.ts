import type { Prisma } from '@/types/generated/browser';
import type { ParamAPIEndpoint } from '..';

export interface CreateEndpointData {
	path: string
	cooldown?: number
	maxRequests?: number
	maxRequestsPer?: number
	isPremiumOnly?: boolean
	isValid?: boolean
}

export interface UpdateEndpointData extends CreateEndpointData {
	isBlocked?: boolean
}

export type EndpointWithCount = Prisma.EndpointGetPayload<{
  include: {
		_count: {
			select: {
				history: true,
			},
		},
	},
}>

export type ExtendedEndpoint = EndpointWithCount & {
	parameters: ParamAPIEndpoint[]
	description: string
}