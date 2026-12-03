import type { NextPage } from 'next';
import { Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import useDeviceDetect from '../libs/hooks/useDeviceDetect';
import withLayoutMain from '../libs/components/layout/LayoutHome';
import ToolRibbon from '../libs/components/homepage/ToolRibbon';
import CategoryTracks from '../libs/components/homepage/CategoryTracks';
import DailyPracticeBanner from '../libs/components/homepage/DailyPracticeBanner';
import FeaturedExams from '../libs/components/homepage/FeaturedExams';
import VocabularyCollections from '../libs/components/homepage/VocabularyCollections';
import TopLearners from '../libs/components/homepage/TopLearners';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const Home: NextPage = () => {
	const device = useDeviceDetect();

	if (device === 'mobile') {
		return (
			<Stack className={'mobile-page'}>
				<ToolRibbon />
				<CategoryTracks />
				<DailyPracticeBanner />
				<FeaturedExams />
				<VocabularyCollections />
				<TopLearners />
			</Stack>
		);
	}

	return (
		<Stack className={'home-page'}>
			<ToolRibbon />
			<CategoryTracks />
			<DailyPracticeBanner />
			<FeaturedExams />
			<VocabularyCollections />
			<TopLearners />
		</Stack>
	);
};

export default withLayoutMain(Home);
