import { MoreVertical } from 'lucide-react';

export default function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="flex items-center justify-between px-8 py-4">
        <h1 className="text-3xl font-bold text-gray-900">Админ самбар</h1>
        <button className="p-2 hover:bg-gray-100 rounded-lg transition">
          <MoreVertical size={20} className="text-gray-600" />
        </button>
      </div>
    </header>
  );
}