import { Button, CollapsibleCard } from '@egglord-discord-bot/components';
import { faDownload, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import { formatBytes } from '@/utils/functions';
import API from '@/services';

export default function ManageBackupsCard() {
	const { data, refetch } = useQuery({
		queryKey: ['adminBackups'],
		queryFn: ({ signal }) => API.ADMIN.getBackups(signal),
	});

	async function createDatabaseBackup() {
		try {
			await API.ADMIN.createBackup();
			await refetch();
		} catch (err) {
			console.log(err);
		}
	}

	async function deleteBackup(name: string) {
		try {
			await API.ADMIN.deleteBackup(name);
			await refetch();
		} catch (err) {
			console.log(err);
		}
	}

	async function downloadBackup(name: string) {
		// TODO
		console.log(name);
	}

	return (
		<CollapsibleCard defaultOpenId="MDB_1">
			<CollapsibleCard.Header id="MDB_1">
        Manage Database Backups
			</CollapsibleCard.Header>
			<CollapsibleCard.Body id="MDB_1">
				<div className="space-y-3">
					{data?.backups.map(backup => (
						<div key={backup.name} className="flex flex-col gap-3 rounded-md border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
							<div className="min-w-0">
								<p className="break-all font-medium text-gray-900">{backup.name}</p>
								<p className="mt-1 text-sm text-gray-500">
									{formatBytes(backup.size)} <span aria-hidden="true">&middot;</span> {new Date(backup.creationDate).toLocaleString()}
								</p>
							</div>
							<div className="flex shrink-0 items-center gap-2">
								<button type="button" aria-label={`Delete ${backup.name}`} title="Delete backup" onClick={() => deleteBackup(backup.name)} className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
									<FontAwesomeIcon icon={faTrash} />
								</button>
								<button type="button" aria-label={`Download ${backup.name}`} title="Download backup" onClick={() => downloadBackup(backup.name)} className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
									<FontAwesomeIcon icon={faDownload} />
								</button>
							</div>
						</div>
					))}
					{data?.backups.length === 0 && (
						<p className="rounded-md border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">No database backups yet.</p>
					)}
				</div>
				<div className="mt-4">
					<Button variant="primary" onClick={createDatabaseBackup}>
						Backup database
					</Button>
				</div>
			</CollapsibleCard.Body>
		</CollapsibleCard>
	);
}