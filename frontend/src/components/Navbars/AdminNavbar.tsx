import type { AuthNavbarProps } from '@/types/Components/Navbars';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faX } from '@fortawesome/free-solid-svg-icons';
import TopNavbarUserMenu from '@/components/UI/Navbar/Topbar';

export default function AdminNavBar({ user, showSidebar, setShowSidebar }: AuthNavbarProps) {
	return (
		<header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl h-15">
			<div className="mx-auto flex items-center justify-between px-4 py-2 sm:px-6">
				<div className="flex items-center gap-4">
					<button className="p-2 rounded-lg hover:bg-gray-100 transition border border-gray-200 h-9.25 flex items-center justify-center" onClick={() => setShowSidebar(!showSidebar)}>
    				<FontAwesomeIcon icon={showSidebar ? faX : faBars} className="text-gray-600" />
					</button>
				</div>
				<TopNavbarUserMenu user={user} />
			</div>
		</header>
	);
}