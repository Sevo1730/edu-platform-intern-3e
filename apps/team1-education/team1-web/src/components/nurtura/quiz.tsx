/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// quiz.jsx — MBTI quiz page (Mongolian) + manual entry

import React from 'react';

const QUIZ_QUESTIONS_MN = [
  { t: 'Та тогтмол шинэ найз нөхөдтэй болдог.', d: 'EI', sign: 1 },
  {
    t: 'Төвөгтэй, шинэлэг санаанууд нь энгийн санаанаас илүү сэтгэлийг хөдөлгөдөг.',
    d: 'SN',
    sign: 1,
  },
  {
    t: 'Та маргаан гэхээсээ илүүтэй сэтгэл хөдлөлийн мэдрэмжид итгэдэг.',
    d: 'TF',
    sign: 1,
  },
  {
    t: 'Таны орчин цэвэр цэмцгэр, зохион байгуулалт сайтай байдаг.',
    d: 'JP',
    sign: -1,
  },
  { t: 'Та маш их дарамтын дунд ч тайван байж чаддаг.', d: 'EI', sign: 0 },
  {
    t: 'Танихгүй хүмүүстэй сүлжээ тогтоох санаа танд аймшигтай санагддаг.',
    d: 'EI',
    sign: -1,
  },
  {
    t: 'Та ажлуудыг үр дүнтэй төлөвлөж, эрт хийж дуусгадаг.',
    d: 'JP',
    sign: -1,
  },
  {
    t: 'Хүмүүсийн түүх, сэтгэл хөдлөл танд тоо, баримтаас илүү тусдаг.',
    d: 'TF',
    sign: 1,
  },
  { t: 'Та цагийн хуваарь, жагсаалт ашиглах дуртай.', d: 'JP', sign: -1 },
  {
    t: 'Маш бага алдаа ч таныг өөрийн чадварт эргэлзүүлдэг.',
    d: 'TF',
    sign: 1,
  },
  {
    t: 'Сонирхолтой хүн рүү шууд алхаж очоод яриа өдөж чаддаг.',
    d: 'EI',
    sign: 1,
  },
  {
    t: 'Бүтээлч ажлын талаар олон тайлбар гаргаж ярилцах дургүй.',
    d: 'SN',
    sign: -1,
  },
  {
    t: 'Чиглэл сонгохдоо мэдрэмжээс илүү баримтыг тэргүүнд тавьдаг.',
    d: 'TF',
    sign: -1,
  },
  { t: 'Та өдөр бүрийг хуваарьгүй өрнөхөд зөвшөөрдөг.', d: 'JP', sign: 1 },
  {
    t: 'Бусдад сайхан сэтгэгдэл төрүүлж буй эсэхдээ санаа зовдоггүй.',
    d: 'TF',
    sign: -1,
  },
  { t: 'Та багт суурилсан үйл ажиллагаанд оролцох дуртай.', d: 'EI', sign: 1 },
  { t: 'Шинэ, туршигдаагүй арга барилыг турших дуртай.', d: 'SN', sign: 1 },
  { t: 'Шударга байхаас илүү мэдрэмжтэй байхыг эрхэмлэдэг.', d: 'TF', sign: 1 },
  { t: 'Шинэ туршлага, мэдлэгийг идэвхтэй эрэлхийлдэг.', d: 'SN', sign: 1 },
  {
    t: 'Бүх зүйл муугаар эргэх вий гэж амархан санаа зовдог.',
    d: 'TF',
    sign: 1,
  },
  {
    t: 'Бүлгээр ажиллахаас илүүтэй ганцаараа хийх хобби илүүд үздэг.',
    d: 'EI',
    sign: -1,
  },
  {
    t: 'Зохиол бичиж амь зуулгаа залгуулна гэж төсөөлж чадахгүй.',
    d: 'SN',
    sign: -1,
  },
  {
    t: 'Шийдвэр гаргахдаа сэтгэл хөдлөлөөс илүү үр дүнг чухалчилдаг.',
    d: 'TF',
    sign: -1,
  },
  {
    t: 'Амрахаасаа өмнө бүх ажлаа хийж дуусгахыг илүүд үздэг.',
    d: 'JP',
    sign: -1,
  },
  {
    t: 'Зөрөлдөх үед өөрийн санааг батлахыг тэргүүнд тавьдаг.',
    d: 'TF',
    sign: -1,
  },
  {
    t: 'Олон нийтийн цуглаанд бусдыг өөрсдийгөө танилцуулахыг хүлээдэг.',
    d: 'EI',
    sign: -1,
  },
  { t: 'Сэтгэл санаа маш түргэн өөрчлөгддөг.', d: 'TF', sign: 1 },
  {
    t: 'Сэтгэл хөдлөлийн үндэслэлээр амархан нөлөөлөгддөггүй.',
    d: 'TF',
    sign: -1,
  },
  { t: 'Ажлуудыг сүүлийн мөчид нь хийж дуусгадаг.', d: 'JP', sign: 1 },
  {
    t: 'Ёс суртахууны маргаантай асуудлуудыг хэлэлцэх дуртай.',
    d: 'SN',
    sign: 1,
  },
  {
    t: 'Ганцаараа байхаас илүүтэй бусадтай байхыг илүүд үздэг.',
    d: 'EI',
    sign: 1,
  },
  { t: 'Онолын яриа танд уйтгартай санагддаг.', d: 'SN', sign: -1 },
  {
    t: 'Бодит байдал, мэдрэмж зөрөлдөхөд зүрх сэтгэлээ дагадаг.',
    d: 'TF',
    sign: 1,
  },
  { t: 'Тогтмол хуваарь мөрдөхөд бэрхшээлтэй байдаг.', d: 'JP', sign: 1 },
  { t: 'Хийсэн сонголтдоо барагтай эргэлздэггүй.', d: 'TF', sign: -1 },
  { t: 'Найзууд таныг хөгжилтэй, нээлттэй гэж дүрсэлдэг.', d: 'EI', sign: 1 },
  { t: 'Бичих зэрэг бүтээлч илэрхийллийн төрөлд татагддаг.', d: 'SN', sign: 1 },
  {
    t: 'Сэтгэл хөдлөлөөс илүү бодит баримтад тулгуурлан сонголт хийдэг.',
    d: 'TF',
    sign: -1,
  },
  {
    t: 'Өдөр бүрийн хийх зүйлсийн жагсаалтаа гаргах дуртай.',
    d: 'JP',
    sign: -1,
  },
  { t: 'Өөртөө итгэлгүй мэдрэмж төрөх нь ховор.', d: 'TF', sign: -1 },
  { t: 'Та утсаар ярихаас зайлсхийдэг.', d: 'EI', sign: -1 },
  { t: 'Танил бус санаа, үзэл бодлыг нээх дуртай.', d: 'SN', sign: 1 },
  {
    t: 'Дөнгөж танилцсан хүмүүстэй амархан холбоо тогтоодог.',
    d: 'EI',
    sign: 1,
  },
  {
    t: 'Төлөвлөгөө тасалдвал хурдан зөв зам руугаа орохыг чухалчилдаг.',
    d: 'JP',
    sign: -1,
  },
  {
    t: 'Олон жилийн өмнө гаргасан алдаандаа шаналсаар байдаг.',
    d: 'TF',
    sign: 1,
  },
  { t: 'Ирээдүйн талаарх онолын яриа сонирхолгүй байдаг.', d: 'SN', sign: -1 },
  {
    t: 'Сэтгэл хөдлөлөө удирдахаас илүү үүндээ удирдуулдаг.',
    d: 'TF',
    sign: 1,
  },
  { t: 'Шийдвэрийн нөлөөнд өртөгсдийн мэдрэмжид анхаардаг.', d: 'TF', sign: 1 },
  {
    t: 'Ажлын арга барил аяндаа урган гарсан тэсрэлттэй төстэй.',
    d: 'JP',
    sign: 1,
  },
  {
    t: 'Өндөр үнэлэгдэх үед хэр удаан үргэлжлэх бол гэж боддог.',
    d: 'TF',
    sign: 1,
  },
  { t: 'Ганцаараа ажиллах ажилд дуртай.', d: 'EI', sign: -1 },
  {
    t: 'Философийн хийсвэр асуултууд цагийн гарз гэж итгэдэг.',
    d: 'SN',
    sign: -1,
  },
  { t: 'Завгүй, хөл хөдөлгөөнтэй орчинд илүү татагддаг.', d: 'EI', sign: 1 },
  {
    t: 'Шийдвэр зөв санагдвал нэмэлт баталгаагүйгээр үйлдэл хийдэг.',
    d: 'TF',
    sign: -1,
  },
  { t: 'Та ихэвчлэн дарамт шахалтанд орсон мэт мэдэрдэг.', d: 'TF', sign: 1 },
  { t: 'Алхмыг алгасахгүй системтэйгээр хийж дуусгадаг.', d: 'JP', sign: -1 },
  { t: 'Бүтээлч шийдэл шаардсан ажлыг илүүд үздэг.', d: 'SN', sign: 1 },
  { t: 'Сонголтдоо зөн совинд найддаг.', d: 'TF', sign: 1 },
  { t: 'Эцсийн хугацаанд ажлаа дуусгахад хэцүү байдаг.', d: 'JP', sign: 1 },
  { t: 'Бүх зүйл сайхан болно гэдэгт итгэлтэй байдаг.', d: 'TF', sign: -1 },
];

