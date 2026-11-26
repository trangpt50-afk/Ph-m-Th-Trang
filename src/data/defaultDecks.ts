import { Question, QuestionDeck } from '../types/quiz';

export const BUILTIN_OOP_DECK: QuestionDeck = {
  id: 'builtin-oop-15',
  title: 'Lập trình Hướng đối tượng (OOP)',
  subject: 'Khoa học Máy tính',
  bossName: 'Kiến trúc sư Cổ đại',
  description:
    '15 câu hỏi trọng tâm về 4 tính chất OOP, nguyên lý SOLID, Interface vs Abstract Class và Design Patterns.',
  isBuiltIn: true,
  createdAt: 1700000000000,
  questions: [
    {
      id: 'oop-1',
      question:
        'Tính chất nào trong OOP cho phép che giấu dữ liệu nội bộ của đối tượng và chỉ cho phép truy cập thông qua các phương thức công khai?',
      options: [
        'Tính kế thừa (Inheritance)',
        'Tính đóng gói (Encapsulation)',
        'Tính đa hình (Polymorphism)',
        'Tính trừu tượng (Abstraction)',
      ],
      correctIndex: 1,
      explanation:
        'Tính đóng gói (Encapsulation) kết hợp dữ liệu (thuộc tính) và hành vi (phương thức) vào một lớp, đồng thời dùng phạm vi truy cập (private/protected) để bảo vệ trạng thái bên trong.',
      hint: 'Hãy nghĩ đến việc đặt thuộc tính ở mức private và cung cấp getter/setter.',
    },
    {
      id: 'oop-2',
      question:
        'Sự khác biệt cốt lõi giữa Method Overloading (Nạp chồng) và Method Overriding (Ghi đè) là gì?',
      options: [
        'Overloading xảy ra ở các lớp khác nhau; Overriding xảy ra trong cùng một lớp',
        'Overloading quyết định tại lúc chạy (runtime); Overriding quyết định tại lúc biên dịch (compile-time)',
        'Overloading cùng tên khác danh sách tham số trong một lớp; Overriding lớp con viết lại phương thức của lớp cha',
        'Overloading chỉ dùng cho static method; Overriding chỉ dùng cho constructor',
      ],
      correctIndex: 2,
      explanation:
        'Overloading (đa hình tĩnh) có cùng tên phương thức nhưng khác kiểu hoặc số lượng tham số trong cùng lớp. Overriding (đa hình động) cho phép lớp con định nghĩa lại phương thức đã có chữ ký giống hệt ở lớp cha.',
      hint: 'Liên hệ với khái niệm đa hình lúc biên dịch (compile-time) và lúc chạy (runtime).',
    },
    {
      id: 'oop-3',
      question:
        'Trong thiết kế SOLID, chữ "S" (Single Responsibility Principle) phát biểu điều gì?',
      options: [
        'Mỗi lớp chỉ nên có một lý do duy nhất để thay đổi',
        'Mỗi phương thức chỉ được phép chứa một câu lệnh return',
        'Mỗi chương trình chỉ nên có một lớp Singleton duy nhất',
        'Lớp con chỉ được kế thừa từ một lớp cha duy nhất',
      ],
      correctIndex: 0,
      explanation:
        'Nguyên lý Đơn trách nhiệm (SRP) quy định một lớp hoặc module chỉ nên đảm nhiệm một trách nhiệm nghiệp vụ duy nhất, tức là chỉ có một lý do để thay đổi khi yêu cầu nghiệp vụ biến động.',
      hint: 'Từ khóa của SRP là "one reason to change" (một lý do để thay đổi).',
    },
    {
      id: 'oop-4',
      question:
        'Khi nào bạn nên ưu tiên sử dụng Interface thay vì Abstract Class trong Java/C#/TypeScript?',
      options: [
        'Khi các lớp cần chia sẻ chung nhiều thuộc tính trạng thái và code khởi tạo constructor',
        'Khi muốn định nghĩa một "hợp đồng hành vi" mà nhiều lớp không cùng cây kế thừa có thể triển khai',
        'Khi cần khai báo các trường dữ liệu protected mutable dùng chung',
        'Khi muốn ngăn chặn mọi lớp con ghi đè phương thức',
      ],
      correctIndex: 1,
      explanation:
        'Interface mô tả khả năng/hành vi ("can-do") và cho phép một lớp triển khai nhiều interface cùng lúc, rất lý tưởng cho các lớp không chung nguồn gốc kế thừa ("is-a").',
      hint: 'So sánh quan hệ "is-a" (lớp trừu tượng) với hợp đồng hành vi "can-do".',
    },
    {
      id: 'oop-5',
      question:
        'Nguyên lý Liskov Substitution (LSP) bị vi phạm trong tình huống kinh điển nào sau đây?',
      options: [
        'Lớp Dog kế thừa lớp Animal và ghi đè phương thức makeSound()',
        'Lớp Square kế thừa lớp Rectangle nhưng làm sai lệch hành vi độc lập giữa setWidth() và setHeight()',
        'Lớp UserService nhận Logger qua constructor thay vì tự khởi tạo bên trong',
        'Lớp ArrayList triển khai giao diện List',
      ],
      correctIndex: 1,
      explanation:
        'Trong toán học hình vuông là hình chữ nhật, nhưng trong OOP việc sửa chiều rộng của Square làm thay đổi luôn chiều cao sẽ phá vỡ kỳ vọng (invariant) của code gọi lớp cha Rectangle.',
      hint: 'Một ví dụ rất nổi tiếng về hình học: thay đổi cạnh này lại làm biến dạng cạnh kia.',
    },
    {
      id: 'oop-6',
      question:
        'Ưu điểm chính của Composition (Kết hợp) so với Inheritance (Kế thừa) là gì?',
      options: [
        'Giảm thiểu liên kết chặt (tight coupling) và cho phép thay đổi hành vi linh hoạt lúc chạy',
        'Tự động truy cập được mọi thành viên private của lớp thành phần',
        'Loại bỏ hoàn toàn nhu cầu viết interface',
        'Làm tăng độ sâu cây kế thừa để dễ quản lý',
      ],
      correctIndex: 0,
      explanation:
        'Composition ("has-a") tránh được sự phụ thuộc cứng vào cấu trúc nội bộ của lớp cha và cho phép hoán đổi thành phần (dependency) linh hoạt ngay tại runtime.',
      hint: 'Kế thừa tạo liên kết rất chặt lúc biên dịch; kết hợp lắp ghép các đối tượng linh hoạt hơn.',
    },
    {
      id: 'oop-7',
      question:
        'Từ khóa `static` gắn vào một thuộc tính của lớp có ý nghĩa gì?',
      options: [
        'Thuộc tính đó không thể thay đổi giá trị sau khi gán lần đầu',
        'Thuộc tính đó thuộc về bản thân lớp và được dùng chung cho mọi đối tượng (instance) của lớp',
        'Thuộc tính đó chỉ tồn tại bên trong phạm vi một vòng lặp',
        'Thuộc tính đó tự động được mã hóa trong bộ nhớ Heap',
      ],
      correctIndex: 1,
      explanation:
        'Thành viên static gắn liền với cấp độ lớp (class-level), cấp phát một bản sao duy nhất dùng chung cho tất cả thực thể và có thể truy cập trực tiếp qua tên lớp.',
      hint: 'Phân biệt giữa biến thuộc từng đối tượng riêng lẻ (instance) và biến dùng chung của cả lớp.',
    },
    {
      id: 'oop-8',
      question:
        'Nguyên lý Open/Closed Principle (OCP) khuyến khích thiết kế phần mềm theo hướng nào?',
      options: [
        'Mở cho việc chỉnh sửa mã nguồn cũ, đóng cho việc tạo lớp mới',
        'Mở rộng hành vi bằng cách thêm mã mới mà không phải sửa đổi mã nguồn đang chạy ổn định',
        'Đóng tất cả các hàm bằng từ khóa private và chỉ mở khi cần debug',
        'Tự động mở và đóng kết nối cơ sở dữ liệu sau mỗi lần truy vấn',
      ],
      correctIndex: 1,
      explanation:
        'OCP ("Open for extension, closed for modification") thường đạt được nhờ trừu tượng hóa (Interface/Abstract Class) và đa hình, giúp thêm tính năng mới mà ít gây lỗi hồi quy cho code cũ.',
      hint: 'Open for extension, closed for modification.',
    },
    {
      id: 'oop-9',
      question:
        'Trong OOP, Constructor (Hàm khởi tạo) có đặc điểm nào sau đây?',
      options: [
        'Phải có kiểu trả về là void hoặc boolean',
        'Chỉ được phép có tối đa một constructor trong mỗi lớp',
        'Có tên trùng với tên lớp và tự động được gọi khi tạo mới đối tượng',
        'Luôn mang phạm vi truy cập private',
      ],
      correctIndex: 2,
      explanation:
        'Constructor không khai báo kiểu trả về, mang tên trùng tên lớp (hoặc tên đặc biệt như __init__/constructor tùy ngôn ngữ), dùng để thiết lập trạng thái ban đầu hợp lệ khi cấp phát đối tượng.',
      hint: 'Nó chạy ngay khoảnh khắc bạn dùng toán tử `new`.',
    },
    {
      id: 'oop-10',
      question:
        'Dependency Inversion Principle (DIP) yêu cầu điều gì giữa các module cấp cao và cấp thấp?',
      options: [
        'Module cấp cao phải trực tiếp khởi tạo `new` đối tượng của module cấp thấp',
        'Cả module cấp cao và module cấp thấp đều nên phụ thuộc vào tầng trừu tượng (abstraction)',
        'Module cấp thấp phải kế thừa toàn bộ phương thức từ module cấp cao',
        'Loại bỏ hoàn toàn các interface trung gian để tăng tốc độ biên dịch',
      ],
      correctIndex: 1,
      explanation:
        'DIP giúp đảo ngược sự phụ thuộc truyền thống: logic nghiệp vụ cấp cao chỉ làm việc qua Interface/Abstraction, còn lớp cấp thấp triển khai Interface đó.',
      hint: 'Cả hai tầng cùng hướng về một "tầng trừu tượng" ở giữa.',
    },
    {
      id: 'oop-11',
      question:
        'Design Pattern nào thuộc nhóm Creational giúp đảm bảo một lớp chỉ có duy nhất một thực thể (instance) trong toàn ứng dụng?',
      options: [
        'Observer Pattern',
        'Strategy Pattern',
        'Singleton Pattern',
        'Decorator Pattern',
      ],
      correctIndex: 2,
      explanation:
        'Singleton ẩn constructor ở mức private và cung cấp một phương thức tĩnh toàn cục (như getInstance()) để trả về đúng một thực thể duy nhất.',
      hint: 'Tên của mẫu thiết kế này bắt nguồn từ chữ "Single" (duy nhất).',
    },
    {
      id: 'oop-12',
      question:
        'Cặp chỉ số chất lượng thiết kế nào thường được xem là lý tưởng nhất cho các module trong hệ thống hướng đối tượng?',
      options: [
        'Low Cohesion (Gắn kết thấp) và High Coupling (Liên kết cao)',
        'High Cohesion (Gắn kết cao) và Low Coupling (Liên kết thấp)',
        'High Cohesion (Gắn kết cao) và High Coupling (Liên kết cao)',
        'Low Cohesion (Gắn kết thấp) và Low Coupling (Liên kết thấp)',
      ],
      correctIndex: 1,
      explanation:
        'High Cohesion nghĩa là các thành phần bên trong một lớp liên quan chặt chẽ với một mục tiêu chung; Low Coupling nghĩa là các lớp ít phụ thuộc cứng vào chi tiết của nhau.',
      hint: 'Bên trong một lớp phải đoàn kết chặt chẽ, còn giữa các lớp với nhau nên ít ràng buộc.',
    },
    {
      id: 'oop-13',
      question:
        'Interface Segregation Principle (ISP) khuyên chúng ta nên xử lý một Interface quá "phình to" bằng cách nào?',
      options: [
        'Bắt mọi lớp triển khai ném ra ngoại lệ NotImplementedException cho các hàm không dùng',
        'Tách interface lớn thành nhiều interface nhỏ chuyên biệt theo đúng nhu cầu của từng client',
        'Chuyển toàn bộ phương thức của interface đó thành static method',
        'Gộp thêm nhiều phương thức hơn nữa để chỉ cần quản lý một file duy nhất',
      ],
      correctIndex: 1,
      explanation:
        'ISP khẳng định không nên ép client phụ thuộc vào những phương thức mà nó không sử dụng; việc tách nhỏ interface giúp code gọn nhẹ và an toàn hơn.',
      hint: 'Từ "Segregation" nghĩa là phân tách ra từng phần nhỏ chuyên biệt.',
    },
    {
      id: 'oop-14',
      question:
        'Design Pattern nào cho phép một đối tượng (Subject) tự động thông báo cho danh sách các đối tượng phụ thuộc mỗi khi trạng thái của nó thay đổi?',
      options: [
        'Factory Method Pattern',
        'Adapter Pattern',
        'Observer Pattern',
        'Builder Pattern',
      ],
      correctIndex: 2,
      explanation:
        'Observer Pattern thiết lập quan hệ một-nhiều (Publish/Subscribe): khi trạng thái Subject cập nhật, tất cả Observer đã đăng ký sẽ tự động nhận thông báo cập nhật.',
      hint: 'Tưởng tượng cơ chế đăng ký nhận thông báo (Subscribe / Notify).',
    },
    {
      id: 'oop-15',
      question:
        'Đa hình động (Dynamic Polymorphism / Runtime Dispatch) hoạt động dựa trên cơ chế nào?',
      options: [
        'Trình biên dịch chọn hàm dựa trên số lượng tham số truyền vào tại lúc viết code',
        'Kiểu thực tế của đối tượng (actual runtime type) quyết định phiên bản phương thức ghi đè nào sẽ được thực thi',
        'Hệ điều hành tự động nhân bản các biến toàn cục sang từng luồng',
        'Lớp con xóa toàn bộ phương thức của lớp cha khỏi bộ nhớ',
      ],
      correctIndex: 1,
      explanation:
        'Khi biến mang kiểu lớp cha/interface tham chiếu đến thực thể lớp con, cơ chế dynamic dispatch (như vtable) tra cứu kiểu thực tế lúc chạy để gọi đúng hàm đã override.',
      hint: 'Biến khai báo là lớp Cha, nhưng đối tượng thực sự được `new` lại là lớp Con.',
    },
  ],
};

