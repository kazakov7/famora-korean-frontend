import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box } from '@mui/material';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import GraphicEqRoundedIcon from '@mui/icons-material/GraphicEqRounded';
import { PLAY_ATTEMPT_AUDIO, SAVE_ATTEMPT_AUDIO } from '../../../apollo/user/mutation';
import type { AttemptAudio, AttemptGroup } from '../../types/attempt/attempt';

export interface AudioControlHandle {
	stop: () => Promise<void>;
}

interface AudioPlayerBarProps {
	attemptId: string;
	group: AttemptGroup;
}

const AudioPlayerBar = forwardRef<AudioControlHandle, AudioPlayerBarProps>(({ attemptId, group }, ref) => {
	const { t } = useTranslation('common');
	const playerRef = useRef<HTMLAudioElement | null>(null);
	const playbackRef = useRef<AttemptAudio | null>(null);
	const lastSaveRef = useRef(0);
	const doneRef = useRef(false);

	const [playing, setPlaying] = useState(false);
	const [busy, setBusy] = useState(false);
	const [fault, setFault] = useState(false);
	const [plays, setPlays] = useState(group.plays);
	const [ended, setEnded] = useState(
		group.audioMaxPlays !== null &&
			group.plays >= group.audioMaxPlays &&
			group.audioEndMs !== null &&
			group.positionMs >= group.audioEndMs,
	);

	const [playAttemptAudio] = useMutation<{ playAttemptAudio: AttemptAudio }>(PLAY_ATTEMPT_AUDIO);
	const [saveAttemptAudio] = useMutation(SAVE_ATTEMPT_AUDIO);

	const persist = async (finished = false) => {
		const element = playerRef.current;
		const active = playbackRef.current;
		if (!element || !active || !Number.isFinite(element.currentTime)) return;
		const positionMs = Math.round(
			Math.max(active.startMs, Math.min(element.currentTime * 1000, active.endMs ?? Infinity)),
		);
		await saveAttemptAudio({
			variables: {
				input: {
					attemptId,
					groupId: group.id,
					playbackId: active.playbackId,
					positionMs,
					finished,
				},
			},
		}).catch(() => {});
	};

	useImperativeHandle(ref, () => ({
		stop: async () => {
			playerRef.current?.pause();
			await persist(doneRef.current);
		},
	}));

	useEffect(() => {
		const element = playerRef.current;
		return () => {
			element?.pause();
		};
	}, []);

	const handlePlay = async (replay = false) => {
		const element = playerRef.current;
		if (!element || busy) return;
		setBusy(true);
		setFault(false);
		try {
			const known = playbackRef.current;
			if (known && !replay && !doneRef.current && element.currentSrc) {
				await element.play();
				return;
			}
			const res = await playAttemptAudio({
				variables: { input: { attemptId, groupId: group.id, replay } },
			});
			const playData = res.data?.playAttemptAudio;
			if (!playData) throw new Error('Audio unavailable');
			playbackRef.current = playData;
			doneRef.current = false;
			setEnded(false);
			setPlays(playData.plays);
			element.src = playData.url;
			element.currentTime = playData.positionMs / 1000;
			await element.play();
		} catch {
			setFault(true);
		} finally {
			setBusy(false);
		}
	};

	const handleFinish = () => {
		if (doneRef.current) return;
		doneRef.current = true;
		setEnded(true);
		setPlaying(false);
		playerRef.current?.pause();
		void persist(true);
	};

	const handleTimeUpdate = () => {
		const element = playerRef.current;
		if (!element) return;
		const end = playbackRef.current?.endMs;
		if (end != null && element.currentTime * 1000 >= end) {
			handleFinish();
			return;
		}
		if (element.currentTime - lastSaveRef.current >= 3) {
			lastSaveRef.current = element.currentTime;
			void persist(false);
		}
	};

	const canReplay = group.audioMaxPlays === null || plays < group.audioMaxPlays;

	return (
		<Box component={'div'} className={'audio-control'}>
			<audio
				ref={playerRef}
				preload="metadata"
				onPlay={() => setPlaying(true)}
				onPause={() => {
					setPlaying(false);
					if (!doneRef.current) void persist(false);
				}}
				onError={() => setFault(true)}
				onTimeUpdate={handleTimeUpdate}
				onEnded={handleFinish}
			/>
			<div className={'audio-left'}>
				<GraphicEqRoundedIcon sx={{ color: '#155B42' }} />
				<button
					type="button"
					className={'glass-btn-primary'}
					style={{ height: 38, padding: '0 16px', fontSize: 13 }}
					disabled={busy || (ended && !canReplay)}
					onClick={() => {
						if (playing) playerRef.current?.pause();
						else void handlePlay(ended);
					}}
				>
					{playing ? <PauseRoundedIcon fontSize="small" /> : <PlayArrowRoundedIcon fontSize="small" />}
					{t(playing ? 'stopAudio' : ended ? 'replay' : 'play')}
				</button>
				{plays > 0 && !ended && (
					<button
						type="button"
						className={'glass-btn-soft'}
						style={{ height: 38, padding: '0 12px' }}
						disabled={!canReplay || busy}
						onClick={() => void handlePlay(true)}
						title={t('replay')}
					>
						<ReplayRoundedIcon fontSize="small" />
					</button>
				)}
			</div>
			<span style={{ fontSize: 13, fontWeight: 700, color: fault ? '#ad282c' : '#51645B' }}>
				{fault
					? t('audioError')
					: `${t('plays')}: ${plays}${group.audioMaxPlays !== null ? ` / ${group.audioMaxPlays}` : ''}`}
			</span>
		</Box>
	);
});

export default AudioPlayerBar;
