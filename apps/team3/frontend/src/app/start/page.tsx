'use client';

import { useRouter } from 'next/navigation';

export default function StartPage() {
  const router = useRouter();

  return (
    <div className="h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-xl font-bold">Эхлэх сонголт</h1>

      <button
        onClick={() => router.push('/company-login')}
        className="bg-purple-600 text-white px-6 py-3 rounded-xl"
      >
        Company үүсгэх (Admin)
      </button>

      <button
        onClick={() => router.push('/join')}
        className="bg-blue-600 text-white px-6 py-3 rounded-xl"
      >
        Company-д нэгдэх (User)
      </button>
    </div>
  );
}
