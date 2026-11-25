'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useGame } from '../context/GameContext';
import { Clock, Play, BookOpen, X } from 'lucide-react';
import { ImageWithFallback } from './_components/ImageWithFallback';
import { Game } from '../types';

const INSTRUCTIONS: Record<string, React.ReactNode> = {
  'turbo-racing': (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Зорилго
        </p>
        <p className="text-sm text-slate-300">
          Замд гарч ирэх саад тотгороос зайлж, хамгийн сүүлд амьд үлдсэн тоглогч
          ялагч болно.
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Эхлэх арга
        </p>
        <ol className="space-y-1.5 text-sm text-slate-300">
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">1.</span>
            <span>
              <span className="text-white font-medium">ROOM ҮҮСГЭХ</span> — 4
              оронтой код автоматаар үүснэ. Найздаа кодоо илгээнэ.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">2.</span>
            <span>
              <span className="text-white font-medium">ROOM-Д НЭВТРЭХ</span> —
              найзаас ирсэн кодоо оруулан нэвтэрнэ.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">3.</span>
            <span>
              Lobby-д character сонгоно. Host gift / penalty тохируулна.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">4.</span>
            <span>
              Тоглогчид нэвтрэн орсон дараа host{' '}
              <span className="text-white font-medium">START</span> дарна.
            </span>
          </li>
        </ol>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Удирдлага
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-slate-800/60 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-lg">⌨️</span>
            <span className="text-slate-300">
              <span className="text-white">← →</span> товчлуур
            </span>
          </div>
          <div className="bg-slate-800/60 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-lg">📱</span>
            <span className="text-slate-300">Дэлгэцийн доорх товч</span>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Item-үүд
        </p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-base">🟡</span>
            <div>
              <span className="text-white font-medium">Бөөрөнхий (Coin)</span>{' '}
              <span className="text-slate-400">— +5 coin цуглуулна</span>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-base">🟦</span>
            <div>
              <span className="text-white font-medium">Дөрвөлжин (Shield)</span>{' '}
              <span className="text-slate-400">
                — 10 секунд саадаас хамгаалагдана
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-base">❤️</span>
            <div>
              <span className="text-white font-medium">Зүрх (Health)</span>{' '}
              <span className="text-slate-400">— нэмэлт амь нэмнэ</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2 text-xs text-yellow-300">
        💡 Ялсан тоглогч gift авах бол хожигдсон тоглогч penalty биелүүлнэ.
      </div>
    </div>
  ),

  typeracer: (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Зорилго
        </p>
        <p className="text-sm text-slate-300">
          Дэлгэцэнд гарч ирэх текстийг аль болох хурдан, алдаагүй бичнэ.
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Хэрхэн тоглох вэ
        </p>
        <ol className="space-y-1.5 text-sm text-slate-300">
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">1.</span>
            <span>Тоглоом эхлэхэд дэлгэцэнд текст гарч ирнэ.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">2.</span>
            <span>
              Текстийг хуулж бичнэ — алдаа гаргавал засаж дахин бичнэ.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">3.</span>
            <span>Текстийг бичиж Daily task-г гүйцэтгэнэ.</span>
          </li>
        </ol>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Онцлог
        </p>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-slate-300">Хамтдаа хөгжилдэх боломжтой</span>
            {/* <span className="text-green-400 font-medium"></span> */}
          </div>
          <div className="flex justify-between bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-slate-300">Lobby үүсгэж нэгнийгээ урина</span>
            <span className="text-green-400 font-medium">
              Lobby-дох кодыг ашиглан нэгнийгээ урина
            </span>
          </div>
        </div>
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2 text-xs text-yellow-300">
        💡 Хамтдаа хөгжилдөж шивэх хурдаа сайжруулаарай
      </div>
    </div>
  ),

  'space-shooter': (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Зорилго
        </p>
        <p className="text-sm text-slate-300">
          Сансраас довтолж буй дайснуудыг устгаж, аль болох удаан амьд үлдэнэ.
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Удирдлага
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-slate-800/60 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-lg">⌨️</span>
            <span className="text-slate-300">
              <span className="text-white">R сумаа цэнэглэх</span>
            </span>
          </div>
          <div className="bg-slate-800/60 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-lg">🔫</span>
            <span className="text-slate-300">
              <span className="text-white">Mouse 1</span> буудах
            </span>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Хэрхэн тоглох вэ
        </p>
        <ol className="space-y-1.5 text-sm text-slate-300">
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">1.</span>
            <span>Дайснуудыг буудаж устгана.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">2.</span>
            <span>Mouse 1 дарж чиглүүлэн дайснуудыг буудна.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">3.</span>
            <span>
              Дайснуудад цохиулахаар амь хасагдана — амьгүй болмогц тоглоом
              дуусна.
            </span>
          </li>
        </ol>
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2 text-xs text-yellow-300">
        💡 Дайснуудын тоо дараалан нэмэгдэж хурд өснө. Тэвчээртэй байгаарай!
      </div>
    </div>
  ),

  'zen-puzzle': (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Зорилго
        </p>
        <p className="text-sm text-slate-300">
          Pixelaxing бол өөрийгөө тайвшруулах, дуу болон визуалыг өөрт
          тохируулан тохируулах тоглоом юм. Оноо гэхээсээ илүү тайвших нь
          зорилготой.
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Хэрхэн тоглох вэ
        </p>
        <ol className="space-y-1.5 text-sm text-slate-300">
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">1.</span>
            <span>Дууг хольж тохируулж таалагдсан аялгуугаа үүсгэнэ.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">2.</span>
            <span>Визуал эффект, өнгө, хэмнэлийг тохируулна.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-purple-400 font-bold shrink-0">3.</span>
            <span>Дуу сонсон puzzle эвлүүлэж болно</span>
          </li>
        </ol>
      </div>

      <div>
        <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">
          Онцлог
        </p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-base">🎵</span>
            <span className="text-slate-300">
              Олон төрлийн дуу, чимээг холино
            </span>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-base">🎨</span>
            <span className="text-slate-300">Визуал эффектийг өөрчилнө</span>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2">
            <span className="text-base">🧩</span>
            <span className="text-slate-300">Puzzle эвлүүлж болно</span>
          </div>
        </div>
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2 text-xs text-yellow-300">
        💡 Ядарсан үедээ Pixelaxing-тай хамт байгаарай
      </div>
    </div>
  ),
};

