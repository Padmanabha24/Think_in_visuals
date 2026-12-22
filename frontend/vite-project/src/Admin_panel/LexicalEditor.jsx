import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { editorConfig } from "./editorConfig";
import Toolbar from "./Toolbar";

function normalizeLexicalState(value) {
  if (!value) return undefined;

  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : structuredClone(value);

    const fixNode = (node) => {
      if (!node || typeof node !== "object") return node;

      // Add missing type for text nodes
      if (!node.type && typeof node.text === "string") {
        node.type = "text";
      }
      if (node.version === undefined) {
        node.version = 1;
      }
      if (Array.isArray(node.children)) {
        node.children = node.children.map(fixNode);
      }
      return node;
    };

    if (parsed?.root) {
      fixNode(parsed.root);
      return JSON.stringify(parsed);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export default function LexicalEditor({
  onChange,
  initialValue = null,
  readOnly = false,
}) {
  const initialConfig = {
    ...editorConfig,
    editable: !readOnly,
    editorState: normalizeLexicalState(initialValue),
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="editor-container">
        {!readOnly && <Toolbar />}

        <RichTextPlugin
          contentEditable={<ContentEditable className="editor-content" />}
          placeholder={
            <div className="editor-placeholder">Write course description…</div>
          }
        />

        <HistoryPlugin />

        {!readOnly && (
          <OnChangePlugin
            onChange={(editorState) => {
              onChange(editorState.toJSON());
            }}
          />
        )}
      </div>
    </LexicalComposer>
  );
}