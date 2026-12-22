import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import api from '../../services/api';

export default function CaptchaBox({
  value,
  onChange,
  onChallengeLoad,
  refreshKey = 0,
  error = '',
}) {
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [offlineMsg, setOfflineMsg] = useState('');
  const reqCounterRef = useRef(0);

  const loadChallenge = useCallback(async () => {
    const reqId = ++reqCounterRef.current;
    setLoading(true);
    setOfflineMsg('');
    try {
      const { data } = await api.get('/auth/captcha');
      if (reqId !== reqCounterRef.current) return;
      if (!data?.captchaId || !data?.imageDataUrl) {
        setImageDataUrl('');
        setOfflineMsg('Backend API is not connected yet.');
        return;
      }
      setImageDataUrl(data.imageDataUrl);
      onChallengeLoad?.(data.captchaId);
      onChange?.('');
    } catch {
      if (reqId !== reqCounterRef.current) return;
      setImageDataUrl('');
      setOfflineMsg('Backend server is offline (start Spring Boot on port 8080).');
    } finally {
      if (reqId === reqCounterRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadChallenge();
    return () => {
      reqCounterRef.current += 1;
    };
  }, [refreshKey, loadChallenge]);

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#252525]">
        Security CAPTCHA
      </label>
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#E5E5E5] shrink-0">
          {imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt="CAPTCHA challenge"
              className="h-11 w-[156px] rounded-lg select-none"
            />
          ) : (
            <div className="h-11 w-[156px] rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[11px] font-medium text-[#252525]/60">
              {loading ? 'Loading...' : 'CAPTCHA Offline'}
            </div>
          )}
          <button
            type="button"
            onClick={loadChallenge}
            disabled={loading}
            title="Refresh CAPTCHA"
            className="w-8 h-9 rounded-lg hover:bg-[#F5F5F5] flex items-center justify-center text-[#252525]/70 hover:text-[#E31E24] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div
          className={`flex-1 min-w-[120px] flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border ${
            error ? 'border-[#E31E24]' : 'border-[#E5E5E5] focus-within:border-[#E31E24]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#252525]/45 shrink-0" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange?.(e.target.value.toUpperCase())}
            placeholder="Enter code"
            maxLength={6}
            autoComplete="off"
            className="w-full text-sm font-mono font-bold tracking-widest uppercase bg-transparent focus:outline-none"
          />
        </div>
      </div>
      {offlineMsg && <p className="text-[11px] text-amber-700 font-medium">{offlineMsg}</p>}
      {error && <p className="text-xs text-[#E31E24]">{error}</p>}
    </div>
  );
}
