import { faMicrochip, faNetworkWired, faServer } from '@fortawesome/free-solid-svg-icons';
import { Col, InfoPill, InfoPillProgress, Row } from '@egglord-discord-bot/components';
import ManageBackupsCard from '@/components/Cards/Admin/ManageBackupsCard';
import { formatBytes, sanitiseObject } from '@/utils/functions';
import { AuthenticatedPageProps } from '@/types/pages';
import { fromNodeHeaders } from 'better-auth/node';
import { useQuery } from '@tanstack/react-query';
import { GetServerSidePropsContext } from 'next';
import AdminLayout from '@/layouts/Admin';
import { auth } from '@/auth/server';
import API from '@/services';

export default function AdminSystem({ user }: AuthenticatedPageProps) {
	const { data, isLoading } = useQuery({
		queryKey: ['adminSystem'],
		queryFn: ({ signal }) => {
			return API.ADMIN.getAdminSystem(signal);
		},
	});

	return (
		<AdminLayout user={user} tabName="Admin System Dashboard">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
				<h1 className="text-2xl font-semibold text-gray-900">
					Admin System Dashboard
				</h1>
			</div>
			<Row>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title={'CPU Usage'} text={`${data?.cpu.usage.toFixed(2)}%`} icon={faMicrochip} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPillProgress title={'RAM usage'} text={`${formatBytes(data?.memory.using)}/${formatBytes(data?.memory.total)}`} icon={faServer} max={data?.memory.total ?? 0} current={data?.memory.using ?? 0} isLoading={isLoading}/>
				</Col>
				<Col xl={3} md={6} className="mb-4">
					<InfoPill title={'Network'} text={formatBytes(0)} icon={faNetworkWired} isLoading={isLoading} />
				</Col>
				<Col xl={3} md={6} className="mb-4">
				</Col>
			</Row>
			<Row>
				<Col lg={6}>
					<ManageBackupsCard />
				</Col>
				<Col lg={6}></Col>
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