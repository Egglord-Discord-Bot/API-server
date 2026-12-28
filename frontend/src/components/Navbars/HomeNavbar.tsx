import TopNavbarUserMenu from '@/components/UI/Navbar/Topbar';
import type { PageProps } from '@/types/pages';
import Link from 'next/link';

export default function Main({ user }: PageProps) {
	return (
		<header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl shadow-sm">
			<div className="mx-auto flex max-w-330 flex-wrap items-center justify-between px-4 py-2 sm:px-6">
				<Link href="/" className="flex items-center gap-3">
					<div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white shadow-sm">
						F
					</div>
					<div>
						<p className="text-sm font-semibold text-slate-900">Egglord API</p>
						<p className="text-[11px] text-slate-500">Useful endpoints, ready to go</p>
					</div>
				</Link>
				<nav aria-label="Primary navigation" className="order-3 flex w-full justify-start gap-1 pt-1 sm:order-0 sm:w-auto sm:flex-1 sm:pt-0">
					<Link href="/generate" className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
						Generate
					</Link>
					<Link href="/docs" className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
						Docs
					</Link>
				</nav>
				<div className="order-2">
					<TopNavbarUserMenu user={user} />
				</div>
			</div>
		</header>
	);
}
