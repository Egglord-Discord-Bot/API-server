import type { MainLayoutProps } from '@/types/Components/Layout';
import HomeNavbar from '@/components/Navbars/HomeNavbar';
import Footer from '@/components/Navbars/Footer';
import Head from 'next/head';

export default function MainLayout({ children, user, tabName }: MainLayoutProps) {
	return (
		<>
			<HomeNavbar user={user} />
			<Head>
				<title>{`${process.env.NEXT_PUBLIC_COMPANY_NAME} - ${tabName}`}</title>
			</Head>
			<div>
				{children}
			</div>
			<Footer />
		</>
	);
}