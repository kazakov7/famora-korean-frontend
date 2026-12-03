import React, { useCallback, useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Alert, Box, Button, Stack } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { logIn, oauthStartUrl, signUp } from '../../libs/auth';
import {
	REQUEST_PASSWORD_RESET,
	RESET_PASSWORD,
	VERIFY_RESET_OTP,
} from '../../apollo/user/mutation';
import { extractGraphqlError, safeReturnTo } from '../../libs/utils';
import { sweetMixinErrorAlert, sweetMixinSuccessAlert } from '../../libs/sweetAlert';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const Join: NextPage = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const device = useDeviceDetect();
	const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
	const [nick, setNick] = useState('');
	const [fullName, setFullName] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [challengeId, setChallengeId] = useState('');
	const [otpCode, setOtpCode] = useState('');
	const [resetGrant, setResetGrant] = useState('');
	const [busy, setBusy] = useState(false);

	const [requestReset] = useMutation<{ requestPasswordReset: string }>(REQUEST_PASSWORD_RESET);
	const [verifyResetOtp] = useMutation<{ verifyPasswordResetOtp: string }>(VERIFY_RESET_OTP);
	const [resetPassword] = useMutation(RESET_PASSWORD);

	useEffect(() => {
		if (router.query.mode === 'signup') setMode('signup');
	}, [router.query.mode]);

	const destination = safeReturnTo(router.query.referrer ?? router.query.returnTo, '/');
	const oauthError = router.query.error === 'oauth_failed';

	/** HANDLERS **/
	const doLogin = useCallback(async () => {
		try {
			setBusy(true);
			await logIn(nick, password);
			await router.push(destination);
		} catch (err: any) {
			await sweetMixinErrorAlert(err?.message || t('invalidLogin'));
		} finally {
			setBusy(false);
		}
	}, [destination, nick, password, router, t]);

	const doSignUp = useCallback(async () => {
		if (password !== confirmPassword) {
			await sweetMixinErrorAlert(t('passwordMismatch'));
			return;
		}
		try {
			setBusy(true);
			await signUp(nick, fullName || nick, password);
			await router.push(destination);
		} catch (err: any) {
			await sweetMixinErrorAlert(err?.message || t('error'));
		} finally {
			setBusy(false);
		}
	}, [confirmPassword, destination, fullName, nick, password, router, t]);

	const handleRequestReset = async () => {
		try {
			setBusy(true);
			const res = await requestReset({ variables: { input: { nickname: nick.trim() } } });
			if (res.data?.requestPasswordReset) {
				setChallengeId(res.data.requestPasswordReset);
			}
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setBusy(false);
		}
	};

	const handleVerifyResetOtp = async () => {
		try {
			setBusy(true);
			const res = await verifyResetOtp({
				variables: { input: { challengeId, code: otpCode.trim() } },
			});
			if (res.data?.verifyPasswordResetOtp) {
				setResetGrant(res.data.verifyPasswordResetOtp);
			}
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('invalidCode')));
		} finally {
			setBusy(false);
		}
	};

	const handleCompleteReset = async () => {
		try {
			setBusy(true);
			await resetPassword({
				variables: { input: { challengeId, grant: resetGrant, password } },
			});
			await sweetMixinSuccessAlert(t('resetComplete'));
			setMode('login');
			setChallengeId('');
			setResetGrant('');
			setPassword('');
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setBusy(false);
		}
	};

	const authCard = (
		<Stack className={'left'}>
			<Box component={'div'} className={'logo'}>
				<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} />
			</Box>

			<Box component={'div'} className={'info'}>
				<span>
					{mode === 'login' ? t('authTitle') : mode === 'signup' ? t('signupTitle') : t('recoverTitle')}
				</span>
				<p>
					{mode === 'login' ? t('authBody') : mode === 'signup' ? t('signupBody') : t('recoverBody')}
				</p>
			</Box>

			{oauthError && <Alert severity="warning">{t('oauthError')}</Alert>}

			{mode !== 'forgot' && (
				<>
					<div className={'oauth-stack'}>
						<a href={oauthStartUrl('google', destination)}>
							<strong style={{ color: '#155B42' }}>G</strong>
							Google
						</a>
						<a href={oauthStartUrl('telegram', destination)}>
							<SendIcon sx={{ fontSize: 15, color: '#229ED9' }} />
							Telegram
						</a>
					</div>
					<div className={'divider-or'}>{t('or')}</div>
				</>
			)}

			{mode === 'forgot' ? (
				<Stack spacing={1.5}>
					{!challengeId && (
						<>
							<div className={'input-wrap'}>
								<div className={'input-box'}>
									<span>{t('nick')}</span>
									<input type="text" value={nick} onChange={(e) => setNick(e.target.value)} />
								</div>
							</div>
							<button type="button" disabled={busy || !nick.trim()} className={'glass-btn-primary'} onClick={() => void handleRequestReset()}>
								{t('sendCode')}
							</button>
						</>
					)}
					{challengeId && !resetGrant && (
						<>
							<div className={'input-wrap'}>
								<div className={'input-box'}>
									<span>{t('code')}</span>
									<input type="text" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} />
								</div>
							</div>
							<button type="button" disabled={busy || otpCode.length !== 6} className={'glass-btn-primary'} onClick={() => void handleVerifyResetOtp()}>
								{t('verify')}
							</button>
						</>
					)}
					{resetGrant && (
						<>
							<div className={'input-wrap'}>
								<div className={'input-box'}>
									<span>{t('newPassword')}</span>
									<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
								</div>
							</div>
							<button type="button" disabled={busy || password.length < 8} className={'glass-btn-primary'} onClick={() => void handleCompleteReset()}>
								{t('save')}
							</button>
						</>
					)}
					<div className={'ask-info'}>
						<b onClick={() => setMode('login')}>{t('login')}</b>
					</div>
				</Stack>
			) : (
				<>
					<Box component={'div'} className={'input-wrap'}>
						<div className={'input-box'}>
							<span>{t('nick')}</span>
							<input
								type="text"
								placeholder={t('nickHint')}
								value={nick}
								onChange={(e) => setNick(e.target.value)}
							/>
						</div>
						{mode === 'signup' && (
							<div className={'input-box'}>
								<span>{t('name')}</span>
								<input
									type="text"
									placeholder={t('name')}
									value={fullName}
									onChange={(e) => setFullName(e.target.value)}
								/>
							</div>
						)}
						<div className={'input-box'}>
							<span>{t('password')}</span>
							<input
								type="password"
								placeholder={t('passwordHint')}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === 'Enter' && mode === 'login') void doLogin();
								}}
							/>
						</div>
						{mode === 'signup' && (
							<div className={'input-box'}>
								<span>{t('confirmPassword')}</span>
								<input
									type="password"
									placeholder={t('confirmPassword')}
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === 'Enter') void doSignUp();
									}}
								/>
							</div>
						)}
					</Box>

					{mode === 'login' && (
						<div className={'action-row'}>
							<span />
							<button type="button" className={'link-btn'} onClick={() => setMode('forgot')}>
								{t('forgot')}
							</button>
						</div>
					)}

					<Button
						variant="contained"
						fullWidth
						disabled={busy || !nick.trim() || !password}
						sx={{ height: 46 }}
						onClick={() => void (mode === 'login' ? doLogin() : doSignUp())}
					>
						{mode === 'login' ? t('login') : t('signup')}
					</Button>

					<Box component={'div'} className={'ask-info'}>
						{mode === 'login' ? (
							<p>
								{t('noAccount')}
								<b onClick={() => setMode('signup')}>{t('signup')}</b>
							</p>
						) : (
							<p>
								{t('haveAccount')}
								<b onClick={() => setMode('login')}>{t('login')}</b>
							</p>
						)}
					</Box>
				</>
			)}
		</Stack>
	);

	if (device === 'mobile') {
		return <Box className={'mobile-glass-card'}>{authCard}</Box>;
	}

	return (
		<Stack className={'join-page'}>
			<Stack className={'container'}>
				<Stack className={'main'}>
					{authCard}
					<Stack className={'right'}>
						<div className={'visual-card'}>
							<img src={'/img/hero-teacher.jpg'} alt={'FAMORA Korean'} />
							<h3>FAMORA Korean</h3>
							<p>{t('heroBody')}</p>
						</div>
						<div style={{ fontSize: 13, color: '#51645B' }}>
							TOPIK I · TOPIK II · Mock Exam · 쏙-쏙 어휘
						</div>
					</Stack>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Join);
