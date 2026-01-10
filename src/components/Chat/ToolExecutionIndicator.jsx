import { Wrench, Check, X, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { useState } from 'react';

/**
 * Badge showing an active tool call with pulsing animation
 */
export function ToolCallBadge({ toolName }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-full text-sm">
      <Wrench className="w-4 h-4 text-indigo-600 animate-pulse" />
      <span className="text-indigo-700 font-medium">{toolName}</span>
      <span className="text-indigo-500 text-xs animate-pulse">Calling...</span>
    </div>
  );
}

/**
 * Card showing a completed tool execution with result
 */
export function ToolResultCard({ toolName, result, duration, status = 'success' }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const preview = typeof result === 'string' 
    ? result.slice(0, 100)
    : JSON.stringify(result).slice(0, 100);
  
  const isError = status === 'error' || (typeof result === 'string' && result.toLowerCase().includes('error'));
  
  return (
    <div className={`border rounded-lg p-3 text-sm ${
      isError ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
    }`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          {isError ? (
            <X className="w-4 h-4 text-red-600 flex-shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
          )}
          <span className={`font-medium ${isError ? 'text-red-700' : 'text-green-700'}`}>
            {toolName}
          </span>
          {duration && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              {duration}ms
            </span>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>
      
      <div className={`mt-2 ${isError ? 'text-red-600' : 'text-green-600'}`}>
        {isExpanded ? (
          <pre className="whitespace-pre-wrap break-words text-xs font-mono">
            {typeof result === 'string' ? result : JSON.stringify(result, null, 2)}
          </pre>
        ) : (
          <p className="text-xs">
            {preview}{result.length > 100 && '...'}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Timeline view showing sequence of tool calls and results
 */
export function ToolExecutionTimeline({ activeToolCalls, completedTools }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const totalTools = activeToolCalls.length + completedTools.length;
  
  if (totalTools === 0) return null;
  
  return (
    <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 mb-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">
            Tool Execution
            <span className="ml-2 text-xs text-gray-500">
              ({completedTools.length}/{totalTools} complete)
            </span>
          </span>
        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          {isCollapsed ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronUp className="w-4 h-4" />
          )}
        </button>
      </div>
      
      {!isCollapsed && (
        <div className="space-y-2 mt-3">
          {/* Active tool calls */}
          {activeToolCalls.map((tool, idx) => (
            <ToolCallBadge key={tool.id || idx} toolName={tool.name} />
          ))}
          
          {/* Completed tools */}
          {completedTools.map((tool, idx) => (
            <ToolResultCard
              key={tool.id || idx}
              toolName={tool.name}
              result={tool.result}
              duration={tool.duration}
              status={tool.status}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Main component exported for use in StreamingMessage
 */
export default function ToolExecutionIndicator({ activeToolCalls = [], completedTools = [], showToolExecution = true }) {
  if (!showToolExecution || (activeToolCalls.length === 0 && completedTools.length === 0)) {
    return null;
  }
  
  return (
    <ToolExecutionTimeline 
      activeToolCalls={activeToolCalls}
      completedTools={completedTools}
    />
  );
}
