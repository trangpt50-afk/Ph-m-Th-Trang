import { useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { getNormalizedAllowedDomains, isEmailAllowed } from '../config/auth';
import { auth, googleProvider } from '../firebase';
import { soundEngine } from '../utils/sound';
import { ArenaAvatar } from './ArenaAvatar';

interface AuthGateProps {
  externalError?: string | null;
}

export function AuthGate({ externalError }: AuthGateProps) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const projectId = firebaseConfig.projectId;
  const firebaseAuthSettingsUrl = `https://console.firebase.google.com/project/${projectId}/authentication/settings`;
  const gcpCredentialsUrl = `https://console.cloud.google.com/apis/credentials?project=${projectId}`;

  const displayedError = errorMsg ?? externalError ?? null;

  const handleGoogleLogin = async () => {
    if (isSigningIn) return;
    soundEngine.playClick();
    setErrorMsg(null);
    setErrorCode(null);
    setIsSigningIn(true);

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const email = credential.user.email ?? '';

      if (!isEmailAllowed(email)) {
        const allowedList = getNormalizedAllowedDomains().join(', ');
        await signOut(auth);
        soundEngine.playWrong();
        setErrorMsg(
          `Truy cập bị từ chối: Tài khoản ${email || 'này'} không thuộc các đuôi email được phép (${allowedList}).`
        );
        return;
      }

      soundEngine.playCorrect();
    } catch (err: unknown) {
      soundEngine.playWrong();
      const firebaseErr = err as { code?: string; message?: string };
      const code = firebaseErr?.code ?? '';
      const rawMessage = firebaseErr?.message ?? '';

      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Bạn đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(
          'Trình duyệt đang chặn cửa sổ bật lên (popup) của Google. Vui lòng bật cho phép popup rồi thử lại.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setErrorCode(code);
        setErrorMsg(
          `Tên miền "${currentHostname}" chưa được cấp phép trong Firebase Authentication (Authorized domains). Hãy mở mục hướng dẫn bên dưới để thêm tên miền này.`
        );
        setShowHelp(true);
      } else if (
        rawMessage.includes('requests-from-referer') ||
        rawMessage.includes('API_KEY_HTTP_REFERRER_BLOCKED')
      ) {
        setErrorCode(code || 'api-key-referrer-blocked');
        setErrorMsg(
          `API Key của dự án đang chặn truy cập từ "${currentHostname}". Hãy thêm "${currentHostname}/*" vào HTTP referrers của Browser key trên Google Cloud Console.`
        );
        setShowHelp(true);
      } else if (code === 'auth/operation-not-allowed') {
        setErrorCode(code);
        setErrorMsg(
          'Nhà cung cấp đăng nhập Google chưa được bật trong Firebase Authentication → Sign-in method.'
        );
        setShowHelp(true);
      } else if (code !== 'auth/cancelled-popup-request') {
        setErrorCode(code || null);
        setErrorMsg(
          rawMessage || 'Đăng nhập Firebase Google thất bại. Vui lòng thử lại.'
        );
        setShowHelp(true);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCopyHostname = async () => {
    if (!currentHostname) return;
    try {
      await navigator.clipboard.writeText(currentHostname);
      setCopiedDomain(true);
      soundEngine.playClick();
      setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1120] px-4 py-10 text-[#F1F5F9]">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#131C31] p-7 sm:p-9 space-y-6">
        {/* Brand & Avatar Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <ArenaAvatar
            role="player"
            alt="StudyArena Scholar"
            sizeClass="w-20 h-20"
          />

          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-50">
              StudyArena
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Đăng nhập bằng tài khoản Google (Gmail) qua Firebase Auth để vào Đấu trường Đánh Boss, luyện Flashcard và lưu tiến độ ôn tập.
            </p>
          </div>
        </div>

        {/* Allowed Domains Notice */}
        {getNormalizedAllowedDomains().length > 0 && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 text-center text-xs font-medium text-sky-200">
            <ShieldCheck className="h-4 w-4 shrink-0 text-sky-400" />
            <span>
              Chấp nhận email:{' '}
              <strong className="font-mono text-sky-100">
                {getNormalizedAllowedDomains().join(' · ')}
              </strong>
            </span>
          </div>
        )}

        {/* Official Google Sign-In Button */}
        <div className="flex flex-col items-center space-y-4 border-y border-slate-800/80 py-6">
          <button
            type="button"
            disabled={isSigningIn}
            onClick={() => void handleGoogleLogin()}
            className="inline-flex h-[44px] w-[280px] items-center justify-center gap-3 rounded-md border border-[#dadce0] bg-white px-4 text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f8f9fa] active:bg-[#f1f3f4] disabled:cursor-wait disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {isSigningIn ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-[#4285F4]" />
                <span>Đang xác thực Google...</span>
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="h-5 w-5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>Đăng nhập với Google</span>
              </>
            )}
          </button>
        </div>

        {/* Error Alert */}
        {displayedError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div className="space-y-1">
              {errorCode && (
                <p className="font-mono text-[11px] font-semibold text-rose-300">
                  Mã lỗi: {errorCode}
                </p>
              )}
              <p>{displayedError}</p>
            </div>
          </div>
        )}

        {/* Firebase Authorized Domains Helper for Cloudflare Deployment */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowHelp((p) => !p)}
            className="flex w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-sky-300"
          >
            <span>Sửa lỗi không đăng nhập được khi triển khai lên Cloudflare</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                showHelp ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showHelp && (
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4 text-xs leading-relaxed text-slate-300 space-y-3">
              <div className="space-y-1.5">
                <p className="font-semibold text-slate-100">
                  1. Thêm tên miền Cloudflare vào Firebase Authorized domains:
                </p>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#131C31] px-2.5 py-1.5">
                  <code className="truncate font-mono text-[11px] text-sky-300">
                    {currentHostname}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyHostname()}
                    className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    {copiedDomain ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Đã chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Chép</span>
                      </>
                    )}
                  </button>
                </div>
                <a
                  href={firebaseAuthSettingsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                >
                  <span>Mở Firebase Authentication Settings ({projectId})</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="space-y-1 border-t border-slate-800/80 pt-2.5">
                <p className="font-semibold text-slate-100">
                  2. Nếu báo lỗi chặn API Key (HTTP Referrer):
                </p>
                <p className="text-slate-400">
                  Thêm <code className="font-mono text-sky-300">https://{currentHostname}/*</code> vào mục Website restrictions của Browser key.
                </p>
                <a
                  href={gcpCredentialsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                >
                  <span>Mở Google Cloud API Credentials</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400">
          Boss Battle 100 HP <span aria-hidden="true">·</span> Flashcard 3D{' '}
          <span aria-hidden="true">·</span> Sổ tay câu sai
        </p>
      </div>
    </div>
  );
}
