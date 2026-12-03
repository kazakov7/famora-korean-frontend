import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminMediaManager from '../../../libs/components/admin/AdminMediaManager';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const AdminMediaPage: NextPage = () => {
	return <AdminMediaManager />;
};

export default withAdminLayout(AdminMediaPage);