export interface ParsedLineError {
  lineNumber: number;
  raw: string;
  reason: string;
}

export interface ParseResult {
  questions: Question[];
  errors: ParsedLineError[];
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function defaultExplanation(options: [string, string, string, string], correctIndex: 0 | 1 | 2 | 3): string {
  return `Đáp án chính xác là ${OPTION_LETTERS[correctIndex]}. ${options[correctIndex]}`;
}

function defaultHint(): string {
  return 'Đọc kỹ từ khóa trọng tâm trong câu hỏi và loại trừ các phương án sai lệch bản chất.';
}

function resolveCorrectIndex(
  rawAnswer: string,
  options: [string, string, string, string]
): 0 | 1 | 2 | 3 | null {
  const cleaned = rawAnswer.trim().replace(/^[:.\-–\s]+/, '').trim();
  if (!cleaned) return null;

  const letterMatch = cleaned.match(/^([ABCD])(?:\b|[.)\]:\s])/i);
  if (letterMatch) {
    const ch = letterMatch[1].toUpperCase();
    if (ch === 'A') return 0;
    if (ch === 'B') return 1;
    if (ch === 'C') return 2;
    if (ch === 'D') return 3;
  }

  const normalized = cleaned.toUpperCase();
  if (normalized === 'A' || normalized === '1') return 0;
  if (normalized === 'B' || normalized === '2') return 1;
  if (normalized === 'C' || normalized === '3') return 2;
  if (normalized === 'D' || normalized === '4') return 3;

  const lower = cleaned.toLowerCase();
  const matchedIdx = options.findIndex((opt) => opt.trim().toLowerCase() === lower);
  if (matchedIdx >= 0 && matchedIdx <= 3) {
    return matchedIdx as 0 | 1 | 2 | 3;
  }
  return null;
}

