import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminExamEditor from '../../../libs/components/admin/AdminExamEditor';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const AdminExamDetailPage: NextPage = () => {
	const router = useRouter();
	const id = typeof router.query.id === 'string' ? router.query.id : '';
	const menuId = typeof router.query.menuId === 'string' ? router.query.menuId : undefined;
	return <AdminExamEditor examId={id} sectionId={menuId} />;
};

export default withAdminLayout(AdminExamDetailPage);
