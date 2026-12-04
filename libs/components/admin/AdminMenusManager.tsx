import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Alert, Box, Breadcrumbs, Button, Chip, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { GET_ADMIN_MENUS } from '../../../apollo/admin/query';
import { DELETE_MENU } from '../../../apollo/admin/mutation';
import { GET_NAVIGATION } from '../../../apollo/user/query';
import { catalogExamKind, menuPath } from '../../catalog/menu-path';
import type { Menu } from '../../types/catalog/menu';
import { extractGraphqlError } from '../../utils';
import { sweetConfirmAlert } from '../../sweetAlert';
import AdminCreateExamDialog from './AdminCreateExamDialog';
import AdminSectionDialog from './AdminSectionDialog';
import AdminSectionExams from './AdminSectionExams';

type SectionAction = 'root' | 'child' | 'edit' | 'createExam' | 'attachExam';

const sectionHref = (id: string) => `/_admin/menus?section=${encodeURIComponent(id)}`;

export default function AdminMenusManager() {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [action, setAction] = useState<SectionAction | null>(null);
	const [error, setError] = useState('');
	const {
		data,
		loading,
		error: queryError,
		refetch,
	} = useQuery<{ getAdminMenus: Menu[] }>(GET_ADMIN_MENUS, {
		fetchPolicy: 'cache-and-network',
	});
	const [deleteMenu, { loading: deleting }] = useMutation(DELETE_MENU, { refetchQueries: [GET_NAVIGATION] });
	const menus = data?.getAdminMenus ?? [];
	const byId = new Map(menus.map((menu) => [menu.id, menu]));
	const roots = menus.filter((menu) => !menu.parentId);
	const selected =
		(typeof router.query.section === 'string' && byId.get(router.query.section)) ||
		roots.find((menu) => menu.systemKey === 'TOPIK') ||
		roots[0];
	const path = menuPath(byId, selected);
	const kind = catalogExamKind(path[0]);
	const children = selected ? menus.filter((menu) => menu.parentId === selected.id) : [];
	const hiddenByAncestor = selected?.published && path.slice(0, -1).some((menu) => !menu.published);
	const close = () => setAction(null);

	const selectSection = async (id: string) => {
		try {
			await router.replace(sectionHref(id), undefined, { shallow: true, scroll: false });
			await refetch();
		} catch (err) {
			setError(extractGraphqlError(err, t('error')));
		}
	};

	const removeHandler = async (menu: Menu) => {
		if (!(await sweetConfirmAlert(t('removeConfirm')))) return;
		setError('');
		try {
			await deleteMenu({ variables: { id: menu.id } });
			await selectSection(menu.parentId ?? roots.find((root) => root.id !== menu.id)?.id ?? '');
		} catch (err) {
			setError(extractGraphqlError(err, t('error')));
		}
	};

	return (
		<Stack spacing={2.5} sx={{ overflowWrap: 'anywhere' }}>
			<Stack className="admin-panel" spacing={2}>
				<Stack direction="row" useFlexGap gap={1.5} flexWrap="wrap" alignItems="center" justifyContent="space-between">
					<Typography component="h1" variant="h5" fontWeight={800}>
						{t('sections')}
					</Typography>
					<Button startIcon={<AddIcon />} onClick={() => setAction('root')}>
						{t('newMenu')}
					</Button>
				</Stack>
				{(error || queryError) && (
					<Alert severity="error">{error || extractGraphqlError(queryError, t('error'))}</Alert>
				)}
				{loading && !data && <p role="status">{t('loading')}</p>}
				<Stack direction="row" useFlexGap gap={1} flexWrap="wrap">
					{roots.map((root) => (
						<Button
							key={root.id}
							component={Link}
							href={sectionHref(root.id)}
							shallow
							scroll={false}
							variant={path[0]?.id === root.id ? 'contained' : 'outlined'}
							onClick={() => setError('')}
						>
							{root.name}
						</Button>
					))}
				</Stack>
			</Stack>
			{selected && (
				<>
					<Stack className="admin-panel" spacing={2}>
						{path.length > 1 && (
							<Breadcrumbs aria-label={t('sections')}>
								{path.slice(0, -1).map((ancestor) => (
									<Link key={ancestor.id} href={sectionHref(ancestor.id)} shallow scroll={false}>
										{ancestor.name}
									</Link>
								))}
								<span>{selected.name}</span>
							</Breadcrumbs>
						)}
						<Stack direction="row" useFlexGap gap={1} flexWrap="wrap" alignItems="center">
							<Typography component="h2" variant="h5" fontWeight={800}>
								{selected.name}
							</Typography>
							<Chip
								size="small"
								label={t(!selected.published || hiddenByAncestor ? 'hidden' : 'visible')}
								color={selected.published && !hiddenByAncestor ? 'success' : 'default'}
							/>
						</Stack>
						{hiddenByAncestor && <Alert severity="info">{t('sectionHiddenByParent')}</Alert>}
						<Stack direction="row" useFlexGap gap={1} flexWrap="wrap">
							<Button variant="contained" startIcon={<AddIcon />} onClick={() => setAction('child')}>
								{t('newSubsection')}
							</Button>
							{kind && (
								<>
									<Button variant="outlined" onClick={() => setAction('createExam')}>
										{t('newExam')}
									</Button>
									<Button variant="outlined" onClick={() => setAction('attachExam')}>
										{t('attachExam')}
									</Button>
								</>
							)}
							{!selected.systemKey && (
								<>
									<Button onClick={() => setAction('edit')}>{t('edit')}</Button>
									<Button
										color="error"
										disabled={deleting || children.length > 0}
										onClick={() => void removeHandler(selected)}
									>
										{t('delete')}
									</Button>
								</>
							)}
						</Stack>
						{children.length > 0 && (
							<Stack spacing={1}>
								<Typography component="h3" fontWeight={700}>
									{t('subsections')}
								</Typography>
								{children.map((child) => (
									<Box
										key={child.id}
										component={Link}
										href={sectionHref(child.id)}
										shallow
										scroll={false}
										className="admin-row-card"
									>
										<strong>{child.name}</strong>
										<Stack direction="row" spacing={1} alignItems="center">
											{!child.published && <Chip size="small" label={t('hidden')} />}
											<ChevronRightIcon />
										</Stack>
									</Box>
								))}
							</Stack>
						)}
					</Stack>
					<AdminSectionExams
						key={selected.id}
						menu={selected}
						kind={kind}
						picking={action === 'attachExam'}
						onClosePicker={close}
					/>
				</>
			)}
			{(action === 'root' || action === 'child' || action === 'edit') && (
				<AdminSectionDialog
					menu={action === 'edit' ? selected : undefined}
					parent={action === 'child' ? selected : undefined}
					menus={menus}
					onClose={close}
					onSaved={(menu) => {
						close();
						void selectSection(menu.id);
					}}
				/>
			)}
			{action === 'createExam' && selected && kind && (
				<AdminCreateExamDialog
					section={selected}
					fixedKind={kind}
					onClose={close}
					onCreated={(exam) => {
						close();
						void router
							.push({ pathname: '/_admin/exams/detail', query: { id: exam.id, menuId: selected.id } })
							.catch((err) => setError(extractGraphqlError(err, t('error'))));
					}}
				/>
			)}
		</Stack>
	);
}
