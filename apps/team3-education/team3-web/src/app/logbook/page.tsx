'use client';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_LOGBOOK_ENTRIES } from '@/graphql/queries/logbook';
import {
  ADD_LOGBOOK_ENTRY,
  UPDATE_LOGBOOK_ENTRY,
  DELETE_LOGBOOK_ENTRY,
} from '@/graphql/mutations/logbook';
import { LogbookEntry } from '@/generated/graphql';
import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Glass from './_parts/Glass';
import Button from './_parts/Button';
import Icon from './_parts/Icon';
import SceneBG from './_parts/SceneBG';
import { useRouter } from 'next/navigation';
import { Press_Start_2P } from 'next/font/google';
import { Sniglet } from 'next/font/google';
import { LoadingScreen } from '@/app/_components/LoadingScreen';
import Eyebrow from './_parts/EyeBrow';
const pixel = Press_Start_2P({
  subsets: ['latin'],
  weight: '400',
});
export const snigletfont = Sniglet({
  subsets: ['latin-ext'],
  weight: '400',
});
type Operation = 'Create' | 'Read' | 'Update' | 'Delete';

export default function Logbook() {
  const { user } = useUser();
  const [activeEntry, setActiveEntry] = useState<LogbookEntry | null>(null);
  const [select, setSelect] = useState<Operation>('Read');
  const [form, setForm] = useState({ title: '', subject: '', content: '' });
  const [open, setOpen] = useState(true);
  const [minDelayDone, setMinDelayDone] = useState(false);
  const router = useRouter();
  const { data, loading, error } = useQuery<{ logbookEntries: LogbookEntry[] }>(
    GET_LOGBOOK_ENTRIES,
    { variables: { userId: user?.id }, skip: !user?.id },
  );
  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  const [addEntry] = useMutation(ADD_LOGBOOK_ENTRY, {
    refetchQueries: [
      { query: GET_LOGBOOK_ENTRIES, variables: { userId: user?.id } },
    ],
  });

  const [updateEntry] = useMutation(UPDATE_LOGBOOK_ENTRY, {
    refetchQueries: [
      { query: GET_LOGBOOK_ENTRIES, variables: { userId: user?.id } },
    ],
  });

  const [deleteEntry] = useMutation(DELETE_LOGBOOK_ENTRY, {
    refetchQueries: [
      { query: GET_LOGBOOK_ENTRIES, variables: { userId: user?.id } },
    ],
  });

  useEffect(() => {
    if (select === 'Update' && activeEntry) {
      setForm({
        title: activeEntry.title || '',
        subject: activeEntry.subject || '',
        content: activeEntry.content || '',
      });
    } else if (select === 'Create') {
      setForm({ title: '', subject: '', content: '' });
    }
  }, [select, activeEntry]);

  const handleAdd = async () => {
    if (!user?.id) return;
    try {
      await addEntry({
        variables: {
          userId: user.id,
          title: form.title,
          subject: form.subject,
          content: form.content,
        },
      });
      setForm({ title: '', subject: '', content: '' });
      setSelect('Read');
      setActiveEntry(null);
    } catch (error) {
      console.error('Error adding entry:', error);
    }
  };

  const handleUpdate = async () => {
    if (!activeEntry?.id) return;
    try {
      await updateEntry({
        variables: {
          id: activeEntry.id,
          title: form.title,
          subject: form.subject,
          content: form.content,
        },
      });
      setSelect('Read');
    } catch (error) {
      console.error('Error updating entry:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEntry({ variables: { id } });
      if (activeEntry?.id === id) {
        setActiveEntry(null);
        setSelect('Read');
      }
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  if (!minDelayDone) return <LoadingScreen />;

  return (
    <div className="min-h-screen relative">
      <div className="flex gap-2 px-10 py-6 h-[calc(100vh-64px)]">
        <>
          {open ? (
            <Glass className=" flex flex-col w-80 p-2 transition-all duration-300">
              <div className="flex justify-between">
                <button
                  className="w-8 h-10 flex items-center justify-center"
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  -
                </button>
                <Eyebrow className="px-4 py-2 mb-0">◆ LOGBOOK</Eyebrow>
              </div>
              <div className="flex items-center py-2 px-3 rounded-lg border border-(--border) mb-3.5 bg-black/30">
                <Icon name="target" size={14} color="var(--text-mute)" />
                <input
                  placeholder="Search entries…"
                  className="flex-1 bg-transparent border-none text-(--text) text-[13px] ml-2.5 outline-none font-sans"
                />
              </div>

              <div className="flex flex-col gap-2 overflow-y-auto flex-1">
                <Button
                  variant="magenta"
                  onClick={() => {
                    setActiveEntry(null);
                    setSelect('Create');
                  }}
                >
                  Create New
                </Button>
                {data?.logbookEntries.map((i) => (
                  <div
                    key={i.id}
                    onClick={() => {
                      setActiveEntry(i);
                      setSelect('Read');
                    }}
                    className="cursor-pointer p-2 rounded hover:bg-white/5"
                  >
                    <h2
                      className={`text-sm font-semibold ${pixel.className}
        text-[10px]
        tracking-[0.3em]
        uppercase
        text-cyan-300
        drop-shadow-[0_0_6px_rgba(120,255,255,0.8)]
        mb-2
       `}
                    >
                      {i.title}
                    </h2>
                    <p className="text-xs text-(--text-dim)">
                      {i.subject ?? 'No subject'}
                    </p>
                  </div>
                ))}
              </div>
              <Glass className="p-3 mt-3.5 flex items-center gap-2 bg-[rgba(255,209,102,.05)] border-(--neon-gold)/20">
                <Icon name="bolt" size={14} color="var(--neon-gold)" />
                <div className="text-[11px] text-(--text-dim)">
                  <b className="text-(--text)">
                    {data?.logbookEntries.length} entries
                  </b>
                </div>
              </Glass>
            </Glass>
          ) : (
            <Glass
              className="w-10 h-10 flex items-center justify-center transition-all duration-300"
              onClick={() => {
                setOpen(true);
              }}
            >
              +
            </Glass>
          )}
        </>

        <Glass className="w-full p-6 flex flex-col gap-4 rounded">
          <SceneBG page={true} />
          <div className="h-full rounded p-3 flex flex-col gap-3">
            {select === 'Create' && !activeEntry && (
              <>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="New page"
                  className={`text-2xl p-2 outline-none font-semibold ${pixel.className}
        text-[10px]
        tracking-[0.3em]
        uppercase
        text-cyan-300
        drop-shadow-[0_0_6px_rgba(120,255,255,0.8)]
        mb-2
       `}
                />
                <input
                  value={form.subject}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, subject: e.target.value }))
                  }
                  placeholder="Subject"
                  className="w-100 p-2 caret-pink-500 rounded-lg outline-none"
                />
                <textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content: e.target.value }))
                  }
                  placeholder="Notes"
                  className={`w-full h-full p-2 outline-none caret-pink-500 rounded-lg border 
                        border-(--border) bg-black/10 min-h-[120px] resize-none ${snigletfont.className}`}
                />
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setSelect('Read')}>
                    Cancel
                  </Button>
                  <Button variant="gold" onClick={handleAdd}>
                    Add
                  </Button>
                </div>
              </>
            )}
            {activeEntry && select === 'Read' && (
              <div className="">
                <h1
                  className={`w-full p-2  text-2xl font-medium [text-shadow:0_0_8px_#d946ef] ${snigletfont.className}`}
                >
                  {activeEntry.title ? activeEntry.title : 'Untitled'}
                </h1>
                <p className="w-fit p-1 px-2 rounded-lg text-sm bg-slate-100/10 m-2">
                  {activeEntry.subject ? activeEntry.subject : 'No subject'}
                </p>
                <div
                  className={`w-full h-full p-2  rounded-lg 
                    border border-(--border) bg-black/10 min-h-[120px] resize-none ${snigletfont.className}`}
                >
                  {activeEntry.content ? activeEntry.content : ''}
                </div>
                <div className="absolute bottom-10 right-5">
                  <Button
                    className={`${pixel.className}`}
                    variant="gold"
                    onClick={() => {
                      setSelect('Update');
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    className={`${pixel.className} mx-2`}
                    variant="ghost"
                    onClick={() => {
                      setSelect('Delete');
                    }}
                  >
                    Delete
                  </Button>
                  <Button
                    className={`${pixel.className}`}
                    variant="magenta"
                    onClick={() => {
                      router.push(
                        `/solo-quiz?notes=${encodeURIComponent(
                          `Title: ${activeEntry.title}\nSubject: ${activeEntry.subject}\n\n${activeEntry.content}`,
                        )}`,
                      );
                    }}
                  >
                    GenerateQuiz
                  </Button>
                </div>
              </div>
            )}
            {activeEntry && select === 'Update' && (
              <>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="New page"
                  className={`text-2xl p-2 outline-none font-semibold ${pixel.className}
        text-[10px]
        tracking-[0.3em]
        uppercase
        text-cyan-300
        drop-shadow-[0_0_6px_rgba(120,255,255,0.8)]
        mb-2
       `}
                />
                <input
                  value={form.subject}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, subject: e.target.value }))
                  }
                  placeholder="Subject"
                  className="w-100 p-2 caret-pink-500 rounded-lg outline-none"
                />
                <textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content: e.target.value }))
                  }
                  placeholder="Notes"
                  className={`w-full h-full p-2 outline-none caret-pink-500 rounded-lg border 
                        border-(--border) bg-black/10 min-h-[120px] resize-none ${snigletfont.className}`}
                />
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setSelect('Read')}>
                    Cancel
                  </Button>
                  <Button variant="gold" onClick={handleUpdate}>
                    Save
                  </Button>
                </div>
              </>
            )}
            {activeEntry && select === 'Delete' && (
              <div className="flex flex-col gap-4">
                <p className="text-lg">Delete this entry?</p>
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setSelect('Read')}>
                    Cancel
                  </Button>
                  <Button
                    variant="magenta"
                    onClick={() => handleDelete(activeEntry.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Glass>
      </div>
    </div>
  );
}
