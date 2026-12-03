import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminMenusManager from '../../../libs/components/admin/AdminMenusManager';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const AdminMenusPage: NextPage = () => {
	return <AdminMenusManager />;
};

export default withAdminLayout(AdminMenusPage);
