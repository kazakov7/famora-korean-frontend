import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import PermMediaOutlinedIcon from '@mui/icons-material/PermMediaOutlined';

const AdminMenuList = () => {
	const router = useRouter();
	const { t } = useTranslation('common');

	const items = [
		{ label: t('adminHome'), href: '/_admin', icon: <DashboardOutlinedIcon /> },
		{ label: t('tests'), href: '/_admin/exams', icon: <QuizOutlinedIcon /> },
		{ label: t('menus'), href: '/_admin/menus', icon: <AccountTreeOutlinedIcon /> },
		{ label: t('media'), href: '/_admin/media', icon: <PermMediaOutlinedIcon /> },
	];

	return (
		<List sx={{ px: 1.5, py: 2 }}>
			{items.map((item) => {
				const active =
					item.href === '/_admin' ? router.pathname === '/_admin' : router.pathname.startsWith(item.href);
				return (
					<Link key={item.href} href={item.href}>
						<ListItemButton
							sx={{
								borderRadius: '14px',
								mb: 0.5,
								backgroundColor: active ? '#155B42' : 'transparent',
								color: active ? '#ffffff' : '#12251B',
								'&:hover': {
									backgroundColor: active ? '#104732' : 'rgba(215, 245, 233, 0.55)',
								},
							}}
						>
							<ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>{item.icon}</ListItemIcon>
							<ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} />
						</ListItemButton>
					</Link>
				);
			})}
		</List>
	);
};

export default AdminMenuList;
