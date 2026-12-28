import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { SocketContextType } from '@/types/Components/Hooks';
import { io, Socket } from 'socket.io-client';

const SocketContext = createContext<SocketContextType>({
	socket: null,
	isConnected: false,
	latency: 0,
});

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
	const [socket, setSocket] = useState<Socket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const [latency, setLatency] = useState(0);
	const smoothedRef = useRef(0);

	useEffect(() => {
		const socketInstance = io(process.env.NEXT_PUBLIC_BACKEND_URL, {
			transports: ['websocket'],
		});
		setSocket(socketInstance);
		let interval: NodeJS.Timeout;

		socketInstance.on('connect', () => {
			console.log('Connected to socket');
			console.log('Transport:', socketInstance.io.engine.transport.name);

			setIsConnected(true);

			interval = setInterval(() => {
				const start = performance.now();

				socketInstance.emit('latency');

				socketInstance.once('latency', () => {
					const current = performance.now() - start;

					const alpha = 0.2;
					smoothedRef.current = smoothedRef.current ? smoothedRef.current * (1 - alpha) + current * alpha : current;

					setLatency(Math.round(smoothedRef.current));
				});
			}, 2000);
		});

		socketInstance.io.engine.on('upgrade', () => {
			console.log('Transport upgraded to:', socketInstance.io.engine.transport.name);
		});

		socketInstance.on('disconnect', () => {
			setIsConnected(false);
			clearInterval(interval);
		});

		return () => {
			clearInterval(interval);
			socketInstance.disconnect();
			setSocket(null);
		};
	}, []);

	return (
		<SocketContext.Provider value={{ socket, isConnected, latency }}>
			{children}
		</SocketContext.Provider>
	);
};

export const useSocket = () => useContext(SocketContext);