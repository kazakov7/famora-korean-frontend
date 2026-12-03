import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import TelegramIcon from '@mui/icons-material/Telegram';
import LanguageIcon from '@mui/icons-material/Language';
import SchoolIcon from '@mui/icons-material/School';
import moment from 'moment';
import useDeviceDetect from '../hooks/useDeviceDetect';

const Footer = () => {
	const device = useDeviceDetect();
	const { t } = useTranslation('common');

	if (device === 'mobile') {
		return (
			<Stack className={'mobile-footer'}>
				<Box component={'div'} className={'mobile-footer-card'}>
					<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} style={{ height: 32, alignSelf: 'flex-start' }} />
					<span>{t('footerTagline')}</span>
					<Stack direction="row" spacing={2} flexWrap="wrap">
						<Link href={'/topik'}>{t('topik')}</Link>
						<Link href={'/mock-exam'}>{t('mock')}</Link>
						<Link href={'/vocabulary'}>{t('vocabularyLibrary')}</Link>
						<Link href={'/help'}>{t('help')}</Link>
					</Stack>
					<span>
						© FAMORA Korean {moment().year()} · {t('allRightsReserved')}
					</span>
				</Box>
			</Stack>
		);
	}

	return (
		<Stack className={'footer-container'}>
			<Stack className={'main'}>
				<Stack className={'left'}>
					<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} className={'logo'} />
					<p className={'tagline'}>{t('footerTagline')}</p>
					<div className={'media-box'}>
						<Link href={'/topik'} aria-label={t('topik')}>
							<SchoolIcon fontSize="small" />
						</Link>
						<Link href={'/vocabulary'} aria-label={t('vocabularyLibrary')}>
							<LanguageIcon fontSize="small" />
						</Link>
						<Link href={'/help'} aria-label={t('help')}>
							<TelegramIcon fontSize="small" />
						</Link>
					</div>
				</Stack>

				<Stack className={'right'}>
					<Box component={'div'} className={'col'}>
						<strong>{t('learningTracks')}</strong>
						<Link href={'/topik/topik-1'}>TOPIK I</Link>
						<Link href={'/topik/topik-2'}>TOPIK II</Link>
						<Link href={'/mock-exam'}>{t('mock')}</Link>
						<Link href={'/catalog'}>{t('allTests')}</Link>
					</Box>
					<Box component={'div'} className={'col'}>
						<strong>{t('resources')}</strong>
						<Link href={'/daily-practice'}>{t('dailyPractice')}</Link>
						<Link href={'/vocabulary'}>{t('vocabularyLibrary')}</Link>
						<Link href={'/leaderboard'}>{t('leaderboard')}</Link>
					</Box>
					<Box component={'div'} className={'col'}>
						<strong>{t('support')}</strong>
						<Link href={'/help'}>{t('help')}</Link>
						<Link href={'/mypage'}>{t('my')}</Link>
						<Link href={'/account/join'}>{t('login')}</Link>
					</Box>
				</Stack>
			</Stack>

			<Stack className={'second'}>
				<span>
					© FAMORA Korean {moment().year()}. {t('allRightsReserved')}
				</span>
				<span>
					{t('privacy')} · {t('terms')} · 한국어교육플랫폼
				</span>
			</Stack>
		</Stack>
	);
};

export default Footer;
