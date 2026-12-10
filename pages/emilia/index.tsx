import { useEffect, useRef, useState } from 'react';
import type { GetStaticProps } from 'next';
import Image from 'next/image';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { topics, type Turn } from '../../libs/emilia/lessons';
import styles from './emilia.module.css';

type Message = Turn & { label?: string };

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
	props: await serverSideTranslations(locale ?? 'uz', ['common']),
});

function Emilia() {
	const [messages, setMessages] = useState<Message[]>([]);
	const [draft, setDraft] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const history = useRef<HTMLDivElement>(null);
	const busy = useRef(false);

	useEffect(() => {
		if (history.current) history.current.scrollTop = history.current.scrollHeight;
	}, [messages, loading]);

	async function send(question: string) {
		const content = question.trim();
		if (!content || busy.current) return;
		busy.current = true;
		const next: Message[] = [...messages, { role: 'user', content }];
		setMessages(next);
		setError('');
		setDraft('');
		setLoading(true);
		try {
			const response = await fetch('/api/emilia', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ turns: next.slice(-9).map(({ role, content }) => ({ role, content })) }),
			});
			if (!response.ok) throw new Error();
			const data = await response.json();
			if (typeof data.reply !== 'string') throw new Error();
			setMessages([...next, { role: 'assistant', content: data.reply, label: data.mode === 'ai' ? 'Emilia AI' : 'Emilia · Demo dars' }]);
		} catch {
			setMessages(messages);
			setDraft(content);
			setError('Xabar yetib bormadi. Qayta yuboring.');
		} finally {
			busy.current = false;
			setLoading(false);
		}
	}

	return (
		<main className={styles.card} lang="uz">
			<header className={styles.header}>
				<Image src="/img/emilia.webp" width={80} height={80} alt="Emilia, anime uslubidagi koreys tili yordamchisi" />
				<div><h1>Emilia AI</h1><p>Koreys grammatikasi · O‘zbekcha suhbat</p></div>
			</header>
			<div className={styles.history} ref={history} role="log" aria-live="polite" aria-label="Suhbat">
				<p className={styles.greeting}>Salom! Bugun koreys tilida qanday gap tuzishni o‘rganamiz?</p>
				{messages.map((message, index) => (
					<article key={index} className={message.role === 'user' ? styles.user : styles.tutor}>
						<strong>{message.label || 'Siz'}</strong><p>{message.content}</p>
					</article>
				))}
				{loading && <p>Emilia javob tayyorlayapti…</p>}
			</div>
			<div className={styles.topics}>{topics.map(topic => <button key={topic} disabled={loading} onClick={() => void send(topic)}>{topic}</button>)}</div>
			<form className={styles.form} onSubmit={event => { event.preventDefault(); void send(draft); }}>
				<input aria-label="Savolingiz" placeholder="Savolingizni yozing…" maxLength={800} disabled={loading} value={draft} onChange={event => setDraft(event.target.value)} />
				<button disabled={loading || !draft.trim()}>Yuborish</button>
			</form>
			{error && <p role="alert">{error}</p>}
		</main>
	);
}

export default withLayoutBasic(Emilia);