function parseSinglePipeLine(
  line: string,
  lineNumber: number,
  idxSuffix: number
): { question?: Question; error?: ParsedLineError } {
  const parts = line.split('|').map((p) => p.trim());
  if (parts.length < 6) {
    return {
      error: {
        lineNumber,
        raw: line,
        reason: 'Thiếu cột dữ liệu (cần tối thiểu 6 phần phân cách bởi dấu |).',
      },
    };
  }

  const [questionText, optA, optB, optC, optD, answerRaw, explanationRaw, hintRaw] = parts;
  if (!questionText || !optA || !optB || !optC || !optD) {
    return {
      error: {
        lineNumber,
        raw: line,
        reason: 'Câu hỏi hoặc một trong 4 đáp án A/B/C/D đang bị trống.',
      },
    };
  }

  const options: [string, string, string, string] = [optA, optB, optC, optD];
  const correctIndex = resolveCorrectIndex(answerRaw ?? '', options);
  if (correctIndex === null) {
    return {
      error: {
        lineNumber,
        raw: line,
        reason: `Đáp án đúng "${answerRaw ?? ''}" không hợp lệ (hãy nhập A, B, C, D hoặc 1-4).`,
      },
    };
  }

  return {
    question: {
      id: `custom-${Date.now()}-${idxSuffix}-${Math.random().toString(36).slice(2, 6)}`,
      question: questionText,
      options,
      correctIndex,
      explanation:
        explanationRaw && explanationRaw.length > 0
          ? explanationRaw
          : defaultExplanation(options, correctIndex),
      hint: hintRaw && hintRaw.length > 0 ? hintRaw : defaultHint(),
    },
  };
}

