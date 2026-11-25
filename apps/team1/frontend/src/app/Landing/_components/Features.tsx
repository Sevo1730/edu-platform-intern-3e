import {
  FileEdit,
  Hash,
  Users,
  BarChart3,
  ShieldCheck,
  Upload,
  Eye,
  PenTool,
  MessageSquare,
  Bot,
  Camera,
  Phone,
} from 'lucide-react';

const features = [
  { icon: FileEdit, title: 'Хялбар гэрээ үүсгэх', description: 'Маягтын тусламжтай гэрээг хэдхэн минутад бэлтгэнэ. Ангилал сонгож, файл хавсаргаж, бэлэн.' },
  { icon: Hash, title: 'Кодоор нэгдэх', description: '6 тэмдэгтийн өвөрмөц код хуваалцаж оролцогчид шууд нэгдэнэ — имэйл урилга шаардлагагүй.' },
  { icon: Eye, title: 'Шууд урьдчилж харах', description: 'Байршуулсан гэрээг браузер дээр шууд үзнэ. Томруулах, гүйлгэх, хуудас сольж унших.' },
  { icon: PenTool, title: 'Засварлах ажлын орчин', description: 'Хамтран ажлын орчинд гэрээг засварлана. Өөрчлөлтийг хянах, хэн юу засснаа бодит цагт харах.' },
  { icon: Users, title: 'Оролцогчдын үйл ажиллагаа', description: 'Оролцогч бүрийн статусыг харна — хэн хянаж, засварлаж, баталгаажуулж, гарын үсэг зурсан.' },
  { icon: MessageSquare, title: 'Бүлгийн чат & дуудлага', description: 'Гэрээний нарийн ширийнийг бодит цагт ярилцана. Чат, файл хуваалцах, дуу эсвэл видео дуудлага.' },
  { icon: Bot, title: 'AI гэрээний туслах', description: 'Заалтуудыг ойлгох, эрсдэл олох, сайжруулалт санал болгох — AI-д суурилсан гэрээний шинжилгээ.' },
  { icon: Camera, title: 'Биеийн баталгаажуулалт', description: 'Иргэний үнэмлэхний зураг байршуулж, шууд селфи авна. Камерын зөвшөөрөл, урьдчилж харах, дахин авах.' },
  { icon: ShieldCheck, title: 'Цахим гарын үсэг', description: 'Гарын үсгийн самбар дээр хулганы, мэдрэгчтэй дэлгэц эсвэл стилусаар зурна.' },
  { icon: BarChart3, title: 'Статус хянах', description: 'Ноорогоос Дуусгасан хүртэл гэрээ бүрийг хянана. Бодит цагийн шинэчлэлт.' },
  { icon: Upload, title: 'Файл байршуулах', description: 'PDF, DOC, DOCX, XLS, XLSX файлуудыг шууд байршуулна. Баримт бичгүүд аюулгүй хадгалагдана.' },
  { icon: Phone, title: 'Дуу & видео дуудлага', description: 'Бүлгийн дуудлага эсвэл сонгосон оролцогчидтой хувийн дуудлага хийнэ.' },
];

export const Features = () => {
  return (
    <section id="features" className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8">
      <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-emerald-50 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-slate-50 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-600">
            Боломжууд
          </p>
          <h2 className="font-display mb-4 text-3xl font-bold text-slate-950 sm:text-4xl">
            Гэрээний хамтын ажиллагаанд хэрэгтэй бүх зүйл
          </h2>
          <p className="mx-auto max-w-2xl text-base text-slate-500 sm:text-lg">
            Үүсгэхээс гарын үсэг зурах хүртэл — хурдан, хамтын, аюулгүй.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-[18px] border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_14px_30px_-20px_rgba(16,185,129,0.3)]"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-all duration-300 group-hover:bg-emerald-100">
                  <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                </div>

                <h3 className="font-display mb-2 text-[15px] font-semibold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-emerald-600">
                  {feature.title}
                </h3>

                <p className="text-[13px] leading-6 text-slate-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};