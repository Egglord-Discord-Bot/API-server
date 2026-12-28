import { faCalendar, faCalendarDays, faCalendarWeek, faClock } from '@fortawesome/free-solid-svg-icons';
import { Col, InfoPill, Row } from '@egglord-discord-bot/components';
import { EndpointListCard, HistoryListCard } from '@/components';
import { AuthenticatedPageProps } from '@/types/pages';
import { fromNodeHeaders } from 'better-auth/node';
import { sanitiseObject } from '@/utils/functions';
import { useQuery } from '@tanstack/react-query';
import { GetServerSidePropsContext } from 'next';
import AdminLayout from '@/layouts/Admin';
import { auth } from '@/auth/server';
import API from '@/services';

export default function AdminEndpoints({ user }: AuthenticatedPageProps) {
	const { data: growth, isLoading } = useQuery({
		queryKey: ['adminEndpointGrowth'],
		queryFn: async ({ signal }) => {
			const [years, months, days, hours] = await Promise.all([
				API.ADMIN.getAdminHistoryGrowth('Yearly', signal),
				API.ADMIN.getAdminHistoryGrowth('Monthly', signal),
				API.ADMIN.getAdminHistoryGrowth('Daily', signal),
				API.ADMIN.getAdminHistoryGrowth('Hourly', signal),
			]);
			return { years: years.data, months: months.data, days: days.data, hours: hours.data };
		},
		refetchOnWindowFocus: false,
	});

	console.log('growth', growth);
	const currentYear = growth?.years[new Date().getFullYear()] ?? 0;
	const currentMonth = growth?.months[new Date().getMonth() + 1] ?? 0;
	const last7Days = growth?.days[new Date().getDate()] ?? 0;

	const todayKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
	const today = growth?.days[todayKey] ?? 0;

	return (
		<AdminLayout user={user} tabName="Admin Endpoint Dashboard">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
				<h1 className="text-2xl font-semibold text-gray-900">
					Admin Endpoints Dashboard
				</h1>
			</div>
			<Row>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="This year" text={currentYear} icon={faCalendar} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="This month" text={currentMonth} icon={faCalendarWeek} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Last 7 days" text={last7Days} icon={faCalendarDays} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title="Today" text={today} icon={faClock} isLoading={isLoading} />
				</Col>
			</Row>
			<Row>
				<Col xl={6} lg={12}>
					<EndpointListCard />
				</Col>
				<Col xl={6} lg={12}>
					<HistoryListCard />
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
				destination: '/settings',
				permanent: false,
			},
		};
	}

	return { props: { user: sanitiseObject(data.user) } };
}