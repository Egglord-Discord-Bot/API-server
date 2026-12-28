import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SelectField, Card } from '@egglord-discord-bot/components';
import { useQuery } from '@tanstack/react-query';
import type { timeInterval } from '@/types';
import { useMemo, useState } from 'react';
import API from '@/services';

type AuditKeys = 'user' | 'system' | 'session';

export default function AuditLogActivityChart() {
	const [trafficGrowthInterval, setTrafficGrowthInterval] = useState<timeInterval>('Daily');

	const { data, isLoading, error } = useQuery({
		queryKey: ['auditLogActivity', trafficGrowthInterval],
		queryFn: async ({ signal }) => {
			const params = new URLSearchParams({ interval: trafficGrowthInterval });
			return API.ADMIN.LOGS.fetchAuditLogActivity(signal, params);
		},
	});

	// Config stays the same
	const config: { key: AuditKeys; label: string; color: string }[] = [
		{ key: 'user', label: 'User Events', color: '#3b82f6' },
		{ key: 'system', label: 'System Events', color: '#f59e0b' },
		{ key: 'session', label: 'Session Events', color: '#8b5cf6' },
	];

	// Transform data
	const chartData = useMemo(() => {
		if (!data) return [];

		return Object.entries(data)
			.sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
			.map(([date, value]) => {
				const row: any = { date };

				config.forEach(({ key }) => {
					row[key] = (value as Partial<Record<AuditKeys, number>>)[key] ?? 0;
				});

				return row;
			});
	}, [data]);

	// Date formatting
	const formatDate = (dateStr: string) => {
		const date = new Date(trafficGrowthInterval === 'Monthly' ? `${dateStr}-01` : dateStr);
		if (isNaN(date.getTime())) return dateStr;

		switch (trafficGrowthInterval) {
			case 'Hourly':
				return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
			case 'Daily':
				return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
			case 'Monthly':
				return date.toLocaleDateString('en-GB', {	month: 'short',	year: '2-digit'	});
			default:
				return date.toLocaleDateString('en-GB', { year: 'numeric' });
		}
	};

	return (
		<Card className="mb-4 bg-white border border-gray-200 rounded-lg shadow-sm">
			<Card.Header>
				<div className="flex items-center justify-between w-full">
					<h3 className="text-lg font-semibold text-gray-900">
						Audit Log Activity Over Time
					</h3>
					<SelectField name="trafficGrowthInterval" options={[{ value: 'yearly', label: 'Yearly' }, { value: 'monthly', label: 'Monthly' }, { value: 'daily', label: 'Daily' }]} onChange={(e) => setTrafficGrowthInterval(e.target.value as timeInterval)} />
				</div>
			</Card.Header>

			<Card.Body>
				{isLoading ? (
					<div className="h-[400px] w-full animate-pulse bg-gray-200 rounded-md" />
				) : error ? (
					<div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
						{error.message}
					</div>
				) : (
					<div className="h-[400px] w-full">
						<ResponsiveContainer>
							<LineChart data={chartData}>
								<CartesianGrid strokeDasharray="3 3" />

								<XAxis
									dataKey="date"
									tickFormatter={formatDate}
									minTickGap={20}
								/>

								<YAxis />

								<Tooltip
									labelFormatter={(value) =>
										formatDate(value as string)
									}
								/>

								<Legend />

								{/* 🔥 Dynamic lines */}
								{config.map(({ key, label, color }) => (
									<Line
										key={key}
										type="monotone"
										dataKey={key}
										name={label}
										stroke={color}
										strokeWidth={2}
										dot={false}
									/>
								))}
							</LineChart>
						</ResponsiveContainer>
					</div>
				)}
			</Card.Body>
		</Card>
	);
}