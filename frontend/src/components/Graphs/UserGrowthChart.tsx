import { HistoricalChart } from '@egglord-discord-bot/components';
import { useQuery } from '@tanstack/react-query';
import { timeInterval } from '@/types';
import { useState } from 'react';
import API from '@/services';

export default function UserGrowthChart() {
	const [interval, setInterval] = useState<timeInterval>('Monthly');

	const { data, error, isLoading } = useQuery({
		queryKey: ['adminUserGrowth', interval],
		queryFn: ({ signal }) => API.ADMIN.getAdminUserGrowth(interval, signal),
	});

	return (
		<HistoricalChart data={data?.data} title="User Growth" error={error} isLoading={isLoading} interval={interval} setInterval={setInterval} />
	);
}