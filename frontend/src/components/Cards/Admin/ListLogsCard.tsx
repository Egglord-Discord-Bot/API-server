import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import API from '@/services';

export default function ListLogCard() {
	const [activeLog, setActiveLog] = useState<string>('');
	const [activeType, setActiveType] = useState('ALL');
	const { data: logsData } = useQuery({
		queryKey: ['adminLogs'],
		queryFn: ({ signal }) => API.fetch<{ logs: string[] }>('/api/admin/logs/files', { signal }),
	});
	const { data: fileData } = useQuery({
		queryKey: ['adminLogFile', activeLog],
		queryFn: ({ signal }) => API.fetch<{ logs: string[] }>(`/api/admin/logs/files/${encodeURIComponent(activeLog)}`, { signal }),
		enabled: activeLog.length > 0,
	});
	const logFiles = logsData?.logs ?? [];
	const lines = fileData?.logs.slice().reverse() ?? [''];
	const logContent = activeType === 'ALL' ? lines : lines.filter(line => line.substring(13).startsWith(activeType));

	// Format log files so latest is top
	const logFileNames = [...logFiles].sort((a, b) => {
		const extractNameA = a.match(/[0-9]{4}.[0-9]{2}.[0-9]{2}/g)?.[0];
		const extractNameB = b.match(/[0-9]{4}.[0-9]{2}.[0-9]{2}/g)?.[0];
		return new Date(extractNameB ?? '').getTime() - new Date(extractNameA ?? '').getTime();
	});

	// Update the log file content, so admin can check content of logs
	function updateLogFileContent(name: string) {
		setActiveLog(name);
		setActiveType('ALL');
	}

	function deleteLogFile(name: string) {
		void name;
	}

	// Update log file content type (INFO, DEBUG etc)
	function updateViewContentType(value: string) {
		setActiveType(value);
	}

	return (
		<section className="flex h-[calc(100vh-12rem)] min-h-96 max-h-208 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
			<header className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="min-w-0">
					<h2 className="text-base font-semibold text-gray-900">Log content</h2>
					<p className="mt-1 truncate text-sm text-gray-500">{activeLog || 'Select a log file to view its contents'}</p>
				</div>
				<div className="flex items-center gap-2">
					<label className="text-sm font-medium text-gray-600" htmlFor="log-type">Log type</label>
					<select className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" id="log-type" value={activeType} onChange={e => updateViewContentType(e.target.value)}>
						<option value="ALL">All</option>
						<option value="DEBUG">Debug</option>
						<option value="INFO">Info</option>
						<option value="WARN">Warn</option>
						<option value="ERROR">Error</option>
						<option value="FATAL">Fatal</option>
					</select>
				</div>
			</header>
			<div className="flex min-h-0 flex-1 flex-col md:flex-row">
				<nav aria-label="Log files" className="max-h-44 shrink-0 overflow-y-auto border-b border-gray-200 md:max-h-none md:w-72 md:border-b-0 md:border-r">
					<div className="border-b border-gray-100 px-4 py-3 text-xs font-semibold uppercase text-gray-500">Log files ({logFileNames.length})</div>
					<div className="p-2">
						{logFileNames.map(name => (
							<div className="relative mb-1" key={name}>
								<button aria-current={activeLog === name ? 'page' : undefined} className={`w-full truncate rounded-md py-2 pl-3 pr-10 text-left text-sm transition-colors ${activeLog === name ? 'bg-blue-50 font-medium text-blue-700' : 'text-gray-700 hover:bg-gray-50'}`} onClick={() => updateLogFileContent(name)} title={name}>
									{name}
								</button>
								<button aria-label={`Delete log file ${name}`} className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-400 transition-colors hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-200" onClick={() => deleteLogFile(name)} title={`Delete ${name}`} type="button">
									<FontAwesomeIcon icon={faTrash} />
								</button>
							</div>
						))}
						{logFileNames.length === 0 && <p className="px-3 py-2 text-sm text-gray-500">No log files found</p>}
					</div>
				</nav>
				<div aria-live="polite" className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-gray-50 p-4">
					{activeLog ? (
						<div className="space-y-1 font-mono text-xs leading-5 text-gray-800">
							{logContent.map((line, index) => (
								<div className="whitespace-pre-wrap wrap-break-word" key={`${index}-${line}`}>{line}</div>
							))}
							{logContent.length === 0 && <p className="font-sans text-sm text-gray-500">No entries match this log type.</p>}
						</div>
					) : (
						<p className="text-sm text-gray-500">Choose a log file from the list.</p>
					)}
				</div>
			</div>
		</section>
	);
}