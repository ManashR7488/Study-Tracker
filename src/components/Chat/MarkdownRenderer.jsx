import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

// Initialize mermaid
mermaid.initialize({ startOnLoad: false, theme: 'default' });

/**
 * Secure markdown renderer with syntax highlighting and mermaid
 */
export default function MarkdownRenderer({ content }) {
  const mermaidRef = useRef(null);

  useEffect(() => {
    if (mermaidRef.current) {
      mermaid.contentLoaded();
    }
  }, [content]);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeSanitize]}
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const language = match ? match[1] : 'text';

          // Render mermaid diagrams
          if (language === 'mermaid' && !inline) {
            return (
              <div ref={mermaidRef} className="mermaid my-4">
                {String(children).replace(/\n$/, '')}
              </div>
            );
          }

          // Syntax highlighted code blocks
          if (!inline && match) {
            return (
              <div className="my-4 rounded-xl overflow-hidden shadow-sm">
                <SyntaxHighlighter
                  style={oneDark}
                  language={language}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                  }}
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              </div>
            );
          }

          // Inline code
          return (
            <code className="px-1.5 py-0.5 bg-gray-100 rounded text-sm font-mono text-indigo-600" {...props}>
              {children}
            </code>
          );
        },
        h1: ({ children }) => (
          <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-3">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-xl font-bold text-gray-800 mt-5 mb-2">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-lg font-semibold text-gray-700 mt-4 mb-2">{children}</h3>
        ),
        p: ({ children }) => (
          <p className="text-gray-700 leading-relaxed mb-3">{children}</p>
        ),
        ul: ({ children }) => (
          <ul className="list-disc list-inside space-y-1 mb-3 text-gray-700">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal list-inside space-y-1 mb-3 text-gray-700">{children}</ol>
        ),
        strong: ({ children }) => (
          <strong className="font-bold text-gray-900">{children}</strong>
        ),
        a: ({ href, children }) => (
          <a href={href} className="text-indigo-600 hover:underline" target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-4">
            <table className="min-w-full border border-gray-200 rounded-lg">{children}</table>
          </div>
        ),
        th: ({ children }) => (
          <th className="px-4 py-2 bg-gray-100 border-b font-semibold text-left">{children}</th>
        ),
        td: ({ children }) => (
          <td className="px-4 py-2 border-b">{children}</td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
