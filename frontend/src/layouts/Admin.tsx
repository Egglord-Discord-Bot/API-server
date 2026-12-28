import type { AdminLayoutProps } from '@/types/Components/Layout';
import { AdminNavbar, AdminSideBar } from '@/components/Navbars';
import { useSidebar } from '@/components/Hooks/SidebarContext';
import Head from 'next/head';

export default function AdminLayout({ children, user, tabName }: AdminLayoutProps) {
	const { showSidebar, setShowSidebar } = useSidebar();

	return (
		<>
			<Head>
				<title>{`${process.env.NEXT_PUBLIC_COMPANY_NAME} - ${tabName}`}</title>
			</Head>
			<div className="flex h-svh overflow-hidden">
				<AdminSideBar showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
				<div className="flex min-h-0 min-w-0 flex-1 flex-col">
					<div className="flex-shrink-0">
						<AdminNavbar user={user} showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
					</div>
					<main className="min-h-0 flex-1 overflow-y-auto bg-gray-50 p-6">
						{children}
					</main>
				</div>
			</div>
		</>
	);
}
