import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import type { SidebarContextType } from '@/types/Components/Hooks';
import { useIsMobile } from '@/components/Hooks/IsMobile';

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);
export function SidebarProvider({ children }: { children: ReactNode }) {
	const isMobile = useIsMobile();
	const [showSidebar, setShowSidebar] = useState(true);

	// Only automatically change when switching between desktop/mobile.
	useEffect(() => {
		setShowSidebar(!isMobile);
	}, [isMobile]);

	return (
		<SidebarContext.Provider value={{ showSidebar, setShowSidebar }}>
			{children}
		</SidebarContext.Provider>
	);
}

export function useSidebar() {
	const context = useContext(SidebarContext);
	if (!context) throw new Error('useSidebar must be used within SidebarProvider');

	return context;
}