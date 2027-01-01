import { faArrowDown, faArrowUp, faCheck, faPenToSquare, faSearch, faSort, faX } from '@fortawesome/free-solid-svg-icons';
import type { SortOrder } from '@/types/generated/internal/prismaNamespace';
import { CollapsibleCard, Table } from '@egglord-discord-bot/components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useModal } from '@/components/Hooks/ModalManager';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '@/components/Hooks';
import { useState } from 'react';
import API from '@/services';

export default function EndpointListCard() {
	const { openModal } = useModal();
	const [page, setPage] = useState(0);
	const [query, setQuery] = useState('');
	const [filter, setFilter] = useState<{ sortType: 'name' | 'requests'; sortOrder: SortOrder }>({ sortType: 'name', sortOrder: 'desc' });
	const debouncedQuery = useDebounce(query, 300);

	const { data, error, isLoading, refetch } = useQuery({
		queryKey: ['adminListEndpoints', debouncedQuery, filter],
		queryFn: ({ signal }) => {
			const params = new URLSearchParams({ includeHistory: 'true', ...filter });
			if (debouncedQuery) params.append('search', debouncedQuery);
			return API.ADMIN.getAdminEndpoints(signal, params);
		},
	});

	return (
		<CollapsibleCard defaultOpenId="Total_endpoints">
			<CollapsibleCard.Header id="Total_endpoints" >
				Total endpoints ({data?.endpoints.length}):
			</CollapsibleCard.Header>
			<CollapsibleCard.Body id="Total_endpoints">
				<div className="relative mb-4">
					<input type="text" placeholder="Search for endpoint" className="w-64 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" onChange={(e) => setQuery(e.target.value)} />
					<FontAwesomeIcon icon={faSearch} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
				</div>
				<Table>
					<Table.HeaderRow>
						<Table.Header className="items-center justify-between max-w-75 cursor-pointer" onClick={() => setFilter({ sortType: 'name', sortOrder: filter.sortType === 'name' && filter.sortOrder === 'asc' ? 'desc' : 'asc' })}>
							Name
							<FontAwesomeIcon icon={filter.sortType === 'name' ? (filter.sortOrder === 'asc' ? faArrowUp : faArrowDown) : faSort} className="ms-1" />
						</Table.Header>
						<Table.Header className="items-center justify-between max-w-75 cursor-pointer" onClick={() => setFilter({ sortType: 'requests', sortOrder: filter.sortType === 'requests' && filter.sortOrder === 'asc' ? 'desc' : 'asc' })}>
							Total Requests
							<FontAwesomeIcon icon={filter.sortType === 'requests' ? (filter.sortOrder === 'asc' ? faArrowUp : faArrowDown) : faSort} className="ms-1" />
						</Table.Header>
						<Table.Header>Blocked?</Table.Header>
						<Table.Header>Edit</Table.Header>
					</Table.HeaderRow>
					<Table.DataBody isLoading={isLoading} error={error} isEmpty={data?.endpoints.length === 0} colSpan={4} emptyMessage="No endpoints found.">
						{data?.endpoints.slice(page * 20, (page * 20) + 20).map((endpoint, index) => (
							<Table.Row key={endpoint.path}>
								<Table.Cell className="text-truncate">{endpoint.path}</Table.Cell>
								<Table.Cell>{endpoint._count?.history}</Table.Cell>
								<Table.Cell>
									<FontAwesomeIcon icon={!endpoint.isBlocked ? faX : faCheck} />
								</Table.Cell>
								<Table.Cell>
									<span className="relative inline-flex group">
										<span className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 px-3 py-1.5 rounded-md bg-gray-900 text-white text-xs whitespace-nowrap invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50">
											Edit
										</span>
										<button className="btn" onClick={() => openModal('admin.editEndpoint', { endpoint, refetch })}>
											<FontAwesomeIcon icon={faPenToSquare} />
										</button>
									</span>
								</Table.Cell>
							</Table.Row>
						))}
					</Table.DataBody>
				</Table>
				<Table.PaginationFooter page={page} setPage={setPage} total={data?.endpoints.length} isLoading={isLoading} />
			</CollapsibleCard.Body>
		</CollapsibleCard>
	);
}
