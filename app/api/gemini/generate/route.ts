import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'GEMINI_API_KEY tidak dikonfigurasi.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const { subject, topic, classLevel, count } = await req.json();

    const prompt = `Buatkan ${count || 5} soal pilihan ganda (5 opsi: A, B, C, D, E) untuk Mata Pelajaran "${subject || 'Umum'}" topik "${topic || 'Pengetahuan Umum'}" tingkat kelas "${classLevel || 'SMA/SMK'}".

Format balasan HARUS berupa JSON array murni tanpa pembungkus markdown apapun, dengan struktur persis seperti berikut:
[
  {
    "questionText": "Pertanyaan soal...",
    "options": [
      { "key": "A", "text": "Pilihan A" },
      { "key": "B", "text": "Pilihan B" },
      { "key": "C", "text": "Pilihan C" },
      { "key": "D", "text": "Pilihan D" },
      { "key": "E", "text": "Pilihan E" }
    ],
    "correctOption": "A",
    "scoreWeight": 20
  }
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const rawText = response.text || '';
    const cleanedText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const questions = JSON.parse(cleanedText);

    return NextResponse.json({ success: true, questions });
  } catch (err: unknown) {
    console.error('Gemini question generation error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Gagal membuat soal dengan AI';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
