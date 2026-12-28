import { HistoricalChart } from '@egglord-discord-bot/components';
import { useQuery } from '@tanstack/react-query';
import { timeInterval } from '@/types';
import { useState } from 'react';
import API from '@/services';

export default function TotalAPIUsageChart() {
	const [interval, setInterval] = useState<timeInterval>('Monthly');

	const { data, isLoading, error } = useQuery({
		queryKey: ['AdminTotalAPIUsageChart', interval],
		queryFn: async ({ signal }) => {
			return API.ADMIN.getAdminHistoryGrowth(interval, signal);
		},
	});

	return (
		<HistoricalChart data={data?.data} title='Requests over time' isLoading={isLoading} error={error} interval={interval} setInterval={setInterval} />
	);
}