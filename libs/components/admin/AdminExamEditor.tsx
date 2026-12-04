import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Chip, MenuItem, Select, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { GET_ADMIN_EXAM, GET_ADMIN_EXAM_VERSION, GET_ADMIN_MENUS } from '../../../apollo/admin/query';
import {
	CREATE_EXAM_DRAFT,
	PUBLISH_EXAM_VERSION,
	REMOVE_EXAM_MENU,
	SAVE_EXAM_SECTION,
	SAVE_EXAM_VARIANT,
	SAVE_QUESTION,
	SET_EXAM_MENU,
	UPDATE_EXAM_DRAFT,
} from '../../../apollo/admin/mutation';
import { catalogExamKind, menuPath } from '../../catalog/menu-path';
import { QuestionKind, SectionKind } from '../../enums/exam.enum';
import type { Menu } from '../../types/catalog/menu';
import type { AdminExam, AdminExamVersion } from '../../types/exam/exam';
import { extractGraphqlError } from '../../utils';
import { sweetConfirmAlert, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

interface AdminExamEditorProps {
	examId: string;
	sectionId?: string;
}

const AdminExamEditor = ({ examId, sectionId }: AdminExamEditorProps) => {
	const { t } = useTranslation('common');
	const [selectedVersionId, setSelectedVersionId] = useState<string>('');
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [durationSeconds, setDurationSeconds] = useState(3600);
	const [menuToAdd, setMenuToAdd] = useState('');
	const [variantLabel, setVariantLabel] = useState('Variant A');
	const [sectionKind, setSectionKind] = useState<SectionKind>(SectionKind.READING);
	const [targetVariantId, setTargetVariantId] = useState('');
	const [targetSectionId, setTargetSectionId] = useState('');
	const [questionPrompt, setQuestionPrompt] = useState('');
	const [choiceA, setChoiceA] = useState('');
	const [choiceB, setChoiceB] = useState('');
	const [choiceC, setChoiceC] = useState('');
	const [choiceD, setChoiceD] = useState('');

	const { data: examData, refetch: refetchExam } = useQuery<{ getAdminExam: AdminExam }>(GET_ADMIN_EXAM, {
		variables: { id: examId },
		skip: !examId,
		fetchPolicy: 'network-only',
	});

	const { data: menusData } = useQuery<{ getAdminMenus: Menu[] }>(GET_ADMIN_MENUS);
	const exam = examData?.getAdminExam;

	useEffect(() => {
		if (!exam) return;
		if (!selectedVersionId && exam.versions[0]) {
			setSelectedVersionId(exam.versions[0].id);
		}
	}, [exam, selectedVersionId]);

	const { data: versionData, refetch: refetchVersion } = useQuery<{ getAdminExamVersion: AdminExamVersion }>(
		GET_ADMIN_EXAM_VERSION,
		{
			variables: { id: selectedVersionId },
			skip: !selectedVersionId,
			fetchPolicy: 'network-only',
		},
	);

	const version = versionData?.getAdminExamVersion;

	useEffect(() => {
		if (!version) return;
		setTitle(version.title);
		setDescription(version.description ?? '');
		setDurationSeconds(version.durationSeconds);
		const firstVariant = version.variants[0];
		setTargetVariantId((prev) =>
			prev && version.variants.some((v) => v.id === prev) ? prev : firstVariant?.id ?? '',
		);
		const allSections = version.variants.flatMap((v) => v.sections);
		setTargetSectionId((prev) =>
			prev && allSections.some((s) => s.id === prev) ? prev : allSections[0]?.id ?? '',
		);
	}, [version]);

	const [createDraft] = useMutation(CREATE_EXAM_DRAFT);
	const [updateDraft] = useMutation(UPDATE_EXAM_DRAFT);
	const [publishVersion] = useMutation(PUBLISH_EXAM_VERSION);
	const [setExamMenu] = useMutation(SET_EXAM_MENU);
	const [removeExamMenu] = useMutation(REMOVE_EXAM_MENU);
	const [saveVariant] = useMutation(SAVE_EXAM_VARIANT);
	const [saveSection] = useMutation(SAVE_EXAM_SECTION);
	const [saveQuestion] = useMutation(SAVE_QUESTION);

	if (!exam) {
		return <Box className={'admin-panel'}>{t('loading')}</Box>;
	}

	const isPublished = Boolean(version?.publishedAt);
	const menus = menusData?.getAdminMenus ?? [];
	const byMenuId = new Map(menus.map((menu) => [menu.id, menu]));
	const placements = menus.map((menu) => ({ menu, path: menuPath(byMenuId, menu) })).filter(({ menu, path }) => {
		const kind = catalogExamKind(path[0]);
		return !exam.menuIds.includes(menu.id) && (!kind || kind === exam.kind);
	});

	const saveDraftHeader = async () => {
		if (!version) return;
		try {
			await updateDraft({
				variables: {
					id: version.id,
					input: { title: title.trim(), description: description.trim() || null, durationSeconds: Number(durationSeconds) },
				},
			});
			await refetchVersion();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const newDraftHandler = async () => {
		try {
			const res = await createDraft({ variables: { examId: exam.id } });
			const nextId = res.data?.createExamDraft?.id;
			await refetchExam();
			if (nextId) setSelectedVersionId(nextId);
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const publishHandler = async () => {
		if (!version) return;
		const ok = await sweetConfirmAlert(t('publishConfirm'));
		if (!ok) return;
		try {
			await publishVersion({ variables: { id: version.id } });
			await refetchExam();
			await refetchVersion();
			await sweetTopSmallSuccessAlert(t('published'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const addPlacement = async () => {
		if (!menuToAdd) return;
		try {
			await setExamMenu({ variables: { input: { examId: exam.id, menuId: menuToAdd, sortOrder: exam.menuIds.length } } });
			await refetchExam();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const addVariantHandler = async () => {
		if (!version) return;
		try {
			await saveVariant({
				variables: {
					versionId: version.id,
					input: { label: variantLabel.trim(), sortOrder: version.variants.length },
				},
			});
			await refetchVersion();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const addSectionHandler = async () => {
		if (!targetVariantId) return;
		const variant = version?.variants.find((v) => v.id === targetVariantId);
		if (!variant) return;
		const nextSortOrder = variant.sections.length
			? Math.max(...variant.sections.map((s) => s.sortOrder)) + 1
			: 0;
		try {
			await saveSection({
				variables: {
					variantId: targetVariantId,
					input: { kind: sectionKind, sortOrder: nextSortOrder, durationSeconds: 1800, title: sectionKind },
				},
			});
			await refetchVersion();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const addQuestionHandler = async () => {
		if (!targetSectionId || !questionPrompt.trim()) return;
		const section = version?.variants.flatMap((v) => v.sections).find((s) => s.id === targetSectionId);
		if (!section) return;
		const nextSortOrder = section.questions.length
			? Math.max(...section.questions.map((q) => q.sortOrder)) + 1
			: 0;
		try {
			await saveQuestion({
				variables: {
					sectionId: targetSectionId,
					input: {
						kind: QuestionKind.CHOICE,
						prompt: questionPrompt.trim(),
						sortOrder: nextSortOrder,
						points: 2,
						choices: [
							{ text: choiceA || 'Option 1', correct: true },
							{ text: choiceB || 'Option 2', correct: false },
							{ text: choiceC || 'Option 3', correct: false },
							{ text: choiceD || 'Option 4', correct: false },
						],
					},
				},
			});
			setQuestionPrompt('');
			setChoiceA('');
			setChoiceB('');
			setChoiceC('');
			setChoiceD('');
			await refetchVersion();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	return (
		<Stack spacing={2.5}>
			<Box>
				<Link href={sectionId ? `/_admin/menus?section=${encodeURIComponent(sectionId)}` : '/_admin/exams'}>
					<button type="button" className={'glass-btn-soft'} style={{ height: 38, padding: '0 14px' }}>
						<ArrowBackIcon fontSize="small" />
						{t(sectionId ? 'backToSection' : 'back')}
					</button>
				</Link>
			</Box>

			<Box component={'div'} className={'admin-panel'}>
				<Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
					<div>
						<h2 style={{ fontSize: 22, fontWeight: 800 }}>/{exam.slug}</h2>
						<span style={{ fontSize: 13, color: '#51645B' }}>{exam.kind} · {exam.languageCode}</span>
					</div>
					<Stack direction="row" spacing={1}>
						<Select size="small" value={selectedVersionId} onChange={(e) => setSelectedVersionId(e.target.value)}>
							{exam.versions.map((v) => (
								<MenuItem key={v.id} value={v.id}>
									v{v.number} ({v.publishedAt ? t('published') : t('draft')})
								</MenuItem>
							))}
						</Select>
						<button type="button" className={'glass-btn-soft'} style={{ height: 38 }} onClick={() => void newDraftHandler()}>
							{t('newDraft')}
						</button>
						{version && !isPublished && (
							<button type="button" className={'glass-btn-primary'} style={{ height: 38 }} onClick={() => void publishHandler()}>
								{t('publish')}
							</button>
						)}
					</Stack>
				</Stack>

				<Stack spacing={1.5}>
					<input
						type="text"
						disabled={isPublished}
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						placeholder={t('title')}
						style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
					/>
					<textarea
						rows={2}
						disabled={isPublished}
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						placeholder={t('description')}
						style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
					/>
					<Stack direction="row" spacing={1.5} alignItems="center">
						<input
							type="number"
							disabled={isPublished}
							value={durationSeconds}
							onChange={(e) => setDurationSeconds(Number(e.target.value))}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1', width: 160 }}
						/>
						{!isPublished && (
							<button type="button" className={'glass-btn-primary'} style={{ height: 40 }} onClick={() => void saveDraftHeader()}>
								{t('save')}
							</button>
						)}
					</Stack>
				</Stack>
			</Box>

			<Box component={'div'} className={'admin-panel'}>
				<h3 style={{ fontSize: 18 }}>{t('examMenus')}</h3>
				<Stack direction="row" spacing={1} flexWrap="wrap">
					{exam.menuIds.map((mId) => {
						const path = menuPath(byMenuId, byMenuId.get(mId));
						return (
							<Chip
								key={mId}
								label={path.map((part) => part.name).join(' / ') || mId}
								onDelete={async () => {
									await removeExamMenu({ variables: { examId: exam.id, menuId: mId } });
									await refetchExam();
								}}
							/>
						);
					})}
				</Stack>
				<Stack direction="row" spacing={1} alignItems="center">
					<Select size="small" value={menuToAdd} onChange={(e) => setMenuToAdd(e.target.value)} displayEmpty sx={{ minWidth: 220 }}>
						<MenuItem value="">{t('choose')}</MenuItem>
						{placements.map(({ menu, path }) => (
							<MenuItem key={menu.id} value={menu.id}>
								{path.map((part) => part.name).join(' / ')}
							</MenuItem>
						))}
					</Select>
					<button type="button" className={'glass-btn-soft'} style={{ height: 38 }} onClick={() => void addPlacement()}>
						{t('addPlacement')}
					</button>
				</Stack>
			</Box>

			{version && !isPublished && (
				<Box component={'div'} className={'admin-panel'}>
					<h3 style={{ fontSize: 18 }}>{t('variants')} & {t('sections')}</h3>
					<Stack direction="row" spacing={1}>
						<input
							type="text"
							value={variantLabel}
							onChange={(e) => setVariantLabel(e.target.value)}
							style={{ padding: '8px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
						<button type="button" className={'glass-btn-soft'} style={{ height: 38 }} onClick={() => void addVariantHandler()}>
							{t('newVariant')}
						</button>
					</Stack>

					<Stack direction="row" spacing={1} alignItems="center">
						<Select size="small" value={targetVariantId} onChange={(e) => setTargetVariantId(e.target.value)} displayEmpty sx={{ minWidth: 180 }}>
							{version.variants.map((v) => (
								<MenuItem key={v.id} value={v.id}>
									{v.label}
								</MenuItem>
							))}
						</Select>
						<Select size="small" value={sectionKind} onChange={(e) => setSectionKind(e.target.value as SectionKind)}>
							<MenuItem value={SectionKind.READING}>READING</MenuItem>
							<MenuItem value={SectionKind.LISTENING}>LISTENING</MenuItem>
							<MenuItem value={SectionKind.WRITING}>WRITING</MenuItem>
							<MenuItem value={SectionKind.VOCABULARY}>VOCABULARY</MenuItem>
						</Select>
						<button type="button" className={'glass-btn-soft'} style={{ height: 38 }} onClick={() => void addSectionHandler()}>
							{t('newSection')}
						</button>
					</Stack>

					<Stack spacing={1} pt={1}>
						<Select size="small" value={targetSectionId} onChange={(e) => setTargetSectionId(e.target.value)} displayEmpty sx={{ maxWidth: 280 }}>
							<MenuItem value="">{t('sections')}</MenuItem>
							{version.variants.flatMap((v) =>
								v.sections.map((s) => (
									<MenuItem key={s.id} value={s.id}>
										{v.label} · {s.kind} ({s.questions.length})
									</MenuItem>
								)),
							)}
						</Select>
						<input
							type="text"
							value={questionPrompt}
							onChange={(e) => setQuestionPrompt(e.target.value)}
							placeholder={t('prompt')}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
						<Stack direction="row" spacing={1}>
							<input type="text" placeholder="1 (Correct)" value={choiceA} onChange={(e) => setChoiceA(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 10, border: '1px solid #cbd5e1' }} />
							<input type="text" placeholder="2" value={choiceB} onChange={(e) => setChoiceB(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 10, border: '1px solid #cbd5e1' }} />
							<input type="text" placeholder="3" value={choiceC} onChange={(e) => setChoiceC(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 10, border: '1px solid #cbd5e1' }} />
							<input type="text" placeholder="4" value={choiceD} onChange={(e) => setChoiceD(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 10, border: '1px solid #cbd5e1' }} />
						</Stack>
						<Box>
							<button type="button" className={'glass-btn-primary'} style={{ height: 38 }} onClick={() => void addQuestionHandler()}>
								{t('newQuestion')}
							</button>
						</Box>
					</Stack>
				</Box>
			)}
		</Stack>
	);
};

export default AdminExamEditor;
