import type { AppProps } from 'next/app';
import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { ApolloProvider } from '@apollo/client';
import { appWithTranslation } from 'next-i18next';
import { MotionConfig, motion } from 'framer-motion';
import { useRouter } from 'next/router';
import { lightTheme } from '../scss/MaterialTheme';
import { useApollo } from '../apollo/client';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';

const App = ({ Component, pageProps }: AppProps) => {
	const [theme] = useState(lightTheme);
	const client = useApollo(pageProps.initialApolloState);
	const router = useRouter();

	return (
		<ApolloProvider client={client}>
			<ThemeProvider theme={theme}>
				<MotionConfig reducedMotion="user">
					<CssBaseline />
					<motion.div
						key={router.pathname}
						initial={{ opacity: 0.94, y: 4 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
					>
						<Component {...pageProps} />
					</motion.div>
				</MotionConfig>
			</ThemeProvider>
		</ApolloProvider>
	);
};

export default appWithTranslation(App);
