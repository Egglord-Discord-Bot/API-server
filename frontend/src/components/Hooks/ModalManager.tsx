import type { ModalContextType, ModalPropsMap, ModalState } from '@/types/Components/Modals';
import { createContext, type ReactNode, useContext, useState } from 'react';
import ModalRenderer from '../Modals';

const ModalContext = createContext<ModalContextType | null>(null);

export function useModal() {
	const ctx = useContext(ModalContext);
	if (!ctx) throw new Error('useModal must be used inside ModalProvider');

	return ctx;
}

export function ModalProvider({ children }: { children: ReactNode }) {
	const [modal, setModal] = useState<ModalState>({ type: null });

	const openModal = <K extends keyof ModalPropsMap>(type: K, props: ModalPropsMap[K]) => setModal({ type, props } as Extract<ModalState, { type: K }>);
	const closeModal = () => setModal({ type: null });

	return (
		<ModalContext.Provider value={{ modal, openModal, closeModal }}>
			{children}
			{modal.type !== null && <ModalRenderer modal={modal} closeModal={closeModal} />}
		</ModalContext.Provider>
	);
}