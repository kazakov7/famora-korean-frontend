import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Skeleton, Stack } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { GET_EXAM_CATALOG, GET_NAVIGATION } from '../../../apollo/user/query';
import { ExamKind } from '../../enums/exam.enum';
import type { Page } from '../../types/common';
import type { Menu } from '../../types/catalog/menu';
import type { ExamOverview } from '../../types/exam/exam';

interface VocabularyBrowserProps {
	activePathSegments?: string[];
}

const VocabularyBrowser = ({ activePathSegments = [] }: VocabularyBrowserProps) => {
	const { t } = useTranslation('common');
	const initialLeaf = activePathSegments[activePathSegments.length - 1];
	const [selectedSlug, setSelectedSlug] = useState<string | undefined>(initialLeaf);

	useEffect(() => {
		setSelectedSlug(initialLeaf);
	}, [initialLeaf]);

	/** APOLLO REQUESTS **/
	const { data: navData, loading: navLoading } = useQuery<{ getNavigation: Menu[] }>(GET_NAVIGATION, {
		fetchPolicy: 'cache-and-network',
	});

	const collections = useMemo(() => {
		const menus = navData?.getNavigation ?? [];
		const root = menus.find((m) => m.systemKey === 'VOCABULARY' || m.slug === 'vocabulary');
		if (!root) return [];
		const topChildren = menus.filter((m) => m.parentId === root.id);
		return topChildren.map((parent) => ({
			...parent,
			children: menus.filter((c) => c.parentId === parent.id),
		}));
	}, [navData]);

	const activeMenuSlug = useMemo(() => {
		if (selectedSlug) return selectedSlug;
		const first = collections[0];
		if (!first) return undefined;
		return first.children[0]?.slug ?? first.slug;
	}, [collections, selectedSlug]);

	const { data: unitsData, loading: unitsLoading } = useQuery<{ getExamCatalog: Page<ExamOverview> }>(
		GET_EXAM_CATALOG,
		{
			variables: {
				page: { offset: 0, limit: 100 },
				filter: { kind: ExamKind.VOCABULARY, menuSlug: activeMenuSlug },
			},
			skip: !activeMenuSlug,
			fetchPolicy: 'cache-and-network',
		},
	);

	const units = unitsData?.getExamCatalog?.list ?? [];

	if (navLoading && collections.length === 0) {
		return (
			<Stack className={'vocabulary-page'}>
				<Stack className={'container'}>
					<Skeleton variant="rounded" height={260} sx={{ borderRadius: '26px' }} />
				</Stack>
			</Stack>
		);
	}

	if (collections.length === 0) {
		return (
			<Stack className={'vocabulary-page'}>
				<Stack className={'container'}>
					<Box component={'div'} className={'glass-card'} sx={{ p: 4, textAlign: 'center' }}>
						{t('noVocabularyCollections')}
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'vocabulary-page'}>
			<Stack className={'container'} direction="column">
				<Box component={'div'} className={'collections-grid'}>
					{collections.map((group) => (
						<Box key={group.id} component={'article'} className={'collection-card'}>
							<h3>{group.name}</h3>
							<div className={'unit-links'}>
								{group.children.length > 0 ? (
									group.children.map((child) => (
										<button
											key={child.id}
											type="button"
											className={'unit-pill'}
											style={{
												background:
													activeMenuSlug === child.slug ? 'rgba(21, 91, 66, 0.92)' : undefined,
												color: activeMenuSlug === child.slug ? '#fff' : undefined,
												border: 'none',
											}}
											onClick={() => setSelectedSlug(child.slug)}
										>
											<span>{child.name}</span>
											<ChevronRightIcon fontSize="small" />
										</button>
									))
								) : (
									<button
										type="button"
										className={'unit-pill'}
										style={{
											background:
												activeMenuSlug === group.slug ? 'rgba(21, 91, 66, 0.92)' : undefined,
											color: activeMenuSlug === group.slug ? '#fff' : undefined,
											border: 'none',
										}}
										onClick={() => setSelectedSlug(group.slug)}
									>
										<span>{group.name}</span>
										<ChevronRightIcon fontSize="small" />
									</button>
								)}
							</div>
						</Box>
					))}
				</Box>

				<Box component={'div'} className={'glass-card'} sx={{ p: 3 }}>
					<Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
						<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('vocabularyPageTitle')}</h2>
					</Stack>
					{unitsLoading && units.length === 0 ? (
						<Skeleton variant="rounded" height={140} />
					) : units.length === 0 ? (
						<p style={{ color: '#51645B' }}>{t('noExams')}</p>
					) : (
						<Box
							sx={{
								display: 'grid',
								gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
								gap: 2,
							}}
						>
							{units.map((unit) => (
								<Box
									key={unit.id}
									sx={{
										p: 2.2,
										borderRadius: '20px',
										background: 'rgba(255, 255, 255, 0.64)',
										border: '1px solid rgba(255, 255, 255, 0.9)',
										display: 'flex',
										flexDirection: 'column',
										justifyContent: 'space-between',
										gap: 1.5,
									}}
								>
									<div>
										<strong style={{ fontSize: 16, display: 'block' }}>{unit.title}</strong>
										{unit.description && (
											<span style={{ fontSize: 13, color: '#51645B' }}>{unit.description}</span>
										)}
									</div>
									<Stack direction="row" spacing={1}>
										<Link href={`/vocabulary/unit/${encodeURIComponent(unit.slug)}`} style={{ flex: 1 }}>
											<button
												type="button"
												className={'glass-btn-soft'}
												style={{ width: '100%', height: 38, fontSize: 13 }}
											>
												{t('openUnit')}
											</button>
										</Link>
										<Link href={`/exam/${encodeURIComponent(unit.slug)}`} style={{ flex: 1 }}>
											<button
												type="button"
												className={'glass-btn-primary'}
												style={{ width: '100%', height: 38, fontSize: 13 }}
											>
												{t('vocabularyQuiz')}
											</button>
										</Link>
									</Stack>
								</Box>
							))}
						</Box>
					)}
				</Box>
			</Stack>
		</Stack>
	);
};

export default VocabularyBrowser;
