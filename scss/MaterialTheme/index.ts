import { createTheme } from '@mui/material/styles';
import shadow from './shadow';
import typography from './typography';

export const lightTheme = createTheme({
	palette: {
		mode: 'light',
		background: {
			default: '#f5f9fc',
			paper: 'rgba(255, 255, 255, 0.72)',
		},
		primary: {
			contrastText: '#ffffff',
			main: '#155B42',
			dark: '#104732',
			light: '#8BD8AE',
		},
		secondary: {
			main: '#3B82F6',
			contrastText: '#ffffff',
		},
		text: {
			primary: '#12251B',
			secondary: '#51645B',
		},
	},
	shape: {
		borderRadius: 18,
	},
	shadows: shadow as any,
	typography,
	components: {
		MuiCssBaseline: {
			styleOverrides: {
				body: {
					backgroundColor: '#f5f9fc',
					color: '#12251B',
				},
			},
		},
		MuiButton: {
			styleOverrides: {
				root: {
					borderRadius: 999,
					fontWeight: 600,
					boxShadow: 'none',
					textTransform: 'none',
					'&:hover': {
						boxShadow: 'none',
					},
				},
			},
		},
		MuiPaper: {
			styleOverrides: {
				root: {
					backdropFilter: 'blur(20px)',
					WebkitBackdropFilter: 'blur(20px)',
					backgroundImage: 'none',
				},
			},
		},
		MuiOutlinedInput: {
			styleOverrides: {
				root: {
					borderRadius: 16,
					backgroundColor: 'rgba(255, 255, 255, 0.65)',
				},
			},
		},
	},
});
