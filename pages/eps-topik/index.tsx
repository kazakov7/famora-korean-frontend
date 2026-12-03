import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import CatalogBoard from '../../libs/components/exam/CatalogBoard';
import { ExamKind } from '../../libs/enums/exam.enum';

export const getStaticProps = async ({ locale }: { locale?: string }) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const EpsTopikPage: NextPage = () => {
	return <CatalogBoard initialMenuSlug="eps-topik" fixedKind={ExamKind.MOCK} showSubmenus={false} />;
};

export default withLayoutBasic(EpsTopikPage);
