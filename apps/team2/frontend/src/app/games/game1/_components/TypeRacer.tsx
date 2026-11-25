'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '@/app/context/GameContext';
import { millisecondsToMinutes } from '@/lib/time';

const avatarRunGifs: Record<string, string> = {
  'Monkey':     '/monkey/monkeyRunside.gif',
  'Caveman':    '/caveman/cavemanSideRun.gif',
  'Knight':     '/knight/knightSideRun.gif',
  'Office Man': '/worker/officeRunSide.gif',
  'Cyberman':   '/cyberman/cyberRunSide.gif',
};

const SOURCES: Record<string, { file: string; label: string }> = {
  mn_proverb:    { file: '/words/mn-proverbs.json',  label: '🇲🇳 Зүйр үг' },
  mn_literature: { file: '/words/mn-literature.json', label: '🇲🇳 Зохиол' },
  en_classic:    { file: '/words/en-classic.json',    label: '🇬🇧 English' },
  programming:   { file: '/words/programming.json',   label: '💻 Code' },
};
const TIME_OPTS = [{ l: '1 мин', v: 60 }, { l: '2 мин', v: 120 }, { l: '3 мин', v: 180 }, { l: '5 мин', v: 300 }];

interface WordData { sentences: string[]; words: string[]; label: string; }
const cache: Record<string, WordData> = {};
async function loadWords(key: string): Promise<WordData> {
  if (cache[key]) return cache[key];
  try { const r = await fetch(SOURCES[key].file); const d = await r.json(); cache[key] = d; return d; }
  catch { return { label: 'Fallback', sentences: ['the quick brown fox jumps over the lazy dog'], words: ['quick','brown','fox','dog'] }; }
}
function pickWords(d: WordData, m: string): string[] {
  if (m === 'sentence') return d.sentences[Math.floor(Math.random() * d.sentences.length)].toLowerCase().split(/\s+/);
  const o: string[] = []; for (let i = 0; i < 40; i++) o.push(d.words[Math.floor(Math.random() * d.words.length)]); return o;
}

function rAv(){return{s:Math.floor(Math.random()*6),h:Math.floor(Math.random()*10),hs:Math.floor(Math.random()*4),o:Math.floor(Math.random()*8),e:Math.floor(Math.random()*3)};}

interface Props { onExit:()=>void; onGameComplete?:(wpm:number,acc:number,words:number)=>void; playerName?:string; }

export default function TypeRacer({onExit,onGameComplete,playerName='Тоглогч'}:Props){
  const { currentAvatar } = useGame();
  const avatarGif = currentAvatar.image;
  const runGif = avatarRunGifs[currentAvatar.name] ?? currentAvatar.image;
  const[scr,setScr]=useState<'home'|'game'>('home');
  const[me,setMe]=useState({name:playerName,avatar:rAv()});
  const[src,setSrc]=useState('mn_proverb');
  const[tMode,setTMode]=useState('sentence');
  const[dur,setDur]=useState(60);
  const[wd,setWd]=useState<WordData|null>(null);
  const[loading,setLoading]=useState(false);
  useEffect(()=>{if(playerName)setMe((p)=>({...p,name:playerName}));},[playerName]);
  useEffect(()=>{setLoading(true);loadWords(src).then(d=>{setWd(d);setLoading(false);});},[src]);

  if(scr==='home') return <Home me={me} setMe={setMe} src={src} setSrc={setSrc} tMode={tMode} setTMode={setTMode} dur={dur} setDur={setDur} loading={loading} onStart={()=>{if(wd&&me.name.trim())setScr('game');}} onExit={onExit} avatarGif={avatarGif}/>;
  if(!wd) return null;
  return <Game me={me} wd={wd} tMode={tMode} dur={dur} onBack={()=>setScr('home')} onExit={onExit} onGameComplete={onGameComplete} avatarGif={avatarGif} runGif={runGif}/>;
}

