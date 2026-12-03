import { AttemptMode } from '../../enums/exam.enum';

export interface StartAttemptInput {
	examId: string;
	mode: AttemptMode;
}

export interface MoveAttemptInput {
	attemptId: string;
	questionId: string;
}

export interface AnswerInput extends MoveAttemptInput {
	choiceId?: string | null;
	text?: string | null;
}

export interface StartAudioInput {
	attemptId: string;
	groupId: string;
	replay?: boolean;
}

export interface SaveAudioInput {
	attemptId: string;
	groupId: string;
	playbackId: string;
	positionMs: number;
	finished?: boolean;
}
