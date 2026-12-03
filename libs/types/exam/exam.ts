import { ExamKind, QuestionKind, SectionKind } from '../../enums/exam.enum';

export interface ExamSectionOverview {
	kind: SectionKind;
	title: string | null;
	durationSeconds: number;
}

export interface ExamOverview {
	id: string;
	slug: string;
	title: string;
	description: string | null;
	kind: ExamKind;
	languageCode: string;
	durationSeconds: number;
	coverUrl: string | null;
	sections: ExamSectionOverview[];
}

export interface DailyPractice {
	date: string;
	questionCount: number;
	exam: ExamOverview;
}

export interface AdminExamVersionSummary {
	id: string;
	number: number;
	title: string;
	description: string | null;
	durationSeconds: number;
	coverId: string | null;
	publishedAt: string | null;
}

export interface AdminExam {
	id: string;
	slug: string;
	kind: ExamKind;
	languageCode: string;
	familyId: string | null;
	currentVersionId: string | null;
	archivedAt: string | null;
	menuIds: string[];
	versions: AdminExamVersionSummary[];
}

export interface AdminChoice {
	id: string;
	text: string | null;
	imageId: string | null;
	sortOrder: number;
	correct: boolean;
}

export interface AdminQuestion {
	id: string;
	kind: QuestionKind;
	prompt: string;
	groupId: string | null;
	imageId: string | null;
	sortOrder: number;
	points: number;
	explanation: string | null;
	sampleAnswer: string | null;
	choices: AdminChoice[];
}

export interface AdminQuestionGroup {
	id: string;
	passage: string | null;
	imageId: string | null;
	audioId: string | null;
	audioStartMs: number | null;
	audioEndMs: number | null;
	audioMaxPlays: number | null;
}

export interface AdminSection extends ExamSectionOverview {
	id: string;
	instructions: string | null;
	sortOrder: number;
	audioMaxPlays: number | null;
	groups: AdminQuestionGroup[];
	questions: AdminQuestion[];
}

export interface AdminVariant {
	id: string;
	label: string;
	sortOrder: number;
	sections: AdminSection[];
}

export interface AdminExamVersion extends AdminExamVersionSummary {
	examId: string;
	variants: AdminVariant[];
}
