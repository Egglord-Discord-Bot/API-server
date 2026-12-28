import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode } from 'react';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import type { GridLayoutProps } from './Layout';

export type SidebarItem = {
  name: string;
  href: string;
  icon: IconDefinition;
};

export type BaseSidebarProps = {
  items: SidebarItem[];
  isActive: (item: SidebarItem) => boolean;
  showSidebar: boolean;
  setShowSidebar: (v: boolean) => void;
  bottomContent?: React.ReactNode;
};

export type SidebarItemProps = {
  item: SidebarItem;
  isActive: (item: SidebarItem) => boolean;
  showSidebar: boolean;
};

export interface TableProps {
  children: ReactNode
  id?: string
  className?: string
  style?: CSSProperties
	onClick?: (e: MouseEvent) => void
}

export interface RowProps extends Omit<TableProps, 'onClick'> {
  onClick?: (e: MouseEvent<HTMLTableRowElement>) => void
  onContextMenu?: (e: MouseEvent<HTMLTableRowElement>) => void;
}
export interface CellProps extends TableProps {
	colSpan?: number;
}

export interface DataBodyProps extends TableProps {
  isLoading: boolean;
  error: Error | null;
  isEmpty: boolean;
  colSpan: number;
  emptyMessage: string;
  skeletonRows?: number;
  children: React.ReactNode;
}

export interface FullTableProps extends TableProps {
  footer?: ReactNode
}

export interface ContextMenuItemProps {
  onClick?: () => void;
  icon?: React.ReactNode;
  variant?: 'default' | 'danger';
  children: React.ReactNode;
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: 'primary' | 'secondary' | 'danger' | 'success' | 'warning'
}

export interface InfoPillProps {
  title: string
  text: string | number
  icon: IconDefinition
  colour?: string
  isLoading: boolean
}

export interface InfoPillProgressProps extends InfoPillProps {
  max: number
  current: number
}

export interface CollapsibleIdProps extends GridLayoutProps {
  id: string
}

export interface CollapsibleBodyProps extends CollapsibleIdProps {
  maxHeight?: number
}

export interface CollapsibleContextType {
	openId: string | null;
	toggleId: (id: string) => void;
}
export interface CollapsibleCardProps extends GridLayoutProps {
	defaultOpenId?: string;
}

export interface ModalProps extends ModalCloseButtonProps {
  title?: ReactNode;
  children: ReactNode;
  showCloseButton?: boolean;
  size?: '3xs' | '2xs' | 'xs' | 'sm' | 'md' |'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl'
}

export interface ModalBodyProps {
	children: ReactNode;
	className?: string;
}
export interface ModalFooterProps {
	children?: ReactNode;
}

export interface ModalCloseButtonProps {
  onClose: () => void;
}

export interface DropdownContextValue {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  close: () => void;
}
export interface DropdownProps {
  children: ReactNode;
}
export interface DropdownButtonProps {
  children: ReactNode;
}
export interface DropdownMenuProps {
  children: ReactNode;
}
export interface DropdownItemProps {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
}