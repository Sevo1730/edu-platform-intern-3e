import { Shield, Lock, Eye, Server } from 'lucide-react';

const items = [
  {
    icon: Shield,
    title: 'Биеийн баталгаажуулалт',
    description:
      'Зураг + шууд камерын зураг авалтаар оролцогч бүрийг баталгаажуулна.',
  },
  {
    icon: Lock,
    title: 'Шифрлэсэн хадгалалт',
    description:
      'Бүх баримт бичгүүд хадгалалт болон дамжуулалтын үед шифрлэгдсэн.',
  },
  {
    icon: Eye,
    title: 'Аудитын бүртгэл',
    description:
      'Бүх үйлдлийг цаг хугацааны тэмдэглэлтэйгээр бүртгэнэ.',
  },
  {
    icon: Server,
    title: 'Аюулгүй дэд бүтэц',
    description:
      'Аж ахуйн нэгжийн түвшний хостинг, 99.9% ажиллах хугацааны баталгаа.',
  },
];

export const Trust = () => {
  return (
    <section className="relative overflow-hidden bg-[#163B70] px-4 py-24 text-white sm:px-6 lg:px-8">
      <div className="absolute left-1/3 top-1/2 h-20 w-20 rounded-full bg-emerald-400/5 blur-2xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-400">
            АЮУЛГҮЙ БАЙДАЛ
          </p>

          <h2 className="font-display mx-auto max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[58px]">
            Таны гэрээнүүд найдвартай гарт
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-white/60 sm:text-[20px]">
            Аюулгүй байдал бол бидний бүтээх бүх зүйлийн суурь.
          </p>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="group text-center">
                <div className="mx-auto mb-6 flex h-18 w-18 items-center justify-center rounded-[22px] bg-white/8 transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-white/12">
                  <Icon className="h-7 w-7 text-emerald-400 transition-transform duration-300 group-hover:scale-110" />
                </div>

                <h3 className="font-display mb-4 text-[20px] font-semibold text-white">
                  {item.title}
                </h3>

                <p className="mx-auto max-w-[280px] text-[15px] leading-8 text-white/60">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};