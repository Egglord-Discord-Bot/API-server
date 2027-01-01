import { faArrowDown, faArrowUp, faBan, faDollarSign, faSearch, faSort, faUser, faUserCheck } from '@fortawesome/free-solid-svg-icons';
import type { SortOrder } from '@/types/generated/internal/prismaNamespaceBrowser';
import { CollapsibleCard, Table } from '@egglord-discord-bot/components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Image from 'next/image';
import API from '@/services';
import Link from 'next/link';

type SortType = 'joinedAt' | 'requests'
export default function ListUsersCard() {
	const [page, setPage] = useState(0);
	const [filter, setFilter] = useState<{ sortOrder: SortOrder; sortType: SortType; query: string }>({ sortOrder: 'desc', sortType: 'joinedAt', query: '' });

	const { data, isLoading, error } = useQuery({
		queryKey: ['AdminUserList', page, filter],
		queryFn: async ({ signal }) => {
			const params = new URLSearchParams({ page: `${page}`, ...filter });
			if (filter.query == '') params.delete('query');
			return API.ADMIN.getAdminUsers(signal, params);
		},
	});

	return (
		<CollapsibleCard defaultOpenId="UserList">
			<CollapsibleCard.Header id="UserList">
				Users ({data?.total ?? 0})
			</CollapsibleCard.Header>
			<CollapsibleCard.Body id="UserList">
				<div className="relative mb-4">
					<input type="text" placeholder="Search for user" className="w-64 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" onChange={(e) => setFilter((q) => ({ ...q, query: e.target.value }))} />
					<FontAwesomeIcon icon={faSearch} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
				</div>
				<Table>
					<Table.HeaderRow>
						<Table.Header>Name</Table.Header>
						<Table.Header>Joined</Table.Header>
						<Table.Header className='cursor-pointer' onClick={() => setFilter((f) => ({ ...f, sortType: 'requests', sortOrder: filter.sortType === 'requests' && filter.sortOrder === 'asc' ? 'desc' : 'asc' }))}>
							Total Requests
							<FontAwesomeIcon icon={filter.sortType === 'requests' ? (filter.sortOrder === 'asc' ? faArrowUp : faArrowDown) : faSort} className="ms-1" />
						</Table.Header>
						<Table.Header>Role</Table.Header>
					</Table.HeaderRow>
					<Table.DataBody isLoading={isLoading} error={error} isEmpty={data?.users.length === 0} colSpan={5} emptyMessage="No users found.">
						{data?.users.map((u, index) => (
							<Table.Row key={u.id}>
								<Table.Cell>
									<Link href={`/admin/users/${u.id}`} className="flex items-center transition-colors hover:text-blue-600">
										<Image src={u.image ?? '/images/default-avatar.png'} alt="User Avatar" width={32} height={32} className="rounded-full mr-2" />
										{u.name}
									</Link>
								</Table.Cell>
								<Table.Cell>{new Date(u.createdAt).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Table.Cell>
								<Table.Cell>{u._count?.history}</Table.Cell>
								<Table.Cell>
									<span className="relative inline-flex group">
										<span className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 px-3 py-1.5 rounded-md bg-gray-900 text-white text-xs whitespace-nowrap invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50">
											{u.role}
										</span>
										{formatRoleIcon(u.role, index)}
									</span>
								</Table.Cell>
							</Table.Row>
						))}
					</Table.DataBody>
				</Table>
				<Table.PaginationFooter isLoading={isLoading} page={page} total={data?.total} setPage={setPage} />
			</CollapsibleCard.Body>
		</CollapsibleCard>
	);
}

function formatRoleIcon(role: 'USER' | 'ADMIN' | 'BLOCK' | 'PREMIUM', index: number) {
	switch (role) {
		case 'ADMIN':
			return <FontAwesomeIcon icon={faUserCheck} style={{ color: '#198754' }} data-tooltip-id={`${index}_Tooltip`}/>;
		case 'BLOCK':
			return <FontAwesomeIcon icon={faBan} style={{ color: '#dc3545' }} data-tooltip-id={`${index}_Tooltip`} />;
		case 'PREMIUM':
			return <FontAwesomeIcon icon={faDollarSign} style={{ color: '#ffc107' }} data-tooltip-id={`${index}_Tooltip`} />;
		default:
			return <FontAwesomeIcon icon={faUser} data-tooltip-id={`${index}_Tooltip`}/>;
	}
}