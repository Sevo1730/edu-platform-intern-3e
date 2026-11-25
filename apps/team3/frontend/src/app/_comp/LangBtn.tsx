'use client';
import { useLang } from '../context/LangProvider';
export const LangBtn = () => {
  const { lang, switchLang } = useLang();
  return (
    <div
      className={`z-99 hover:cursor-pointer w-16 h-10 shrink-0 absolute top-2 right-10 rounded p-1 bg-[#131c2e] text-white transition-all ease-in-out duration-300`}
    >
      <button
        onClick={() => {
          switchLang();
        }}
        className={`w-8 h-8 rounded-full p-1 flex absolute items-center justify-center aspect-square bg-cyan-200/50 text-xs transition-all ease-in-out duration-300 ${lang === 'MN' ? 'left-6' : 'left-0'}`}
      >
        {lang === 'MN' ? 'MN' : 'EN'}
      </button>
    </div>
  );
};
