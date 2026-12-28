import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SidebarProvider, SocketProvider } from '@/components/Hooks';
import { ModalProvider } from '@/components/Hooks/ModalManager';
import type { AppProps } from 'next/app';
import '@/styles/globals.css';
import '@egglord-discord-bot/components/style.css';

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
		},
	},
});

export default function App({ Component, pageProps: { session, ...pageProps } }: AppProps) {
	return (
		<QueryClientProvider client={queryClient}>
			<ModalProvider>
				<SidebarProvider>
					<SocketProvider>
						<Component {...pageProps} />
					</SocketProvider>
				</SidebarProvider>
			</ModalProvider>
		</QueryClientProvider>
	);
}
