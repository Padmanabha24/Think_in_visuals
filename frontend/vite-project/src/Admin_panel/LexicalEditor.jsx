import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { editorConfig } from "./editorConfig";
import Toolbar from "./Toolbar";

export default function LexicalEditor({ onChange, readOnly = false }) {
  return (
    <LexicalComposer initialConfig={{ ...editorConfig, editable: !readOnly }}>
      <div className="editor-container">
        {!readOnly && <Toolbar />}

        <RichTextPlugin
          contentEditable={
            <ContentEditable className="editor-content" />
          }
          placeholder={
            <div className="editor-placeholder">
              Write course description…
            </div>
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
