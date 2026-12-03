import React from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useReactiveVar } from '@apollo/client';
import { Avatar, Box } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HistoryIcon from '@mui/icons-material/History';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { userVar } from '../../../apollo/store';
import { logOut } from '../../auth';
import { formatterStr } from '../../utils';

interface MyMenuProps {
	category: string;
}

const MyMenu = ({ category }: MyMenuProps) => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);

	const menuItems = [
		{ key: 'profile', label: t('profile'), icon: <PersonOutlineIcon fontSize="small" /> },
		{ key: 'attempts', label: t('history'), icon: <HistoryIcon fontSize="small" /> },
		{ key: 'vocabulary', label: t('words'), icon: <MenuBookOutlinedIcon fontSize="small" /> },
	];

	const switchTab = (nextKey: string) => {
		void router.push({ pathname: '/mypage', query: { category: nextKey } }, undefined, { shallow: true });
	};

	return (
		<Box component={'aside'} className={'left-config'}>
			<div className={'profile-box'}>
				<Avatar
					src={user?.memberImage || undefined}
					sx={{ width: 72, height: 72, bgcolor: '#155B42', fontSize: 26, fontWeight: 800 }}
				>
					{user?.memberNick?.slice(0, 1).toUpperCase()}
				</Avatar>
				<strong>{user?.memberFullName}</strong>
				<span>@{user?.memberNick}</span>
				<span className={'points-badge'}>
					{formatterStr(user?.memberPoints)} {t('points')}
				</span>
			</div>

			<div className={'menu-list'}>
				{menuItems.map((item) => (
					<div
						key={item.key}
						className={`menu-item ${category === item.key ? 'active' : ''}`}
						onClick={() => switchTab(item.key)}
					>
						{item.icon}
						<span>{item.label}</span>
					</div>
				))}
				<div
					className={'menu-item'}
					style={{ color: '#ad282c' }}
					onClick={async () => {
						await logOut();
						await router.push('/');
					}}
				>
					<LogoutIcon fontSize="small" />
					<span>{t('logout')}</span>
				</div>
			</div>
		</Box>
	);
};

export default MyMenu;
