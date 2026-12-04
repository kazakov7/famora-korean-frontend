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

const TopikTwoPage: NextPage = () => {
	return <CatalogBoard initialMenuSlug="topik" initialSubmenuSlug="topik-2" fixedKind={ExamKind.OFFICIAL} />;
};

export default withLayoutBasic(TopikTwoPage);
