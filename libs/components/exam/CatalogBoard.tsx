import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Breadcrumbs, Pagination, Skeleton, Stack } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { GET_EXAM_CATALOG, GET_NAVIGATION } from '../../../apollo/user/query';
import { menuPath } from '../../catalog/menu-path';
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
	const router = useRouter();
	const nested = Boolean(initialMenuSlug && showSubmenus);
	const defaultSlug = initialSubmenuSlug ?? initialMenuSlug;
	const [flatSlug, setFlatSlug] = useState<string | undefined>(defaultSlug);
	const [selectedKind, setSelectedKind] = useState<ExamKind | undefined>(fixedKind);
	const [searchText, setSearchText] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [pagination, setPagination] = useState({ slug: defaultSlug, page: 1 });

	/** LIFECYCLES **/
	useEffect(() => {
		setFlatSlug(defaultSlug);
		setPagination({ slug: defaultSlug, page: 1 });
	}, [defaultSlug]);

	useEffect(() => {
		setSelectedKind(fixedKind);
		setPagination({ slug: undefined, page: 1 });
	}, [fixedKind]);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchText.trim());
			setPagination({ slug: undefined, page: 1 });
		}, 300);
		return () => clearTimeout(timer);
	}, [searchText]);

	/** APOLLO REQUESTS **/
	const { data: navData, error: navError, refetch: refetchNavigation } = useQuery<{ getNavigation: Menu[] }>(GET_NAVIGATION, {
		fetchPolicy: nested ? 'cache-and-network' : 'cache-first',
	});
	const menus = useMemo(() => navData?.getNavigation ?? [], [navData]);
	const byId = useMemo(() => new Map(menus.map((menu) => [menu.id, menu])), [menus]);
	const root = menus.find((menu) => menu.slug === initialMenuSlug);
	const requested = router.query.section;
	const defaultMenu = menus.find((menu) => menu.slug === defaultSlug && menu.parentId === root?.id);
	const current = requested === undefined
		? defaultMenu ?? root
		: menus.find((menu) => menu.slug === requested);
	const path = nested ? menuPath(byId, current) : [];
	const validSection = path.length > 0 && path[0].id === root?.id && !navError;
	const selectedSlug = nested ? (validSection ? current?.slug : undefined) : flatSlug;
	const waitingForSection = nested && (!router.isReady || (!navData && !navError));
	const invalidSection = nested && !waitingForSection && !validSection;
	const page = pagination.slug === selectedSlug ? pagination.page : 1;
	const setPage = (next: number) => setPagination({ slug: selectedSlug, page: next });
	const sectionHref = (slug: string) => ({ pathname: `/${initialMenuSlug}`, query: { section: slug } });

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
		skip: waitingForSection || invalidSection,
		variables: {
			page: { offset: (page - 1) * PAGE_LIMIT, limit: PAGE_LIMIT },
			filter,
		},
	});

	const submenus = !showSubmenus ? [] : menus.filter((menu) =>
		nested ? root && menu.parentId === root.id : menu.parentId === null && menu.systemKey !== 'VOCABULARY',
	);
	const children = validSection && current?.id !== root?.id ? menus.filter((menu) => menu.parentId === current?.id) : [];
	const catalogLink = (menu: Menu, active: boolean) => (
		<Link
			key={menu.id}
			href={sectionHref(menu.slug)}
			className={active ? 'active' : undefined}
			aria-current={active ? 'page' : undefined}
			onClick={() => setPagination({ slug: menu.slug, page: 1 })}
		>
			{menu.name}
		</Link>
	);

	const exams = data?.getExamCatalog?.list ?? [];
	const total = data?.getExamCatalog?.total ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

	return (
		<Stack className={'catalog-page'}>
			<Stack className={'container'} direction="column">
				<Box component={'div'} className={'filter-bar'}>
					{nested && validSection && path.length > 1 && (
						<Breadcrumbs aria-label={t('sections')} sx={{ overflowWrap: 'anywhere' }}>
							{path.map((menu) => catalogLink(menu, menu.id === current?.id))}
						</Breadcrumbs>
					)}
					<div className={'menu-pills'}>
						{nested && root && catalogLink(root, current?.id === root.id)}
						{!nested && (
							<button
								type="button"
								className={selectedSlug === initialMenuSlug ? 'active' : ''}
								aria-pressed={selectedSlug === initialMenuSlug}
								onClick={() => {
									setFlatSlug(initialMenuSlug);
									setPage(1);
								}}
							>
								{t('allCategories')}
							</button>
						)}
						{submenus.map((menu) => nested ? catalogLink(menu, menu.id === path[1]?.id) : (
							<button
								key={menu.id}
								type="button"
								className={selectedSlug === menu.slug ? 'active' : ''}
								aria-pressed={selectedSlug === menu.slug}
								onClick={() => {
									setFlatSlug(menu.slug);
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
					{children.length > 0 && (
						<nav aria-label={t('subsections')} className="menu-pills">
							{children.map((menu) => catalogLink(menu, false))}
						</nav>
					)}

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

				{invalidSection ? (
					<Stack className="glass-card" spacing={2} alignItems="center" sx={{ p: 3 }} role="alert">
						<p>{t(navError ? 'error' : 'notFound')}</p>
						{navError ? (
							<button type="button" className="glass-btn-soft" onClick={() => void refetchNavigation().catch(() => {})}>
								{t('retry')}
							</button>
						) : root && <Link href={sectionHref(root.slug)}>{root.name}</Link>}
					</Stack>
				) : waitingForSection || (loading && exams.length === 0) ? (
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

				{!waitingForSection && !invalidSection && !error && totalPages > 1 && (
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
