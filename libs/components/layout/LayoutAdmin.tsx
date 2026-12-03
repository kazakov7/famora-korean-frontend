import React, { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import type { Theme } from '@mui/material/styles';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { AppBar, Avatar, Box, Divider, Drawer, IconButton, Menu, MenuItem, Stack, Toolbar, Typography, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import HomeIcon from '@mui/icons-material/Home';
import AdminMenuList from '../admin/AdminMenuList';
import { authCheckingVar, userVar } from '../../../apollo/store';
import { hydrateSession, logOut } from '../../auth';
import { MemberRole } from '../../enums/member.enum';

const drawerWidth = 270;

const withAdminLayout = (Component: ComponentType<any>) => {
	return (props: any) => {
		const router = useRouter();
		const user = useReactiveVar(userVar);
		const checking = useReactiveVar(authCheckingVar);
		const desktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'));
		const [drawerOpen, setDrawerOpen] = useState(false);
		const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);

		/** LIFECYCLES **/
		useEffect(() => {
			void hydrateSession();
		}, []);

		useEffect(() => {
			if (!checking && (!user || user.role !== MemberRole.ADMIN)) {
				void router.replace('/');
			}
		}, [checking, router, user]);

		useEffect(() => {
			setDrawerOpen(false);
		}, [desktop, router.asPath]);

		if (checking || !user || user.role !== MemberRole.ADMIN) {
			return null;
		}

		return (
			<main id={'pc-wrap'} className={'admin ambient-canvas'}>
				<Box component={'div'} sx={{ display: 'flex', minHeight: '100vh' }}>
					<AppBar
						position="fixed"
						elevation={0}
						sx={{
							width: desktop ? `calc(100% - ${drawerWidth}px)` : '100%',
							background: 'rgba(255, 255, 255, 0.62)',
							backdropFilter: 'blur(20px)',
							borderBottom: '1px solid rgba(255, 255, 255, 0.85)',
							color: '#12251B',
						}}
					>
						<Toolbar sx={{ justifyContent: 'space-between' }}>
							<Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
								{!desktop && (
									<IconButton onClick={() => setDrawerOpen(true)} aria-label="Open admin menu">
										<MenuIcon />
									</IconButton>
								)}
								<Typography variant="subtitle1" fontWeight={700} noWrap>
									FAMORA Korean · Admin Console
								</Typography>
							</Stack>
							<Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0 }}>
								<Link href={'/'} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600 }}>
									<HomeIcon fontSize="small" />
									Site
								</Link>
								<IconButton onClick={(e) => setAnchorElUser(e.currentTarget)} sx={{ p: 0 }}>
									<Avatar src={user.memberImage || undefined} sx={{ bgcolor: '#155B42', width: 36, height: 36 }}>
										{user.memberNick?.slice(0, 1).toUpperCase()}
									</Avatar>
								</IconButton>
							</Stack>
							<Menu
								anchorEl={anchorElUser}
								open={Boolean(anchorElUser)}
								onClose={() => setAnchorElUser(null)}
							>
								<MenuItem onClick={() => void router.push('/mypage')}>Profile</MenuItem>
								<MenuItem
									onClick={async () => {
										setAnchorElUser(null);
										await logOut();
										await router.push('/');
									}}
									sx={{ color: '#ad282c' }}
								>
									<LogoutIcon fontSize="small" sx={{ mr: 1 }} />
									Logout
								</MenuItem>
							</Menu>
						</Toolbar>
					</AppBar>

					<Drawer
						variant={desktop ? 'permanent' : 'temporary'}
						open={desktop || drawerOpen}
						onClose={() => setDrawerOpen(false)}
						anchor="left"
						sx={{
							width: desktop ? drawerWidth : 0,
							flexShrink: 0,
							'& .MuiDrawer-paper': {
								width: drawerWidth,
								maxWidth: '100vw',
								boxSizing: 'border-box',
								background: 'rgba(255, 255, 255, 0.65)',
								backdropFilter: 'blur(22px)',
								borderRight: '1px solid rgba(255, 255, 255, 0.88)',
							},
						}}
					>
						<Toolbar sx={{ flexDirection: 'column', alignItems: 'flex-start', py: 2, gap: 1.5 }}>
							<Link href={'/'}>
								<img src={'/img/famora-korean-logo-light.svg'} alt={'FAMORA Korean'} style={{ height: 34 }} />
							</Link>
							<Stack direction="row" alignItems="center" spacing={1.2}>
								<Avatar src={user.memberImage || undefined} sx={{ bgcolor: '#155B42', width: 34, height: 34 }}>
									{user.memberNick?.slice(0, 1).toUpperCase()}
								</Avatar>
								<div>
									<Typography variant="body2" fontWeight={700}>
										{user.memberNick}
									</Typography>
									<Typography variant="caption" color="text.secondary">
										{user.role}
									</Typography>
								</div>
							</Stack>
						</Toolbar>
						<Divider />
						<AdminMenuList />
					</Drawer>

					<Box component={'div'} id={'bunker'} sx={{ flexGrow: 1, minWidth: 0 }}>
						<Component {...props} />
					</Box>
				</Box>
			</main>
		);
	};
};

export default withAdminLayout;
