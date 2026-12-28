import AdminUserCard from '@/components/Cards/Admin/UserCard';
import { Col, Row } from '@egglord-discord-bot/components';
import { AuthenticatedPageProps } from '@/types/pages';
import { fromNodeHeaders } from 'better-auth/node';
import { sanitiseObject } from '@/utils/functions';
import { GetServerSidePropsContext } from 'next';
import { HistoryListCard } from '@/components';
import { notFound } from 'next/navigation';
import AdminLayout from '@/layouts/Admin';
import { auth } from '@/auth/server';

interface Props extends AuthenticatedPageProps {
	userId: string
}

export default function AdminUsers({ userId, user }: Props) {
	return (
		<AdminLayout user={user} tabName="Admin Users Dashboard">
			<Row>
				<Col lg={6}>
					<AdminUserCard userId={userId} />
				</Col>
				<Col lg={6}>
					<HistoryListCard userId={userId} />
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

	const userId = context.params?.['id'];
	if (typeof userId !== 'string') return notFound();
	return { props: { userId, user: sanitiseObject(data.user) } };
}