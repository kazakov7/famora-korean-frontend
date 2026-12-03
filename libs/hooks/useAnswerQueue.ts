import { useCallback, useEffect, useRef, useState } from 'react';
import { print } from 'graphql';
import { useApolloClient } from '@apollo/client';
import { SAVE_ATTEMPT_ANSWER } from '../../apollo/user/mutation';

export interface SavedAnswer {
	choiceId: string | null;
	text: string | null;
}

type PendingAnswer = SavedAnswer & { attemptId: string; questionId: string };

export function useAnswerQueue(attemptId: string, initial: Record<string, SavedAnswer>) {
	const apolloClient = useApolloClient();
	const [answers, setAnswers] = useState<Record<string, SavedAnswer>>(initial);
	const [saving, setSaving] = useState(false);
	const [failed, setFailed] = useState(false);
	const queue = useRef(new Map<string, PendingAnswer>());
	const edited = useRef(new Set<string>());
	const attemptRef = useRef(attemptId);
	const pending = useRef<Promise<boolean> | null>(null);
	const debounce = useRef<number | null>(null);

	useEffect(() => {
		if (attemptRef.current !== attemptId) {
			attemptRef.current = attemptId;
			queue.current.clear();
			edited.current.clear();
			if (debounce.current !== null) {
				window.clearTimeout(debounce.current);
				debounce.current = null;
			}
			setAnswers(initial);
			return;
		}
		setAnswers((previous) => {
			const next = { ...initial };
			for (const questionId of edited.current) {
				if (questionId in previous) next[questionId] = previous[questionId];
			}
			return next;
		});
	}, [attemptId, initial]);

	const flush = useCallback(async (): Promise<boolean> => {
		if (debounce.current !== null) {
			window.clearTimeout(debounce.current);
			debounce.current = null;
		}
		if (pending.current) return pending.current;
		if (!queue.current.size) return true;
		setSaving(true);
		setFailed(false);
		const persist = async () => {
			while (queue.current.size) {
				const item = queue.current.values().next().value as PendingAnswer | undefined;
				if (!item) break;
				queue.current.delete(item.questionId);
				try {
					const { data } = await apolloClient.mutate<{ saveAttemptAnswer: boolean }>({
						mutation: SAVE_ATTEMPT_ANSWER,
						variables: { input: item },
					});
					if (data?.saveAttemptAnswer !== true) throw new Error('Answer was not saved');
				} catch {
					if (attemptRef.current !== item.attemptId) continue;
					if (!queue.current.has(item.questionId)) queue.current.set(item.questionId, item);
					setFailed(true);
					return false;
				}
			}
			return true;
		};
		pending.current = persist().finally(() => {
			pending.current = null;
			setSaving(false);
		});
		return pending.current;
	}, [apolloClient]);

	useEffect(() => {
		function onBackground() {
			if (document.visibilityState === 'hidden') void flush();
		}
		function sendQueued() {
			if (pending.current) return;
			for (const item of queue.current.values()) {
				const request = new Blob(
					[JSON.stringify({ query: print(SAVE_ATTEMPT_ANSWER), variables: { input: item } })],
					{ type: 'application/json' },
				);
				if (request.size < 62000) navigator.sendBeacon('/api/graphql', request);
			}
		}
		document.addEventListener('visibilitychange', onBackground);
		window.addEventListener('pagehide', sendQueued);
		return () => {
			document.removeEventListener('visibilitychange', onBackground);
			window.removeEventListener('pagehide', sendQueued);
			if (debounce.current !== null) window.clearTimeout(debounce.current);
		};
	}, [flush]);

	const edit = useCallback(
		(questionId: string, answer: SavedAnswer, immediate = false) => {
			edited.current.add(questionId);
			setAnswers((previous) => ({ ...previous, [questionId]: answer }));
			queue.current.set(questionId, { attemptId, questionId, ...answer });
			if (debounce.current !== null) window.clearTimeout(debounce.current);
			if (immediate) void flush();
			else debounce.current = window.setTimeout(() => void flush(), 550);
		},
		[attemptId, flush],
	);

	return { answers, saving, failed, edit, flush };
}
