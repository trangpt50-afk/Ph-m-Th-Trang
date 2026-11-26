import { ChangeEvent, DragEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  FileText,
  FileUp,
  Loader2,
  Play,
  Sparkles,
  Upload,
} from 'lucide-react';
import { parseJsonDeck, parseSmartQuestions } from '../data/defaultDecks';
import { Question, QuestionDeck } from '../types/quiz';
import { extractTextFromFile } from '../utils/fileExtractor';
import { soundEngine } from '../utils/sound';

interface DeckImporterProps {
  onSaveDeck: (deck: QuestionDeck, launchImmediately: boolean) => void;
  onCancel: () => void;
}

const SAMPLE_COMBINED_TEXT = `Câu 1. Đáp án nào sau đây đúng nhất về các loại văn bản thông tin?
A. Văn bản thông tin là loại văn bản chủ yếu dùng để cung cấp thông tin như báo cáo, bản tin, thông báo, thư từ, diễn văn, tiểu luận.
B. Văn bản thông tin chỉ gồm bốn loại là hiến pháp, luật, bộ luật và nghị quyết.
C. Văn bản thông tin chỉ dùng để đăng tải bình luận trên mạng xã hội.
D. Văn bản thông tin chỉ bao gồm luận án và nghiên cứu khoa học chuyên sâu.
Đáp án: A

Câu 2. Văn bản “Nghệ thuật truyền thống của người Việt” (Nguyễn Văn Huyên) thuộc loại văn bản gì?
A. Văn bản hành chính.
B. Văn bản thông tin.
C. Văn bằng, chứng chỉ.
D. Văn bản khoa học chuyên ngành.
Đáp án đúng: B
Giải thích: Tác phẩm cung cấp tri thức khách quan về nghệ thuật truyền thống của dân tộc Việt Nam.

Chính sách tài khóa mở rộng tác động trực tiếp đến tổng cầu bằng cách nào? | Giảm chi tiêu công và tăng thuế | Tăng chi tiêu công hoặc giảm thuế | Tăng lãi suất tái chiết khấu | Giảm cung tiền M2 | B | Tăng chi tiêu chính phủ (G) hoặc giảm thuế (T) giúp kích thích tổng cầu AD.`;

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
  const [activeTab, setActiveTab] = useState<'file' | 'text'>('file');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [bossName, setBossName] = useState('');

  const [rawText, setRawText] = useState('');
  const [jsonQuestions, setJsonQuestions] = useState<Question[] | null>(null);

  const [isExtracting, setIsExtracting] = useState(false);
  const [extractStatus, setExtractStatus] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const smartParsed = useMemo(() => parseSmartQuestions(rawText), [rawText]);

  const activeQuestions = jsonQuestions ?? smartParsed.questions;
  const activeErrors = jsonQuestions ? [] : smartParsed.errors;

  const processSelectedFile = async (file: File) => {
    setFileError(null);
    setFormError(null);
    setIsExtracting(true);
    setExtractStatus('Đang trích xuất dữ liệu từ file...');
    setUploadedFileName(file.name);

    try {
      const extracted = await extractTextFromFile(file, (msg) => {
        setExtractStatus(msg);
      });

      if (extracted.kind === 'json') {
        const parsedJson = parseJsonDeck(extracted.content);
        if (parsedJson.error) {
          setFileError(parsedJson.error);
          setJsonQuestions(null);
        } else {
          setJsonQuestions(parsedJson.questions);
          setRawText('');
          if (parsedJson.title && !title.trim()) setTitle(parsedJson.title);
          if (parsedJson.subject && !subject.trim()) setSubject(parsedJson.subject);
          if (parsedJson.bossName && !bossName.trim()) setBossName(parsedJson.bossName);
          soundEngine.playCorrect();
        }
      } else {
        setJsonQuestions(null);
        setRawText(extracted.content);
        if (!title.trim()) {
          const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
          if (cleanName) setTitle(cleanName);
        }
        soundEngine.playCorrect();
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể đọc nội dung file. Vui lòng kiểm tra lại định dạng.';
      setFileError(msg);
      soundEngine.playWrong();
    } finally {
      setIsExtracting(false);
      setExtractStatus('');
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleLoadSampleText = () => {
    soundEngine.playClick();
    setJsonQuestions(null);
    setFileError(null);
    setFormError(null);
    if (!title.trim()) setTitle('Ngữ văn & Kinh tế — Bộ đề mẫu');
    if (!subject.trim()) setSubject('Tổng hợp');
    if (!bossName.trim()) setBossName('Hộ vệ Tri thức');
    setRawText(SAMPLE_COMBINED_TEXT);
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
    if (isExtracting) return;
    if (activeQuestions.length === 0) {
      setFormError('Vui lòng tải lên file hoặc dán ít nhất 1 câu hỏi hợp lệ trước khi lưu.');
      soundEngine.playWrong();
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
            Hỗ trợ Word (.docx), PDF (.pdf), TXT & Văn bản thô{' '}
            <span aria-hidden="true">·</span> Xử lý trực tiếp trên trình duyệt
          </p>
          <h1 className="font-display text-2xl font-extrabold text-slate-50 sm:text-3xl">
            Tạo / Nhập bộ đề mới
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
        {/* Deck Metadata Inputs */}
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
              placeholder="VD: Ngữ văn 10 — Văn bản thông tin"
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
              placeholder="VD: Ngữ văn / Y khoa / Kinh tế"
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
              placeholder="VD: Thủ lĩnh Tri thức"
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0B1120] p-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab('file');
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                activeTab === 'file'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>Tải file Word / PDF / TXT</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab('text');
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                activeTab === 'text'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Dán văn bản trực tiếp</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleLoadSampleText}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Dán dữ liệu mẫu</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSampleJson}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Tải JSON mẫu</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Drag & Drop / File Picker (.docx, .pdf, .txt, .json) */}
        {activeTab === 'file' && (
          <div className="space-y-4">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-7 text-center transition-colors ${
                isDragging
                  ? 'border-sky-400 bg-sky-500/10'
                  : 'border-slate-700 bg-[#0B1120] hover:border-sky-400/60'
              }`}
            >
              {isExtracting ? (
                <>
                  <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-sky-300">
                      {extractStatus || 'Đang trích xuất dữ liệu từ file...'}
                    </p>
                    <p className="text-xs text-slate-400">
                      Vui lòng chờ trong giây lát, file được xử lý hoàn toàn trên máy của bạn.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-sky-400">
                    <FileText className="h-7 w-7" />
                    <Upload className="h-7 w-7" />
                    <FileJson className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-100">
                      {uploadedFileName
                        ? `Đã tải file: ${uploadedFileName}`
                        : 'Kéo thả hoặc bấm để chọn file (.docx, .pdf, .txt, .json)'}
                    </p>
                    <p className="text-xs text-slate-400">
                      Nội dung đề thi Word/PDF sẽ tự động được trích xuất xuống ô xem trước bên dưới để bạn kiểm tra.
                    </p>
                  </div>
                </>
              )}

              <input
                type="file"
                accept=".docx,.pdf,.txt,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/json"
                onChange={handleFileInputChange}
                className="hidden"
                disabled={isExtracting}
              />
            </label>

            {fileError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <p>{fileError}</p>
              </div>
            )}

            {jsonQuestions && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <span>
                  Đã nhập dữ liệu từ file JSON (<strong>{jsonQuestions.length}</strong> câu hỏi).
                </span>
                <button
                  type="button"
                  onClick={() => setJsonQuestions(null)}
                  className="font-semibold text-emerald-300 underline hover:text-emerald-200"
                >
                  Chuyển sang nhập văn bản
                </button>
              </div>
            )}
          </div>
        )}

        {/* Format Guide */}
        {!jsonQuestions && (
          <div className="rounded-xl bg-[#0B1120] p-4 text-xs leading-relaxed text-slate-300 space-y-2">
            <p className="font-semibold text-slate-100">
              Bộ phân tích tự động nhận diện cả 2 định dạng sau:
            </p>
            <p>
              <strong className="text-sky-300">1. Định dạng gạch đứng (|):</strong>{' '}
              <code className="font-mono text-slate-200">
                Câu hỏi | Đáp án A | Đáp án B | Đáp án C | Đáp án D | Đáp án đúng | Giải thích (tùy chọn)
              </code>
            </p>
            <p>
              <strong className="text-emerald-300">2. Định dạng đề thi Word / PDF tự nhiên:</strong>{' '}
              Bắt đầu bằng <code className="font-mono text-slate-200">Câu 1.</code> /{' '}
              <code className="font-mono text-slate-200">Bài 1.</code> /{' '}
              <code className="font-mono text-slate-200">1.</code>, theo sau là{' '}
              <code className="font-mono text-slate-200">A. B. C. D.</code> và dòng{' '}
              <code className="font-mono text-slate-200">Đáp án: A</code> (hoặc{' '}
              <code className="font-mono text-slate-200">Đáp án đúng: B</code>).
            </p>
          </div>
        )}

        {/* Shared Editable Preview / Direct Paste Textarea */}
        {!jsonQuestions && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="preview-textarea" className="text-xs font-semibold text-slate-300">
                {activeTab === 'file'
                  ? 'Xem trước & chỉnh sửa nhanh nội dung đã trích xuất'
                  : 'Dán nội dung câu hỏi vào đây'}
              </label>
              {rawText.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setRawText('');
                    setUploadedFileName(null);
                    setFormError(null);
                  }}
                  className="text-xs font-medium text-slate-400 hover:text-rose-400"
                >
                  Xóa nội dung
                </button>
              )}
            </div>

            <textarea
              id="preview-textarea"
              rows={10}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setFormError(null);
              }}
              placeholder={
                activeTab === 'file'
                  ? 'Sau khi chọn file .docx, .pdf hoặc .txt, toàn bộ nội dung sẽ xuất hiện tại đây để bạn kiểm tra hoặc chỉnh sửa...'
                  : 'Dán danh sách câu hỏi theo định dạng gạch đứng (|) hoặc đề thi Word/PDF (Câu 1. ... A. ... B. ... C. ... D. ... Đáp án: A)...'
              }
              className="w-full rounded-xl border border-slate-700 bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:text-sm"
            />
          </div>
        )}

        {/* Format Errors / Warnings */}
        {activeErrors.length > 0 && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-1.5">
            <p className="flex items-center gap-1.5 font-bold text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Phát hiện {activeErrors.length} câu/dòng cần kiểm tra lại định dạng:</span>
            </p>
            <div className="max-h-36 overflow-y-auto space-y-1 pl-1">
              {activeErrors.map((err, idx) => (
                <p key={`${err.lineNumber}-${idx}`}>
                  <span className="font-mono font-semibold text-amber-100">
                    Dòng {err.lineNumber}:
                  </span>{' '}
                  {err.reason}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Confirmation Summary & Save Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2
              className={`h-5 w-5 shrink-0 ${
                activeQuestions.length > 0 ? 'text-emerald-400' : 'text-slate-600'
              }`}
            />
            {activeQuestions.length > 0 ? (
              <span className="font-semibold text-emerald-300">
                Đã nhận diện thành công{' '}
                <strong className="font-mono tabular-nums text-emerald-200">
                  {activeQuestions.length}
                </strong>{' '}
                câu hỏi!
              </span>
            ) : (
              <span className="text-slate-400">Chưa có câu hỏi hợp lệ nào được nhận diện</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isExtracting}
              onClick={() => handleSubmit(false)}
              className="whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#1B2742] px-5 py-3 text-sm font-bold text-slate-100 hover:bg-[#233254] active:translate-y-[2px] active:border-b-2 disabled:opacity-50"
            >
              Lưu bộ đề
            </button>

            <button
              type="button"
              disabled={isExtracting}
              onClick={() => handleSubmit(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/40 border-b-[4px] border-b-emerald-800 bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 disabled:opacity-50"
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
