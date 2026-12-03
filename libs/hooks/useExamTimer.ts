import { useEffect, useState } from 'react';
import { AttemptStatus } from '../enums/exam.enum';
import type { AttemptView } from '../types/attempt/attempt';

export function useExamTimer(attempt: AttemptView): number {
	const [ms, setMs] = useState(attempt.remainingMs);
	const { remainingMs, status } = attempt;

	useEffect(() => {
		setMs(remainingMs);
		if (status !== AttemptStatus.IN_PROGRESS) return;
		const started = performance.now();
		const id = window.setInterval(() => {
			setMs(Math.max(0, remainingMs - (performance.now() - started)));
		}, 250);
		return () => window.clearInterval(id);
	}, [remainingMs, status]);

	return status === AttemptStatus.IN_PROGRESS ? ms : remainingMs;
}
