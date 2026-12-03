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

const MockExamPage: NextPage = () => {
	return <CatalogBoard initialMenuSlug="mock-exam" initialSubmenuSlug="topik-i-mock" fixedKind={ExamKind.MOCK} />;
};

export default withLayoutBasic(MockExamPage);
