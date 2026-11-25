'use client';

import { UserPlus } from 'lucide-react';
import { useState, useEffect } from 'react';

export const EmployeeButton = () => {
  const [loading, setLoading] = useState(false);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchCode = async () => {
      const res = await fetch('/api/companies/getCode');
      const data = await res.json();
      setJoinCode(data.joinCode);
    };
    fetchCode();
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/companies/generateCode', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setJoinCode(data.joinCode);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!joinCode) return;
    navigator.clipboard.writeText(joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="min-w-[100px] px-2 flex items-center justify-center gap-2 h-12 rounded-xl 
  bg-gradient-to-r from-indigo-500 to-blue-500 
  text-white text-sm font-medium 
  shadow-md hover:shadow-lg 
  hover:from-indigo-600 hover:to-blue-600 
  active:scale-95 transition-all duration-300"
      >
        <UserPlus size={18} />
        Ажилтан урих
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#131c2e] rounded-xl p-6 w-80 shadow-xl">
            <h2 className="text-white text-base font-semibold mb-1">
              Нэгдэх код
            </h2>
            <p className="text-gray-400 text-xs mb-4">
              Ажилтнуудад энэ кодыг өгнө үү
            </p>

            {joinCode ? (
              <div className="flex items-center justify-between bg-[#0d1424] rounded-lg px-4 py-3 mb-4">
                <span className="text-white text-xl font-mono tracking-widest">
                  {joinCode}
                </span>
                <button
                  onClick={handleCopy}
                  className="text-xs text-gray-400 hover:text-white transition-colors ml-3"
                >
                  {copied ? '✓ Хуулсан' : 'Хуулах'}
                </button>
              </div>
            ) : (
              <div className="bg-[#0d1424] rounded-lg px-4 py-3 mb-4 text-center text-gray-400 text-sm">
                Код үүсгэгдээгүй байна
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full h-9 rounded bg-[#1a2538] text-white text-sm hover:bg-[#243044] transition-colors mb-2 disabled:opacity-50"
            >
              {loading
                ? 'Үүсгэж байна...'
                : joinCode
                  ? '↻ Шинэ код үүсгэх'
                  : 'Код үүсгэх'}
            </button>

            <button
              onClick={() => setOpen(false)}
              className="w-full h-9 rounded bg-transparent text-gray-400 text-sm hover:text-white transition-colors"
            >
              Хаах
            </button>
          </div>
        </div>
      )}
    </>
  );
};
