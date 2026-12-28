import { faBell, faClock, faInbox, faTimes } from '@fortawesome/free-solid-svg-icons';
import { SyntheticEvent, useCallback, useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Notification } from '@/types/generated/browser';
import { useInfiniteQuery } from '@tanstack/react-query';
import { formatRelativeTime } from '@/utils/functions';
import { useSocket } from '../Hooks/SocketManager';
import { useIsMobile } from '../Hooks/IsMobile';
import { authClient } from '@/auth/client';
import Link from 'next/link';
import API from '@/services';

export default function NotificationBell() {
	const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
		queryKey: ['notifications'],
		queryFn: async ({ pageParam, signal }) => API.SESSION.getNotifications(signal, pageParam),
		initialPageParam: 0,
		getNextPageParam: (lastPage, allPages) => {
			const loaded = allPages.reduce((acc, page) => acc + page.notifications.length, 0);
			return loaded < lastPage.total ? allPages.length : undefined;
		},
	});

	const [liveNotifications, setLiveNotifications] = useState<Notification[]>([]);
	const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
	const [total, setTotal] = useState<number | null>(null);
	const [showNotifications, setShowNotifications] = useState(false);
	const { refetch: refetchSession } = authClient.useSession();
	const isMobile = useIsMobile();
	const { socket } = useSocket();
	const dropdownRef = useRef<HTMLLIElement>(null);
	const scrollContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (total === null && data?.pages[0]) {
			setTotal(data.pages[0].total);
		}
	}, [data, total]);

	const fetchedNotifications = data?.pages.flatMap((page) => page.notifications) ?? [];

	const notifications = [...liveNotifications, ...fetchedNotifications]
		.filter((notification, index, all) => all.findIndex((n) => n.id === notification.id) === index)
		.filter((notification) => !deletedIds.has(notification.id))
		.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

	async function deleteNotification(e: SyntheticEvent, id: string) {
		e.stopPropagation();
		try {
			await API.SESSION.deleteNotification(id);
			setDeletedIds((prev) => new Set(prev).add(id));
			setTotal((prev) => (prev !== null ? Math.max(0, prev - 1) : prev));
		} catch (err) {
			console.log(err);
		}
	}

	const handleScroll = useCallback(() => {
		const container = scrollContainerRef.current;
		if (!container || !hasNextPage || isFetchingNextPage) return;

		const { scrollTop, scrollHeight, clientHeight } = container;
		if (scrollHeight - scrollTop - clientHeight < 100) {
			fetchNextPage();
		}
	}, [hasNextPage, isFetchingNextPage, fetchNextPage]);

	useEffect(() => {
		if (!socket) return;
		socket.on('notification', async (notification: Notification) => {
			console.log(`[DEBUG]: Recieved notifcation: ${notification.id}`);
			setLiveNotifications((prev) => [notification, ...prev]);
			setTotal((prev) => (prev !== null ? prev + 1 : prev));
			refetchSession();
		});

		return () => {
			socket.off('notification');
		};
	}, [socket, refetchSession]);

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setShowNotifications(false);
		}

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	const badgeContent = isLoading || error ? '?' : total !== null && total >= 10 ? '9+' : total;
	const showBadge = isLoading || !!error || (total !== null && total > 0);

	return (
		<li ref={dropdownRef} className="relative list-none">
			{isMobile ? (
				<Link href="/notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-gray-900">
					<FontAwesomeIcon icon={faBell} className="text-lg" />
					{showBadge && (
						<span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold text-white shadow">
							{badgeContent}
						</span>
					)}
				</Link>
			) : (
				<button onClick={() => setShowNotifications((prev) => !prev)} className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-gray-900">
					<FontAwesomeIcon icon={faBell} className="text-lg" />
					{showBadge && (
						<span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold text-white shadow">
							{badgeContent}
						</span>
					)}
				</button>
			)}

			<div className={`absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl transition-all duration-200 ${showNotifications ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0 pointer-events-none'}`}>
				<div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-3">
					<div className="flex items-center gap-2">
						<FontAwesomeIcon icon={faBell} className="text-sm text-gray-500" />
						<span className="text-sm font-semibold text-gray-800">
							Notifications
						</span>
					</div>
					<span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
						{isLoading || error ? '?' : total ?? 0}
					</span>
				</div>
				<div ref={scrollContainerRef} onScroll={handleScroll} className="max-h-96 overflow-y-auto">
					{notifications.length > 0 ? (
						<>
							{notifications.map((notification) => (
								<div key={notification.id} className="group relative border-b border-gray-100 px-4 py-3 transition hover:bg-gray-50">
									<button onClick={(e) => deleteNotification(e, notification.id)} aria-label="Delete notification" className="absolute right-3 top-3 rounded p-1 text-gray-400 opacity-0 transition hover:bg-gray-200 hover:text-red-500 group-hover:opacity-100">
										<FontAwesomeIcon icon={faTimes} />
									</button>
									<div className="pr-8">
										{notification.url ? (
											<Link href={notification.url} onClick={() => setShowNotifications(false)} className="font-medium text-gray-900 transition hover:text-blue-600">
												{notification.title}
											</Link>
										) : (
											<p className="font-medium text-gray-900">
												{notification.title}
											</p>
										)}
										<p className="mt-1 text-sm leading-relaxed text-gray-600">
											{notification.text}
										</p>
										<div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
											<FontAwesomeIcon icon={faClock} />
											<span>{formatRelativeTime(new Date(notification.createdAt))}</span>
										</div>
									</div>
								</div>
							))}
							{isFetchingNextPage && (
								<div className="flex items-center justify-center py-3 text-xs text-gray-400">
									Loading more...
								</div>
							)}
							<Link href="/notifications" className="block border-t border-gray-100 px-4 py-3 text-center text-sm font-medium text-blue-600 transition hover:bg-gray-50">
								View all notifications
							</Link>
						</>
					) : isLoading ? (
						<div className="flex flex-col items-center justify-center py-10 text-gray-500">
							<p className="text-sm font-medium">Loading...</p>
						</div>
					) : error ? (
						<div className="flex flex-col items-center justify-center py-10 text-gray-500">
							<p className="text-sm font-medium">Failed to load notifications</p>
						</div>
					) : (
						<div className="flex flex-col items-center justify-center py-10 text-gray-500">
							<FontAwesomeIcon icon={faInbox} className="mb-3 text-3xl text-gray-300" />
							<p className="text-sm font-medium">
								No new notifications
							</p>
							<p className="mt-1 text-xs text-gray-400">
								You're all caught up.
							</p>
						</div>
					)}
				</div>
			</div>
		</li>
	);
}