export function MBTIQuiz({ onComplete, onBack, onSkip }) {
  const [answers, setAnswers] = React.useState({});
  const [idx, setIdx] = React.useState(0);
  const total = QUIZ_QUESTIONS_MN.length;
  const safeIdx = Math.min(idx, total - 1);
  const q = QUIZ_QUESTIONS_MN[safeIdx];
  const isLastQuestion = idx === total - 1;
  const completed = idx >= total;

  const setAns = (val) => {
    if (!q || completed) return;
    const nextAnswers = { ...answers, [safeIdx]: val };
    setAnswers(nextAnswers);
    setTimeout(() => {
      if (isLastQuestion) finalize(nextAnswers);
      else setIdx((i) => Math.min(i + 1, total - 1));
    }, 240);
  };

  const finalize = (all) => {
    // -3..+3 scale per answer; sign flips meaning
    const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    QUIZ_QUESTIONS_MN.forEach((qq, i) => {
      const v = (all[i] ?? 0) * (qq.sign || 1);
      if (qq.d === 'EI') {
        if (v >= 0) scores.E += Math.abs(v);
        else scores.I += Math.abs(v);
      }
      if (qq.d === 'SN') {
        if (v >= 0) scores.N += Math.abs(v);
        else scores.S += Math.abs(v);
      }
      if (qq.d === 'TF') {
        if (v >= 0) scores.F += Math.abs(v);
        else scores.T += Math.abs(v);
      }
      if (qq.d === 'JP') {
        if (v >= 0) scores.P += Math.abs(v);
        else scores.J += Math.abs(v);
      }
    });
    const type =
      (scores.E >= scores.I ? 'E' : 'I') +
      (scores.S >= scores.N ? 'S' : 'N') +
      (scores.T >= scores.F ? 'T' : 'F') +
      (scores.J >= scores.P ? 'J' : 'P');
    onComplete(type);
  };

  const pct = ((safeIdx + (answers[safeIdx] !== undefined ? 1 : 0)) / total) * 100;

  if (!q) return null;

  return (
    <div
      className="morph-in"
      style={{
        minHeight: 'calc(100vh - 70px)',
        padding: '40px 24px 80px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: 720 }}>
        <button
          onClick={onBack}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--ink-soft)',
            fontSize: 12,
            fontFamily: 'inherit',
            padding: 0,
            marginBottom: 24,
          }}
        >
          ← back
        </button>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 8,
          }}
        >
          <div className="eyebrow">MBTI асуулга</div>
          <div
            className="mono"
            style={{ fontSize: 11, color: 'var(--ink-faint)' }}
          >
            {safeIdx + 1} / {total}
          </div>
        </div>
        <h1
          className="display"
          style={{
            fontSize: 32,
            fontWeight: 500,
            margin: '0 0 6px',
            letterSpacing: '-0.02em',
          }}
        >
          Discover <em className="display-italic">how you grow</em>
        </h1>
        <p
          style={{ fontSize: 13, color: 'var(--ink-soft)', margin: '0 0 22px' }}
        >
          Answer 60 prompts honestly. Or{' '}
          <button onClick={onSkip} style={linkStyle}>
            enter your MBTI directly →
          </button>
        </p>

        {/* progress bar — vine */}
        <div
          style={{
            position: 'relative',
            height: 8,
            background: 'var(--line-soft)',
            borderRadius: 999,
            overflow: 'hidden',
            marginBottom: 36,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: `${pct}%`,
              background:
                'linear-gradient(90deg, var(--sage-leaf), var(--sage-deep))',
              borderRadius: 999,
              transition: 'width .4s cubic-bezier(.2,.8,.2,1)',
            }}
          />
        </div>

        <div
          key={safeIdx}
          className="morph-in"
          style={{
            padding: 32,
            borderRadius: 20,
            background: 'var(--cream)',
            border: '1px solid var(--line-soft)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: 'var(--ink-faint)',
              marginBottom: 14,
              letterSpacing: '.1em',
            }}
          >
            АСУУЛТ {safeIdx + 1}
          </div>
          <div
            className="display"
            style={{
              fontSize: 22,
              fontWeight: 500,
              lineHeight: 1.35,
              marginBottom: 28,
            }}
          >
            {q.t}
          </div>

          {/* 7-point Likert with circles */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontSize: 11,
                color: 'var(--ink-faint)',
                textAlign: 'left',
                flex: 1,
              }}
            >
              Зөвшөөрөхгүй
            </span>
            {[-3, -2, -1, 0, 1, 2, 3].map((v) => {
              const selected = answers[safeIdx] === v;
              const size =
                v === 0
                  ? 26
                  : Math.abs(v) === 3
                    ? 44
                    : Math.abs(v) === 2
                      ? 38
                      : 30;
              const color =
                v < 0
                  ? '#b56b3d'
                  : v > 0
                    ? 'var(--sage-deep)'
                    : 'var(--ink-faint)';
              return (
                <button
                  key={v}
                  onClick={() => setAns(v)}
                  style={{
                    width: size,
                    height: size,
                    borderRadius: '50%',
                    border: `2px solid ${color}`,
                    background: selected ? color : 'transparent',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'all .2s',
                    flexShrink: 0,
                  }}
                />
              );
            })}
            <span
              style={{
                fontSize: 11,
                color: 'var(--ink-faint)',
                textAlign: 'right',
                flex: 1,
              }}
            >
              Зөвшөөрнө
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 20,
            fontSize: 12,
          }}
        >
          <button
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            style={{ ...linkStyle, opacity: idx === 0 ? 0.3 : 1 }}
          >
            ← previous
          </button>
          <button
            onClick={() => {
              if (isLastQuestion) finalize(answers);
              else setIdx((i) => Math.min(total - 1, i + 1));
            }}
            disabled={answers[safeIdx] === undefined}
            style={{
              ...linkStyle,
              opacity: answers[safeIdx] === undefined ? 0.3 : 1,
            }}
          >
            {isLastQuestion ? 'show result →' : 'next →'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function MBTIManualEntry({ onComplete, onBack }) {
  const [type, setType] = React.useState(['', '', '', '']);
  const slots = [
    { a: 'E', b: 'I', label: 'Energy' },
    { a: 'S', b: 'N', label: 'Information' },
    { a: 'T', b: 'F', label: 'Decisions' },
    { a: 'J', b: 'P', label: 'Lifestyle' },
  ];
  const complete = type.every(Boolean);

  return (
    <div
      className="morph-in"
      style={{
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ width: '100%', maxWidth: 540, textAlign: 'center' }}>
        <button
          onClick={onBack}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--ink-soft)',
            fontSize: 12,
            fontFamily: 'inherit',
            padding: 0,
            marginBottom: 24,
            display: 'block',
          }}
        >
          ← back
        </button>

        <div className="eyebrow" style={{ marginBottom: 8 }}>
          I already know my type
        </div>
        <h1
          className="display"
          style={{
            fontSize: 38,
            fontWeight: 500,
            margin: '0 0 8px',
            letterSpacing: '-0.02em',
          }}
        >
          Enter your <em className="display-italic">MBTI</em>
        </h1>
        <p
          style={{ fontSize: 14, color: 'var(--ink-soft)', margin: '0 0 36px' }}
        >
          Pick one letter from each pair.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 14,
            marginBottom: 32,
          }}
        >
          {slots.map((s, i) => (
            <div key={i}>
              <div className="eyebrow" style={{ fontSize: 9, marginBottom: 8 }}>
                {s.label}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[s.a, s.b].map((letter) => (
                  <button
                    key={letter}
                    onClick={() =>
                      setType((t) => {
                        const n = [...t];
                        n[i] = letter;
                        return n;
                      })
                    }
                    style={{
                      padding: '14px 0',
                      borderRadius: 14,
                      border:
                        type[i] === letter
                          ? '2px solid var(--sage-deep)'
                          : '1px solid var(--line)',
                      background:
                        type[i] === letter
                          ? 'rgba(125,156,108,.12)'
                          : 'var(--cream)',
                      fontFamily: 'var(--font-display)',
                      fontSize: 24,
                      fontWeight: 500,
                      cursor: 'pointer',
                      color: 'var(--ink)',
                      transition: 'all .15s',
                    }}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          className="display"
          style={{
            fontSize: 56,
            letterSpacing: '0.05em',
            marginBottom: 28,
            color: complete ? 'var(--ink)' : 'var(--ink-faint)',
          }}
        >
          {type.map((c) => c || '_').join('')}
        </div>

        <button
          onClick={() => onComplete(type.join(''))}
          disabled={!complete}
          className="btn-leaf"
          style={{
            opacity: complete ? 1 : 0.4,
            cursor: complete ? 'pointer' : 'not-allowed',
          }}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

const linkStyle = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  color: 'var(--sage-deep)',
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: 'inherit',
  textDecoration: 'underline',
  textUnderlineOffset: 3,
};

export function MBTIIntro({ onTakeQuiz, onAlreadyKnow, onBack }) {
  return (
    <div
      className="morph-in"
      style={{
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ width: '100%', maxWidth: 720, textAlign: 'center' }}>
        <button
          onClick={onBack}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--ink-soft)',
            fontSize: 12,
            fontFamily: 'inherit',
            padding: 0,
            marginBottom: 28,
            display: 'block',
            margin: '0 auto 28px',
          }}
        >
          ← back to garden
        </button>

        <div className="eyebrow" style={{ marginBottom: 14 }}>
          step 01
        </div>
        <h1
          className="display"
          style={{
            fontSize: 56,
            fontWeight: 400,
            margin: '0 0 12px',
            letterSpacing: '-0.025em',
            lineHeight: 1.05,
          }}
        >
          Discover{' '}
          <em className="display-italic">
            how you
            <br />
            think.
          </em>
        </h1>
        <p
          style={{
            fontSize: 16,
            color: 'var(--ink-soft)',
            margin: '0 auto 48px',
            maxWidth: 460,
            lineHeight: 1.5,
          }}
        >
          Your MBTI shapes how Nurtura teaches you. Take a short questionnaire,
          or skip ahead if you already know your type.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
            maxWidth: 560,
            margin: '0 auto',
          }}
        >
          <button onClick={onTakeQuiz} style={cardStyle}>
            <div style={{ ...cardCorner, background: 'var(--sage)' }} />
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              recommended
            </div>
            <div
              className="display"
              style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}
            >
              Take the <em className="display-italic">questionnaire</em>
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--ink-soft)',
                lineHeight: 1.45,
              }}
            >
              60 prompts, ~6 minutes. We&apos;ll calculate your type for you.
            </div>
          </button>

          <button
            onClick={onAlreadyKnow}
            style={{
              ...cardStyle,
              background: 'var(--bark)',
              color: 'var(--on-bark)',
            }}
          >
            <div
              style={{
                ...cardCorner,
                background: 'var(--sage-leaf)',
                opacity: 0.35,
              }}
            />
            <div
              className="eyebrow"
              style={{ marginBottom: 12, color: 'var(--on-bark-faint)' }}
            >
              quick
            </div>
            <div
              className="display"
              style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}
            >
              I already <em className="display-italic">know</em>
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--on-bark-soft)',
                lineHeight: 1.45,
              }}
            >
              Enter your four letters and start growing.
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

