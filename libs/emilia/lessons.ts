export const topics = [
	'Grammatikani o‘rgat',
	'은/는 va 이/가 farqi',
	'O‘tgan zamonni tushuntir',
	'Menga mini-test ber',
] as const;

const particleLesson = `은/는 gap mavzusini bildiradi: “kim yoki nima haqida gapiryapmiz?”
• Undoshdan keyin 은: 학생은 (o‘quvchi haqida).
• Unlidan keyin 는: 저는 (men haqimda).

이/가 gapning egasini ko‘rsatadi. “Kim keldi?” kabi savollarda javobni ajratib ko‘rsatishi mumkin.
• Undoshdan keyin 이: 학생이.
• Unlidan keyin 가: 친구가.

누가 왔어요? — Kim keldi?
친구가 왔어요. — Do‘stim keldi.

Mashq: 학생__ 왔어요. «Kim keldi?» degan savolga javob berish uchun qaysi qo‘shimchani qo‘yasiz?`;

const pastLesson = `Koreys tilida odobli o‘tgan zamon: fe’l negizi + 았어요 yoki 었어요.
• Negizning oxirgi unlisi ㅏ yoki ㅗ bo‘lsa, odatda 았어요: 가다 → 갔어요 (bordim).
• Boshqa unlilarda odatda 었어요: 먹다 → 먹었어요 (yedim).
• 하다 → 했어요 (qildim).

어제 학교에 갔어요. — Kecha maktabga bordim.
점심을 먹었어요. — Tushlik qildim.

Mashq: “Kecha ishladim” jumlasini 어제 va 일하다 yordamida yozing.`;

const sentenceLesson = `Salom! Koreys grammatikasini oddiy gapdan boshlaymiz. Fe’l odatda gap oxirida keladi.

저는 물을 마셔요. — Men suv ichaman.
• 저는 — men (gap mavzusi)
• 물을 — suvni (to‘ldiruvchi)
• 마셔요 — ichaman (fe’l)

저는 책을 읽어요. — Men kitob o‘qiyman.
을/를 to‘ldiruvchini belgilaydi: undoshdan keyin 을, unlidan keyin 를 keladi.

Mashq: “Men qahva ichaman” jumlasini tuzing. Qahva — 커피.`;

const quiz = 'Mini-test: “Men kitob o‘qiyman” jumlasida 책 so‘zidan keyin qaysi qo‘shimcha keladi?\n\n저는 책__ 읽어요.\nA) 을\nB) 를\n\nA yoki B deb yozing.';

export type Turn = { role: 'user' | 'assistant'; content: string };

export function demoReply(turns: Turn[]) {
	const text = turns[turns.length - 1].content.toLowerCase().replace(/[‘’ʻʼ`]/g, "'");
	const previous = turns.slice(0, -1).reverse().find((turn) => turn.role === 'assistant')?.content;

	if (previous === quiz && /^[ab을를][.!]?$/.test(text)) {
		return /^[a을]/.test(text)
			? 'To‘g‘ri! 책 undosh bilan tugaydi, shuning uchun 을 keladi. 저는 책을 읽어요. — Men kitob o‘qiyman.'
			: 'Bu yerda A) 을 kerak. 책 undosh bilan tugaydi. Unlidan keyin 를 keladi: 커피를.';
	}
	if (previous === sentenceLesson && text.includes('커피')) {
		return text.replace(/[\s.!。]/g, '') === '저는커피를마셔요' || text.replace(/[\s.!。]/g, '') === '커피를마셔요'
			? 'To‘g‘ri! 커피 unlida tugagani uchun 를 qo‘shildi. 저는 커피를 마셔요. — Men qahva ichaman.'
			: 'Namuna: 저는 커피를 마셔요. 커피 unlida tugaydi, shu sababli 를 qo‘shamiz. Fe’l 마셔요 gap oxirida keladi.';
	}
	if (previous === particleLesson && /^(학생)?[이가][.!]?$/.test(text)) {
		return 'Bu gapda 학생이 왔어요 deyiladi. 학생 undosh bilan tugagani uchun 이 qo‘shiladi. — O‘quvchi keldi.';
	}
	if (previous === pastLesson && text.includes('일')) {
		return 'Namuna: 어제 일했어요. — Kecha ishladim. 일하다 fe’li o‘tgan zamonda 일했어요 bo‘ladi.';
	}
	if (/mini.?test|mashq|test ber/.test(text)) return quiz;
	if (/o'tgan|otgan|았어요|었어요|했어요/.test(text)) return pastLesson;
	if (/[은는이가]/.test(text) && /farq|qo'shimcha|[\/]/.test(text)) return particleLesson;
	if (/grammatik|gap tuz|^salom[!.]?$/.test(text)) return sentenceLesson;
	return 'Demo rejimida quyidagi mini-darslar tayyor: gap tuzish, 은/는 va 이/가, o‘tgan zamon va mini-test. Mavzulardan birini tanlang.';
}
