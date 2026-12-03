import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Pagination, Skeleton, Stack } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { GET_EXAM_CATALOG, GET_NAVIGATION } from '../../../apollo/user/query';
import { PAGE_LIMIT } from '../../config';
import { ExamKind } from '../../enums/exam.enum';
import type { Page } from '../../types/common';
import type { Menu } from '../../types/catalog/menu';
import type { ExamOverview } from '../../types/exam/exam';
import ExamCard from '../common/ExamCard';

interface CatalogBoardProps {
	initialMenuSlug?: string;
	initialSubmenuSlug?: string;
	fixedKind?: ExamKind;
	showSubmenus?: boolean;
}

const CatalogBoard = ({ initialMenuSlug, initialSubmenuSlug, fixedKind, showSubmenus = true }: CatalogBoardProps) => {
	const { t } = useTranslation('common');
	const defaultSlug = initialSubmenuSlug ?? initialMenuSlug;
	const [selectedSlug, setSelectedSlug] = useState<string | undefined>(defaultSlug);
	const [selectedKind, setSelectedKind] = useState<ExamKind | undefined>(fixedKind);
	const [searchText, setSearchText] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [page, setPage] = useState(1);

	/** LIFECYCLES **/
	useEffect(() => {
		setSelectedSlug(defaultSlug);
		setPage(1);
	}, [defaultSlug]);

	useEffect(() => {
		setSelectedKind(fixedKind);
		setPage(1);
	}, [fixedKind]);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchText.trim());
			setPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [searchText]);

	/** APOLLO REQUESTS **/
	const { data: navData } = useQuery<{ getNavigation: Menu[] }>(GET_NAVIGATION, {
		fetchPolicy: 'cache-first',
	});

	const filter = useMemo(
		() => ({
			menuSlug: selectedSlug || undefined,
			kind: selectedKind || undefined,
			search: debouncedSearch || undefined,
		}),
		[debouncedSearch, selectedKind, selectedSlug],
	);

	const { data, loading, error, refetch } = useQuery<{ getExamCatalog: Page<ExamOverview> }>(GET_EXAM_CATALOG, {
		fetchPolicy: 'cache-and-network',
		variables: {
			page: { offset: (page - 1) * PAGE_LIMIT, limit: PAGE_LIMIT },
			filter,
		},
	});

	const submenus = useMemo(() => {
		const menus = navData?.getNavigation ?? [];
		if (!showSubmenus) return [];
		if (initialMenuSlug) {
			const parent = menus.find((menu) => menu.slug === initialMenuSlug);
			return parent ? menus.filter((menu) => menu.parentId === parent.id) : [];
		}
		return menus.filter((m) => m.parentId === null && m.systemKey !== 'VOCABULARY');
	}, [initialMenuSlug, navData, showSubmenus]);

	const exams = data?.getExamCatalog?.list ?? [];
	const total = data?.getExamCatalog?.total ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

	return (
		<Stack className={'catalog-page'}>
			<Stack className={'container'} direction="column">
				<Box component={'div'} className={'filter-bar'}>
					<div className={'menu-pills'}>
						{!initialSubmenuSlug && (
							<button
								type="button"
								className={selectedSlug === initialMenuSlug ? 'active' : ''}
								aria-pressed={selectedSlug === initialMenuSlug}
								onClick={() => {
									setSelectedSlug(initialMenuSlug);
									setPage(1);
								}}
							>
								{t('allCategories')}
							</button>
						)}
						{submenus.map((menu) => (
							<button
								key={menu.id}
								type="button"
								className={selectedSlug === menu.slug ? 'active' : ''}
								aria-pressed={selectedSlug === menu.slug}
								onClick={() => {
									setSelectedSlug(menu.slug);
									setPage(1);
								}}
							>
								{menu.name}
							</button>
						))}
						{!fixedKind && (
							<>
								<button
									type="button"
									className={selectedKind === ExamKind.OFFICIAL ? 'active' : ''}
									onClick={() => {
										setSelectedKind(selectedKind === ExamKind.OFFICIAL ? undefined : ExamKind.OFFICIAL);
										setPage(1);
									}}
								>
									{t('official')}
								</button>
								<button
									type="button"
									className={selectedKind === ExamKind.MOCK ? 'active' : ''}
									onClick={() => {
										setSelectedKind(selectedKind === ExamKind.MOCK ? undefined : ExamKind.MOCK);
										setPage(1);
									}}
								>
									{t('mock')}
								</button>
							</>
						)}
					</div>

					<div className={'search-controls'}>
						<Box className={'search-field'} sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
							<SearchIcon sx={{ position: 'absolute', left: 14, color: '#51645B', fontSize: 18, pointerEvents: 'none' }} />
							<input
								type="text"
								value={searchText}
								onChange={(e) => setSearchText(e.target.value)}
								placeholder={t('search')}
								aria-label={t('search')}
								style={{ paddingLeft: 40 }}
							/>
						</Box>
					</div>
				</Box>

				{loading && exams.length === 0 ? (
					<Box component={'div'} className={'catalog-grid'}>
						{[1, 2, 3, 4, 5, 6].map((item) => (
							<Skeleton key={item} variant="rounded" height={175} sx={{ borderRadius: '24px' }} />
						))}
					</Box>
				) : error ? (
					<Stack className={'glass-card'} spacing={2} alignItems="center" sx={{ p: 3 }} role="alert">
						<p>{t('error')}</p>
						<button type="button" className={'glass-btn-soft'} onClick={() => void refetch().catch(() => {})}>
							{t('retry')}
						</button>
					</Stack>
				) : exams.length === 0 ? (
					<Box component={'div'} className={'glass-card'} sx={{ p: 5, textAlign: 'center', color: '#51645B' }}>
						{debouncedSearch ? t('noMatches') : t('noExams')}
					</Box>
				) : (
					<Box component={'div'} className={'catalog-grid'}>
						{exams.map((exam) => (
							<ExamCard key={exam.id} exam={exam} />
						))}
					</Box>
				)}

				{!error && totalPages > 1 && (
					<Stack alignItems="center" mt={2}>
						<Pagination
							count={totalPages}
							page={page}
							onChange={(_, val) => setPage(val)}
							color="primary"
							shape="rounded"
						/>
					</Stack>
				)}
			</Stack>
		</Stack>
	);
};

export default CatalogBoard;