export function parsePipeQuestions(rawText: string): ParseResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  const questions: Question[] = [];
  const errors: ParsedLineError[] = [];

  lines.forEach((line, index) => {
    const res = parseSinglePipeLine(line, index + 1, index);
    if (res.question) questions.push(res.question);
    if (res.error) errors.push(res.error);
  });

  return { questions, errors };
}

const QUESTION_START_REGEX =
  /^(?:(?:Câu|Bài|Question|Q)\s*\d+\s*[:.)\-–]*\s*|\d+\s*[.)]\s+)/i;

const ANSWER_LINE_REGEX =
  /^(?:Đáp\s*án(?:\s*(?:đúng|chuẩn|t|chính\s*xác))?|ĐA|Answer|Key|Chọn)\s*[:.\-–]*\s*(.*)$/i;

const EXPLANATION_LINE_REGEX =
  /^(?:Giải\s*thích|Lời\s*giải|Hướng\s*dẫn|HD|Explanation)\s*[:.\-–]+\s*(.+)$/i;

const HINT_LINE_REGEX = /^(?:Gợi\s*ý|Hint)\s*[:.\-–]+\s*(.+)$/i;

function parseNaturalBlock(
  blockLines: { text: string; lineNumber: number }[],
  blockIndex: number
): { question?: Question; error?: ParsedLineError } {
  const startLine = blockLines[0].lineNumber;
  const rawBlock = blockLines.map((b) => b.text).join('\n');

  let answerRaw = '';
  let hasAnswerMarker = false;
  let explanationText = '';
  let hintText = '';

  const bodyLines: string[] = [];

  for (const item of blockLines) {
    const line = item.text.trim();
    if (!line) continue;

    const expMatch = line.match(EXPLANATION_LINE_REGEX);
    if (expMatch) {
      explanationText = expMatch[1].trim();
      continue;
    }

    const hintMatch = line.match(HINT_LINE_REGEX);
    if (hintMatch) {
      hintText = hintMatch[1].trim();
      continue;
    }

    // Check if an answer marker is on this line (or appended at the end of an option line)
    const ansMatch = line.match(ANSWER_LINE_REGEX);
    if (ansMatch) {
      hasAnswerMarker = true;
      answerRaw = ansMatch[1].trim();
      continue;
    }

    // Handle inline "Đáp án: A" or "Đáp án đúng: B" at the end of a single-line block
    const inlineAnsMatch = line.match(
      /\s+(?:Đáp\s*án(?:\s*(?:đúng|chuẩn|t|chính\s*xác))?|ĐA|Answer|Key)\s*[:.\-–]*\s*([ABCD])(?:\s|$|[.)])/i
    );
    if (inlineAnsMatch && inlineAnsMatch.index !== undefined) {
      hasAnswerMarker = true;
      answerRaw = inlineAnsMatch[1].trim();
      const beforeAns = line.slice(0, inlineAnsMatch.index).trim();
      if (beforeAns) bodyLines.push(beforeAns);
      continue;
    }

    bodyLines.push(line);
  }

  // Reconstruct normalized single text from bodyLines while preserving line context
  const joinedBody = bodyLines.join('\n').replace(QUESTION_START_REGEX, '').trim();

  // Extract options A., B., C., D. (or A), B), C), D)) either multi-line or inline
  const optionMarkerRegex = /(?:^|\n|\s{1,})([ABCD])\s*[.)]\s+/g;
  const matches: { letter: string; markerStart: number; contentStart: number }[] = [];

  let match: RegExpExecArray | null;
  while ((match = optionMarkerRegex.exec(joinedBody)) !== null) {
    const letter = match[1].toUpperCase();
    const fullMatch = match[0];
    const letterOffset = fullMatch.search(/[ABCD]/i);
    const markerStart = match.index + Math.max(0, letterOffset);
    const contentStart = match.index + fullMatch.length;
    matches.push({ letter, markerStart, contentStart });
  }

  // Pick the first sequential A -> B -> C -> D chain
  const expected = ['A', 'B', 'C', 'D'];
  const selectedMatches: typeof matches = [];
  let targetIdx = 0;
  for (const m of matches) {
    if (m.letter === expected[targetIdx]) {
      selectedMatches.push(m);
      targetIdx++;
      if (targetIdx === 4) break;
    }
  }

  if (selectedMatches.length < 4) {
    return {
      error: {
        lineNumber: startLine,
        raw: blockLines[0].text,
        reason: `Không tìm đủ 4 đáp án A, B, C, D (mới nhận diện ${selectedMatches.length}/4 lựa chọn).`,
      },
    };
  }

  const questionText = joinedBody
    .slice(0, selectedMatches[0].markerStart)
    .replace(/\s+/g, ' ')
    .trim();

  if (!questionText) {
    return {
      error: {
        lineNumber: startLine,
        raw: rawBlock.slice(0, 80),
        reason: 'Nội dung câu hỏi bị trống.',
      },
    };
  }

  const optA = joinedBody
    .slice(selectedMatches[0].contentStart, selectedMatches[1].markerStart)
    .replace(/\s+/g, ' ')
    .trim();
  const optB = joinedBody
    .slice(selectedMatches[1].contentStart, selectedMatches[2].markerStart)
    .replace(/\s+/g, ' ')
    .trim();
  const optC = joinedBody
    .slice(selectedMatches[2].contentStart, selectedMatches[3].markerStart)
    .replace(/\s+/g, ' ')
    .trim();
  const optD = joinedBody
    .slice(selectedMatches[3].contentStart)
    .replace(/\s+/g, ' ')
    .trim();

  if (!optA || !optB || !optC || !optD) {
    return {
      error: {
        lineNumber: startLine,
        raw: blockLines[0].text,
        reason: 'Một trong 4 đáp án A, B, C, D bị trống.',
      },
    };
  }

  const options: [string, string, string, string] = [optA, optB, optC, optD];

  if (!hasAnswerMarker) {
    return {
      error: {
        lineNumber: startLine,
        raw: blockLines[0].text,
        reason: 'Thiếu dòng "Đáp án: A/B/C/D" ở cuối câu hỏi.',
      },
    };
  }

  const correctIndex = resolveCorrectIndex(answerRaw, options);
  if (correctIndex === null) {
    return {
      error: {
        lineNumber: startLine,
        raw: blockLines[0].text,
        reason: answerRaw
          ? `Giá trị đáp án "${answerRaw}" không hợp lệ (hãy ghi A, B, C hoặc D).`
          : 'Dòng "Đáp án:" đang để trống, vui lòng điền A, B, C hoặc D.',
      },
    };
  }

  return {
    question: {
      id: `doc-${Date.now()}-${blockIndex}-${Math.random().toString(36).slice(2, 6)}`,
      question: questionText,
      options,
      correctIndex,
      explanation: explanationText || defaultExplanation(options, correctIndex),
      hint: hintText || defaultHint(),
    },
  };
}

