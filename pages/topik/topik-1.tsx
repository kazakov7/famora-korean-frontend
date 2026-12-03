import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import CatalogBoard from '../../libs/components/exam/CatalogBoard';
import { ExamKind } from '../../libs/enums/exam.enum';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const TopikOnePage: NextPage = () => {
	return <CatalogBoard initialMenuSlug="topik-1" fixedKind={ExamKind.OFFICIAL} showSubmenus={false} />;
};

export default withLayoutBasic(TopikOnePage);
