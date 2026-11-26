import { ChangeEvent, useMemo, useState } from 'react';
import { CheckCircle2, Download, FileJson, FileText, Play, Sparkles, Upload } from 'lucide-react';
import { parseJsonDeck, parsePipeQuestions } from '../data/defaultDecks';
import { Question, QuestionDeck } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface DeckImporterProps {
  onSaveDeck: (deck: QuestionDeck, launchImmediately: boolean) => void;
  onCancel: () => void;
}

const SAMPLE_PIPE_TEXT = `Chính sách tài khóa mở rộng tác động trực tiếp đến yếu tố nào của tổng cầu? | Giảm chi tiêu chính phủ và tăng thuế | Tăng chi tiêu chính phủ hoặc giảm thuế | Tăng lãi suất tái chiết khấu | Giảm cung tiền M2 | B | Chính sách tài khóa mở rộng dùng công cụ tăng G hoặc giảm T để kích thích tổng cầu AD dịch chuyển sang phải. | Hãy nhớ 2 công cụ chính của chính sách tài khóa là G và T.
GDP danh nghĩa khác GDP thực tế ở điểm nào? | GDP thực tế tính theo giá năm hiện hành | GDP danh nghĩa đã loại bỏ yếu tố lạm phát | GDP thực tế loại bỏ biến động giá bằng cách tính theo giá năm gốc | GDP danh nghĩa không tính hàng hóa tiêu dùng | C | GDP thực tế sử dụng giá cố định của năm cơ sở để phản ánh sản lượng thực sự, tách khỏi lạm phát. | Liên hệ với năm gốc (base year).
Khi Ngân hàng Trung ương mua trái phiếu chính phủ trên thị trường mở (OMO), cung tiền sẽ biến động ra sao? | Cung tiền tăng lên | Cung tiền giảm xuống | Cung tiền không đổi | Thuế thu nhập tăng theo | A | NHTW bơm tiền ra nền kinh tế để mua lại trái phiếu từ các NHTM, làm tăng dự trữ và mở rộng cung tiền. | Mua vào = bơm tiền ra ngoài thị trường.`;

const SAMPLE_JSON = {
  title: 'Kinh tế Vĩ mô — Đề ôn tập mẫu',
  subject: 'Kinh tế học',
  bossName: 'Thực thể Lạm phát',
  questions: [
    {
      question: 'Chỉ số nào phản ánh mức giá chung của giỏ hàng hóa tiêu dùng điển hình?',
      options: ['GDP Deflator', 'CPI', 'PPI', 'GNP'],
      correctIndex: 1,
      explanation: 'CPI (Consumer Price Index) đo lường biến động giá cả của giỏ hàng hóa và dịch vụ tiêu dùng.',
      hint: 'Viết tắt của Consumer Price Index.',
    },
    {
      question: 'Đường Phillips ngắn hạn mô tả mối quan hệ đánh đổi giữa hai yếu tố nào?',
      options: [
        'Lạm phát và Tỷ lệ thất nghiệp',
        'Lãi suất và Tỷ giá hối đoái',
        'Xuất khẩu và Nhập khẩu',
        'Thuế và Chi tiêu công',
      ],
      correctIndex: 0,
      explanation: 'Trong ngắn hạn, khi tỷ lệ thất nghiệp giảm xuống thấp, áp lực lạm phát thường có xu hướng tăng lên.',
    },
  ],
};

