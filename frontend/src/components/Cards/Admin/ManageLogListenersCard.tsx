import { faAdd, faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { Button, Card, Table } from '@egglord-discord-bot/components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useModal } from '@/components/Hooks/ModalManager';
import { useQuery } from '@tanstack/react-query';
import API from '@/services';
import Link from 'next/link';

export default function AdminManageLogListenersCard() {
	const { openModal } = useModal();

	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ['auditLogs'],
		queryFn: async ({ signal }) => API.ADMIN.LOGS.fetchListeners(signal),
	});

	return (
		<Card>
			<Card.Header>
        Audit Log Listeners
				<Button variant='success' onClick={() => openModal('admin.addLogListener', {})}>
					<FontAwesomeIcon icon={faAdd} />
					Listener
				</Button>
			</Card.Header>
			<Card.Body>
				<Table>
					<Table.HeaderRow>
						<Table.Header>Name</Table.Header>
						<Table.Header>User Id</Table.Header>
						<Table.Header>Type</Table.Header>
						<Table.Header className='text-center'>Enabled</Table.Header>
						<Table.Header>Events</Table.Header>
						<Table.Header className='text-center'>Edit</Table.Header>
					</Table.HeaderRow>
					<Table.DataBody isLoading={isLoading} error={error} isEmpty={!data || data.listeners.length === 0} colSpan={6} emptyMessage="No audit log listeners recorded.">
						{data?.listeners.map((listener, index) => (
							<Table.Row key={index}>
								<Table.Cell>{listener.name}</Table.Cell>
								<Table.Cell><Link href={`/admin/users/${listener.adminId}`}>{listener.adminId}</Link></Table.Cell>
								<Table.Cell>{listener.type}</Table.Cell>
								<Table.Cell className='text-center'>{listener.enabled ? 'Yes' : 'No'}</Table.Cell>
								<Table.Cell>{listener.events.map(s => s.eventId.split('_').join(' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())).join(', ')}</Table.Cell>
								<Table.Cell className='text-center'>
									<button className='rounded px-2 py-1 text-blue-600 hover:bg-blue-50 hover:underline' onClick={() => openModal('admin.editLogListener', { listener, refetch })}>
										<FontAwesomeIcon size='lg' icon={faPenToSquare} />
									</button>
								</Table.Cell>
							</Table.Row>
						))}
					</Table.DataBody>
				</Table>
			</Card.Body>
		</Card>
	);
}
