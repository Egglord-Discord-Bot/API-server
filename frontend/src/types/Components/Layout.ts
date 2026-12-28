import type { AuthenticatedPageProps, PageProps } from '@/types/pages';
import type { CSSProperties, ReactNode } from 'react';

export interface GridLayoutProps {
	children?: ReactNode
	className?: string
	style?: CSSProperties
}

export interface ColumnProps extends ColProps, GridLayoutProps {}

export interface ColProps {
	xs?: number
	sm?: number
	md?: number
	lg?: number
	xl?: number
	xxl?: number
}

export type ColPrefix = 'xs' | 'sm' | 'md' | 'lg' | 'xl'| 'xxl'

export interface AdminLayoutProps extends AuthenticatedPageProps {
	children: ReactNode;
	tabName?: string
}

export interface MainLayoutProps extends PageProps {
  children: ReactNode;
	tabName?: string
}