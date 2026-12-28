import { faBan, faDollarSign, faUserCheck, faUsers } from '@fortawesome/free-solid-svg-icons';
import { Col, InfoPill, Row } from '@egglord-discord-bot/components';
import ListUsersCard from '@/components/Cards/Admin/ListUsersCard';
import UserGrowthChart from '@/components/Graphs/UserGrowthChart';
import { AuthenticatedPageProps } from '@/types/pages';
import { fromNodeHeaders } from 'better-auth/node';
import { sanitiseObject } from '@/utils/functions';
import { useQuery } from '@tanstack/react-query';
import { GetServerSidePropsContext } from 'next';
import AdminLayout from '@/layouts/Admin';
import { auth } from '@/auth/server';
import API from '@/services';

type CountEnum = { [key: string]: number }
export default function AdminUsers({ user }: AuthenticatedPageProps) {

	const { data: stats, isLoading: isStatsLoading } = useQuery({
		queryKey: ['adminUserStatistics'],
		queryFn: ({ signal }) => API.fetch<{ total: number; roles?: CountEnum; }>('/api/admin/users/stats', { signal }),
	});

	return (
		<AdminLayout user={user} tabName="Admin Users Dashboard">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
				<h1 className="text-2xl font-semibold text-gray-900">
					Admin Users Dashboard
				</h1>
			</div>
			<Row>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Total Users" text={stats?.total ?? 0} icon={faUsers} isLoading={isStatsLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Blocked users" text={stats?.roles?.['block'] ?? 0} icon={faBan} isLoading={isStatsLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Premium users" text={stats?.roles?.['premium'] ?? 0} icon={faDollarSign} isLoading={isStatsLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Admin users" text={stats?.roles?.['admin'] ?? 0} icon={faUserCheck} isLoading={isStatsLoading} />
				</Col>
			</Row>
			<UserGrowthChart />
			<ListUsersCard />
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