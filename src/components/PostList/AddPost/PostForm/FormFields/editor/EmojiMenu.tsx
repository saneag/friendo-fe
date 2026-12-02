import { useEffect, useRef } from 'react';
import { type Editor } from '@tiptap/react';
import { Smile } from 'lucide-react';

import { EMOJIS } from './emojis';
import { ToolbarButton } from './ToolbarButton';

interface Props {
  editor: Editor;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const EmojiMenu = ({ editor, isOpen, onToggle, onClose }: Props) => {
  const emojiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (!emojiRef.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose]);

  const insertEmoji = (emoji: string) => {
    editor.chain().focus().insertContent(emoji).run();
    onClose();
  };

  return (
    <div ref={emojiRef} className="relative">
      <ToolbarButton
        label="Emoji"
        Icon={Smile}
        active={isOpen}
        onClick={onToggle}
      />
      {isOpen && (
        <div className="absolute top-full left-0 z-10 mt-1 grid w-72 grid-cols-8 gap-1 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-200">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={`Insert ${emoji}`}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-xl transition hover:bg-gray-100"
              onClick={() => insertEmoji(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmojiMenu;