export function DeckImporter({ onSaveDeck, onCancel }: DeckImporterProps) {
  const [mode, setMode] = useState<'text' | 'json'>('text');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [bossName, setBossName] = useState('');

  const [rawText, setRawText] = useState('');
  const [jsonQuestions, setJsonQuestions] = useState<Question[]>([]);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonFileName, setJsonFileName] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const pipeParsed = useMemo(() => parsePipeQuestions(rawText), [rawText]);

  const activeQuestions = mode === 'text' ? pipeParsed.questions : jsonQuestions;

  const handleLoadSampleText = () => {
    soundEngine.playClick();
    if (!title.trim()) setTitle('Kinh tế Vĩ mô — Ôn thi giữa kỳ');
    if (!subject.trim()) setSubject('Kinh tế học');
    if (!bossName.trim()) setBossName('Bóng ma Lạm phát');
    setRawText(SAMPLE_PIPE_TEXT);
    setFormError(null);
  };

  const handleJsonUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setJsonFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const result = parseJsonDeck(text);
      if (result.error) {
        setJsonError(result.error);
        setJsonQuestions([]);
      } else {
        setJsonError(null);
        setJsonQuestions(result.questions);
        if (result.title && !title.trim()) setTitle(result.title);
        if (result.subject && !subject.trim()) setSubject(result.subject);
        if (result.bossName && !bossName.trim()) setBossName(result.bossName);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleJson = () => {
    soundEngine.playClick();
    const blob = new Blob([JSON.stringify(SAMPLE_JSON, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studyarena-sample-deck.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (launchImmediately: boolean) => {
    if (activeQuestions.length === 0) {
      setFormError('Vui lòng nhập hoặc tải lên ít nhất 1 câu hỏi hợp lệ trước khi lưu.');
      return;
    }

    const finalTitle = title.trim() || 'Bộ đề ôn tập tự tạo';
    const finalSubject = subject.trim() || 'Môn học tự chọn';
    const finalBoss = bossName.trim() || `Boss ${finalSubject}`;

    const newDeck: QuestionDeck = {
      id: `deck-${Date.now()}`,
      title: finalTitle,
      subject: finalSubject,
      bossName: finalBoss,
      description: `Bộ đề tự nhập gồm ${activeQuestions.length} câu hỏi môn ${finalSubject}.`,
      isBuiltIn: false,
      createdAt: Date.now(),
      questions: activeQuestions,
    };

    soundEngine.playCorrect();
    onSaveDeck(newDeck, launchImmediately);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-400">
            Import thông minh <span aria-hidden="true">·</span> Lưu tự động vào trình duyệt
          </p>
          <h1 className="font-display text-2xl font-extrabold text-slate-50 sm:text-3xl">
            Tạo đề ôn tập mới
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onCancel();
          }}
          className="rounded-xl border border-slate-700 border-b-[3px] border-b-slate-950 bg-[#131C31] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-[#1B2742]"
        >
          Quay lại
        </button>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:p-8 space-y-6">
        {/* Metadata Inputs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="deck-title" className="block text-xs font-semibold text-slate-300">
              Tên bộ đề
            </label>
            <input
              id="deck-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Giải phẫu học — Chương Thần kinh"
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="deck-subject" className="block text-xs font-semibold text-slate-300">
              Môn học
            </label>
            <input
              id="deck-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="VD: Y khoa / Kinh tế / CNTT"
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="deck-boss" className="block text-xs font-semibold text-slate-300">
              Tên Boss đại diện
            </label>
            <input
              id="deck-boss"
              type="text"
              value={bossName}
              onChange={(e) => setBossName(e.target.value)}
              placeholder="VD: Thần Canh Giữ Tri Thức"
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0B1120] p-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('text');
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                mode === 'text'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Dán văn bản nhanh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('json');
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                mode === 'json'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>Tải file .JSON</span>
            </button>
          </div>

          {mode === 'text' ? (
            <button
              type="button"
              onClick={handleLoadSampleText}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Chèn bộ đề mẫu để thử ngay</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDownloadSampleJson}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Tải file JSON mẫu</span>
            </button>
          )}
        </div>

        {/* Raw Text Mode */}
        {mode === 'text' ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#0B1120] p-3.5 text-xs leading-relaxed text-slate-300">
              <span className="font-semibold text-slate-100">Cú pháp mỗi dòng: </span>
              <code className="font-mono text-sky-300">
                Câu hỏi | Đáp án A | Đáp án B | Đáp án C | Đáp án D | Đáp án đúng (A/B/C/D) | Giải thích
              </code>
            </div>

            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setFormError(null);
              }}
              placeholder="Dán mỗi câu hỏi trên 1 dòng theo cú pháp trên..."
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:text-sm"
            />

            {pipeParsed.errors.length > 0 && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200 space-y-1">
                <p className="font-semibold text-rose-300">
                  Phát hiện {pipeParsed.errors.length} dòng chưa đúng định dạng:
                </p>
                {pipeParsed.errors.slice(0, 3).map((err) => (
                  <p key={err.lineNumber}>
                    Dòng {err.lineNumber}: {err.reason}
                  </p>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* JSON Upload Mode */
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-700 bg-[#0B1120] p-8 text-center transition-colors hover:border-sky-400/60">
              <Upload className="h-7 w-7 text-sky-400" />
              <span className="text-sm font-semibold text-slate-200">
                {jsonFileName ? `Đã chọn: ${jsonFileName}` : 'Chọn file .json từ máy tính'}
              </span>
              <span className="text-xs text-slate-400">
                Hỗ trợ mảng câu hỏi hoặc đối tượng có trường title, bossName, questions
              </span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleJsonUpload}
                className="hidden"
              />
            </label>

            {jsonError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                {jsonError}
              </div>
            )}
          </div>
        )}

        {/* Live Parsed Preview Status */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2
              className={`h-4 w-4 ${
                activeQuestions.length > 0 ? 'text-emerald-400' : 'text-slate-600'
              }`}
            />
            <span className="text-slate-300">
              Đã nhận diện hợp lệ:{' '}
              <strong className="font-mono tabular-nums text-emerald-400">
                {activeQuestions.length}
              </strong>{' '}
              câu hỏi
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#1B2742] px-5 py-3 text-sm font-bold text-slate-100 hover:bg-[#233254] active:translate-y-[2px] active:border-b-2"
            >
              Lưu bộ đề
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/40 border-b-[4px] border-b-emerald-800 bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2"
            >
              <Play className="h-4 w-4" />
              <span>Lưu & Đấu Boss ngay</span>
            </button>
          </div>
        </div>

        {formError && <p className="text-xs font-semibold text-rose-400">{formError}</p>}
      </section>
    </main>
  );
}
