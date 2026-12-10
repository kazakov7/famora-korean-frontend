import type { NextApiRequest, NextApiResponse } from 'next';
import { demoReply, type Turn } from '../../libs/emilia/lessons';

const instructions = 'Sen Famora Korean platformasidagi Emilia AI, koreys tili yordamchisisan. O‘zbek tilida sodda va aniq javob ber. Grammatikada qoida, Hangulda 2 ta tabiiy misol va o‘zbekcha tarjima, keyin qisqa mashq ber. Til noaniq bo‘lsa koreys tilini nazarda tut. O‘quvchi mashqqa javob bersa, aniq xato va tuzatishni tushuntir. TOPIK bahosi yoki rasmiy ma’lumotni taxmin qilma. Boshqa mavzularni koreys tilini o‘rganishga qaytar. Oddiy matnda javob ber.';
let windowStart = 0;
let modelCalls = 0;

function validTurn(turn: unknown): turn is Turn {
	if (!turn || typeof turn !== 'object') return false;
	const { role, content } = turn as Partial<Turn>;
	return (role === 'user' || role === 'assistant')
		&& typeof content === 'string' && content.trim().length > 0
		&& content.length <= (role === 'user' ? 800 : 5000);
}

export const config = { api: { bodyParser: { sizeLimit: '80kb' } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	res.setHeader('Cache-Control', 'no-store');
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		return res.status(405).json({ error: 'POST so‘rovi kerak.' });
	}
	if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
		return res.status(415).json({ error: 'JSON so‘rovi kerak.' });
	}

	const turns: unknown = req.body?.turns;
	if (!Array.isArray(turns) || turns.length < 1 || turns.length > 9 || turns.length % 2 !== 1
		|| !turns.every((turn, index) => validTurn(turn) && turn.role === (index % 2 ? 'assistant' : 'user'))) {
		return res.status(400).json({ error: 'Savolingizni 800 belgidan oshirmay yozing.' });
	}

	const key = process.env.OPENAI_API_KEY;
	const model = process.env.EMILIA_OPENAI_MODEL;
	const fallback = (reason: 'unconfigured' | 'busy' | 'unavailable') =>
		res.status(200).json({ mode: 'demo', reason, reply: demoReply(turns) });
	if (!key || !model) return fallback('unconfigured');

	const now = Date.now();
	if (now - windowStart >= 60_000) {
		windowStart = now;
		modelCalls = 0;
	}
	if (modelCalls >= 20) return fallback('busy');
	modelCalls += 1;

	try {
		const response = await fetch('https://api.openai.com/v1/responses', {
			method: 'POST',
			headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
			body: JSON.stringify({ model, instructions, input: turns, store: false, max_output_tokens: 900 }),
			signal: AbortSignal.timeout(15_000),
		});
		if (!response.ok) return fallback('unavailable');

		const data = await response.json();
		const reply = data.output
			?.flatMap((item: { type: string; content?: { type: string; text?: string }[] }) =>
				item.type === 'message' ? (item.content ?? []) : [])
			.filter((part: { type: string }) => part.type === 'output_text')
			.map((part: { text: string }) => part.text)
			.join('\n').trim();
		if (!reply || reply.length > 5000 || data.status !== 'completed') return fallback('unavailable');

		return res.status(200).json({ mode: 'ai', reply });
	} catch {
		return fallback('unavailable');
	}
}
