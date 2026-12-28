import ListEndpointUserCards from '@/components/Cards/User/ListEndpointsCard';
import { Card, Col, PieChart, Row } from '@egglord-discord-bot/components';
import { useModal } from '@/components/Hooks/ModalManager';
import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/auth/client';
import MainLayout from '@/layouts/Main';
import API from '@/services';

export default function Settings() {
	const { openModal } = useModal();
	const { data: session } = authClient.useSession();

	const { data } = useQuery({
		queryKey: ['homePageStatistics'],
		queryFn: async ({ signal }) => {
			return API.SESSION.getHistoryGraph(signal);
		},
	});

	return (
		<MainLayout user={session?.user} tabName="Settings">
			<main className="min-h-[84vh] bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
				<div className="mx-auto max-w-330">
					<section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="token-heading">
						<div className="mb-4">
							<h1 id="token-heading" className="text-lg font-semibold text-slate-900">API token</h1>
							<p className="mt-1 text-sm text-slate-500">Your token is only shown when you reset it.</p>
						</div>
						<div>
							<button className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50" type="button" onClick={() => openModal('user.resetAPIKey', {})}>Reset token</button>
						</div>
					</section>
					<Row>
						<Col lg={6}>
							<Card>
								<Card.Header>
									<Card.Title>Endpoint usage</Card.Title>
								</Card.Header>
								<Card.Body>
									<PieChart data={data?.data} />
								</Card.Body>
							</Card>
						</Col>
						<Col lg={6}>
							<ListEndpointUserCards />
						</Col>
					</Row>
				</div>
			</main>
		</MainLayout>
	);
}
