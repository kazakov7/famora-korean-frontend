import type { NextPage } from 'next';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Accordion, AccordionDetails, AccordionSummary, Box, Stack, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const HelpPage: NextPage = () => {
	const { t } = useTranslation('common');

	const faqs = [
		{ q: t('faq1'), a: t('faq1a') },
		{ q: t('faq2'), a: t('faq2a') },
		{ q: t('faq3'), a: t('rankHelp') },
		{ q: t('faq4'), a: t('faq4a') },
	];

	return (
		<Stack className={'catalog-page'}>
			<Stack className={'container'}>
				<Box component={'div'} className={'glass-card'} sx={{ p: 3 }}>
					{faqs.map((item, idx) => (
						<Accordion
							key={idx}
							defaultExpanded={idx === 0}
							elevation={0}
							sx={{ background: 'transparent', '&:before': { display: 'none' } }}
						>
							<AccordionSummary expandIcon={<ExpandMoreIcon />}>
								<Typography fontWeight={700}>{item.q}</Typography>
							</AccordionSummary>
							<AccordionDetails>
								<Typography color="text.secondary">{item.a}</Typography>
							</AccordionDetails>
						</Accordion>
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(HelpPage);
