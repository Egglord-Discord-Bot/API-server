import AdminManageLogListenersCard from '@/components/Cards/Admin/ManageLogListenersCard';
import { Row, Col, InfoPill, Card, PieChart } from '@egglord-discord-bot/components';
import AdminListAuditLogsCard from '@/components/Cards/Admin/ListAuditLogsCard';
import AuditLogActivityChart from '@/components/Graphs/AuditLogActivityChart';
import ListLogsCard from '@/components/Cards/Admin/ListLogsCard';
import { useQuery, queryOptions } from '@tanstack/react-query';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { AuthenticatedPageProps } from '@/types/pages';
import { fromNodeHeaders } from 'better-auth/node';
import { sanitiseObject } from '@/utils/functions';
import { GetServerSidePropsContext } from 'next';
import AdminLayout from '@/layouts/Admin';
import { auth } from '@/auth/server';
import { useEffect } from 'react';
import API from '@/services';

export default function AdminEndpoints({ user }: AuthenticatedPageProps) {
	const { data, isLoading, error } = useQuery({
		queryKey: ['adminUser'],
		queryFn: async ({ signal }) => Promise.all([API.ADMIN.LOGS.fetchAll(signal), API.ADMIN.LOGS.fetchTypes(signal)]),
		...queryOptions,
	});

	const mostPopularEventType = Object.entries(data?.[1].resourceTypes ?? {}).sort((a, b) => a[1] - b[1])[0]?.[0];
	const successRatesPercent = data ? ((data[1].successRates.true / (data[1].successRates.true + data[1].successRates.false)) * 100).toFixed(2) : '0';

	return (
		<AdminLayout user={user} tabName="Admin Logs Dashboard">
			<div className="container-fluid">
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
					<h1 className="text-2xl font-semibold text-gray-900">
					Admin Logs Dashboard
					</h1>
				</div>
				<Row>
					<Col xl={4} md={6} className='mb-4'>
						<InfoPill title="Total events" text={data?.[0].total ?? '0'} icon={faDownload} isLoading={isLoading} />
					</Col>
					<Col xl={4} md={6} className='mb-4'>
						<InfoPill title="Success rate" text={`${successRatesPercent}%`} icon={faDownload} isLoading={isLoading} />
					</Col>
					<Col xl={4} md={6} className='mb-4'>
						<InfoPill title="Most popular event" text={mostPopularEventType ?? 'Unknown'} icon={faDownload} isLoading={isLoading} />
					</Col>
				</Row>
				<AuditLogActivityChart />
				<Row>
					<Col lg={8} className='mb-4'>
						<AdminManageLogListenersCard />
					</Col>
					<Col lg={4} className='mb-4'>
						<Card>
							<Card.Header>
								<Card.Title>Event Distribution</Card.Title>
							</Card.Header>
							<Card.Body>
								{error ?
									<div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
										{error.message}
									</div>
									: <PieChart data={data?.[1].resourceTypes ?? {}} />
								}
							</Card.Body>
						</Card>
					</Col>
				</Row>
				<AdminListAuditLogsCard />
				<ListLogsCard />
			</div>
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