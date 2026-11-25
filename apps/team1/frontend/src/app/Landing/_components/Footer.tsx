import { FileText } from 'lucide-react';
import Link from 'next/link';

const sections = [
  {
    title: 'Бүтээгдэхүүн',
    links: [
      { label: 'Боломжууд', href: '#features' },
      { label: 'Хэрхэн ажилладаг', href: '#how-it-works' },
      { label: 'Үнэ', href: '#pricing' },
      { label: 'Аюулгүй байдал', href: '#trust' },
    ],
  },
  {
    title: 'Хууль',
    links: [
      { label: 'Нууцлалын бодлого', href: '#' },
      { label: 'Үйлчилгээний нөхцөл', href: '#' },
      { label: 'Cookie бодлого', href: '#' },
    ],
  },
  {
    title: 'Холбоо барих',
    links: [
      { label: 'Дэмжлэг', href: '#' },
      { label: 'hello@e-contract.io', href: 'mailto:hello@e-contract.io' },
      { label: 'Twitter', href: '#' },
    ],
  },
];

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500 shadow-sm">
                <FileText className="h-4 w-4 text-white" />
              </div>

              <span className="text-[18px] font-semibold tracking-tight text-slate-900">
                E-Contract
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-500">
              Гэрээг хамтран үүсгэх, батлах, аюулгүй удирдах орчин үеийн арга зам.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="mb-4 text-sm font-semibold text-slate-900">
                {section.title}
              </h4>

              <ul className="space-y-3 text-sm text-slate-500">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="transition-colors duration-200 hover:text-emerald-600"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} E-Contract. Бүх эрх хуулиар хамгаалагдсан.
        </div>
      </div>
    </footer>
  );
};
