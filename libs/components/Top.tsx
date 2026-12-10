import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { useReactiveVar } from '@apollo/client';
import { Avatar, Box, Divider, Drawer, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { userVar } from '../../apollo/store';
import { logOut } from '../auth';
import { MemberRole } from '../enums/member.enum';
import { formatterStr } from '../utils';

const locales = [
	{ code: 'uz', label: 'UZ' },
	{ code: 'en', label: 'EN' },
	{ code: 'ko', label: 'KO' },
] as const;

const Top = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [scrolled, setScrolled] = useState(false);
	const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
	const [mobileDrawer, setMobileDrawer] = useState(false);

	/** LIFECYCLES **/
	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY >= 24);
		const compactNav = window.matchMedia('(max-width: 1240px)');
		const closeMenus = () => {
			setMenuAnchor(null);
			setMobileDrawer(false);
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		compactNav.addEventListener('change', closeMenus);
		return () => {
			window.removeEventListener('scroll', onScroll);
			compactNav.removeEventListener('change', closeMenus);
		};
	}, []);

	/** HANDLERS **/
	const changeLocaleHandler = useCallback(
		async (nextLocale: string) => {
			if (nextLocale === router.locale) return;
			await router.push(router.asPath, router.asPath, { locale: nextLocale });
		},
		[router],
	);

	const logoutHandler = async () => {
		setMenuAnchor(null);
		setMobileDrawer(false);
		await logOut();
		await router.push('/');
	};

	const navLinks = [
		{ label: t('home'), href: '/', active: router.pathname === '/' },
		{ label: t('topik'), href: '/topik', active: router.pathname.startsWith('/topik') },
		{ label: 'EPS-TOPIK', href: '/eps-topik', active: router.pathname === '/eps-topik' },
		{ label: t('mock'), href: '/mock-exam', active: router.pathname.startsWith('/mock-exam') },
		{ label: t('vocabularyLibrary'), href: '/vocabulary', active: router.pathname.startsWith('/vocabulary') },
		{ label: t('dailyPractice'), href: '/daily-practice', active: router.pathname.startsWith('/daily-practice') },
		{ label: t('leaderboard'), href: '/leaderboard', active: router.pathname.startsWith('/leaderboard') },
		{ label: 'Emilia AI', href: '/emilia', active: router.pathname === '/emilia' },
	];

	return (
		<>
			<Stack className={'mobile-top'}>
				<Box component={'div'} className={'mobile-nav-bar'}>
					<Link href={'/'}>
						<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} />
					</Link>

					<Box component={'div'} className={'mobile-nav-actions'}>
						<Box
							component={'div'}
							sx={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.6)', borderRadius: '999px', p: '3px' }}
						>
							{locales.map((item) => (
								<button
									key={item.code}
									onClick={() => void changeLocaleHandler(item.code)}
									style={{
										border: 'none',
										borderRadius: '999px',
										padding: '4px 8px',
										fontSize: '11px',
										fontWeight: 700,
										cursor: 'pointer',
										background: router.locale === item.code ? '#155B42' : 'transparent',
										color: router.locale === item.code ? '#fff' : '#51645B',
									}}
								>
									{item.label}
								</button>
							))}
						</Box>
						<IconButton size="small" onClick={() => setMobileDrawer(true)} aria-label={t('navOpen')}>
							<MenuIcon />
						</IconButton>
					</Box>
				</Box>

				<Drawer
					anchor="right"
					open={mobileDrawer}
					onClose={() => setMobileDrawer(false)}
					PaperProps={{
						sx: {
							width: 'min(280px, 100vw)',
							p: 2.5,
							background: 'rgba(246, 250, 253, 0.92)',
							backdropFilter: 'blur(24px)',
						},
					}}
				>
					<Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
						<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} style={{ height: 32 }} />
						<IconButton onClick={() => setMobileDrawer(false)} aria-label={t('navClose')}>
							<CloseIcon />
						</IconButton>
					</Stack>
					<Divider sx={{ mb: 2 }} />
					<Stack spacing={1}>
						{navLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								onClick={() => setMobileDrawer(false)}
								style={{
									padding: '10px 14px',
									borderRadius: 14,
									fontWeight: 600,
									background: link.active ? 'rgba(215, 245, 233, 0.8)' : 'transparent',
									color: link.active ? '#155B42' : '#12251B',
								}}
							>
								{link.label}
							</Link>
						))}
					</Stack>
					<Divider sx={{ my: 2 }} />
					{user ? (
						<Stack spacing={1}>
							<Link href={'/mypage'} onClick={() => setMobileDrawer(false)} style={{ padding: '10px 14px', fontWeight: 700 }}>
								{user.memberNick} · {formatterStr(user.memberPoints)} pts
							</Link>
							{user.role === MemberRole.ADMIN && (
								<Link href={'/_admin'} onClick={() => setMobileDrawer(false)} style={{ padding: '10px 14px', fontWeight: 600 }}>
									{t('admin')}
								</Link>
							)}
							<button
								onClick={() => void logoutHandler()}
								style={{
									padding: '10px 14px',
									borderRadius: 14,
									border: '1px solid rgba(173,40,44,0.2)',
									background: 'rgba(255,255,255,0.7)',
									color: '#ad282c',
									fontWeight: 700,
									cursor: 'pointer',
								}}
							>
								{t('logout')}
							</button>
						</Stack>
					) : (
						<Stack spacing={1}>
							<Link
								href={'/account/join'}
								onClick={() => setMobileDrawer(false)}
								style={{
									padding: '11px 16px',
									borderRadius: 999,
									textAlign: 'center',
									fontWeight: 700,
									background: '#155B42',
									color: '#fff',
								}}
							>
								{t('login')}
							</Link>
							<Link href={'/account/join?mode=signup'} onClick={() => setMobileDrawer(false)} className={'glass-btn-soft'}>
								{t('signup')}
							</Link>
						</Stack>
					)}
				</Drawer>
			</Stack>
			<Stack className={'navbar'}>
				<Stack className={`navbar-main ${scrolled ? 'scrolled' : ''}`}>
					<Box component={'div'} className={'nav-inner'}>
						<Link href={'/'}>
							<Box component={'div'} className={'logo-box'}>
								<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} />
							</Box>
						</Link>

						<Box component={'div'} className={'router-box'}>
							{navLinks.map((link) => (
								<Link key={link.href} href={link.href}>
									<div className={`nav-link ${link.active ? 'active' : ''}`}>
										{link.active && (
											<motion.span
												layoutId="nav-active-pill"
												className={'nav-active-pill'}
												transition={{ type: 'spring', stiffness: 360, damping: 30 }}
											/>
										)}
										<span style={{ position: 'relative', zIndex: 1 }}>{link.label}</span>
									</div>
								</Link>
							))}
						</Box>

						<Box component={'div'} className={'right-box'}>
							<Box component={'div'} className={'lang-switch'} aria-label={t('language')}>
								{locales.map((item) => {
									const isCurrent = router.locale === item.code;
									return (
										<button
											key={item.code}
											type="button"
											className={isCurrent ? 'active' : ''}
											onClick={() => void changeLocaleHandler(item.code)}
										>
											{isCurrent && (
												<motion.span
													layoutId="lang-active-pill"
													className={'lang-active-pill'}
													transition={{ type: 'spring', stiffness: 380, damping: 30 }}
												/>
											)}
											<span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>
										</button>
									);
								})}
							</Box>

							{user ? (
								<>
									<Box
										component={'div'}
										className={'user-chip'}
										onClick={(e) => setMenuAnchor(e.currentTarget)}
									>
										<Avatar
											src={user.memberImage || undefined}
											sx={{ width: 32, height: 32, bgcolor: '#155B42', fontSize: 13, fontWeight: 700 }}
										>
											{user.memberNick?.slice(0, 1).toUpperCase()}
										</Avatar>
										<div className={'user-meta'}>
											<strong>{user.memberNick}</strong>
											<span>{formatterStr(user.memberPoints)} pts</span>
										</div>
									</Box>
									<Menu
										anchorEl={menuAnchor}
										open={Boolean(menuAnchor)}
										onClose={() => setMenuAnchor(null)}
										PaperProps={{
											sx: {
												mt: 1.5,
												minWidth: 210,
												borderRadius: '18px',
												background: 'rgba(255, 255, 255, 0.86)',
												backdropFilter: 'blur(20px)',
												border: '1px solid rgba(255, 255, 255, 0.9)',
											},
										}}
									>
										<Box sx={{ px: 2, py: 1 }}>
											<Typography variant="subtitle2" fontWeight={700}>
												{user.memberFullName}
											</Typography>
											<Typography variant="caption" color="text.secondary">
												@{user.memberNick}
											</Typography>
										</Box>
										<Divider />
										<MenuItem
											onClick={() => {
												setMenuAnchor(null);
												void router.push('/mypage?category=profile');
											}}
										>
											<PersonOutlineIcon fontSize="small" sx={{ mr: 1.2 }} />
											{t('my')}
										</MenuItem>
										<MenuItem
											onClick={() => {
												setMenuAnchor(null);
												void router.push('/mypage?category=vocabulary');
											}}
										>
											<MenuBookOutlinedIcon fontSize="small" sx={{ mr: 1.2 }} />
											{t('words')}
										</MenuItem>
										{user.role === MemberRole.ADMIN && (
											<MenuItem
												onClick={() => {
													setMenuAnchor(null);
													void router.push('/_admin');
												}}
											>
												<AdminPanelSettingsOutlinedIcon fontSize="small" sx={{ mr: 1.2 }} />
												{t('admin')}
											</MenuItem>
										)}
										<Divider />
										<MenuItem onClick={() => void logoutHandler()} sx={{ color: '#ad282c' }}>
											<LogoutIcon fontSize="small" sx={{ mr: 1.2 }} />
											{t('logout')}
										</MenuItem>
									</Menu>
								</>
							) : (
								<Box component={'div'} className={'auth-actions'}>
									<Link href={'/account/join'}>
										<button type="button" className={'btn-login'}>
											{t('login')}
										</button>
									</Link>
									<Link href={'/account/join?mode=signup'}>
										<button type="button" className={'btn-start'}>
											{t('startLearning')}
										</button>
									</Link>
								</Box>
							)}
						</Box>
					</Box>
				</Stack>
			</Stack>
		</>
	);
};

export default Top;
