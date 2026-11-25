'use client';
import {
  BoldIcon,
  ChevronDownIcon,
  ItalicIcon,
  ListTodoIcon,
  LucideIcon,
  MessageSquarePlusIcon,
  PrinterIcon,
  Redo2Icon,
  RemoveFormattingIcon,
  SpellCheckIcon,
  UnderlineIcon,
  Undo2Icon,
  AlignLeftIcon,
  AlignCenterIcon,
  AlignRightIcon,
  AlignJustifyIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEditorStore } from '@/store/use-editor-store';
import { useState } from 'react';

const FontSizeButton = () => {
  const editor = useEditorStore((state) => state.editor);
  const [fontSize, setFontSize] = useState('12');

  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        value={fontSize}
        onChange={(e) => {
          setFontSize(e.target.value);
          editor?.chain().focus().setFontSize(`${e.target.value}px`).run();
        }}
        className="w-12 h-7 text-sm px-1 text-center flex justify-center bg-transparent"
        min="8"
        max="96"
      />
    </div>
  );
};

const FontFamilyButton = () => {
  const { editor } = useEditorStore();
  const [open, setOpen] = useState(false);

  const fonts = [
    { label: 'Arial', value: 'Arial' },
    { label: 'Times New Roman', value: 'Times New Roman' },
    { label: 'Courier New', value: 'Courier New' },
    { label: 'Georgia', value: 'Georgia' },
    { label: 'Verdana', value: 'Verdana' },
    { label: 'Trebuchet MS', value: 'Trebuchet MS' },
    { label: 'Comic Sans MS', value: 'Comic Sans MS' },
    { label: 'Impact', value: 'Impact' },
    { label: 'Tahoma', value: 'Tahoma' },
    { label: 'Palatino', value: 'Palatino' },
  ];
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-[160px] shrink-0 gap-1 px-2 h-7 text-sm rounded hover:bg-neutral-200/80"
      >
        {editor?.getAttributes('textStyle').fontFamily || 'Times New Roman'}
        <ChevronDownIcon className="size-4" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white shadow-md z-50 min-w-32">
          {fonts.map((font) => (
            <button
              key={font.value}
              onClick={() => {
                editor?.chain().focus().setFontFamily(font.value).run();
                setOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-100"
              style={{ fontFamily: font.value }}
            >
              {font.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface ToolbarButtonProps {
  onClick?: () => void;
  isActive?: boolean;
  icon: LucideIcon;
}

const ToolbarButton = ({
  onClick,
  isActive,
  icon: Icon,
}: ToolbarButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        ' text-sm h-7 min-w-7 flex items-center justify-center rounded-sm hover:bg-neutral-200/80',
        isActive && 'bg-neutral-200/80',
      )}
    >
      <Icon className="size-4" />
    </button>
  );
};

export const Toolbar = () => {
  const { editor } = useEditorStore();

  console.log('Toolbar editor:', { editor });

  const sections: {
    label: string;
    icon: LucideIcon;
    onClick: () => void;
    isActive?: boolean;
  }[][] = [
    [
      {
        label: 'Undo',
        icon: Undo2Icon,
        onClick: () => editor?.chain().focus().undo().run(),
      },
      {
        label: 'Redo',
        icon: Redo2Icon,
        onClick: () => editor?.chain().focus().redo().run(),
      },
      {
        label: 'Print',
        icon: PrinterIcon,
        onClick: () => window.print(),
      },
      {
        label: 'Spell Check',
        icon: SpellCheckIcon,
        onClick: () => {
          const current = editor?.view.dom.getAttribute('spellcheck');
          editor?.view.dom.setAttribute(
            'spellCheck',
            current === 'false' ? 'true' : 'false',
          );
        },
      },
    ],
    [
      {
        label: 'Bold',
        icon: BoldIcon,
        isActive: editor?.isActive('bold'),
        onClick: () => editor?.chain().focus().toggleBold().run(),
      },
      {
        label: 'Italic',
        icon: ItalicIcon,
        isActive: editor?.isActive('italic'),
        onClick: () => editor?.chain().focus().toggleItalic().run(),
      },
      {
        label: 'Underline',
        icon: UnderlineIcon,
        isActive: editor?.isActive('underline'),
        onClick: () => editor?.chain().focus().toggleUnderline().run(),
      },
    ],
    [
      {
        label: 'Comment',
        icon: MessageSquarePlusIcon,
        onClick: () => console.log('comment'),
        isActive: false,
      },
      {
        label: 'List Todo',
        icon: ListTodoIcon,
        onClick: () => editor?.chain().focus().toggleTaskList().run(),
        isActive: editor?.isActive('taskList'),
      },
      {
        label: 'Remove Formatting',
        icon: RemoveFormattingIcon,
        onClick: () => editor?.chain().focus().unsetAllMarks().run(),
      },
    ],
    [
      {
        label: 'Align Left',
        icon: AlignLeftIcon,
        onClick: () => editor?.chain().focus().setTextAlign('left').run(),
        isActive: editor?.isActive({ textAlign: 'left' }),
      },
      {
        label: 'Align Center',
        icon: AlignCenterIcon,
        onClick: () => editor?.chain().focus().setTextAlign('center').run(),
        isActive: editor?.isActive({ textAlign: 'center' }),
      },
      {
        label: 'Align Right',
        icon: AlignRightIcon,
        onClick: () => editor?.chain().focus().setTextAlign('right').run(),
        isActive: editor?.isActive({ textAlign: 'right' }),
      },
      {
        label: 'Align Justify',
        icon: AlignJustifyIcon,
        onClick: () => editor?.chain().focus().setTextAlign('justify').run(),
        isActive: editor?.isActive({ textAlign: 'justify' }),
      },
    ],
  ];

  return (
    <div className="bg-[#F1F4F9] px-2.5 py-0.5 rounded-6 min-h-10 flex items-center gap-x-0.5 ">
      {sections[0].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
      <div className="w-px h-6 bg-neutral-300 mx-1" />
      {sections[1].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
      <div className="w-px h-6 bg-neutral-300 mx-1" />
      {sections[2].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
      <div className="w-px h-6 bg-neutral-300 mx-1" />
      <FontSizeButton />
      <FontFamilyButton />
      <div className="w-px h-6 bg-neutral-300 mx-1" />
      {sections[3].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
    </div>
  );
};
