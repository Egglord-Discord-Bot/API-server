import { useEffect, useRef, useState } from 'react';
import type { PageProps } from '@/types/pages';
import NotificationBell from '../Notification';
import { authClient } from '@/auth/client';
import Image from 'next/image';
import Link from 'next/link';

export default function TopNavbarUserMenu({ user }: PageProps) {
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	return (
		<div className="flex items-center gap-3">
			{user ? (
				<>
					<NotificationBell />
					<div ref={menuRef} className="relative">
						<button type="button" onClick={() => setMenuOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500">
							<Image src={user.image ?? `/avatar/${user.id}`} width={32} height={32} className="rounded-full bg-slate-200" alt="User avatar" />
							<span className="hidden sm:inline">{user.name}</span>
							<svg viewBox="0 0 20 20" fill="currentColor" className={`h-4 w-4 transition-transform ${menuOpen ? 'rotate-180' : 'rotate-0'}`} aria-hidden="true">
								<path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 011.08 1.04l-4.25 4.25a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
							</svg>
						</button>

						{menuOpen && (
							<div className="absolute right-0 mt-3 w-45 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl ring-1 ring-slate-900/5">
								<Link href="/settings" className="block px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50">
                  Settings
								</Link>
								{user.role === 'ADMIN' && (
									<Link href="/admin" className="block px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50">
                    Admin
									</Link>
								)}
								<div className="border-t border-slate-200" />
								<button type="button" onClick={() => authClient.signOut()} className="w-full px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50">
                  Logout
								</button>
							</div>
						)}
					</div>
				</>
			) : (
				<button onClick={() => authClient.signIn.social({ provider: 'discord' })} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100">
          Login
				</button>
			)}
		</div>
	);
}