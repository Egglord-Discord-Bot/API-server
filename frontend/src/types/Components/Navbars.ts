import type { AuthenticatedPageProps } from '@/types/pages';
import type { ReactElement } from 'react';

export interface HoverElementProps {
	title: string
	children: ReactElement
}

export interface SideBarProps {
  showSidebar: boolean
  setShowSidebar: (arg0: boolean) => void
}

export interface AuthNavbarProps extends AuthenticatedPageProps {
  showSidebar: boolean;
  setShowSidebar: (show: boolean) => void;
}