import { AttemptMode, AttemptStatus, QuestionKind, SectionKind, SubmissionReason } from '../../enums/exam.enum';

export interface AttemptChoice {
	id: string;
	text: string | null;
	imageUrl: string | null;
}

export interface AttemptGroup {
	id: string;
	passage: string | null;
	imageUrl: string | null;
	hasAudio: boolean;
	audioUrl: string | null;
	audioStartMs: number | null;
	audioEndMs: number | null;
	audioMaxPlays: number | null;
	plays: number;
	positionMs: number;
}

export interface AttemptQuestion {
	id: string;
	kind: QuestionKind;
	prompt: string;
	imageUrl: string | null;
	choices: AttemptChoice[];
	groupId: string | null;
	selectedChoiceId: string | null;
	answerText: string | null;
}

export interface AttemptSection {
	kind: SectionKind;
	title: string | null;
	instructions: string | null;
	groups: AttemptGroup[];
	questions: AttemptQuestion[];
}

export interface AttemptSummary {
	id: string;
	examId: string;
	examSlug: string;
	dailyPractice: boolean;
	title: string;
	versionId: string;
	variantId: string;
	variantLabel: string;
	mode: AttemptMode;
	status: AttemptStatus;
	deadlineAt: string | null;
	serverNow: string;
	remainingMs: number;
	elapsedMs: number;
	createdAt: string;
	completedAt: string | null;
	reason: SubmissionReason | null;
	score: number;
	maxScore: number;
	points: number;
}

export interface AttemptView extends AttemptSummary {
	currentQuestionId: string | null;
	sections: AttemptSection[];
}

export interface AttemptAudio {
	url: string;
	playbackId: string;
	startMs: number;
	endMs: number | null;
	positionMs: number;
	plays: number;
	maxPlays: number | null;
}

export interface SectionResult {
	section: SectionKind;
	correct: number;
	wrong: number;
	unanswered: number;
	ungraded: number;
	score: number;
	maxScore: number;
	points: number;
}

export interface ReviewQuestion extends AttemptQuestion {
	section: SectionKind;
	correctChoiceId: string | null;
	explanation: string | null;
	sampleAnswer: string | null;
	sampleAnswerImageUrl: string | null;
	earnedScore: number | null;
}

export interface AttemptResult extends AttemptView {
	sectionResults: SectionResult[];
	review: ReviewQuestion[];
}

export interface AttemptHistory {
	list: AttemptSummary[];
	total: number;
	distinctCompletedTests: number;
	memberPoints: number;
}
