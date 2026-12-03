import React, { useEffect } from 'react';
import Head from 'next/head';
import { Stack } from '@mui/material';
import Top from '../Top';
import Footer from '../Footer';
import HeroShowcase from '../homepage/HeroShowcase';
import { AmbientMotionBackdrop } from '../common/GlassMotion';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { hydrateSession } from '../../auth';

const withLayoutMain = (Component: any) => {
	return (props: any) => {
		const device = useDeviceDetect();

		/** LIFECYCLES **/
		useEffect(() => {
			void hydrateSession();
		}, []);

		if (device === 'mobile') {
			return (
				<>
					<Head>
						<title>FAMORA Korean · TOPIK & Koreys tili</title>
						<meta name={'title'} content={'FAMORA Korean'} />
					</Head>
					<Stack id={'mobile-wrap'} className={'ambient-canvas'}>
						<AmbientMotionBackdrop />
						<Stack id={'top'}>
							<Top />
						</Stack>

						<Stack className={'mobile-hero'}>
							<HeroShowcase mobile />
						</Stack>

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<Stack id={'footer'}>
							<Footer />
						</Stack>
					</Stack>
				</>
			);
		}

		return (
			<>
				<Head>
					<title>FAMORA Korean · TOPIK & Koreys tili</title>
					<meta name={'title'} content={'FAMORA Korean'} />
				</Head>
				<Stack id={'pc-wrap'} className={'ambient-canvas'}>
					<AmbientMotionBackdrop />
					<Stack id={'top'}>
						<Top />
					</Stack>

					<Stack className={'header-main'}>
						<Stack className={'container'}>
							<HeroShowcase />
						</Stack>
					</Stack>

					<Stack id={'main'}>
						<Component {...props} />
					</Stack>

					<Stack id={'footer'}>
						<Footer />
					</Stack>
				</Stack>
			</>
		);
	};
};

export default withLayoutMain;
