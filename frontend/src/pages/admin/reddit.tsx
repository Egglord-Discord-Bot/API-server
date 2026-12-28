import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthenticatedPageProps } from '@/types/pages';
import { fromNodeHeaders } from 'better-auth/node';
import { sanitiseObject } from '@/utils/functions';
import { GetServerSidePropsContext } from 'next';
import AdminLayout from '@/layouts/Admin';
import { useRouter } from 'next/router';
import { auth } from '@/auth/server';
import API from '@/services';

export default function AdminReddit({ user }: AuthenticatedPageProps) {
	const queryClient = useQueryClient();
	const router = useRouter();
	const statusQuery = useQuery({
		queryKey: ['adminRedditIntegration'],
		queryFn: () => API.ADMIN.getRedditIntegration(),
	});
	const disconnectMutation = useMutation({
		mutationFn: () => API.ADMIN.disconnectRedditIntegration(),
		onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['adminRedditIntegration'] }),
	});
	const connectMutation = useMutation({
		mutationFn: () => API.ADMIN.startRedditIntegration(),
		onSuccess: ({ url }) => window.location.assign(url),
	});

	const connect = () => {
		if (statusQuery.data?.connected && !window.confirm('Replace the shared Reddit account with another account?')) return;
		connectMutation.mutate();
	};

	return (
		<AdminLayout user={user} tabName="Reddit Integration">
			<div className="mb-6">
				<h1 className="text-2xl font-semibold text-gray-900">Reddit Integration</h1>
				<p className="mt-2 text-sm text-gray-600">
					Connect the shared Reddit account used by the Reddit API endpoint. Tokens are encrypted and never shown here.
				</p>
			</div>

			<section className="max-w-2xl rounded-lg bg-white p-6 shadow-sm">
				<h2 className="text-lg font-semibold text-gray-900">Account status</h2>
				{statusQuery.isPending && <p className="mt-3 text-gray-600">Loading integration status…</p>}
				{statusQuery.error instanceof Error && <p className="mt-3 text-red-600">{statusQuery.error.message}</p>}
				{statusQuery.data?.connected && (
					<div className="mt-3 text-gray-700">
						<p>Connected Reddit account ID: {statusQuery.data.accountId}</p>
						{statusQuery.data.linkedBy && <p>Linked by: {statusQuery.data.linkedBy}</p>}
						{statusQuery.data.updatedAt && <p>Last updated: {new Date(statusQuery.data.updatedAt).toLocaleString()}</p>}
					</div>
				)}
				{statusQuery.data && !statusQuery.data.connected && <p className="mt-3 text-gray-600">No Reddit account is connected.</p>}

				{router.query['error'] === 'authorization_denied' && <p className="mt-3 text-red-600">Reddit authorization was cancelled.</p>}
				{router.query['error'] === 'authorization_failed' && <p className="mt-3 text-red-600">Reddit authorization failed. Check the server logs and try again.</p>}
				{router.query['connected'] === '1' && <p className="mt-3 text-green-700">Reddit account connected.</p>}
				{disconnectMutation.error instanceof Error && <p className="mt-3 text-red-600">{disconnectMutation.error.message}</p>}
				{connectMutation.error instanceof Error && <p className="mt-3 text-red-600">{connectMutation.error.message}</p>}

				<div className="mt-5 flex flex-wrap gap-3">
					<button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50" disabled={statusQuery.isPending || connectMutation.isPending} onClick={connect}>
						{connectMutation.isPending ? 'Connecting…' : statusQuery.data?.connected ? 'Replace account' : 'Connect Reddit'}
					</button>
					{statusQuery.data?.connected && (
						<button
							className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
							disabled={disconnectMutation.isPending}
							onClick={() => {
								if (window.confirm('Disconnect the shared Reddit account?')) disconnectMutation.mutate();
							}}
						>
							{disconnectMutation.isPending ? 'Disconnecting…' : 'Disconnect'}
						</button>
					)}
				</div>
			</section>
		</AdminLayout>
	);
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
	// Check is user is logged in
	const data = await auth.api.getSession({ headers: fromNodeHeaders(context.req.headers) });
	if (data?.user == null) {
		return {
			redirect: {
				destination: '/login',
				permanent: false,
			},
		};
	}

	if (data.user.role !== 'ADMIN') {
		return {
			redirect: {
				destination: '/settings',
				permanent: false,
			},
		};
	}

	return { props: { user: sanitiseObject(data.user) } };
}