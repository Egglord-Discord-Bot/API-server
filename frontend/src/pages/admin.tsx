import { Card, Col, InfoPill, InfoPillProgress, PieChart, Row } from '@egglord-discord-bot/components';
import { faClock, faMemory, faSignal, faUsers } from '@fortawesome/free-solid-svg-icons';
import { convertMiliseconds, formatBytes, nFormatter } from '@/utils/functions';
import TotalAPIUsageChart from '@/components/Graphs/TotalAPIUsageChart';
import { fromNodeHeaders } from 'better-auth/node';
import { useQuery } from '@tanstack/react-query';
import { GetServerSidePropsContext } from 'next';
import { authClient } from '@/auth/client';
import AdminLayout from '@/layouts/Admin';
import { auth } from '@/auth/server';
import API from '@/services';

export default function Admin() {
	const { data: session } = authClient.useSession();
	const { data, isLoading } = useQuery({
		queryKey: ['adminOverview'],
		queryFn: async ({ signal }) => {
			const [overview, system] = await Promise.all([
				API.ADMIN.getAdminOverview(signal),
				API.ADMIN.getAdminSystem(signal),
			]);

			return {
				count: overview.historyCount,
				responseCode: overview.responseCodes,
				mostAccessedEndpoints: overview.mostAccessedEndpoints,
				userCount: overview.userCount,
				uptime: system.uptime,
				memory: system.memory,
			};
		},
		refetchOnWindowFocus: false,
	});

	if (session == null) return null;
	return (
		<AdminLayout user={session!.user} tabName="Admin Dashboard">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
				<h1 className="text-2xl font-semibold text-gray-900">
					Admin Dashboard
				</h1>
			</div>
			<Row>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Total Requests" text={nFormatter(data?.count ?? 0, 2)} icon={faSignal} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Total users" text={nFormatter(data?.userCount ?? 0, 2)} icon={faUsers} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Uptime" text={convertMiliseconds(data?.uptime ?? 0)} icon={faClock} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPillProgress title="Memory Usage" text={`${formatBytes(data?.memory.using)} / ${formatBytes(data?.memory.total)}`} icon={faMemory} isLoading={isLoading} max={data?.memory.total ?? 0} current={data?.memory.using ?? 0} />
				</Col>
			</Row>
			<Row>
				<Col xl={8} lg={12} className="mb-4">
					<TotalAPIUsageChart />
				</Col>
				<Col xl={4} lg={12} className="mb-4">
					<Card>
						<Card.Header >
							Top 20 Accessed Endpoints
						</Card.Header>
						<Card.Body>
							<PieChart data={data?.mostAccessedEndpoints.reduce<Record<string, number>>((result, e) => { result[e.path] = e._count?.history ?? 0; return result; }, {})} />
						</Card.Body>
					</Card>
				</Col>
			</Row>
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
				destination: '/files',
				permanent: false,
			},
		};
	}

	return { props: { } };
}