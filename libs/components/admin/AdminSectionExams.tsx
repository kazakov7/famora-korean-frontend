import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import {
	Alert,
	Button,
	Chip,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Pagination,
	Stack,
	TextField,
} from '@mui/material';
import { GET_ADMIN_EXAMS } from '../../../apollo/admin/query';
import { REMOVE_EXAM_MENU, SET_EXAM_MENU } from '../../../apollo/admin/mutation';
import type { Menu } from '../../types/catalog/menu';
import type { Page } from '../../types/common';
import type { AdminExam } from '../../types/exam/exam';
import type { ExamKind } from '../../enums/exam.enum';
import { extractGraphqlError } from '../../utils';
import { sweetConfirmAlert } from '../../sweetAlert';

const PAGE_SIZE = 12;

interface SectionExamsProps {
	menu: Menu;
	kind?: ExamKind;
	picking: boolean;
	onClosePicker: () => void;
}

export default function AdminSectionExams({ menu, kind, picking, onClosePicker }: SectionExamsProps) {
	const { t } = useTranslation('common');
	const [error, setError] = useState('');
	const [page, setPage] = useState(1);
	const query = useQuery<{ getAdminExams: Page<AdminExam> }>(GET_ADMIN_EXAMS, {
		variables: { page: { offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }, filter: { menuId: menu.id } },
		fetchPolicy: 'cache-and-network',
	});
	const [remove, { loading: removing }] = useMutation(REMOVE_EXAM_MENU);
	const list = query.data?.getAdminExams;
	const pages = Math.max(1, Math.ceil((list?.total ?? 0) / PAGE_SIZE));
	useEffect(() => {
		if (!query.loading && list && page > pages) setPage(pages);
	}, [query.loading, list, page, pages]);

	async function detach(exam: AdminExam) {
		if (!(await sweetConfirmAlert(t('detachConfirm')))) return;
		setError('');
		try {
			await remove({ variables: { examId: exam.id, menuId: menu.id } });
			await query.refetch();
		} catch (err) {
			setError(extractGraphqlError(err, t('error')));
		}
	}

	return (
		<Stack className="admin-panel" spacing={2}>
			<h2>
				{t('tests')}
				{list && ` (${list.total})`}
			</h2>
			{(error || query.error) && (
				<Alert severity="error">{error || extractGraphqlError(query.error, t('error'))}</Alert>
			)}
			{query.loading && !list && <p role="status">{t('loading')}</p>}
			{list?.total === 0 && <p>{t('noSectionTests')}</p>}
			{list?.list.map((exam) => (
				<div key={exam.id} className="admin-row-card">
					<strong>{exam.versions[0]?.title ?? exam.slug}</strong>
					<Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" gap={1}>
						<Chip
							size="small"
							label={exam.archivedAt ? t('archived') : exam.currentVersionId ? t('published') : t('draft')}
						/>
						<Button component={Link} href={`/_admin/exams/detail?id=${exam.id}&menuId=${menu.id}`}>
							{t('edit')}
						</Button>
						<Button color="error" disabled={removing} onClick={() => void detach(exam)}>
							{t('detachExam')}
						</Button>
					</Stack>
				</div>
			))}
			{pages > 1 && <Pagination count={pages} page={page} onChange={(_, value) => setPage(value)} />}
			{picking && kind && (
				<ExamPicker
					menu={menu}
					kind={kind}
					onClose={onClosePicker}
					onAttached={() => {
						void query.refetch().catch((err) => setError(extractGraphqlError(err, t('error'))));
					}}
				/>
			)}
		</Stack>
	);
}

function ExamPicker({
	menu,
	kind,
	onClose,
	onAttached,
}: {
	menu: Menu;
	kind: ExamKind;
	onClose: () => void;
	onAttached: () => void;
}) {
	const { t } = useTranslation('common');
	const [search, setSearch] = useState('');
	const [criteria, setCriteria] = useState({ search: '', page: 1 });
	const [added, setAdded] = useState<string[]>([]);
	const [error, setError] = useState('');
	const [attach, { loading: attaching }] = useMutation(SET_EXAM_MENU);
	useEffect(() => {
		const timer = setTimeout(() => setCriteria({ search: search.trim(), page: 1 }), 250);
		return () => clearTimeout(timer);
	}, [search]);
	const {
		data,
		loading,
		error: queryError,
	} = useQuery<{ getAdminExams: Page<AdminExam> }>(GET_ADMIN_EXAMS, {
		variables: {
			page: { offset: (criteria.page - 1) * PAGE_SIZE, limit: PAGE_SIZE },
			filter: { kind, availableOnly: true, search: criteria.search || undefined },
		},
		fetchPolicy: 'cache-and-network',
	});
	const list = data?.getAdminExams;
	const pages = Math.max(1, Math.ceil((list?.total ?? 0) / PAGE_SIZE));

	return (
		<Dialog open fullWidth maxWidth="sm" onClose={attaching ? undefined : onClose}>
			<DialogTitle>{t('attachExam')}</DialogTitle>
			<DialogContent>
				<Stack spacing={2} pt={1}>
					<TextField
						autoFocus
						label={t('search')}
						value={search}
						inputProps={{ maxLength: 150 }}
						onChange={(e) => setSearch(e.target.value)}
					/>
					{(error || queryError) && (
						<Alert severity="error">{error || extractGraphqlError(queryError, t('error'))}</Alert>
					)}
					{loading && !list && <p role="status">{t('loading')}</p>}
					{list?.total === 0 && <p>{t('noMatches')}</p>}
					{list?.list.map((exam) => {
						const linked = exam.menuIds.includes(menu.id) || added.includes(exam.id);
						return (
							<div key={exam.id} className="admin-row-card">
								<strong>{exam.versions[0]?.title ?? exam.slug}</strong>
								<Button
									disabled={linked || attaching}
									onClick={async () => {
										setError('');
										try {
											await attach({ variables: { input: { examId: exam.id, menuId: menu.id, sortOrder: 0 } } });
											setAdded((ids) => [...ids, exam.id]);
											onAttached();
										} catch (err) {
											setError(extractGraphqlError(err, t('error')));
										}
									}}
								>
									{t(linked ? 'examAttached' : 'attachExam')}
								</Button>
							</div>
						);
					})}
					{pages > 1 && (
						<Pagination count={pages} page={criteria.page} onChange={(_, page) => setCriteria({ ...criteria, page })} />
					)}
				</Stack>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose} disabled={attaching}>
					{t('close')}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