function Chip({children,active,onClick}:{children:React.ReactNode;active:boolean;onClick:()=>void}){
  return (
    <button onClick={onClick} className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold border transition-all duration-200 ${
      active
        ? 'bg-orange-500/20 border-orange-400/60 text-orange-300 shadow-[0_0_8px_rgba(251,146,60,0.3)]'
        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-300'
    }`}>{children}</button>
  );
}

function Home({me,setMe,src,setSrc,tMode,setTMode,dur,setDur,loading,onStart,onExit,avatarGif}:any){
  const SOURCE_GROUPS = [
    { lang: '🇲🇳 Монгол', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', border: 'rgba(96,165,250,0.25)',
      items: [{ key: 'mn_proverb', label: 'Зүйр үг' }, { key: 'mn_literature', label: 'Зохиол' }] },
    { lang: '🇬🇧 Англи', color: '#fb923c', bg: 'rgba(251,146,60,0.12)', border: 'rgba(251,146,60,0.25)',
      items: [{ key: 'en_classic', label: 'Classic' }, { key: 'programming', label: '💻 Code' }] },
  ];
  return(
    <div className="min-h-screen flex items-center justify-center p-4" style={{background:'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)'}}>
      <div className="max-w-[400px] w-full flex flex-col items-center gap-5">

        <button onClick={onExit} className="self-start flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all">
          ← Буцах
        </button>

        {/* Header */}
        <div className="flex flex-col items-center gap-2">
          <div style={{filter:'drop-shadow(0 0 20px rgba(251,146,60,0.55))'}}>
            <img src={avatarGif} alt="avatar" width={84} height={84} style={{imageRendering:'pixelated',objectFit:'contain'}}/>
          </div>
          <h1 className="text-3xl font-black tracking-[0.2em] mt-1" style={{
            background:'linear-gradient(135deg, #fbbf24, #f97316)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            filter:'drop-shadow(0 0 20px rgba(251,146,60,0.35))'
          }}>TYPERACER</h1>
          <p className="text-xs text-slate-500 tracking-[0.3em] font-medium uppercase">хурдан бичээд гүй</p>
        </div>

        {/* Name input */}
        <div className="flex gap-2 w-full">
          <input
            value={me.name}
            onChange={(e:any)=>setMe((p:any)=>({...p,name:e.target.value}))}
            placeholder="Нэрээ оруулна уу..."
            maxLength={15}
            className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-medium outline-none transition-all"
            style={{background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.12)'}}
            onFocus={e=>{e.target.style.borderColor='rgba(251,146,60,0.6)';e.target.style.boxShadow='0 0 0 3px rgba(251,146,60,0.08)';}}
            onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.12)';e.target.style.boxShadow='none';}}
          />
          <button onClick={()=>setMe((p:any)=>({...p,avatar:rAv()}))}
            className="w-11 h-11 rounded-xl text-lg flex items-center justify-center transition-all hover:scale-105 hover:bg-white/10"
            style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.12)'}}>🎲</button>
        </div>

        {/* Settings panel */}
        <div className="w-full rounded-2xl overflow-hidden" style={{background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.08)'}}>

          {/* Text source */}
          <div className="px-4 pt-4 pb-3" style={{borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 block">📚 Текст сонгох</span>
            <div className="flex gap-2">
              {SOURCE_GROUPS.map(group=>(
                <div key={group.lang} className="flex-1 rounded-xl overflow-hidden" style={{border:`1px solid ${group.border}`}}>
                  <div className="px-3 py-1.5" style={{background:group.bg,borderBottom:`1px solid ${group.border}`}}>
                    <span className="text-xs font-black tracking-wider" style={{color:group.color}}>{group.lang}</span>
                  </div>
                  <div className="flex flex-col gap-px p-1.5">
                    {group.items.map(item=>{
                      const active = src===item.key;
                      return(
                        <button key={item.key} onClick={()=>setSrc(item.key)}
                          className="text-left px-2.5 py-2 rounded-lg text-sm font-medium transition-all"
                          style={{
                            background: active ? group.bg : 'transparent',
                            color: active ? group.color : '#94a3b8',
                            fontWeight: active ? 700 : 500,
                          }}>
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mode */}
          <div className="flex items-center justify-between px-4 py-3" style={{borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
            <span className="text-slate-300 text-xs font-bold uppercase tracking-widest">📝 Горим</span>
            <div className="flex gap-1.5">
              <Chip active={tMode==='sentence'} onClick={()=>setTMode('sentence')}>Өгүүлбэр</Chip>
              <Chip active={tMode==='word'} onClick={()=>setTMode('word')}>Үгс</Chip>
            </div>
          </div>

          {/* Duration */}
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-slate-300 text-xs font-bold uppercase tracking-widest">⏱ Хугацаа</span>
            <div className="flex gap-1.5">{TIME_OPTS.map(o=><Chip key={o.v} active={dur===o.v} onClick={()=>setDur(o.v)}>{o.l}</Chip>)}</div>
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={onStart}
          disabled={loading||!me.name.trim()}
          className="w-full py-4 rounded-2xl font-black text-white tracking-[0.15em] text-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background:'linear-gradient(135deg, #f97316, #ea580c)',
            boxShadow:'0 6px 28px rgba(249,115,22,0.45), inset 0 1px 0 rgba(255,255,255,0.15)',
            border:'1px solid rgba(251,146,60,0.4)'
          }}
        >
          {loading ? '⏳ Ачааллаж...' : '▶  ТОГЛОХ'}
        </button>
      </div>
    </div>
  );
}

// [QWERTY, Mongolian]
const MN_KEYBOARD: [string, string][][] = [
  [['Q','Ф'],['W','Ц'],['E','У'],['R','Ж'],['T','Э'],['Y','Н'],['U','Г'],['I','Ш'],['O','Ү'],['P','З'],['[','К'],[']','Ъ']],
  [['A','Й'],['S','Ы'],['D','Б'],['F','Ө'],['G','А'],['H','Х'],['J','Р'],['K','О'],['L','Л'],[';','Д'],["'",'П']],
  [['Z','Я'],['X','Ч'],['C','С'],['V','М'],['B','И'],['N','Т'],['M','Ь'],[',','В'],['.','Ю']],
];

function MnKeyboard({ nextChar, show, onToggle }: { nextChar: string; show: boolean; onToggle: () => void }) {
  const next = nextChar.toUpperCase();
  return (
    <div className="px-4 pb-4">
      <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
        {/* Toggle header */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between px-4 py-2 transition-all hover:bg-white/5"
        >
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">⌨️ Монгол гар</span>
          <span className="text-slate-500 text-xs">{show ? '▲' : '▼'}</span>
        </button>

        {/* Keyboard rows */}
        {show && (
          <div className="flex flex-col items-center gap-1.5 px-3 pb-3">
            {MN_KEYBOARD.map((row, ri) => (
              <div key={ri} className="flex gap-1">
                {row.map(([qwerty, mn]) => {
                  const isNext = mn === next;
                  return (
                    <div
                      key={qwerty}
                      className="relative flex flex-col items-center justify-center rounded-md transition-all duration-150"
                      style={{
                        width: 36, height: 42,
                        background: isNext ? 'rgba(249,115,22,0.85)' : 'rgba(255,255,255,0.06)',
                        border: isNext ? '1px solid rgba(251,146,60,0.9)' : '1px solid rgba(255,255,255,0.1)',
                        boxShadow: isNext ? '0 0 12px rgba(249,115,22,0.55)' : '0 2px 4px rgba(0,0,0,0.3)',
                        transform: isNext ? 'scale(1.12)' : 'scale(1)',
                      }}
                    >
                      {/* QWERTY label */}
                      <span style={{
                        fontSize: 8,
                        color: isNext ? 'rgba(255,255,255,0.8)' : '#94a3b8',
                        fontFamily: 'monospace',
                        lineHeight: 1,
                        marginBottom: 2,
                      }}>{qwerty}</span>
                      {/* Mongolian char */}
                      <span style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: isNext ? '#fff' : '#94a3b8',
                        lineHeight: 1,
                      }}>{mn}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatBox({value,label,color}:{value:any;label:string;color:string}){
  return(
    <div className="flex-1 rounded-xl p-3 text-center" style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)'}}>
      <span className="block text-2xl font-black font-mono" style={{color}}>{value}</span>
      <span className="block text-[10px] text-slate-500 font-mono mt-1 tracking-wider uppercase">{label}</span>
    </div>
  );
}

function Game({me,wd,tMode,dur,onBack,onExit,onGameComplete,avatarGif,runGif}:any){
  const[words,setWords]=useState(()=>pickWords(wd,tMode));
  const[input,setInput]=useState('');const[wIdx,setWIdx]=useState(0);
  const[started,setStarted]=useState(false);const[tLeft,setTLeft]=useState(dur);const[done,setDone]=useState(false);
  const[correct,setCorrect]=useState(0);const[total,setTotal]=useState(0);const[wDone,setWDone]=useState(0);
  const[sTime,setSTime]=useState<number|null>(null);const[wpm,setWpm]=useState(0);const[liveWpm,setLiveWpm]=useState(0);
  const[lastKey,setLastKey]=useState(0);const[recentKeys,setRecentKeys]=useState<number[]>([]);const[rewarded,setRewarded]=useState(false);
  const[showKb,setShowKb]=useState(true);
  const iRef=useRef<HTMLInputElement>(null);const tRef=useRef<ReturnType<typeof setInterval>|null>(null);const wcRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{if(wIdx>=words.length-10)setWords(p=>[...p,...pickWords(wd,tMode)]);},[wIdx]);
  useEffect(()=>{if(!started||done)return;tRef.current=setInterval(()=>{setTLeft((p:number)=>{if(p<=1){clearInterval(tRef.current!);setDone(true);return 0;}return p-1;});},1000);return()=>{if(tRef.current)clearInterval(tRef.current);};},[started,done]);
  useEffect(()=>{if(!started||done)return;const f=setInterval(()=>{const n=Date.now();if(n-lastKey>1500||lastKey===0){setLiveWpm(0);}else{const r=recentKeys.filter((t:number)=>n-t<3000);if(r.length>=2)setLiveWpm(Math.round((r.length/5)/((n-r[0])/60000)));}},60);return()=>clearInterval(f);},[started,done,lastKey,recentKeys]);
  useEffect(()=>{if(!wcRef.current)return;const el=wcRef.current.querySelector('[data-active="true"]') as HTMLElement;if(el){const c=wcRef.current;if(el.offsetTop>c.scrollTop+c.clientHeight-50)c.scrollTop=el.offsetTop-30;}},[wIdx]);
  useEffect(()=>{if(started)iRef.current?.focus();},[started,wIdx]);
  const cw=words[wIdx]||'';const curWpm=sTime?Math.round((wDone/((Date.now()-sTime)/60000))||0):0;
  useEffect(()=>{setWpm(curWpm);},[curWpm]);
  const acc=total>0?Math.round((correct/total)*100):0;const prog=dur>0?((dur-tLeft)/dur)*100:0;
  useEffect(()=>{if(done&&!rewarded){setRewarded(true);const elapsedMs=sTime?Date.now()-sTime:0;const fw=sTime?Math.round((wDone/((Date.now()-sTime)/60000))||0):0;const fa=total>0?Math.round((correct/total)*100):100;const timeSpend=millisecondsToMinutes(elapsedMs);if(onGameComplete)onGameComplete(fw,fa,wDone);fetch('/api/typeracer/solo-finish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({wpm:fw,timeSpend})}).catch(()=>{});}},[done,rewarded]);

  const handleKey=(e:React.KeyboardEvent)=>{if(done)return;if(!started){setStarted(true);setSTime(Date.now());}
    const now=Date.now();setLastKey(now);setRecentKeys(p=>[...p.filter(t=>now-t<3000),now]);
    if(e.key===' '){e.preventDefault();if(input.toLowerCase()===cw.toLowerCase()){setTotal(p=>p+cw.length);setCorrect(p=>p+cw.length);setWDone(p=>p+1);setWIdx(p=>p+1);setInput('');}return;}
    if(e.key==='Backspace'){setInput(p=>p.slice(0,-1));return;}if(e.key.length===1)setInput(p=>p+e.key);};

  /* ── Results screen ── */
  if(done){
    const fW=sTime?Math.round((wDone/((Date.now()-sTime)/60000))||0):0;
    const fA=total>0?Math.round((correct/total)*100):100;
    const grade=fW>=60?{e:'🏆',t:'Гайхалтай!',c:'#fbbf24'}:fW>=40?{e:'🌟',t:'Маш сайн!',c:'#a78bfa'}:fW>=20?{e:'👍',t:'Сайн байна!',c:'#34d399'}:{e:'💪',t:'Үргэлжлүүл!',c:'#60a5fa'};
    return(
      <div className="min-h-screen flex items-center justify-center p-4" style={{background:'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)'}}>
        <div className="max-w-[380px] w-full flex flex-col items-center gap-4">

          {/* Grade */}
          <div className="text-center">
            <div className="text-6xl mb-2">{grade.e}</div>
            <h2 className="text-2xl font-black tracking-wider" style={{color:grade.c}}>{grade.t}</h2>
            <p className="text-slate-500 text-xs mt-1 tracking-widest uppercase">тоглоом дууслаа</p>
          </div>

          {/* Stats card */}
          <div className="w-full rounded-2xl p-5" style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.1)',boxShadow:'0 8px 40px rgba(0,0,0,0.5)'}}>
            <div className="flex items-center gap-3 mb-4">
              <div style={{filter:'drop-shadow(0 0 10px rgba(251,146,60,0.4))'}}>
                <img src={avatarGif} alt="avatar" width={52} height={52} style={{imageRendering:'pixelated',objectFit:'contain'}}/>
              </div>
              <div>
                <p className="text-white text-sm font-black">{me.name}</p>
                <p className="text-slate-500 text-xs mt-0.5">Solo горим</p>
              </div>
            </div>
            <div className="flex gap-2">
              <StatBox value={fW} label="WPM" color="#fbbf24"/>
              <StatBox value={`${fA}%`} label="Нарийвчлал" color={fA>=90?'#34d399':'#fb923c'}/>
              <StatBox value={wDone} label="Үг" color="#818cf8"/>
            </div>
          </div>

          {/* Daily task reminder */}
          <div className="w-full rounded-xl p-3.5 text-center" style={{background:'rgba(251,191,36,0.06)',border:'1px solid rgba(251,191,36,0.15)'}}>
            <p className="text-yellow-400 text-xs font-bold">🎯 XP болон Coin-ийг daily task-аар л авна</p>
            <p className="text-slate-500 text-[11px] mt-0.5">Тоглоом тоглосноор daily task-ийн явц шинэчлэгдэнэ</p>
          </div>

          <button onClick={onBack} className="w-full py-3.5 rounded-xl font-black text-white tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{background:'linear-gradient(135deg,#f97316,#ea580c)',boxShadow:'0 4px 24px rgba(249,115,22,0.4)',border:'1px solid rgba(251,146,60,0.4)'}}>
            🔄 Дахин тоглох
          </button>
          <button onClick={onExit} className="w-full py-3 rounded-xl font-semibold text-slate-500 tracking-wider transition-all hover:text-slate-300"
            style={{background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.07)'}}>
            ← Буцах
          </button>
        </div>
      </div>
    );
  }

  /* ── Game screen ── */
  const timeColor = tLeft<=10?'#f87171':tLeft<=30?'#fbbf24':'#f1f5f9';
  const wpmColor  = liveWpm===0?'#475569':liveWpm<20?'#60a5fa':liveWpm<40?'#fbbf24':'#fb923c';

  return(
    <div className="min-h-screen font-mono text-slate-200 flex flex-col cursor-text select-none"
      style={{background:'radial-gradient(ellipse at 50% 0%, #0f1f4a 0%, #060d1f 70%)'}}
      onClick={()=>iRef.current?.focus()}>

      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-4 py-3" style={{borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
        <button
          onClick={()=>{if(tRef.current)clearInterval(tRef.current);onExit();}}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-400 hover:text-white transition-all"
          style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.08)'}}
        >← Гарах</button>

        {/* Timer */}
        <span className="text-3xl font-black tabular-nums" style={{
          color:timeColor,
          textShadow:tLeft<=10?'0 0 16px rgba(248,113,113,0.7)':tLeft<=30?'0 0 12px rgba(251,191,36,0.5)':'none'
        }}>
          {Math.floor(tLeft/60)}:{(tLeft%60).toString().padStart(2,'0')}
        </span>

        {/* Stats */}
        <div className="flex gap-2">
          <div className="rounded-lg px-3 py-1.5 text-center" style={{background:'rgba(251,191,36,0.08)',border:'1px solid rgba(251,191,36,0.15)'}}>
            <span className="text-base font-black block tabular-nums" style={{color:'#fbbf24'}}>{wpm}</span>
            <span className="text-[9px] text-yellow-700 uppercase tracking-wider font-bold">WPM</span>
          </div>
          <div className="rounded-lg px-3 py-1.5 text-center" style={{
            background: acc>=90?'rgba(52,211,153,0.08)':'rgba(251,146,60,0.08)',
            border: acc>=90?'1px solid rgba(52,211,153,0.15)':'1px solid rgba(251,146,60,0.15)'
          }}>
            <span className="text-base font-black block tabular-nums" style={{color:acc>=90?'#34d399':'#fb923c'}}>{acc}%</span>
            <span className="text-[9px] uppercase tracking-wider font-bold" style={{color:acc>=90?'#065f46':'#7c2d12'}}>ACC</span>
          </div>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div className="h-[3px] mx-0" style={{background:'rgba(255,255,255,0.04)'}}>
        <div className="h-full transition-all duration-1000" style={{
          width:`${prog}%`,
          background:'linear-gradient(90deg, #f97316, #fbbf24)',
          boxShadow:'0 0 8px rgba(249,115,22,0.6)'
        }}/>
      </div>

      {/* ── Runner track ── */}
      <div className="px-5 pt-4 pb-2">
        <div className="relative" style={{height:104}}>
          {/* Track ground */}
          <div className="absolute left-0 right-0" style={{top:72,height:2,background:'rgba(255,255,255,0.06)',borderRadius:1}}/>
          {/* Track dashes */}
          <div className="absolute left-0 right-0 flex gap-2" style={{top:74}}>
            {Array.from({length:20}).map((_,i)=>(
              <div key={i} className="flex-1 h-px" style={{background:'rgba(255,255,255,0.03)'}}/>
            ))}
          </div>

          {/* Runner */}
          <div className="absolute transition-all duration-300" style={{left:`${Math.min(wDone*2,93)}%`,top:0}}>
            <div style={{filter:liveWpm>40?'drop-shadow(0 0 8px rgba(251,146,60,0.7))':liveWpm>20?'drop-shadow(0 0 4px rgba(251,191,36,0.4))':'none',transition:'filter 0.5s'}}>
              <img src={runGif} alt="runner" width={88} height={88} style={{imageRendering:'pixelated',objectFit:'contain'}}/>
            </div>
            {liveWpm>0&&(
              <div className="text-center -mt-1">
                <span className="text-[10px] font-black tabular-nums" style={{color:wpmColor}}>{liveWpm} WPM</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Word display ── */}
      <div ref={wcRef} className="flex-1 mx-4 mb-2 p-5 rounded-xl overflow-auto"
        style={{maxHeight:'40vh',minHeight:100,background:'rgba(255,255,255,0.025)',border:'1px solid rgba(255,255,255,0.07)'}}>
        <div style={{lineHeight:2.4}}>
              {words.map((w:string,wi:number)=>{
                const isA=wi===wIdx,isP=wi<wIdx,dist=wi-wIdx;
                const opacity=isP?0.5:isA?1:dist===1?0.45:dist===2?0.27:dist===3?0.15:0.07;
                return(
                  <span key={wi} data-active={isA?'true':'false'} style={{display:'inline-block',marginRight:10,marginBottom:4,opacity,transition:'opacity 0.25s',
                    borderBottom:isA?'2px solid rgba(249,115,22,0.5)':'none',
                    borderRadius:isA?2:0}}>
                    {w.split('').map((ch:string,ci:number)=>{
                      let col='#c8d8f0';
                      if(isP) col='#4ade80';
                      if(isA){
                        if(ci<input.length) col=input[ci]?.toLowerCase()===ch.toLowerCase()?'#4ade80':'#f87171';
                        else if(ci===input.length) col='#ffffff';
                      }
                      return(
                        <span key={ci} style={{
                          color:col,fontSize:24,
                          fontFamily:"'Geist Mono','Fira Code','JetBrains Mono',monospace",
                          fontWeight:isA&&ci===input.length?700:500,
                          borderBottom:isA&&ci===input.length?'2px solid #f97316':'none',
                          letterSpacing:.8
                        }}>{ch}</span>
                      );
                    })}
                    {isA&&input.length>w.length&&(
                      <span style={{color:'#f87171',fontSize:24,fontFamily:"'Geist Mono','Fira Code',monospace",background:'rgba(248,113,113,0.12)',borderRadius:3}}>{input.slice(w.length)}</span>
                    )}
                  </span>
                );
              })}
            </div>
      </div>

      {/* ── Input ── */}
      <div className="px-4 pb-3 pt-1">
        <input
          ref={iRef} value={input} onKeyDown={handleKey} onChange={()=>{}}
          placeholder={started?'бичнэ үү...':'⌨️ бичиж эхлээрэй...'}
          autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false}
          className="w-full px-4 py-3.5 rounded-xl text-white text-lg font-mono tracking-wider outline-none transition-all"
          style={{
            background:'rgba(255,255,255,0.05)',
            border:'1px solid rgba(255,255,255,0.12)',
            boxShadow:'inset 0 2px 4px rgba(0,0,0,0.3)',
          }}
          onFocus={e=>{e.target.style.borderColor='rgba(249,115,22,0.5)';e.target.style.boxShadow='0 0 0 3px rgba(249,115,22,0.12),inset 0 2px 4px rgba(0,0,0,0.3)';}}
          onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.12)';e.target.style.boxShadow='inset 0 2px 4px rgba(0,0,0,0.3)';}}
        />
      </div>

      {/* ── Mongolian keyboard (MN only) ── */}
      {wd.id?.startsWith('mn') && (
        <MnKeyboard nextChar={words[wIdx]?.[input.length] ?? ''} show={showKb} onToggle={()=>setShowKb(p=>!p)} />
      )}
    </div>
  );
}
