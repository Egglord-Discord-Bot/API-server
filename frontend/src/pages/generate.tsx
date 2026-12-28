import { type ChangeEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ParamBuilder } from '@/components';
import { authClient } from '@/auth/client';
import MainLayout from '@/layouts/Main';
import Script from 'next/script';
import Image from 'next/image';
import API from '@/services';

export default function GeneratePage() {
	const searchParams = useSearchParams();
	const initialPath = searchParams?.get('path') ?? null;
	const { data: session, isPending: sessionPending } = authClient.useSession();
	const [selectedPath, setSelectedPath] = useState<string | undefined>(initialPath ?? undefined);
	const [response, setResponse] = useState<unknown>();
	const [respTime, setRespTime] = useState<number>(0);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (typeof response !== 'string' || !response.startsWith('blob:')) return;
		return () => URL.revokeObjectURL(response);
	}, [response]);

	const { data, isLoading, isError } = useQuery({
		queryKey: ['endpoints'],
		enabled: !!session?.user,
		queryFn: async ({ signal }) => {
			return API.ADMIN.getAdminEndpoints(signal, new URLSearchParams({ sortType: 'name', sortOrder: 'asc' }));
		},
	});
	const endpoints = data?.endpoints ?? [];
	const selected = endpoints.find(endpoint => endpoint.path === selectedPath) ?? endpoints[0];

	useEffect(() => {
		if (!data) return;
		const availableEndpoints = data.endpoints;
		const requestedEndpoint = availableEndpoints.find(endpoint => endpoint.path === initialPath);
		if (requestedEndpoint) {
			setSelectedPath(requestedEndpoint.path);
			return;
		}
		setSelectedPath(current => current && availableEndpoints.some(endpoint => endpoint.path === current)
			? current
			: availableEndpoints[0]?.path);
	}, [data, initialPath]);

	function updateParams(e: ChangeEvent) {
		e.preventDefault();
		const el = e.target as HTMLSelectElement;
		setSelectedPath(el.value);
		setResponse('');
		setRespTime(0);
	}

	return (
		<MainLayout user={session?.user} tabName="Generate">
			<div className="mx-auto min-h-[84vh] w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<div className="grid gap-8 lg:grid-cols-2">
					<div>
						<h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">Input</h1>
						{sessionPending ?
							<p className="text-sm text-slate-600" role="status">Checking sign-in status…</p> : !session?.user ? (
								<p className="text-sm text-slate-600">Sign in to select an endpoint and generate a response. <button className="font-medium text-blue-700 underline" onClick={() => authClient.signIn.social({ provider: 'discord' })}>Sign in</button></p>
							) :
								<>
									<div className="mb-6 grid gap-2 sm:grid-cols-[auto_1fr] sm:items-start sm:gap-x-4">
										<label htmlFor="endpointSelection" className="pt-2 text-sm font-medium text-slate-700">Endpoint:</label>
										<div>
											<select className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60" id="endpointSelection" aria-label="Select endpoint to use" onChange={(e) => updateParams(e)} value={selected?.path ?? ''} disabled={isLoading || !selected}>
												{endpoints?.map(e => (
													<option value={e.path} key={e.path}>{e.path}</option>
												))}
											</select>
											{isLoading && <p className="mt-2 text-sm text-slate-500" role="status">Loading endpoints…</p>}
											{isError && <p className="mt-2 text-sm text-red-700" role="alert">Could not load endpoints. Please try again later.</p>}
											{!isLoading && !isError && data && endpoints.length === 0 && <p className="mt-2 text-sm text-slate-500">No endpoints are available.</p>}
										</div>
									</div>
									<div id="params">
										<hr className="my-6 border-slate-200" />
										{selected?.parameters.length !== 0 &&
											<h2 className="mb-4 text-lg font-semibold text-slate-900">Parameters</h2>
										}
										{selected && <ParamBuilder
											key={selected.path}
											EndpointParam={selected.parameters ?? []}
											endpointPath={selected.path}
											disabled={isLoading}
											onResponseChange={setResponse}
											onRequestStateChange={(isRequestLoading, responseTime) => {
												setLoading(isRequestLoading);
												setRespTime(responseTime);
											}}
										/>}
									</div>
								</>
						}
					</div>
					<Script src="https://cdn.jsdelivr.net/gh/google/code-prettify@master/loader/run_prettify.js"></Script>
					<div>
						<h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">Response</h1>
						{(selected?.path.startsWith('/api/image') || selected?.path === '/api/misc/qrcode') && typeof response === 'string' ?
							<Image src={response} alt={selected?.path ?? ''} width={300} height={300} unoptimized /> :
							<pre className={`prettyprint min-h-75 max-h-[74vh] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 ${loading ? 'animate-pulse' : ''}`}>{JSON.stringify(response, null, 4)}</pre >
						}
						{respTime > 0 && (
							<p className="mt-3 text-right text-sm text-slate-500">Response time: {respTime}ms</p>
						)}
					</div>
				</div>
			</div>
		</MainLayout>
	);
}
