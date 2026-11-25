'use client';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';

export type Lang = 'MN' | 'EN';
interface LangContexttype {
  lang: 'MN' | 'EN';
  switchLang: () => void;
}

export const LangContext = createContext({} as LangContexttype);

export const LangProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setlang] = useState<Lang>('EN');
  useEffect(() => {
    const saved = localStorage.getItem('lang');
    if (!saved) {
      localStorage.setItem('lang', lang);
    }
  }, []);
  const switchLang = () => {
    setlang((prev) => (prev === 'MN' ? 'EN' : 'MN'));
  };
  return (
    <LangContext.Provider value={{ lang, switchLang }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => {
  const context = useContext(LangContext);
  if (!context) {
    throw new Error('useLang must be used within the designated provider');
  }
  return context;
};