/**
 * Smart Text Parser supporting BOTH:
 * 1) Pipe-delimited lines (`Question | A | B | C | D | Correct | Explanation? | Hint?`)
 * 2) Natural Word/PDF exam format (`Câu 1. ... A. ... B. ... C. ... D. ... Đáp án: A`)
 */
export function parseSmartQuestions(rawText: string): ParseResult {
  const rawLines = rawText.split(/\r?\n/);
  const questions: Question[] = [];
  const errors: ParsedLineError[] = [];

  let currentBlock: { text: string; lineNumber: number }[] = [];
  let blockCounter = 0;

  const flushNaturalBlock = () => {
    if (currentBlock.length === 0) return;
    const res = parseNaturalBlock(currentBlock, blockCounter++);
    if (res.question) questions.push(res.question);
    if (res.error) errors.push(res.error);
    currentBlock = [];
  };

  for (let i = 0; i < rawLines.length; i++) {
    const lineNumber = i + 1;
    const trimmed = rawLines[i].trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    // Check Format 1 (pipe-separated line with at least 4 pipes)
    const pipeCount = (trimmed.match(/\|/g) ?? []).length;
    if (pipeCount >= 4) {
      flushNaturalBlock();
      const res = parseSinglePipeLine(trimmed, lineNumber, blockCounter++);
      if (res.question) questions.push(res.question);
      if (res.error) errors.push(res.error);
      continue;
    }

    // Check Format 2: Start of a new question block
    if (QUESTION_START_REGEX.test(trimmed)) {
      flushNaturalBlock();
      currentBlock.push({ text: trimmed, lineNumber });
      continue;
    }

    // Otherwise append to current natural block if started, or start implicitly if it looks like content
    if (currentBlock.length > 0) {
      currentBlock.push({ text: trimmed, lineNumber });
    } else {
      // Allow Format 2 block even if first question omitted "Câu 1."
      currentBlock.push({ text: trimmed, lineNumber });
    }
  }

  flushNaturalBlock();

  return { questions, errors };
}

