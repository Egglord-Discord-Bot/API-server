import { CollapsibleCard, Table, SelectField } from '@egglord-discord-bot/components';
import { faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { formatRelativeTime, parseUserAgent } from '@/utils/functions';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { AuditLogEventName } from '@/types/generated/browser';
import { useState } from 'react';
import API from '@/services';
import Link from 'next/link';

interface ListAuditLogsFilterProps {
	eventName: string;
	sortOrder: 'asc' | 'desc';
}

export default function AdminListAuditLogsCard() {
	const [page, setPage] = useState(0);
	const [filters, setFilters] = useState<ListAuditLogsFilterProps>({ eventName: '', sortOrder: 'desc'	});

	const { data, isLoading, error } = useQuery({
		queryKey: ['AdminAuditLogs', page, filters],
		queryFn: async ({ signal }) => {
			const params = new URLSearchParams({ page: `${page}`, ...filters });
			if (filters.eventName == '') params.delete('eventName');

			return API.ADMIN.LOGS.fetchAuditLogs(signal, params);
		},
		...queryOptions,
	});

	return (
		<CollapsibleCard className='mb-4' defaultOpenId='auditLogs'>
			<CollapsibleCard.Header id="auditLogs">
				Audit logs
			</CollapsibleCard.Header>
			<CollapsibleCard.Body id="auditLogs">
				<Table>
					<Table.HeaderRow>
						<Table.Header className="flex items-center">
							<SelectField name="auditlogevents" options={[{ value: '', label: 'Name' }, ...Object.keys(AuditLogEventName).sort((a, b) => a.localeCompare(b)).map(e => ({ value: e, label: e }))]} onChange={(e) => {setFilters({ eventName: e.target.value, sortOrder: 'desc' }); setPage(0);}} />
						</Table.Header>
						<Table.Header>Message</Table.Header>
						<Table.Header>UserId</Table.Header>
						<Table.Header>User Agent</Table.Header>
						<Table.Header>IP</Table.Header>
						<Table.Header>Success ?</Table.Header>
						<Table.Header className='cursor-pointer' onClick={() => setFilters((f) => ({ ...f, sortOrder: f.sortOrder == 'asc' ? 'desc' : 'asc' })) }>
							Created at
							&nbsp;
							<FontAwesomeIcon icon={filters.sortOrder == 'asc' ? faSortUp : faSortDown} />
						</Table.Header>
					</Table.HeaderRow>
					<Table.DataBody isLoading={isLoading} error={error} isEmpty={!data || data.logs.length === 0} colSpan={7} emptyMessage="No audit logs recorded.">
						{data?.logs.map(log => (
							<Table.Row key={log.id}>
								<Table.Cell>{log.eventId}</Table.Cell>
								<Table.Cell className='text-wrap'>{log.message}</Table.Cell>
								<Table.Cell>{log.userId ? (<Link href={`/admin/users/${log.userId}`}>{log.userId}</Link>) : '-'}</Table.Cell>
								<Table.Cell>{log.userAgent ? parseUserAgent(log.userAgent) : '-'}</Table.Cell>
								<Table.Cell>{log.ipAddress ?? '-'}</Table.Cell>
								<Table.Cell>{log.success ? 'Yes' : 'No'}</Table.Cell>
								<Table.Cell>{formatRelativeTime(new Date(log.createdAt))}</Table.Cell>
							</Table.Row>
						))}
					</Table.DataBody>
				</Table>
				<Table.PaginationFooter isLoading={isLoading} total={data?.total} page={page} setPage={setPage} />
			</CollapsibleCard.Body>
		</CollapsibleCard>
	);
}
