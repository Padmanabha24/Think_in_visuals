import {
    HeadingNode,
    QuoteNode,
  } from "@lexical/rich-text";
  import {
    ListNode,
    ListItemNode,
  } from "@lexical/list";
  import { LinkNode } from "@lexical/link";
  import { CodeNode } from "@lexical/code";
  
  export const editorConfig = {
    namespace: "EdTechEditor",
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      LinkNode,
      CodeNode,
    ],
    onError(error) {
      console.error("Lexical error:", error);
    },
  };
  