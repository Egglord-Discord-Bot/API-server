import { Card } from '@egglord-discord-bot/components';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import API from '@/services';

interface Props {
	userId: string
}

const roleStyles: Record<string, string> = {
	USER: 'bg-slate-100 text-slate-700',
	ADMIN: 'bg-emerald-100 text-emerald-700',
	PREMIUM: 'bg-amber-100 text-amber-700',
	BLOCK: 'bg-red-100 text-red-700',
};

function formatDate(value?: Date | string | null) {
	if (!value) return '—';
	return new Date(value).toLocaleString('en-GB', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
}

function fieldLabel(value: boolean | string | number | null | undefined) {
	if (typeof value === 'boolean') return value ? 'Yes' : 'No';
	if (value == null || value === '') return '—';
	return value;
}

export default function AdminUserCard({ userId }: Props) {
	const { data, isLoading, error } = useQuery({
		queryKey: ['adminUser', userId],
		queryFn: ({ signal }) => API.ADMIN.getUserById(signal, userId),
	});

	const user = data?.user;
	const role = user?.role ?? 'USER';
	const roleClassName = roleStyles[role as keyof typeof roleStyles] ?? roleStyles['USER'];

	return (
		<Card>
			<Card.Header className="items-center gap-3">
				<div className="flex min-w-0 items-center gap-3">
					<div className="relative h-12 w-12 overflow-hidden rounded-full border border-gray-200 bg-gray-100">
						<Image
							src={user?.image ?? '/images/default-avatar.png'}
							alt={user?.name ?? 'User avatar'}
							fill
							sizes="48px"
							className="object-cover"
						/>
					</div>
					<div className="min-w-0">
						<h3 className="truncate text-lg font-semibold text-gray-900">{user?.name ?? 'Loading user...'}</h3>
						<p className="truncate text-sm text-gray-500">{user?.email ?? 'No email available'}</p>
					</div>
				</div>
				<span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${roleClassName}`}>
					{role}
				</span>
			</Card.Header>
			<Card.Body className="space-y-3">
				{isLoading ? (
					<div className="space-y-2">
						<div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
						<div className="grid gap-2 sm:grid-cols-2">
							{[...Array(4)].map((_, index) => (
								<div key={index} className="h-12 animate-pulse rounded-lg bg-slate-200" />
							))}
						</div>
					</div>
				) : error ? (
					<p className="text-sm text-red-600">Unable to load this user.</p>
				) : user ? (
					<>
						<div className="grid gap-2 sm:grid-cols-2">
							<div className="rounded-lg border border-gray-200 bg-gray-50 p-2.5">
								<p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">User ID</p>
								<p className="mt-1 break-all text-sm text-gray-900">{fieldLabel(user.id)}</p>
							</div>
							<div className="rounded-lg border border-gray-200 bg-gray-50 p-2.5">
								<p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Email verified</p>
								<p className="mt-1 text-sm text-gray-900">{fieldLabel(user.emailVerified)}</p>
							</div>
							<div className="rounded-lg border border-gray-200 bg-gray-50 p-2.5">
								<p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Joined</p>
								<p className="mt-1 text-sm text-gray-900">{formatDate(user.createdAt)}</p>
							</div>
							<div className="rounded-lg border border-gray-200 bg-gray-50 p-2.5">
								<p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Last updated</p>
								<p className="mt-1 text-sm text-gray-900">{formatDate(user.updatedAt)}</p>
							</div>
							<div className="rounded-lg border border-gray-200 bg-gray-50 p-2.5">
								<p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Role</p>
								<p className="mt-1 text-sm text-gray-900">{fieldLabel(user.role)}</p>
							</div>
							<div className="rounded-lg border border-gray-200 bg-gray-50 p-2.5">
								<p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Request count</p>
								<p className="mt-1 text-sm text-gray-900">{user._count?.history ?? 0}</p>
							</div>
						</div>

						<div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
							<h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">Profile details</h4>
							<dl className="mt-2 space-y-2 text-sm text-gray-700">
								<div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-1.5">
									<dt className="font-medium text-gray-500">Name</dt>
									<dd className="text-right text-gray-900">{fieldLabel(user.name)}</dd>
								</div>
								<div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-1.5">
									<dt className="font-medium text-gray-500">Email</dt>
									<dd className="text-right text-gray-900">{fieldLabel(user.email)}</dd>
								</div>
								<div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-1.5">
									<dt className="font-medium text-gray-500">Avatar</dt>
									<dd className="text-right text-gray-900">{user.image ? 'Available' : 'Default'}</dd>
								</div>
								<div className="flex items-center justify-between gap-4">
									<dt className="font-medium text-gray-500">History entries</dt>
									<dd className="text-right text-gray-900">{user._count?.history ?? 0}</dd>
								</div>
							</dl>
						</div>
					</>
				) : (
					<p className="text-sm text-gray-500">No user found.</p>
				)}
			</Card.Body>
		</Card>
	);
}