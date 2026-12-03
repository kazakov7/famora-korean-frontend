import React, { useEffect, useRef, useState } from 'react';
import {
	animate,
	motion,
	useMotionTemplate,
	useMotionValue,
	useSpring,
	useTransform,
} from 'framer-motion';

const FLOATING_GLYPHS = [
	{ char: '한', top: '14%', left: '7%', size: 78, duration: 16, delay: 0 },
	{ char: '글', top: '26%', right: '8%', size: 68, duration: 19, delay: 1.5 },
	{ char: '읽', top: '52%', left: '5%', size: 62, duration: 22, delay: 0.8 },
	{ char: '쓰', top: '66%', right: '6%', size: 74, duration: 18, delay: 2.2 },
	{ char: '말', top: '82%', left: '14%', size: 58, duration: 20, delay: 1.1 },
	{ char: '꿈', top: '40%', right: '14%', size: 54, duration: 24, delay: 3 },
];

export const AmbientMotionBackdrop = () => {
	const mouseX = useMotionValue(0);
	const mouseY = useMotionValue(0);
	const smoothX = useSpring(mouseX, { stiffness: 45, damping: 24 });
	const smoothY = useSpring(mouseY, { stiffness: 45, damping: 24 });

	const layerSlowX = useTransform(smoothX, [-1, 1], [-18, 18]);
	const layerSlowY = useTransform(smoothY, [-1, 1], [-14, 14]);
	const layerReverseX = useTransform(smoothX, [-1, 1], [22, -22]);
	const layerReverseY = useTransform(smoothY, [-1, 1], [16, -16]);

	useEffect(() => {
		const onMove = (e: MouseEvent) => {
			const nx = (e.clientX / window.innerWidth) * 2 - 1;
			const ny = (e.clientY / window.innerHeight) * 2 - 1;
			mouseX.set(nx);
			mouseY.set(ny);
		};
		window.addEventListener('mousemove', onMove, { passive: true });
		return () => window.removeEventListener('mousemove', onMove);
	}, [mouseX, mouseY]);

	return (
		<div className={'ambient-motion-layer'} aria-hidden="true">
			<motion.div className={'aura-orb orb-sky'} style={{ x: layerSlowX, y: layerSlowY }} />
			<motion.div className={'aura-orb orb-mint'} style={{ x: layerReverseX, y: layerSlowY }} />
			<motion.div className={'aura-orb orb-sakura'} style={{ x: layerSlowX, y: layerReverseY }} />
			<motion.div className={'aura-orb orb-lavender'} style={{ x: layerReverseX, y: layerReverseY }} />

			{FLOATING_GLYPHS.map((glyph, idx) => (
				<motion.span
					key={glyph.char + idx}
					className={'floating-hangul-glyph'}
					style={{
						top: glyph.top,
						left: glyph.left,
						right: glyph.right,
						fontSize: glyph.size,
						x: idx % 2 === 0 ? layerSlowX : layerReverseX,
					}}
					animate={{
						y: [-14, 16, -14],
						rotate: [-4, 4, -4],
						opacity: [0.035, 0.075, 0.035],
					}}
					transition={{
						duration: glyph.duration,
						delay: glyph.delay,
						repeat: Infinity,
						ease: 'easeInOut',
					}}
				>
					{glyph.char}
				</motion.span>
			))}
		</div>
	);
};

interface GlassTiltCardProps {
	children: React.ReactNode;
	className?: string;
	intensity?: number;
	onClick?: () => void;
}

export const GlassTiltCard = ({ children, className = '', intensity = 8, onClick }: GlassTiltCardProps) => {
	const ref = useRef<HTMLDivElement | null>(null);
	const rx = useMotionValue(0);
	const ry = useMotionValue(0);
	const spotX = useMotionValue(50);
	const spotY = useMotionValue(50);
	const [hovered, setHovered] = useState(false);

	const rotateX = useSpring(rx, { stiffness: 220, damping: 24 });
	const rotateY = useSpring(ry, { stiffness: 220, damping: 24 });
	const spotlight = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, rgba(255, 255, 255, 0.72), transparent 65%)`;

	const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
		const el = ref.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		const px = (e.clientX - rect.left) / rect.width;
		const py = (e.clientY - rect.top) / rect.height;
		rx.set((0.5 - py) * intensity * 2);
		ry.set((px - 0.5) * intensity * 2);
		spotX.set(px * 100);
		spotY.set(py * 100);
	};

	const handleLeave = () => {
		setHovered(false);
		rx.set(0);
		ry.set(0);
	};

	return (
		<motion.div
			ref={ref}
			className={`glass-tilt-wrapper ${className}`}
			onMouseEnter={() => setHovered(true)}
			onMouseMove={handleMove}
			onMouseLeave={handleLeave}
			onClick={onClick}
			whileHover={{ y: -5 }}
			whileTap={{ scale: 0.985 }}
			style={{
				rotateX,
				rotateY,
				transformStyle: 'preserve-3d',
				transformPerspective: 1100,
				position: 'relative',
			}}
		>
			{children}
			<motion.div
				className={'glass-specular-sheen'}
				aria-hidden="true"
				style={{
					background: spotlight,
					opacity: hovered ? 1 : 0,
				}}
			/>
		</motion.div>
	);
};

export const MagneticPill = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
	const ref = useRef<HTMLDivElement | null>(null);
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const springX = useSpring(x, { stiffness: 260, damping: 18 });
	const springY = useSpring(y, { stiffness: 260, damping: 18 });

	const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
		const el = ref.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		const dx = e.clientX - (rect.left + rect.width / 2);
		const dy = e.clientY - (rect.top + rect.height / 2);
		x.set(dx * 0.16);
		y.set(dy * 0.16);
	};

	const reset = () => {
		x.set(0);
		y.set(0);
	};

	return (
		<motion.div
			ref={ref}
			className={className}
			onMouseMove={handleMove}
			onMouseLeave={reset}
			whileTap={{ scale: 0.96 }}
			style={{ x: springX, y: springY, display: 'inline-block' }}
		>
			{children}
		</motion.div>
	);
};

interface MotionRevealProps {
	children: React.ReactNode;
	delay?: number;
	className?: string;
}

export const MotionReveal = ({ children, delay = 0, className = '' }: MotionRevealProps) => {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y: 26, filter: 'blur(8px)' }}
			whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
			viewport={{ once: true, amount: 0.16 }}
			transition={{
				duration: 0.65,
				delay,
				ease: [0.22, 1, 0.36, 1],
			}}
		>
			{children}
		</motion.div>
	);
};

export const AnimatedCounter = ({ value, suffix = '' }: { value: number; suffix?: string }) => {
	const [display, setDisplay] = useState(0);
	const currentRef = useRef(0);

	useEffect(() => {
		const controls = animate(currentRef.current, value, {
			duration: 1.35,
			ease: [0.22, 1, 0.36, 1],
			onUpdate: (latest) => {
				const rounded = Math.round(latest);
				currentRef.current = rounded;
				setDisplay(rounded);
			},
		});
		return () => controls.stop();
	}, [value]);

	return (
		<>
			{display.toLocaleString()}
			{suffix}
		</>
	);
};
