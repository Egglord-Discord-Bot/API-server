import { faCog, faFileAlt, faHistory, faLink, faTachometerAlt, faUsers } from '@fortawesome/free-solid-svg-icons';
import type { SideBarProps } from '@/types/Components/Navbars';
import { Sidebar } from '@egglord-discord-bot/components';
import { usePathname } from 'next/navigation';

const menuItems = [
	{ name: 'Dashboard', href: '/admin', icon: faTachometerAlt },
	{ name: 'Users', href: '/admin/users', icon: faUsers },
	{ name: 'Endpoints', href: '/admin/endpoints', icon: faFileAlt },
	{ name: 'Reddit', href: '/admin/reddit', icon: faLink },
	{ name: 'System', href: '/admin/system', icon: faCog },
	{ name: 'Audit logs', href: '/admin/logs', icon: faHistory },
];

export default function AdminSideBar({ showSidebar, setShowSidebar }: SideBarProps) {
	const pathname = usePathname();

	return (
		<Sidebar items={menuItems} isActive={(item) => pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))} showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
	);
}