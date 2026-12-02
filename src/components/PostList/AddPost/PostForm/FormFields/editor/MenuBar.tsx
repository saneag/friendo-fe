import { useCallback, useState } from 'react';
import { useEditorState, type Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react';

import EmojiMenu from './EmojiMenu';
import LinkPanel from './LinkPanel';
import { Divider, ToolbarButton } from './ToolbarButton';

const MenuBar = ({ editor }: { editor: Editor | null }) => {
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const closeLink = useCallback(() => setIsLinkOpen(false), []);
  const closeEmoji = useCallback(() => setIsEmojiOpen(false), []);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: !!editor?.isActive('bold'),
      italic: !!editor?.isActive('italic'),
      underline: !!editor?.isActive('underline'),
      strike: !!editor?.isActive('strike'),
      bulletList: !!editor?.isActive('bulletList'),
      orderedList: !!editor?.isActive('orderedList'),
      blockquote: !!editor?.isActive('blockquote'),
      link: !!editor?.isActive('link'),
      canUndo: !!editor?.can().undo(),
      canRedo: !!editor?.can().redo(),
    }),
  });

  if (!editor || !state) return null;

  const run = (command: () => boolean) => () => {
    command();
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1">
        <ToolbarButton
          label="Bold"
          Icon={Bold}
          active={state.bold}
          onClick={run(() => editor.chain().focus().toggleBold().run())}
        />
        <ToolbarButton
          label="Italic"
          Icon={Italic}
          active={state.italic}
          onClick={run(() => editor.chain().focus().toggleItalic().run())}
        />
        <ToolbarButton
          label="Underline"
          Icon={Underline}
          active={state.underline}
          onClick={run(() => editor.chain().focus().toggleUnderline().run())}
        />
        <ToolbarButton
          label="Strikethrough"
          Icon={Strikethrough}
          active={state.strike}
          onClick={run(() => editor.chain().focus().toggleStrike().run())}
        />
        <Divider />
        <ToolbarButton
          label="Bulleted list"
          Icon={List}
          active={state.bulletList}
          onClick={run(() => editor.chain().focus().toggleBulletList().run())}
        />
        <ToolbarButton
          label="Numbered list"
          Icon={ListOrdered}
          active={state.orderedList}
          onClick={run(() => editor.chain().focus().toggleOrderedList().run())}
        />
        <ToolbarButton
          label="Quote"
          Icon={Quote}
          active={state.blockquote}
          onClick={run(() => editor.chain().focus().toggleBlockquote().run())}
        />
        <Divider />
        <ToolbarButton
          label="Link"
          Icon={LinkIcon}
          active={state.link || isLinkOpen}
          onClick={() => {
            setIsEmojiOpen(false);
            setIsLinkOpen((open) => !open);
          }}
        />
        <EmojiMenu
          editor={editor}
          isOpen={isEmojiOpen}
          onToggle={() => {
            setIsLinkOpen(false);
            setIsEmojiOpen((open) => !open);
          }}
          onClose={closeEmoji}
        />
        <Divider />
        <ToolbarButton
          label="Undo"
          Icon={Undo2}
          disabled={!state.canUndo}
          onClick={run(() => editor.chain().focus().undo().run())}
        />
        <ToolbarButton
          label="Redo"
          Icon={Redo2}
          disabled={!state.canRedo}
          onClick={run(() => editor.chain().focus().redo().run())}
        />
      </div>

      {isLinkOpen && (
        <LinkPanel editor={editor} hasLink={state.link} onClose={closeLink} />
      )}
    </div>
  );
};

export default MenuBar;