export default function Games() {
  const { games, isLoaded } = useGame();
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  if (!isLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
        <div className="text-center mb-8">
          <div className="h-10 w-48 bg-slate-700 rounded-xl mx-auto mb-2" />
          <div className="h-4 w-56 bg-slate-700 rounded mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-slate-800/80 border-2 border-slate-700 rounded-xl overflow-hidden"
            >
              <div className="h-48 bg-slate-700" />
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="h-16 bg-slate-700 rounded-lg" />
                  <div className="h-16 bg-slate-700 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-12 bg-slate-700 rounded-lg" />
                  <div className="h-12 bg-slate-700 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const categoryIcons: Record<string, string> = {
    typing: '⌨️',
    action: '🚀',
    racing: '🏎️',
    relaxing: '🧘',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">Games Library</h1>
        <p className="text-gray-400">Play games and unlock achievements</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {games.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl overflow-hidden hover:border-purple-500 transition-all"
          >
            {/* Game Header with Image */}
            <div className="relative h-48 overflow-hidden">
              <ImageWithFallback
                src={`${game.image}`}
                alt={game.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-white flex items-center space-x-2">
                <span>{categoryIcons[game.category]}</span>
                <span className="capitalize">{game.category}</span>
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-2xl font-bold text-white mb-1">
                  {game.name}
                </h3>
                <p className="text-sm text-gray-300">{game.description}</p>
              </div>
            </div>

            {/* Game Stats */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center absolute top-[20px] right-[20px]">
                  <Clock className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                  <div className="text-lg font-bold text-white">
                    {game.hoursPlayed}h
                  </div>
                  {/* <div className="text-xs text-gray-400">Played</div> */}
                </div>
                {/* <div className="text-center">
                  <Trophy className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
                  <div className="text-lg font-bold text-white">
                    {game.achievements.earned}/{game.achievements.total}
                  </div>
                  <div className="text-xs text-gray-400">Achievements</div>
                </div> */}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Link href={`games/game${index + 1}`}>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all"
                  >
                    <Play className="w-5 h-5" fill="white" />
                    <span>Play</span>
                  </motion.button>
                </Link>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedGame(game)}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2"
                >
                  <BookOpen className="w-5 h-5" />
                  <span>How to Play</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Instructions Dialog */}
      <AnimatePresence>
        {selectedGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: 'rgba(0,0,0,0.8)',
              backdropFilter: 'blur(4px)',
            }}
            onClick={() => setSelectedGame(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl overflow-hidden"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <div className="flex items-center space-x-3">
                  <BookOpen className="w-5 h-5 text-purple-400" />
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      {selectedGame.name}
                    </h2>
                    <p className="text-xs text-slate-400 uppercase tracking-widest">
                      How to Play
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedGame(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Instructions content */}
              <div className="px-6 py-6 max-h-[60vh] overflow-y-auto">
                {INSTRUCTIONS[selectedGame.id] ?? (
                  <p className="text-slate-500 text-sm italic text-center py-8">
                    Instructions for {selectedGame.name} will be added here.
                  </p>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-white/10 flex justify-end">
                <Link href={`games/game${games.indexOf(selectedGame) + 1}`}>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-2 px-6 rounded-lg font-semibold flex items-center space-x-2"
                  >
                    <Play className="w-4 h-4" fill="white" />
                    <span>Play Now</span>
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
