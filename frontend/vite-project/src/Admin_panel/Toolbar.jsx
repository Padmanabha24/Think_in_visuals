import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  FORMAT_TEXT_COMMAND,
  FORMAT_ELEMENT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
} from "lexical";
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from "@lexical/list";

export default function Toolbar() {
  const [editor] = useLexicalComposerContext();

  return (
    <div className="editor-toolbar">
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(UNDO_COMMAND)}
      >
        Undo
      </button>
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(REDO_COMMAND)}
      >
        Redo
      </button>

      <div className="h-5 w-px bg-slate-300 mx-1" />

      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
      >
        B
      </button>
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
      >
        I
      </button>
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
      >
        U
      </button>
      <button
        className="editor-btn"
        onClick={() =>
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")
        }
      >
        S
      </button>

      <div className="h-5 w-px bg-slate-300 mx-1" />

      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "h1")}
      >
        H1
      </button>
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "h2")}
      >
        H2
      </button>
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "h3")}
      >
        H3
      </button>

      <div className="h-5 w-px bg-slate-300 mx-1" />

      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND)}
      >
        • List
      </button>
      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND)}
      >
        1. List
      </button>

      <button
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "quote")}
      >
        Quote
      </button>

      <button
        type="button"
        className="editor-btn"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
      >
        Code
      </button>
    </div>
  );
}
