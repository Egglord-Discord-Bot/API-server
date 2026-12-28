import type { GetServerSidePropsContext as GSSPC } from 'next';
import type { Endpoint } from './generated/browser';
export type GetServerSidePropsContext = GSSPC;

export type ResponseCode = {
  code: number
  _count: {
    history: number
  }
}

export type ExtendedEndpoint = Endpoint & {
  description: string
	parameters: ParamAPIEndpoint[]
}

export type ParamAPIEndpoint = {
	name: string
	description: string
	required: boolean
	type: 'string' | 'number' | 'file'
	default?: string | number
  minimum?: number
  maximum?: number
	enum?: Array<string | number>
}

export interface MySQLConnectionOptions {
  username: string
	password: string
	host: string
	port: number
	database: string
}

export interface StringNumberObj {
  [key: string]: number
}

export interface DatabaseBackup {
  createdAt: Date
  filename: string
  status: 'success' | 'failed'
  sizeBytes: number
  errorMessage: string | null
  db: string
}

export type timeInterval = 'Daily' | 'Monthly' | 'Yearly' | 'Hourly'