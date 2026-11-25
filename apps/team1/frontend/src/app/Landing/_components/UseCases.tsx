import { User, Briefcase, Building2, PenTool } from 'lucide-react';

const cases = [
  {
    icon: User,
    title: 'Хувь хүмүүс',
    description:
      'Түрээсийн гэрээ, хувийн үйлчилгээ, албан бус хэлцэл — хуульчгүйгээр гэрээ байгуулна.',
  },
  {
    icon: PenTool,
    title: 'Фрилансерууд',
    description:
      'Үйлчлүүлэгчтэй төслийн гэрээг аюулгүй баталгаажуулна. Ажил эхлэхийн өмнө биеийн баталгаажуулалт.',
  },
  {
    icon: Briefcase,
    title: 'Агентлагууд',
    description:
      'Олон үйлчлүүлэгчийн гэрээг статус хянах, олон талт хамтын ажиллагаагаар удирдана.',
  },
  {
    icon: Building2,
    title: 'Компаниуд',
    description:
      'Түншлэл, НДГ, ажлын гэрээ — биеийн баталгаажуулалтаар хялбаршуулсан.',
  },
];

export const UseCases = () => {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-600">
            Хэрэглээ
          </p>
          <h2 className="font-display mb-4 text-3xl font-bold text-slate-950 sm:text-4xl">
            Гарын үсэг зурдаг хүн бүрт зориулсан
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cases.map((c) => {
            const Icon = c.icon;

            return (
              <div
                key={c.title}
                className="group rounded-[18px] border border-slate-200 bg-white p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_14px_30px_-20px_rgba(16,185,129,0.3)]"
              >
                <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-all duration-300 group-hover:bg-emerald-100">
                  <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                </div>

                <h3 className="font-display mb-2 text-[15px] font-semibold text-slate-900 transition-colors duration-300 group-hover:text-emerald-600">
                  {c.title}
                </h3>

                <p className="text-[13px] leading-6 text-slate-500">
                  {c.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};