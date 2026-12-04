import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Chip, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AdminCreateExamDialog from './AdminCreateExamDialog';
import { GET_ADMIN_EXAMS } from '../../../apollo/admin/query';
import { ARCHIVE_EXAM } from '../../../apollo/admin/mutation';
import type { Page } from '../../types/common';
import type { AdminExam } from '../../types/exam/exam';
import { extractGraphqlError } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

const AdminExamsList = () => {
	const { t } = useTranslation('common');
	const [open, setOpen] = useState(false);
	const { data, refetch } = useQuery<{ getAdminExams: Page<AdminExam> }>(GET_ADMIN_EXAMS, {
		variables: { page: { offset: 0, limit: 50 } },
		fetchPolicy: 'cache-and-network',
	});

	const [archiveExam] = useMutation(ARCHIVE_EXAM);

	const toggleArchive = async (exam: AdminExam) => {
		try {
			await archiveExam({ variables: { id: exam.id, archived: !exam.archivedAt } });
			await refetch();
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const exams = data?.getAdminExams?.list ?? [];

	return (
		<Box component={'div'} className={'admin-panel'}>
			<Stack direction="row" justifyContent="space-between" alignItems="center">
				<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('tests')}</h2>
				<button type="button" className={'glass-btn-primary'} style={{ height: 40 }} onClick={() => setOpen(true)}>
					<AddIcon fontSize="small" />
					{t('newExam')}
				</button>
			</Stack>

			<Stack spacing={1.5}>
				{exams.map((exam) => {
					const latest = exam.versions[0];
					return (
						<div key={exam.id} className={'admin-row-card'}>
							<div>
								<strong style={{ fontSize: 16 }}>{latest?.title ?? exam.slug}</strong>
								<div style={{ fontSize: 13, color: '#51645B', marginTop: 4 }}>
									/{exam.slug} · {exam.kind} · {exam.versions.length} {t('versions').toLowerCase()}
								</div>
							</div>
							<Stack direction="row" spacing={1} alignItems="center">
								<Chip
									size="small"
									label={exam.archivedAt ? t('archived') : exam.currentVersionId ? t('published') : t('draft')}
									color={exam.currentVersionId && !exam.archivedAt ? 'success' : 'default'}
								/>
								<button
									type="button"
									className={'glass-btn-soft'}
									style={{ height: 36 }}
									onClick={() => void toggleArchive(exam)}
								>
									{exam.archivedAt ? t('unarchive') : t('archive')}
								</button>
								<Link href={`/_admin/exams/detail?id=${exam.id}`}>
									<button type="button" className={'glass-btn-primary'} style={{ height: 36 }}>
										{t('edit')}
									</button>
								</Link>
							</Stack>
						</div>
					);
				})}
			</Stack>

			{open && (
				<AdminCreateExamDialog
					onClose={() => setOpen(false)}
					onCreated={() => {
						setOpen(false);
						void refetch().catch((err) => sweetMixinErrorAlert(extractGraphqlError(err, t('error'))));
						void sweetTopSmallSuccessAlert(t('success'));
					}}
				/>
			)}
		</Box>
	);
};

export default AdminExamsList;
