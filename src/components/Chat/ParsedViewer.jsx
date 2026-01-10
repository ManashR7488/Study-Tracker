import { parseLLMMarkdown } from '../../utils/markdownParser';
import { Sparkles, CheckCircle, BookOpen, Code, ListChecks } from 'lucide-react';

/**
 * Structured viewer for parsed LLM responses
 * Displays metadata, CTAs, and structured content alongside rendered markdown
 */
export default function ParsedViewer({ parsedContent }) {
  const { metadata, cta, toolExecutions, sections } = parsedContent;

  // Don't render if no structured content
  if (!metadata?.topic && !cta && toolExecutions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 mb-4">
      {/* Metadata Card */}
      {metadata?.topic && (
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg shrink-0">
              <BookOpen className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-indigo-900 text-sm mb-1">
                {metadata.topic}
              </h4>
              <div className="space-y-0.5 text-xs text-indigo-700">
                {metadata.subject && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Subject:</span>
                    <span>{metadata.subject}</span>
                  </div>
                )}
                {metadata.module && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Module:</span>
                    <span>{metadata.module}</span>
                  </div>
                )}
                {metadata.completed !== undefined && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Status:</span>
                    <span className={metadata.completed ? "text-green-600" : "text-orange-600"}>
                      {metadata.completed ? (
                        <>
                          <CheckCircle className="w-3 h-3 inline mr-1" />
                          Completed
                        </>
                      ) : (
                        'In Progress'
                      )}
                    </span>
                  </div>
                )}
              </div>
              {metadata.context && (
                <p className="text-xs text-indigo-600 mt-2 leading-relaxed">
                  {metadata.context}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tool Executions */}
      {toolExecutions.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-gray-600" />
            <span className="text-xs font-semibold text-gray-700">
              Tools: {toolExecutions.map(t => t.toolName).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* CTA Card */}
      {cta && (
        <div className="bg-gradient-to-br from-lime-50 to-green-50 border border-lime-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-lime-100 rounded-lg shrink-0">
              <ListChecks className="w-4 h-4 text-lime-700" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-700 leading-relaxed mb-3">
                {cta.text}
              </p>
              <button
                onClick={() => {
                  // TODO: Wire up CTA actions to chat input
                  // console.log('CTA clicked:', cta);
                }}
                className="text-xs font-bold text-lime-700 hover:text-lime-800 uppercase tracking-wider hover:underline"
              >
                {cta.type === 'practice' && '📝 Yes, create practice problems'}
                {cta.type === 'explain' && '💡 Yes, explain more'}
                {cta.type === 'review' && '🔄 Yes, review this'}
                {cta.type === 'create' && '✨ Yes, create it'}
                {cta.type === 'list' && '📋 Yes, show me'}
                {!['practice', 'explain', 'review', 'create', 'list'].includes(cta.type) && '→ Continue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Structure Preview (Optional Debug View) */}
      {process.env.NODE_ENV === 'development' && sections.length > 0 && (
        <details className="text-xs text-gray-500">
          <summary className="cursor-pointer hover:text-gray-700 font-semibold">
            Content Structure ({sections.length} sections)
          </summary>
          <ul className="mt-2 space-y-1 ml-4 list-disc">
            {sections.map((section, i) => (
              <li key={i}>
                <span className="font-mono">{section.type}</span>
                {section.level && ` (level ${section.level})`}
                {section.language && ` (${section.language})`}
                {section.items && ` (${section.items.length} items)`}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
