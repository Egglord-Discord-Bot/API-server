import { ListenerType } from './generated/browser';

interface BaseError {
  message: string
}

export type AuditListenerFormData = {
	name: string
	type: ListenerType
	targetUrl: string
	events: string[]
  enabled: boolean
}

export interface AuditListenerFormError extends BaseError {
  type: 'name' | 'type' | 'targetUrl' | 'events'
}