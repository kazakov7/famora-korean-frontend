import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminExamsList from '../../../libs/components/admin/AdminExamsList';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const AdminExamsPage: NextPage = () => {
	return <AdminExamsList />;
};

export default withAdminLayout(AdminExamsPage);
