import { useState, useEffect, useRef } from 'react';
import { bufferMarkdownChunk } from '../../utils/streamingBuffer';
import { parseLLMMarkdown } from '../../utils/markdownParser';
import MarkdownRenderer from './MarkdownRenderer';
import ParsedViewer from './ParsedViewer';
import ToolExecutionIndicator from './ToolExecutionIndicator';
import { Sparkles } from 'lucide-react';
import { STREAMING_CONFIG } from '../../config/streaming';

/**
 * Message component with streaming safety and deferred parsing
 * Optimized to prevent render storms during streaming
 * Now includes tool execution visualization
 */
export default function StreamingMessage({ 
  content, 
  isStreaming, 
  activeToolCalls = [], 
  completedTools = [], 
  showToolExecution = true 
}) {
  const contentRef = useRef('');
  const [renderedContent, setRenderedContent] = useState('');
  const [parsedContent, setParsedContent] = useState(null);
  const updateTimerRef = useRef(null);

  // Throttled update during streaming
  useEffect(() => {
    contentRef.current = content;
    
    if (isStreaming) {
      // Throttle updates to prevent render storms
      if (!updateTimerRef.current) {
        updateTimerRef.current = setTimeout(() => {
          setRenderedContent(contentRef.current);
          updateTimerRef.current = null;
        }, STREAMING_CONFIG.CHUNK_BATCH_DELAY);
      }
    } else {
      // Immediate update when streaming stops
      clearTimeout(updateTimerRef.current);
      setRenderedContent(content);
    }
    
    return () => {
      clearTimeout(updateTimerRef.current);
    };
  }, [content, isStreaming]);

  // Defer parsing until streaming completes
  useEffect(() => {
    if (!isStreaming && renderedContent) {
      const result = bufferMarkdownChunk('', renderedContent);
      const parsed = parseLLMMarkdown(result.safe);
      setParsedContent(parsed);
    } else {
      setParsedContent(null);
    }
  }, [isStreaming, renderedContent]);

  const bufferedResult = isStreaming 
    ? bufferMarkdownChunk('', renderedContent)
    : { safe: renderedContent, incomplete: '', isComplete: true };

  return (
    <div className="space-y-2">
      {/* Tool execution timeline - shown during and after tool execution */}
      {showToolExecution && (activeToolCalls.length > 0 || completedTools.length > 0) && (
        <ToolExecutionIndicator
          activeToolCalls={activeToolCalls}
          completedTools={completedTools}
          showToolExecution={showToolExecution}
        />
      )}
      
      {/* Structured viewer for metadata/CTA (only after streaming) */}
      {!isStreaming && parsedContent && <ParsedViewer parsedContent={parsedContent} />}
      
      {/* Render content - plain text during streaming, markdown after */}
      {isStreaming ? (
        // Plain text during streaming - no expensive parsing/highlighting
        <div className="whitespace-pre-wrap break-words text-gray-800 text-sm leading-relaxed">
          {bufferedResult.safe}
        </div>
      ) : (
        // Full markdown rendering after streaming completes
        bufferedResult.safe && <MarkdownRenderer content={bufferedResult.safe} />
      )}
      
      {/* Show incomplete fragment with indicator */}
      {bufferedResult.incomplete && (
        <div className="flex items-center gap-2 text-sm text-gray-400 italic">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>Generating...</span>
        </div>
      )}
    </div>
  );
}
