import React, { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded';
import { GET_NAVIGATION } from '../../../apollo/user/query';
import type { Menu } from '../../types/catalog/menu';
import { GlassTiltCard, MotionReveal } from '../common/GlassMotion';

const VocabularyCollections = () => {
	const { t } = useTranslation('common');
	const { data } = useQuery<{ getNavigation: Menu[] }>(GET_NAVIGATION, {
		fetchPolicy: 'cache-and-network',
	});

	const collections = useMemo(() => {
		const menus = data?.getNavigation ?? [];
		const rootVocab = menus.find((item) => item.systemKey === 'VOCABULARY' || item.slug === 'vocabulary');
		if (!rootVocab) return [];
		const levelOne = menus.filter((item) => item.parentId === rootVocab.id);
		const cards: { id: string; title: string; slugPath: string; badge: string }[] = [];
		for (const item of levelOne) {
			const children = menus.filter((child) => child.parentId === item.id);
			if (children.length > 0) {
				for (const child of children) {
					cards.push({
						id: child.id,
						title: `${item.name} · ${child.name}`,
						slugPath: `/vocabulary/${item.slug}/${child.slug}`,
						badge: child.name.slice(0, 2),
					});
				}
			} else {
				cards.push({
					id: item.id,
					title: item.name,
					slugPath: `/vocabulary/${item.slug}`,
					badge: '어휘',
				});
			}
		}
		return cards.slice(0, 4);
	}, [data]);

	if (collections.length === 0) return null;

	return (
		<Stack className={'vocab-collections-section'}>
			<Stack className={'container'} direction="column">
				<MotionReveal>
					<Box component={'div'} className={'section-head'}>
						<div>
							<h2>{t('vocabCollectionsTitle')}</h2>
							<p>{t('vocabCollectionsBody')}</p>
						</div>
						<Link href={'/vocabulary'}>
							<button type="button" className={'glass-btn-soft'}>
								{t('viewAll')}
							</button>
						</Link>
					</Box>
				</MotionReveal>

				<Box component={'div'} className={'vocab-grid'}>
					{collections.map((item, idx) => (
						<MotionReveal key={item.id} delay={idx * 0.08}>
							<Link href={item.slugPath}>
								<GlassTiltCard intensity={6}>
									<Box component={'article'} className={'vocab-card'}>
										<Stack direction="row" justifyContent="space-between" alignItems="center">
											<div className={'vocab-icon'}>{item.badge}</div>
											<NorthEastRoundedIcon sx={{ fontSize: 18, color: '#51645B' }} />
										</Stack>
										<div>
											<strong>{item.title}</strong>
											<div style={{ marginTop: 4 }}>
												<span>{t('vocabularyLibrary')}</span>
											</div>
										</div>
									</Box>
								</GlassTiltCard>
							</Link>
						</MotionReveal>
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default VocabularyCollections;
