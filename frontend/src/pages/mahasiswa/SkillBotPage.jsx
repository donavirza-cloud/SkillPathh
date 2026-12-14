import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MAHASISWA_MENU } from '../../config/menus';
import api from '../../services/api';

const DEFAULT_PROMPTS = [
  'Skill apa yang masih perlu saya tingkatkan?',
  'Berapa hasil tes terakhir saya?',
  'Materi apa yang sebaiknya saya pelajari?',
  'Bagaimana perkembangan kemampuan saya?',
  'Apakah portofolio saya sudah dinilai?',
  'Apa rekomendasi jalur belajar saya?',
  'Apa perbedaan skill dasar dan lanjutan?',
];

export default function SkillBotPage() {
  const [messages, setMessages] = useState([]);
  const [prompts, setPrompts] = useState(DEFAULT_PROMPTS);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadHistory = () => {
    api.get('/chatbot/history').then((res) => {
      setMessages(res.data.data?.messages || []);
      const serverPrompts = res.data.data?.suggested_prompts;
      if (serverPrompts?.length > 0) {
        setPrompts(Array.from(new Set([...DEFAULT_PROMPTS.slice(0, 5), ...serverPrompts])));
      }
    });
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendText = async (text) => {
    if (!text.trim() || sending) return;
    setSending(true);
    setInput('');
    try {
      const res = await api.post('/chatbot/message', { pesan: text.trim() });
      const { user_message, bot_message } = res.data.data;
      setMessages((prev) => [...prev, user_message, bot_message]);
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    await api.delete('/chatbot/history');
    setMessages([]);
  };

  return (
    <DashboardLayout menuItems={MAHASISWA_MENU} roleLabel="Portal Mahasiswa">
      <div className="space-y-4 h-[calc(100vh-8.5rem)] flex flex-col">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 flex items-center gap-2">
              <Bot className="w-6 h-6 text-purple-600" />
              SkillBot Konsultasi Kompetensi
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Terhubung langsung ke data kompetensi, tes, portofolio, dan jalur belajar Anda di MySQL.
            </p>
          </div>
          <button
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Bersihkan Chat
          </button>
        </div>

        {/* Prompt chips */}
        <div className="flex flex-wrap gap-2">
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => sendText(p)}
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-navy-900 hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <Sparkles className="w-3 h-3 text-purple-600" />
              {p}
            </button>
          ))}
        </div>

        {/* Chat box */}
        <div className="flex-1 card-surface p-5 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <p className="font-bold text-navy-900">Mulai Konsultasi dengan SkillBot</p>
              <p className="text-xs max-w-md">
                Pilih pertanyaan cepat di atas atau ketik pertanyaan tentang skor tes, skill gap, portofolio, maupun rekomendasi materi Anda.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.pengirim === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    m.pengirim === 'user'
                      ? 'bg-gradient-to-r from-navy-900 to-blue-700 text-white'
                      : 'bg-slate-100 text-slate-800 border border-slate-200/70'
                  }`}
                >
                  {m.pesan}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendText(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanyakan perkembangan skill, hasil tes, atau jalur belajar Anda..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-bold hover:opacity-95 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Kirim
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
