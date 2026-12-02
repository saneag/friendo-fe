import { useState, type KeyboardEvent } from 'react';
import { type Editor } from '@tiptap/react';

interface Props {
  editor: Editor;
  hasLink: boolean;
  onClose: () => void;
}

// Mounted only while open, so the field starts from the link under the cursor.
const LinkPanel = ({ editor, hasLink, onClose }: Props) => {
  const [linkUrl, setLinkUrl] = useState<string>(
    editor.getAttributes('link').href ?? '',
  );
  const [isLinkInvalid, setIsLinkInvalid] = useState(false);

  const applyLink = () => {
    const raw = linkUrl.trim();

    if (raw === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      onClose();
      return;
    }

    const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    if (!/^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(href)) {
      setIsLinkInvalid(true);
      return;
    }

    if (editor.state.selection.empty && !editor.isActive('link')) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: raw,
          marks: [{ type: 'link', attrs: { href } }],
        })
        .run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    onClose();
  };

  const handleLinkKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyLink();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      editor.commands.focus();
    }
  };

  return (
    <div className="flex flex-col gap-1 rounded-xl bg-gray-50 p-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          aria-label="Link address"
          placeholder="Paste a link, e.g. example.com"
          value={linkUrl}
          onChange={(e) => {
            setLinkUrl(e.target.value);
            setIsLinkInvalid(false);
          }}
          onKeyDown={handleLinkKeyDown}
          className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-base outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white transition hover:bg-blue-500"
          onClick={applyLink}
        >
          {hasLink ? 'Update' : 'Add'}
        </button>
        {hasLink && (
          <button
            type="button"
            className="cursor-pointer rounded-lg px-3 py-1.5 font-medium text-gray-600 transition hover:bg-gray-200"
            onClick={() => {
              editor.chain().focus().extendMarkRange('link').unsetLink().run();
              onClose();
            }}
          >
            Remove
          </button>
        )}
      </div>
      {isLinkInvalid && (
        <span className="px-1 text-sm text-red-500">
          Please enter a valid web address.
        </span>
      )}
    </div>
  );
};

export default LinkPanel;
