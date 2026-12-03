import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Alert, Avatar, Box, Stack } from '@mui/material';
import {
	CHANGE_PASSWORD,
	SET_FIRST_PASSWORD,
	UPDATE_MEMBER,
	VERIFY_GMAIL_OTP,
} from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { hydrateSession, oauthStartUrl } from '../../auth';
import { AuthMethod } from '../../enums/member.enum';
import { useMediaUpload } from '../../hooks/useMediaUpload';
import { extractGraphqlError } from '../../utils';
import { sweetMixinErrorAlert, sweetMixinSuccessAlert } from '../../sweetAlert';

const MyProfile = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const uploadMedia = useMediaUpload();

	const [nickname, setNickname] = useState('');
	const [fullName, setFullName] = useState('');
	const [phone, setPhone] = useState('');
	const [age, setAge] = useState('');
	const [oldPassword, setOldPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [otpCode, setOtpCode] = useState('');
	const [saving, setSaving] = useState(false);

	const gmailChallenge =
		typeof router.query.gmailChallenge === 'string' ? router.query.gmailChallenge : '';

	const [updateMember] = useMutation(UPDATE_MEMBER);
	const [changePassword] = useMutation(CHANGE_PASSWORD);
	const [setFirstPassword] = useMutation(SET_FIRST_PASSWORD);
	const [verifyGmailOtp] = useMutation(VERIFY_GMAIL_OTP);

	useEffect(() => {
		if (!user) return;
		setNickname(user.memberNick || '');
		setFullName(user.memberFullName || '');
		setPhone(user.memberPhone || '');
		setAge(user.memberAge != null ? String(user.memberAge) : '');
	}, [user]);

	if (!user) return null;

	const saveProfileHandler = async () => {
		try {
			setSaving(true);
			await updateMember({
				variables: {
					input: {
						nickname: nickname.trim(),
						fullName: fullName.trim(),
						phone: phone.trim() || null,
						age: age.trim() ? Number(age) : null,
					},
				},
			});
			await hydrateSession();
			await sweetMixinSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setSaving(false);
		}
	};

	const uploadAvatarHandler = async (file: File | undefined) => {
		if (!file) return;
		try {
			setSaving(true);
			const media = await uploadMedia(file);
			await updateMember({ variables: { input: { imageId: media.id } } });
			await hydrateSession();
			await sweetMixinSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('uploadError')));
		} finally {
			setSaving(false);
		}
	};

	const passwordHandler = async () => {
		try {
			setSaving(true);
			if (user.hasPassword) {
				await changePassword({ variables: { input: { oldPassword, password: newPassword } } });
			} else {
				await setFirstPassword({ variables: { input: { password: newPassword } } });
			}
			setOldPassword('');
			setNewPassword('');
			await hydrateSession();
			await sweetMixinSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setSaving(false);
		}
	};

	const verifyOtpHandler = async () => {
		if (!gmailChallenge || !otpCode.trim()) return;
		try {
			setSaving(true);
			await verifyGmailOtp({
				variables: { input: { challengeId: gmailChallenge, code: otpCode.trim() } },
			});
			await hydrateSession();
			await sweetMixinSuccessAlert(t('success'));
			await router.replace('/mypage?category=profile', undefined, { shallow: true });
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('invalidCode')));
		} finally {
			setSaving(false);
		}
	};

	return (
		<Box component={'div'} className={'main-config'}>
			<div className={'config-header'}>
				<h2>{t('profile')}</h2>
			</div>

			<Stack direction="row" alignItems="center" spacing={2}>
				<Avatar src={user.memberImage || undefined} sx={{ width: 64, height: 64, bgcolor: '#155B42' }}>
					{user.memberNick.slice(0, 1).toUpperCase()}
				</Avatar>
				<label style={{ cursor: 'pointer' }}>
					<input
						type="file"
						accept="image/jpeg,image/png,image/webp,image/avif"
						hidden
						onChange={(e) => void uploadAvatarHandler(e.target.files?.[0])}
					/>
					<span className={'glass-btn-soft'} style={{ height: 38, padding: '0 16px' }}>
						{t('uploadAvatar')}
					</span>
				</label>
			</Stack>

			<div className={'form-grid'}>
				<div className={'input-box'}>
					<label>{t('nick')}</label>
					<input type="text" value={nickname} onChange={(e) => setNickname(e.target.value)} />
				</div>
				<div className={'input-box'}>
					<label>{t('name')}</label>
					<input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} />
				</div>
				<div className={'input-box'}>
					<label>{t('phone')}</label>
					<input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
				</div>
				<div className={'input-box'}>
					<label>{t('age')}</label>
					<input type="number" min={1} max={120} value={age} onChange={(e) => setAge(e.target.value)} />
				</div>
			</div>

			<Box>
				<button
					type="button"
					disabled={saving}
					className={'glass-btn-primary'}
					onClick={() => void saveProfileHandler()}
				>
					{t('saveChanges')}
				</button>
			</Box>

			{(user.showGmailNotice || gmailChallenge) && (
				<Alert severity="info" sx={{ borderRadius: '18px' }}>
					<strong>{t('gmailTitle')}</strong> — {t('gmailBody')}
					{!gmailChallenge ? (
						<Box mt={1}>
							<a href={oauthStartUrl('google', '/mypage?category=profile', true)}>
								<button type="button" className={'glass-btn-soft'} style={{ height: 36, padding: '0 14px' }}>
									{user.recoveryEmail ? t('gmailReplace') : t('gmailConnect')}
								</button>
							</a>
						</Box>
					) : (
						<Stack direction="row" spacing={1} mt={1.5}>
							<input
								type="text"
								value={otpCode}
								onChange={(e) => setOtpCode(e.target.value)}
								placeholder={t('code')}
								style={{ padding: '8px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
							/>
							<button type="button" className={'glass-btn-primary'} style={{ height: 38 }} onClick={() => void verifyOtpHandler()}>
								{t('verify')}
							</button>
						</Stack>
					)}
				</Alert>
			)}

			<Box pt={2} borderTop="1px solid rgba(18,37,27,0.08)">
				<h3 style={{ fontSize: 18, marginBottom: 12 }}>
					{user.hasPassword ? t('changePassword') : t('createPassword')}
				</h3>
				{user.hasPassword && user.authMethod !== AuthMethod.NICKNAME ? (
					<p style={{ fontSize: 14, color: '#51645B' }}>{t('changePasswordNote')}</p>
				) : (
					<Stack spacing={1.5} maxWidth={420}>
						{user.hasPassword && (
							<input
								type="password"
								placeholder={t('oldPassword')}
								value={oldPassword}
								onChange={(e) => setOldPassword(e.target.value)}
								style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.9)', background: 'rgba(255,255,255,0.75)' }}
							/>
						)}
						<input
							type="password"
							placeholder={t('newPassword')}
							value={newPassword}
							onChange={(e) => setNewPassword(e.target.value)}
							style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.9)', background: 'rgba(255,255,255,0.75)' }}
						/>
						<Box>
							<button
								type="button"
								disabled={saving || newPassword.length < 8}
								className={'glass-btn-soft'}
								onClick={() => void passwordHandler()}
							>
								{t('save')}
							</button>
						</Box>
					</Stack>
				)}
			</Box>
		</Box>
	);
};

export default MyProfile;
