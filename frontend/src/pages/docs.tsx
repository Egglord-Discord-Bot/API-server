import { useQuery } from '@tanstack/react-query';
import type { ParamAPIEndpoint } from '@/types';
import { authClient } from '@/auth/client';
import MainLayout from '@/layouts/Main';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import API from '@/services';

const sections = [
	{ id: 'introduction', label: 'Introduction' },
	{ id: 'authentication', label: 'Authentication' },
	{ id: 'errors', label: 'Errors' },
	{ id: 'endpoints', label: 'Endpoints' },
] as const;

const errors = [[200, 'OK'], [400, 'Bad Request'], [401, 'Unauthorized'], [403, 'Forbidden'], [404, 'Not Found'], [413, 'Payload Too Large'], [429, 'Too many requests'], [500, 'Internal Server Error'], [501, 'Not Implemented'], [502, 'Bad Gateway'], [503, 'Service Unavailable']] as const;

function displayExtraInfo(parameter: ParamAPIEndpoint) {
	switch (parameter.type) {
		case 'string': return (parameter.enum?.length ?? 0) >= 1 ? `(${parameter.enum?.join(', ')})` : '';
		case 'number': return `(${parameter.minimum} - ${parameter.maximum})`;
		default: return '';
	}
}

export default function Docs() {
	const { data: session } = authClient.useSession();
	const { data } = useQuery({
		queryKey: ['endpoints'],
		queryFn: ({ signal }) => {
			return API.ADMIN.getAdminEndpoints(signal, new URLSearchParams({ sortType: 'name', sortOrder: 'asc' }));
		},
	});
	const [activeSection, setActiveSection] = useState<(typeof sections)[number]['id']>('introduction');
	const [openEndpoints, setOpenEndpoints] = useState<Set<string>>(() => new Set());

	function toggleEndpoint(name: string) {
		setOpenEndpoints(current => {
			const next = new Set(current);
			if (next.has(name)) next.delete(name); else next.add(name);
			return next;
		});
	}

	return (
		<MainLayout user={session?.user} tabName="Docs">
			<main className="min-h-[calc(100vh-4rem)] overflow-y-auto bg-slate-100 px-4 py-8 sm:px-6 lg:px-8">
				<div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
					<div className="grid lg:grid-cols-[14rem_minmax(0,1fr)]">
						<aside className="border-b border-slate-200 bg-slate-50 p-4 lg:border-b-0 lg:border-r lg:p-6">
							<div className="mb-6 px-2"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Developer docs</p><h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">API reference</h1></div>
							<nav aria-label="Documentation sections" className="flex gap-2 overflow-x-auto lg:block lg:space-y-2">
								{sections.map(section => { const active = activeSection === section.id; return <button key={section.id} type="button" onClick={() => setActiveSection(section.id)} aria-current={active ? 'page' : undefined} className={`whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm font-medium transition lg:block lg:w-full ${active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-slate-600 hover:bg-white hover:text-slate-900'}`}>{section.label}</button>; })}
							</nav>
						</aside>

						<div className="min-w-0 p-6 sm:p-10 lg:p-12">
							{activeSection === 'introduction' &&
							<section aria-labelledby="introduction-title" className="max-w-3xl">
								<p className="text-sm font-semibold text-indigo-600">Welcome</p>
								<h2 id="introduction-title" className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Introduction</h2>
								<div className="my-6 h-px bg-slate-200" />
								<h3 className="text-lg font-semibold text-slate-900">How do I get access?</h3>
								<p className="mt-3 leading-7 text-slate-600">Just log in <Link className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-4 hover:text-indigo-500" href="/signIn">here</Link> and then navigate to your settings to get your API token.</p>
							</section>}
							{activeSection === 'authentication' &&
								<section aria-labelledby="authentication-title" className="max-w-3xl">
									<p className="text-sm font-semibold text-indigo-600">Getting started</p>
									<h2 id="authentication-title" className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Authentication</h2>
									<div className="my-6 h-px bg-slate-200" />
									<p className="leading-7 text-slate-600">If you don’t already have an API key, get one from your <Link className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-4 hover:text-indigo-500" href="/settings">settings</Link> page.</p>
									<h3 className="mt-8 text-lg font-semibold text-slate-900">How to access the API</h3>
									<ol className="mt-4 list-decimal space-y-5 pl-5 leading-7 text-slate-600 marker:font-semibold marker:text-indigo-600">
										<li>Log in through your browser and then access an <Link className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-4 hover:text-indigo-500" href="/random">API endpoint</Link>.</li>
										<li>Set your API key as the Authorization header on every request:
											<pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-200">
												<code>curl --header &quot;authorization: YOURTOKEN&quot; {process.env.BETTER_AUTH_URL}</code>
											</pre>
										</li>
										<li>Add your token to the end of the URL:
											<pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-200">
												<code>https://api.egglord.dev/misc/advice?token=YOURTOKEN</code>
											</pre>
										</li>
									</ol>
								</section>
							}
							{activeSection === 'errors' &&
								<section aria-labelledby="errors-title">
									<p className="text-sm font-semibold text-indigo-600">Troubleshooting</p>
									<h2 id="errors-title" className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Errors</h2>
									<div className="my-6 h-px bg-slate-200" />
									<p className="mb-6 leading-7 text-slate-600">Here’s the list of errors that the API can return with a request.</p>
									<div className="overflow-hidden rounded-2xl border border-slate-200">
										<table className="min-w-full divide-y divide-slate-200 text-left text-sm">
											<thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
												<tr>
													<th scope="col" className="px-5 py-3 font-semibold">Status</th>
													<th scope="col" className="px-5 py-3 font-semibold">Message</th>
												</tr>
											</thead>
											<tbody className="divide-y divide-slate-100 bg-white">
												{errors.map(([status, message]) =>
													<tr key={status} className="hover:bg-slate-50">
														<th scope="row" className="px-5 py-3 font-semibold text-slate-900">{status}</th>
														<td className="px-5 py-3 text-slate-600">{message}</td>
													</tr>,
												)}
											</tbody>
										</table>
									</div>
								</section>
							}
							{activeSection === 'endpoints' &&
								<section aria-labelledby="endpoints-title">
									<p className="text-sm font-semibold text-indigo-600">Available routes</p>
									<h2 id="endpoints-title" className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Endpoints</h2>
									<div className="my-6 h-px bg-slate-200" />
									<div className="space-y-3">
										{data?.endpoints.sort((a, b) => a.path.localeCompare(b.path)).map((endpoint, index) => {
											const open = openEndpoints.has(endpoint.path);
											return <article key={endpoint.path} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
												<h3>
													<button type="button" onClick={() => toggleEndpoint(endpoint.path)} aria-expanded={open} aria-controls={`endpoint-panel-${index}`} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-slate-900 transition hover:bg-slate-50">
														<span className="truncate">{endpoint.path}</span>
														<span className={`text-xl font-normal text-indigo-600 transition-transform ${open ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
													</button>
												</h3>
												{open &&
													<div id={`endpoint-panel-${index}`} className="border-t border-slate-200 px-5 py-5">
														<p className="text-sm leading-6 text-slate-600">
															{endpoint.description}
														</p>
														<h4 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">Parameters</h4>
														{(endpoint.parameters?.length ?? 0) >= 1 ? <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
															<table className="min-w-full divide-y divide-slate-200 text-left text-sm">
																<thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
																	<tr>
																		<th className="px-4 py-3 font-semibold">Name</th>
																		<th className="px-4 py-3 font-semibold">Description</th>
																		<th className="px-4 py-3 font-semibold">Required</th>
																		<th className="px-4 py-3 font-semibold">Type</th>
																	</tr>
																</thead>
																<tbody className="divide-y divide-slate-100">
																	{endpoint.parameters.map(parameter => <tr key={parameter.name}>
																		<td className="px-4 py-3 font-medium text-slate-900">{parameter.name}</td>
																		<td className="px-4 py-3 text-slate-600">{parameter.description}</td>
																		<td className="px-4 py-3 text-slate-600">{parameter.required ? 'Yes' : 'No'}</td>
																		<td className="px-4 py-3 text-slate-600">{parameter.type} {displayExtraInfo(parameter)}</td>
																	</tr>)}
																</tbody>
															</table>
														</div> :
															<p className="mt-3 text-sm text-slate-500">No parameters required.</p>
														}
														{endpoint.path.split('/')[2] === 'image' ? <>
															<h4 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">Response</h4>
															<div className="mt-3 flex justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4">
																<Image src={`/imgs/${endpoint.path.split('/').at(-1)}.${endpoint.path.split('/').at(-1) === 'trigger' ? 'gif' : 'png'}`} alt={endpoint.path.split('/').at(-1) as string} height={300} width={300} className="h-auto max-w-full rounded-lg" />
															</div>
															<div className="mt-6 flex justify-end">
																<Link href={`/generate?path=${encodeURIComponent(endpoint.path)}`} className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">Generate</Link>
															</div>
														</> : <div className="mt-6 flex justify-end">
															<Link href={`/generate?path=${encodeURIComponent(endpoint.path)}`} className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">Generate</Link>
														</div>}
													</div>
												}
											</article>;
										})}
									</div>
								</section>
							}
						</div>
					</div>
				</div>
			</main>
		</MainLayout>
	);
}
