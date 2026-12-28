import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Card, Table } from '@egglord-discord-bot/components';
import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { getStatusColour } from '@/utils/functions';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import API from '@/services';

export default function ListEndpointUserCards() {
	const [page, setPage] = useState(0);

	const { data, isLoading, error } = useQuery({
		queryKey:['listEndpoints', page],
		queryFn: async ({ signal }) => {
			return API.SESSION.getHistory(signal, page);
		},
	});

	return (
		<Card>
			<Card.Header>
				<Card.Title>Endpoint usage history <span className="font-normal text-slate-500">({data?.total})</span></Card.Title>
			</Card.Header>
			<Card.Body>
				<Table>
					<Table.HeaderRow>
						<Table.Header>Endpoint</Table.Header>
						<Table.Header>Accessed on</Table.Header>
						<Table.Header>Status</Table.Header>
					</Table.HeaderRow>
					<Table.DataBody isLoading={isLoading} error={error} isEmpty={!data || data.history.length === 0} colSpan={4} emptyMessage="No endpoints recorded.">
						{data?.history.map((item) => (
							<Table.Row key={item.id}>
								<Table.Cell>{item.endpointPath}</Table.Cell>
								<Table.Cell>{new Date(item.createdAt).toLocaleString('en-GB', { timeZone: 'UTC' })}</Table.Cell>
								<Table.Cell className="text-center">
									<FontAwesomeIcon icon={faCircle} style={{ color: getStatusColour(item.statusCode) }} />
								</Table.Cell>
							</Table.Row>
						))
						}
					</Table.DataBody>
				</Table>
				<Table.PaginationFooter isLoading={isLoading} total={data?.total} page={page} setPage={setPage} />
			</Card.Body>
		</Card>
	);
}