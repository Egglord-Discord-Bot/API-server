import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/auth/client';
import MainLayout from '@/layouts/Main';
import Link from 'next/link';
import API from '@/services';

const endpointPaths = ['/image/changemymind', '/games/fortnite', '/info/weather', '/misc/random-fact', '/socials/github', '/misc/qrcode', '/games/r6', '/info/lyrics'];
const endpointGroups = [
	{ number: '01', name: 'Create', detail: 'image generation', paths: ['/image/3000years', '/image/clyde', '/image/wanted'] },
	{ number: '02', name: 'Discover', detail: 'information & utility', paths: ['/info/weather', '/misc/random-fact', '/misc/qrcode'] },
	{ number: '03', name: 'Play', detail: 'games & players', paths: ['/games/fortnite', '/games/mc', '/games/r6'] },
	{ number: '04', name: 'Connect', detail: 'social profiles', paths: ['/socials/github', '/socials/discord', '/socials/twitch'] },
];

function formatNumber(value: number | undefined) {
	return value === undefined ? '—' : new Intl.NumberFormat('en-GB').format(value);
}

function Arrow() {
	return <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true"><path d="M4 10h11m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function Home() {
	const { data: session } = authClient.useSession();
	const { data: stats } = useQuery({
		queryKey: ['homePageStatistics'],
		queryFn: async ({ signal }) => {
			return API.SESSION.fetchStatistics(signal);
		},
	});

	return (
		<MainLayout user={session?.user} tabName="Home">
			<main className="overflow-hidden bg-[#f7f8fa] text-[#17202b] selection:bg-[#d9e9ed]">
				<section className="relative border-b border-[#d9dee5] bg-[#111820] text-white">
					<div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:48px_48px]" />
					<div className="relative mx-auto grid max-w-[1440px] lg:grid-cols-[1.12fr_0.88fr]">
						<div className="border-b border-white/10 px-6 py-16 sm:px-10 sm:py-20 lg:border-b-0 lg:border-r lg:px-16 lg:py-28">
							<div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400"><span>EGGLORD / API</span><span className="hidden sm:inline">SYSTEM 01 — ONLINE</span></div>
							<div className="mt-20 sm:mt-28"><p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#8dbbc4]">A practical API toolkit</p><h1 className="max-w-4xl text-6xl font-medium leading-[0.9] tracking-[-0.065em] sm:text-8xl lg:text-[8.25rem]">Build with<br /><span className="text-[#9bc8cf]">useful data.</span></h1><p className="mt-10 max-w-xl text-lg leading-8 text-slate-400 sm:text-xl">Generate images, retrieve information, and connect your project to games and social platforms through one clean, developer-friendly API.</p></div>
							<div className="mt-12 flex flex-wrap gap-3"><Link href="/generate" className="inline-flex items-center gap-2 rounded-lg bg-[#dcecef] px-5 py-3.5 text-sm font-semibold text-[#17202b] transition hover:bg-white">Explore endpoints <Arrow /></Link><Link href="/docs" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-white/40 hover:bg-white/5">Read the docs <Arrow /></Link></div>
						</div>
						<div className="relative flex min-h-[540px] flex-col justify-between overflow-hidden bg-[#1a2530] p-6 sm:p-10 lg:min-h-0"><div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#9bc8cf]/30" /><div className="absolute -right-8 -top-8 h-48 w-48 rounded-full border border-[#9bc8cf]/20" /><div className="relative flex items-start justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400"><span>REQUEST PREVIEW</span><span className="flex items-center gap-2 text-[#9bc8cf]"><i className="h-1.5 w-1.5 rounded-full bg-[#9bc8cf]" /> AVAILABLE</span></div><div className="relative my-16 lg:my-0"><p className="mb-4 font-mono text-xs text-slate-500">GET /api/misc/random-fact</p><div className="rounded-xl border border-white/10 bg-[#111820] p-5 font-mono text-sm leading-7 shadow-2xl shadow-black/20"><p className="text-slate-500">200 OK <span className="text-slate-700">·</span> application/json</p><div className="mt-4 border-l border-[#9bc8cf] pl-4 text-slate-300">&#123;<br /><span className="pl-4"><span className="text-[#9bc8cf]">&quot;fact&quot;</span>: <span className="text-slate-400">&quot;Ready for your next idea.&quot;</span></span><br />&#125;</div></div><div className="mt-5 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-white/10" />Simple responses, useful results<span className="h-px flex-1 bg-white/10" /></div></div><div className="relative border-t border-white/10 pt-4 text-xs leading-5 text-slate-500">Designed for the space between an idea and a working feature.</div></div>
					</div>
				</section>

				<div className="overflow-hidden border-b border-[#d9dee5] bg-white py-3"><div className="flex min-w-max gap-8 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">{endpointPaths.concat(endpointPaths).map((path, index) => <span key={`${path}-${index}`} className="flex items-center gap-8">{path}<b className="font-normal text-[#6d9da6]">●</b></span>)}</div></div>

				<section className="mx-auto max-w-[1440px] border-b border-[#d9dee5] px-6 py-20 sm:px-10 lg:px-16 lg:py-28"><div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5e8e98]">Endpoint atlas</p><h2 className="mt-4 max-w-sm text-5xl font-medium leading-[0.92] tracking-[-0.06em] sm:text-6xl">A small set of tools with a wide range of uses.</h2><p className="mt-7 max-w-xs text-base leading-6 text-slate-500">Browse the collection by intent. Each route is focused, documented, and designed to return something you can use immediately.</p></div><div className="grid border-l border-t border-[#d9dee5] sm:grid-cols-2">{endpointGroups.map((group) => <article key={group.number} className="border-b border-r border-[#d9dee5] bg-white p-6 transition hover:bg-[#f0f5f6] sm:p-8"><div className="flex items-start justify-between"><span className="font-mono text-xs text-slate-400">{group.number}</span><span className="h-2 w-2 rounded-full bg-[#6d9da6]" /></div><h3 className="mt-16 text-2xl font-semibold tracking-[-0.04em]">{group.name}</h3><p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#5e8e98]">{group.detail}</p><div className="mt-7 space-y-2 font-mono text-xs text-slate-500">{group.paths.map((path) => <p key={path} className="flex justify-between gap-4">{path}<span className="text-[#6d9da6]">↗</span></p>)}</div></article>)}</div></div></section>

				<section className="mx-auto grid max-w-[1440px] border-b border-[#d9dee5] lg:grid-cols-[1.3fr_0.7fr]"><div className="grid grid-cols-2 bg-white sm:grid-cols-4 lg:border-r lg:border-[#d9dee5]"><div className="border-b border-r border-[#d9dee5] p-6 sm:border-b-0"><p className="text-3xl font-medium tracking-[-0.05em]">{formatNumber(stats?.userCount ?? 0)}</p><p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">API users</p></div><div className="border-b border-[#d9dee5] p-6 sm:border-b-0 sm:border-r"><p className="text-3xl font-medium tracking-[-0.05em]">{formatNumber(stats?.endpointCount ?? 0)}</p><p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Endpoints</p></div><div className="border-r border-[#d9dee5] p-6"><p className="text-3xl font-medium tracking-[-0.05em]">{formatNumber(stats?.historyCount ?? 0)}</p><p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Requests served</p></div><div className="p-6"><p className="text-3xl font-medium tracking-[-0.05em]">JSON</p><p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Response format</p></div></div><div className="flex items-center bg-[#e6eef0] p-8 sm:p-10"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5e8e98]">Get started</p><p className="mt-3 max-w-xs text-2xl font-medium leading-tight tracking-[-0.04em]">Make your next feature a little easier.</p><Link href="/signIn" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#17202b] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#31515b]">Create an account <Arrow /></Link></div></div></section>
			</main>
		</MainLayout>
	);
}
