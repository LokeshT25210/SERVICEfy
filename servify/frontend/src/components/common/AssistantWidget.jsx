import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Send,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';

const SAMPLE_PROMPTS = [
  'My kitchen sink pipe is leaking urgently',
  'AC is blowing warm air and needs servicing',
  'MCB keeps tripping in our apartment',
];

export default function AssistantWidget() {
  const { selectedCity } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const askAssistant = async (promptText) => {
    const q = (promptText ?? input).trim();
    if (!q) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/assistant/recommend', {
        message: q,
        city: selectedCity,
      });
      setResult({ query: q, ...data });
      if (!promptText) setInput('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Assistant could not connect right now. Try searching directly.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[340px] sm:w-[390px] rounded-3xl bg-white/95 backdrop-blur-xl border border-[#E5E5E5] shadow-2xl overflow-hidden flex flex-col max-h-[540px]">
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#252525] to-[#B7161B] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="font-display font-bold text-sm leading-tight">
                  SERVIFY AI Assistant
                </p>
                <p className="text-[11px] text-white/75">
                  Smart service matcher • {selectedCity}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              aria-label="Close AI Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 overflow-y-auto flex-1 text-xs">
            <div className="p-3 rounded-2xl bg-[#F5F5F5] text-[#252525]/85">
              Describe your home issue (e.g., leaking pipe, AC not cooling, shifting) and I’ll recommend the best verified professional in <strong>{selectedCity}</strong>.
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => askAssistant(chip)}
                  disabled={loading}
                  className="px-2.5 py-1.5 rounded-full bg-white border border-[#E5E5E5] hover:border-[#E31E24] text-[11px] font-semibold text-[#252525] cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {loading && (
              <div className="p-3 rounded-2xl bg-[#E31E24]/5 text-[#E31E24] font-semibold">
                Finding the best verified pros near {selectedCity}...
              </div>
            )}

            {error && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-[#E31E24] font-semibold">
                {error}
              </div>
            )}

            {result && !loading && (
              <div className="space-y-2.5 pt-1">
                <div className="p-3 rounded-2xl bg-[#252525] text-white space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-white/70">
                    <span>{result.suggestedCategory}</span>
                    <span>
                      {result.mode === 'gemini' ? 'Gemini AI' : 'Smart Matcher'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    {result.reply.replace(/\*\*/g, '')}
                  </p>
                </div>

                {Array.isArray(result.recommendations) &&
                  result.recommendations.map((p) => (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-2xl bg-white border border-[#E5E5E5] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs text-[#252525] truncate">
                            {p.name}
                          </p>
                          {p.emergency && (
                            <Zap className="w-3 h-3 text-[#E31E24] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#252525]/65 truncate">
                          {p.area}, {p.city} • ₹{p.hourlyRate}/hr •{' '}
                          <Star className="w-3 h-3 inline fill-amber-400 text-amber-400" />{' '}
                          {p.rating}
                        </p>
                      </div>
                      <Link
                        to={`/book/${p.id}${result.urgent ? '?emergency=true' : ''}`}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E31E24] text-white text-[11px] font-bold shrink-0"
                      >
                        Book
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAssistant();
            }}
            className="p-3 border-t border-[#E5E5E5] bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe what needs fixing..."
              className="flex-1 px-3 py-2 rounded-full bg-[#F5F5F5] text-xs focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-full bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-50 text-white flex items-center justify-center cursor-pointer"
              aria-label="Ask Assistant"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#252525] hover:bg-[#E31E24] text-white text-xs font-bold shadow-xl transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E31E24] group-hover:text-white" />
          <span>AI Service Assistant</span>
        </button>
      )}
    </div>
  );
}
