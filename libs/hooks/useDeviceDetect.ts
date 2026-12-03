import { useEffect, useState } from 'react';

const useDeviceDetect = (): string => {
	const [device, setDevice] = useState('desktop');

	useEffect(() => {
		const checkDevice = () => {
			const userAgent = navigator.userAgent;
			const isMobileAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
			const isNarrow = window.innerWidth <= 900;
			setDevice(isMobileAgent || isNarrow ? 'mobile' : 'desktop');
		};
		checkDevice();
		window.addEventListener('resize', checkDevice);
		return () => window.removeEventListener('resize', checkDevice);
	}, []);

	return device;
};

export default useDeviceDetect;
