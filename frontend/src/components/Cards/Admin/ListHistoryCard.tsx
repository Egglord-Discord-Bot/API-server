import { CollapsibleCard, Table } from '@egglord-discord-bot/components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { getStatusColour } from '@/utils/functions';
import { useQuery } from '@tanstack/react-query';
import { Tooltip } from 'react-tooltip';
import { useState } from 'react';
import API from '@/services';
import Link from 'next/link';

interface Props {
	userId?: string
}

export default function HistoryListCard({ userId }: Props) {
	const [page, setPage] = useState(0);

	const { data, error, isLoading } = useQuery({
		queryKey: ['adminListHistory', page, userId],
		queryFn: ({ signal }) => {
			const params = new URLSearchParams({ page: `${page}` });
			if (userId) params.append('userId', userId);

			return API.ADMIN.getAdminHistory(signal, params);
		},
	});

	return (
		<CollapsibleCard defaultOpenId="Total_API_Usage">
			<CollapsibleCard.Header id="Total_API_Usage">
				Total API Requests ({data?.total}):
			</CollapsibleCard.Header>
			<CollapsibleCard.Body id="Total_API_Usage">
				<Table>
					<Table.HeaderRow>
						{userId == undefined && <Table.Header>User ID</Table.Header>}
						<Table.Header>Endpoint</Table.Header>
						<Table.Header>Accessed at</Table.Header>
						<Table.Header>Status</Table.Header>
					</Table.HeaderRow>
					<Table.DataBody isLoading={isLoading} error={error} isEmpty={data?.history.length === 0} colSpan={4} emptyMessage="No history found.">
						{data?.history.map(entry => (
							<Table.Row key={entry.id}>
								{userId == undefined &&
								<Table.Cell>
									<Link href={`/admin/users/${entry.userId}`} className="flex items-center transition-colors hover:text-blue-600">
										{entry.userId}
									</Link>
								</Table.Cell>
								}
								<Table.Cell>{entry.endpointPath}</Table.Cell>
								<Table.Cell>{new Date(entry.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })} {new Date(entry.createdAt).toLocaleTimeString('en-GB')}</Table.Cell>
								<Table.Cell className='text-center'>
									<Tooltip place="top" content={`Status ${entry.statusCode}`} id={`history-${entry.id}-status`} />
									<FontAwesomeIcon icon={faCircle} data-tooltip-id={`history-${entry.id}-status`} aria-label={`Status ${entry.statusCode}`} style={{ color: getStatusColour(entry.statusCode) }}/>
								</Table.Cell>
							</Table.Row>
						))}
					</Table.DataBody>
				</Table>
				<Table.PaginationFooter page={page} setPage={setPage} total={data?.total} isLoading={isLoading} />
			</CollapsibleCard.Body>
		</CollapsibleCard>
	);
}
