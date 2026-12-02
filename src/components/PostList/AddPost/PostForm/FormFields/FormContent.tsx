import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { getPlainTextLength } from 'utils/postText';
import MenuBar from './editor/MenuBar';

const MAX_LENGTH = 1000;

interface Props {
  content: string;
  setContent: (content: string) => void;
}

const FormContent = ({ content, setContent }: Props) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: { openOnClick: false, defaultProtocol: 'https' },
      }),
    ],
    editorProps: {
      attributes: {
        class:
          'min-h-40 max-h-[40vh] w-full overflow-y-auto rounded-xl border ' +
          'border-gray-200 bg-white px-4 py-3 text-lg text-gray-900 ' +
          'outline-hidden transition hover:border-gray-300 ' +
          'focus:border-blue-500 focus:ring-4 focus:ring-blue-100 ' +
          '[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 ' +
          '[&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 ' +
          '[&_blockquote]:pl-3 [&_blockquote]:text-gray-600 ' +
          '[&_a]:text-blue-600 [&_a]:underline',
      },
    },
    content: content,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
  });

  const textLength = getPlainTextLength(content);
  const isEmpty = useEditorState({
    editor,
    selector: (ctx) => ctx.editor?.isEmpty ?? true,
  });

  return (
    <div className="flex flex-col gap-2">
      <MenuBar editor={editor} />
      <div className="relative">
        <EditorContent editor={editor} className="w-full" />
        {isEmpty && (
          <span className="pointer-events-none absolute top-3 left-4 text-lg text-gray-400">
            What would you like to share?
          </span>
        )}
      </div>
      <span
        className={`self-end text-sm ${
          textLength > MAX_LENGTH ? 'font-bold text-red-500' : 'text-gray-400'
        }`}
      >
        {textLength}/{MAX_LENGTH}
      </span>
    </div>
  );
};

export default FormContent;
