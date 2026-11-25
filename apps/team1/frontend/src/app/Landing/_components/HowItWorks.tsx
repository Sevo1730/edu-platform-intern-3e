import {
  FilePlus,
  Share2,
  Upload,
  Eye,
  MessageSquare,
  ShieldCheck,
  PenTool,
  CheckCircle2,
} from 'lucide-react';

const steps = [
  { icon: FilePlus, title: 'Гэрээ үүсгэх', description: 'Шинэ гэрээ нээж ангилал сонгоно.' },
  { icon: Share2, title: 'Код үүсгэх & хуваалцах', description: '6 тэмдэгтийн өвөрмөц код авч хуваалцана.' },
  { icon: Upload, title: 'Гэрээний файл байршуулах', description: 'PDF, DOC, DOCX, XLS, XLSX файл хавсаргана.' },
  { icon: Eye, title: 'Хамтран урьдчилж харах & засварлах', description: 'Гэрээг бодит цагт хамтран үзэж, засварлана.' },
  { icon: MessageSquare, title: 'Чатлах эсвэл дуудлага хийх', description: 'Бүлгийн чат, дуу, видео дуудлагаар ярилцана.' },
  { icon: ShieldCheck, title: 'Биеийн баталгаажуулалт', description: 'Иргэний үнэмлэхний зураг, шууд селфи авч баталгаажуулна.' },
  { icon: PenTool, title: 'Гарын үсэг зурах', description: 'Хулганы, мэдрэгч дэлгэц, стилусаар гарын үсэг зурна.' },
  { icon: CheckCircle2, title: 'Гэрээ баталгаажуулах', description: 'Бүх тал баталгаажуулж, гарын үсэг зурсны дараа гэрээг батална.' },
];

export const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-slate-50/60 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-50/30 to-transparent" />

      <div className="relative mx-auto max-w-6xl pt-4">
        <div className="mb-14 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-600">
            Хэрхэн ажилладаг
          </p>
          <h2 className="font-display mb-4 text-3xl font-bold text-slate-950 sm:text-4xl">
            Найман алхамаар гэрээ батлах
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-slate-500">
            Хамтын ажиллагаа, итгэлцэлд зориулсан энгийн ажлын урсгал.
          </p>
        </div>

        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => {
            const Icon = step.icon;

            return (
              <div
                key={step.title}
                className="group relative flex cursor-default gap-4"
              >
                <div className="flex flex-col items-center">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-[0_14px_30px_-18px_rgba(16,185,129,0.45)]">
                    <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                  </div>

                  {i < steps.length - 1 && (
                    <div className="mt-3 hidden w-px flex-1 bg-emerald-100 transition-colors duration-300 group-hover:bg-emerald-300 lg:block" />
                  )}
                </div>

                <div className="pb-6">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300 transition-colors duration-300 group-hover:text-emerald-500">
                    Алхам {i + 1}
                  </span>

                  <h3 className="font-display mt-1 mb-2 text-[17px] font-semibold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-emerald-600">
                    {step.title}
                  </h3>

                  <p className="max-w-[220px] text-[14px] leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};