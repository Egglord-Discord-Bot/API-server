import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/auth/client';
import MainLayout from '@/layouts/Main';
import API from '@/services';

export default function NotificationPage() {
	const { data: session, isPending } = authClient.useSession();
	const { data } = useQuery({
		queryKey: ['notifications'],
		queryFn: ({ signal }) => API.SESSION.getNotifications(signal, 0),
	});
	const notifications = data?.notifications ?? [];

	if (isPending) return null;
	return (
		<MainLayout user={session?.user}>
			<div className="container-fluid" style={{ padding:'1%', minHeight: '84vh' }}>
				<div className="d-sm-flex align-items-center justify-content-between mb-4">
					<h1 className="h3 mb-0 text-gray-800">Notifications</h1>
				</div>
				<div className="accordion" id="accordionPanelsStayOpenExample">
					{notifications.map((notifs, index) => (
						<div className="accordion-item" style={{ minWidth:'100%' }} key={notifs.id}>
							<h2 className="accordion-header" id={`panelsStayOpen-heading${index}`}>
								<button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target={`#panelsStayOpen-collapse${index}`} aria-expanded="true" aria-controls={`panelsStayOpen-collapse${index}`}>
									{index}. {notifs.title} ({new Date(notifs.createdAt).toLocaleDateString()})
								</button>
							</h2>
							<div id={`panelsStayOpen-collapse${index}`} className="accordion-collapse collapse show" aria-labelledby={`panelsStayOpen-heading${index}`}>
								<div className="accordion-body">
									{notifs.text}
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		</MainLayout>
	);
}
