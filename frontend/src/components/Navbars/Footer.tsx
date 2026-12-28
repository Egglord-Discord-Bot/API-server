import Link from 'next/link';

export default function Footer() {
	return (
		<footer className="border-t border-slate-200 bg-white">
			<div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-6 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-10">
				<p>© {new Date().getFullYear()} Egglord API</p>
				<nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
					<Link href="/docs" className="transition hover:text-slate-900">Documentation</Link>
					<Link href="/privacy-policy" className="transition hover:text-slate-900">Privacy</Link>
					<Link href="/terms-and-service" className="transition hover:text-slate-900">Terms</Link>
				</nav>
			</div>
		</footer>
	);
}
