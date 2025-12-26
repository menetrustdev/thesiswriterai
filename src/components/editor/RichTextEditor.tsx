import { useRef, useEffect, forwardRef, useImperativeHandle } from "react";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  fontSize: number;
  placeholder?: string;
  className?: string;
}

export interface RichTextEditorHandle {
  execCommand: (command: string, value?: string) => void;
  getContent: () => string;
  setContent: (html: string) => void;
  focus: () => void;
}

export const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(
  ({ content, onChange, fontSize, placeholder, className }, ref) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const isInitialMount = useRef(true);

    useImperativeHandle(ref, () => ({
      execCommand: (command: string, value?: string) => {
        editorRef.current?.focus();
        document.execCommand(command, false, value);
        triggerChange();
      },
      getContent: () => editorRef.current?.innerHTML || "",
      setContent: (html: string) => {
        if (editorRef.current) {
          editorRef.current.innerHTML = html;
        }
      },
      focus: () => editorRef.current?.focus(),
    }));

    const triggerChange = () => {
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML);
      }
    };

    // Initialize content only once
    useEffect(() => {
      if (isInitialMount.current && editorRef.current && content) {
        editorRef.current.innerHTML = content;
        isInitialMount.current = false;
      }
    }, [content]);

    // Update content when it changes externally (e.g., from generation)
    useEffect(() => {
      if (!isInitialMount.current && editorRef.current && content !== editorRef.current.innerHTML) {
        const selection = window.getSelection();
        const hadFocus = document.activeElement === editorRef.current;
        
        // Only update if the content is significantly different (external change)
        if (content && !editorRef.current.innerHTML) {
          editorRef.current.innerHTML = content;
        }
      }
    }, [content]);

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const text = e.clipboardData.getData("text/html") || e.clipboardData.getData("text/plain");
      
      // Insert clean HTML or plain text
      if (e.clipboardData.getData("text/html")) {
        document.execCommand("insertHTML", false, text);
      } else {
        document.execCommand("insertText", false, text);
      }
      triggerChange();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      // Handle keyboard shortcuts
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "b":
            e.preventDefault();
            document.execCommand("bold", false);
            triggerChange();
            break;
          case "i":
            e.preventDefault();
            document.execCommand("italic", false);
            triggerChange();
            break;
          case "u":
            e.preventDefault();
            document.execCommand("underline", false);
            triggerChange();
            break;
        }
      }
    };

    return (
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={triggerChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        className={`min-h-[80vh] outline-none font-serif leading-relaxed focus:outline-none ${className}`}
        style={{ fontSize: `${fontSize}px` }}
        data-placeholder={placeholder}
      />
    );
  }
);

RichTextEditor.displayName = "RichTextEditor";