export function parseJsonDeck(jsonText: string): {
  title?: string;
  subject?: string;
  bossName?: string;
  questions: Question[];
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    const rawList = Array.isArray(parsed) ? parsed : parsed?.questions;
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return {
        questions: [],
        error: 'File JSON cần chứa mảng câu hỏi hoặc thuộc tính "questions" không rỗng.',
      };
    }

    const questions: Question[] = [];
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      if (!item || typeof item !== 'object') continue;
      const qText = String(item.question ?? '').trim();
      const opts = Array.isArray(item.options) ? item.options.map((o: unknown) => String(o).trim()) : [];
      if (!qText || opts.length !== 4 || opts.some((o: string) => !o)) {
        return {
          questions: [],
          error: `Câu hỏi thứ ${i + 1} trong JSON thiếu nội dung hoặc chưa đủ 4 đáp án.`,
        };
      }

      let correctIndex: 0 | 1 | 2 | 3 | null = null;
      if (typeof item.correctIndex === 'number' && item.correctIndex >= 0 && item.correctIndex <= 3) {
        correctIndex = item.correctIndex as 0 | 1 | 2 | 3;
      } else if (item.answer !== undefined) {
        correctIndex = resolveCorrectIndex(
          String(item.answer),
          opts as [string, string, string, string]
        );
      }

      if (correctIndex === null) {
        return {
          questions: [],
          error: `Câu hỏi thứ ${i + 1} thiếu "correctIndex" (0-3) hoặc "answer" (A-D) hợp lệ.`,
        };
      }

      const typedOpts = opts as [string, string, string, string];
      questions.push({
        id: `json-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        question: qText,
        options: typedOpts,
        correctIndex,
        explanation:
          String(item.explanation ?? '').trim() || defaultExplanation(typedOpts, correctIndex),
        hint: item.hint ? String(item.hint).trim() : defaultHint(),
      });
    }

    if (questions.length === 0) {
      return { questions: [], error: 'Không tìm thấy câu hỏi hợp lệ trong file JSON.' };
    }

    return {
      title: typeof parsed?.title === 'string' ? parsed.title.trim() : undefined,
      subject: typeof parsed?.subject === 'string' ? parsed.subject.trim() : undefined,
      bossName: typeof parsed?.bossName === 'string' ? parsed.bossName.trim() : undefined,
      questions,
    };
  } catch {
    return {
      questions: [],
      error: 'Cú pháp JSON không hợp lệ. Vui lòng kiểm tra dấu ngoặc và dấu phẩy.',
    };
  }
}