const cardStyle = {
  textAlign: 'left',
  padding: '28px 24px',
  background: 'var(--cream)',
  border: '1px solid var(--line)',
  borderRadius: 22,
  cursor: 'pointer',
  fontFamily: 'inherit',
  transition: 'transform .3s, box-shadow .3s',
  position: 'relative',
  overflow: 'hidden',
  color: 'var(--ink)',
};
const cardCorner = {
  position: 'absolute',
  top: -20,
  right: -20,
  width: 80,
  height: 80,
  opacity: 0.35,
  borderRadius: '50%',
};
const MBTI_TYPE_DETAILS = {
  INTJ: {
    title: 'Стратегич',
    traits: [
      'Бие дааж бодох, төлөвлөх дуртай',
      'Логик, системтэй шийдэл хайдаг',
      'Урт хугацааны зорилгод төвлөрдөг',
      'Та аливаа зүйлийг сурахдаа эхлээд бичгээр бүтэцтэй тайлбар уншиж, дараа нь схем эсвэл зураглалаар холбоосыг нь харахад илүү тохиромжтой.',
    ],
  },
  INTP: {
    title: 'Сэтгэгч',
    traits: [
      'Сониуч, аливааг гүнзгий ойлгох дуртай',
      'Онол, санаа, логик холбоос сонирхдог',
      'Бие даан судалж сурахдаа сайн',
      'Та аливаа зүйлийг сурахдаа бичгээр дэлгэрэнгүй тайлбарлуулж, дараа нь өөрөө задлан бодож туршихад илүү тохиромжтой.',
    ],
  },
  ENTJ: {
    title: 'Удирдагч',
    traits: [
      'Зорилго тодорхойлж, хүмүүсийг чиглүүлэх дуртай',
      'Шийдвэр хурдан гаргадаг',
      'Үр дүн, бүтэц, төлөвлөгөөг чухалчилдаг',
      'Та аливаа зүйлийг сурахдаа товч бичгэн заавар, алхамчилсан төлөвлөгөө, үр дүнгийн checklist-ээр тайлбарлуулахад илүү тохиромжтой.',
    ],
  },
  ENTP: {
    title: 'Шинийг санаачлагч',
    traits: [
      'Шинэ санаа, боломжийг хурдан олж хардаг',
      'Маргаан, хэлэлцүүлгээр санаагаа хөгжүүлдэг',
      'Уян хатан, туршиж үзэх дуртай',
      'Та аливаа зүйлийг сурахдаа яриа сонсож тайлбарлуулах, асуулт асууж хэлэлцэх, жишээгээр туршихад илүү тохиромжтой.',
    ],
  },
  INFJ: {
    title: 'Зөвлөх',
    traits: [
      'Бусдын мэдрэмж, хэрэгцээг сайн анзаардаг',
      'Утга учиртай зорилго хайдаг',
      'Алсын хараатай, гүн бодолтой',
      'Та аливаа зүйлийг сурахдаа бичгээр тайлбарлуулж, дараа нь зураглал эсвэл жишээгээр утга холбоог нь харахад илүү тохиромжтой.',
    ],
  },
  INFP: {
    title: 'Мөрөөдөгч',
    traits: [
      'Мэдрэмжтэй, өөрийн үнэт зүйлдээ үнэнч',
      'Бүтээлчээр өөрийгөө илэрхийлэх дуртай',
      'Бусдын дотоод ертөнцийг ойлгохдоо сайн',
      'Та аливаа зүйлийг сурахдаа түүх, жишээ, зураг дүрслэлээр тайлбарлуулахад илүү тохиромжтой.',
    ],
  },
  ENFJ: {
    title: 'Дэмжигч',
    traits: [
      'Бусдыг урамшуулж, чиглүүлэхдээ сайн',
      'Харилцаа, багийн уур амьсгалыг чухалчилдаг',
      'Хүмүүсийн өсөлт хөгжилд анхаардаг',
      'Та аливаа зүйлийг сурахдаа яриа сонсож тайлбарлуулах, бусадтай ярилцах, багшаар чиглүүлэхэд илүү тохиромжтой.',
    ],
  },
  ENFP: {
    title: 'Урам зориг өгөгч',
    traits: [
      'Нээлттэй, эрч хүчтэй, санаачлагатай',
      'Хүмүүстэй амархан холбогддог',
      'Шинэ боломж, бүтээлч санаанд дуртай',
      'Та аливаа зүйлийг сурахдаа видео үзэх, яриа сонсох, интерактив жишээгээр туршихад илүү тохиромжтой.',
    ],
  },
  ISTJ: {
    title: 'Хариуцлагатай зохион байгуулагч',
    traits: [
      'Дэг журамтай, найдвартай',
      'Баримт, туршлага дээр тулгуурладаг',
      'Эхэлсэн ажлаа дуусгахыг эрхэмлэдэг',
      'Та аливаа зүйлийг сурахдаа бичгээр тодорхой тайлбарлуулж, дараалсан заавар болон жишээгээр сурахад илүү тохиромжтой.',
    ],
  },
  ISFJ: {
    title: 'Халамжлагч',
    traits: [
      'Анхааралтай, тусч, найдвартай',
      'Бусдын хэрэгцээг сайн мэдэрдэг',
      'Тогтвортой, тайван орчинд сайн ажилладаг',
      'Та аливаа зүйлийг сурахдаа бичгээр тайлбарлуулж, бодит жишээ болон давталттай дасгалаар сурахад илүү тохиромжтой.',
    ],
  },
  ESTJ: {
    title: 'Зохион байгуулагч',
    traits: [
      'Практик, шууд, үр дүнд төвлөрдөг',
      'Бүтэц, дүрэм, хариуцлагыг чухалчилдаг',
      'Ажлыг зохион байгуулж дуусгахдаа сайн',
      'Та аливаа зүйлийг сурахдаа бичгэн заавар, хүснэгт, checklist, бодит даалгавраар тайлбарлуулахад илүү тохиромжтой.',
    ],
  },
  ESFJ: {
    title: 'Нийгмийн дэмжигч',
    traits: [
      'Нийтэч, анхааралтай, халамжтай',
      'Багийн эв нэгдэл, харилцааг чухалчилдаг',
      'Бусдад туслахдаа урам авдаг',
      'Та аливаа зүйлийг сурахдаа яриа сонсож тайлбарлуулах, хамтдаа давтах, багш эсвэл найзтайгаа ярилцахад илүү тохиромжтой.',
    ],
  },
  ISTP: {
    title: 'Практик шийдэгч',
    traits: [
      'Асуудлыг бодитоор туршиж шийдэх дуртай',
      'Тайван, ажигч, хурдан дасан зохицдог',
      'Гараар хийж сурахдаа сайн',
      'Та аливаа зүйлийг сурахдаа видео үзэж, шууд дагаж хийх эсвэл бодит жишээн дээр туршихад илүү тохиромжтой.',
    ],
  },
  ISFP: {
    title: 'Мэдрэмжтэй бүтээгч',
    traits: [
      'Тайван, мэдрэмжтэй, өөрийнхөөрөө',
      'Гоо зүй, туршлага, хувийн үнэт зүйлд ойр',
      'Бүтээлч байдлаар сурах дуртай',
      'Та аливаа зүйлийг сурахдаа зураг, видео, бодит жишээ, өөрийн гараар турших хэлбэрээр сурахад илүү тохиромжтой.',
    ],
  },
  ESTP: {
    title: 'Үйлдэлд төвлөрөгч',
    traits: [
      'Эрч хүчтэй, шууд үйлдэл хийдэг',
      'Нөхцөл байдлыг хурдан уншдаг',
      'Бодит сорилт, туршлагаар сурах дуртай',
      'Та аливаа зүйлийг сурахдаа богино видео үзээд шууд турших, дасгал даалгавар дээр хэрэглэхэд илүү тохиромжтой.',
    ],
  },
  ESFP: {
    title: 'Эрч хүч түгээгч',
    traits: [
      'Нийтэч, хөгжилтэй, одоо цагтаа амьдардаг',
      'Бусдад эерэг энерги өгдөг',
      'Хамтдаа туршиж сурах орчинд идэвхтэй',
      'Та аливаа зүйлийг сурахдаа видео үзэх, яриа сонсох, бусадтай хамт туршиж хийхэд илүү тохиромжтой.',
    ],
  },
};

export function MBTIResult({ type, onContinue }) {
  const detail = MBTI_TYPE_DETAILS[type] || MBTI_TYPE_DETAILS.INFJ;

  return (
    <div
      className="morph-in"
      style={{
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 620 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>
          your type
        </div>

        <div
          className="display"
          style={{
            fontSize: 88,
            fontWeight: 400,
            letterSpacing: '0.04em',
            margin: '0 0 8px',
          }}
        >
          {type}
        </div>

        <h2
          className="display"
          style={{
            fontSize: 30,
            fontWeight: 500,
            margin: '0 0 18px',
          }}
        >
          {detail.title}
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 10,
            margin: '0 auto 32px',
            maxWidth: 520,
          }}
        >
          {detail.traits.map((trait) => (
            <div
              key={trait}
              style={{
                border: '1px solid var(--line-soft)',
                background: 'var(--cream)',
                borderRadius: 16,
                padding: '14px 16px',
                fontSize: 14,
                color: 'var(--ink)',
                lineHeight: 1.45,
              }}
            >
              {trait}
            </div>
          ))}
        </div>

        <button onClick={onContinue} className="btn-leaf">
          Open the workspace →
        </button>
      </div>
    </div>
  );
}
