import { useState, useCallback } from 'react';
import { STREAMING_CONFIG } from '../config/streaming';

/**
 * Custom hook to manage tool execution state during streaming
 * Tracks active tool calls and completed tool results with throttling
 * 
 * @returns {Object} Tool execution state and management functions
 */
export default function useToolExecutionState() {
  const [activeToolCalls, setActiveToolCalls] = useState([]);
  const [completedTools, setCompletedTools] = useState([]);
  const [toolCallMap, setToolCallMap] = useState({});

  /**
   * Register a new tool call
   * @param {Array} toolCalls - Array of tool call objects from AIMessage
   */
  const addToolCalls = useCallback((toolCalls) => {
    const newToolCalls = toolCalls.map(tc => ({
      id: tc.id,
      name: tc.name,
      args: tc.args,
      startTime: Date.now(),
      status: 'calling'
    }));

    setActiveToolCalls(prev => [...prev, ...newToolCalls]);
    
    // Map tool_call_id to tool info for matching with results
    const newMap = {};
    newToolCalls.forEach(tc => {
      newMap[tc.id] = tc;
    });
    setToolCallMap(prev => ({ ...prev, ...newMap }));

    console.log(`📞 Added ${newToolCalls.length} tool call(s):`, newToolCalls.map(t => t.name).join(', '));
  }, []);

  /**
   * Mark a tool as complete with its result
   * @param {string} toolCallId - Tool call ID from ToolMessage
   * @param {string} result - Tool execution result
   */
  const completeToolCall = useCallback((toolCallId, result) => {
    const toolInfo = toolCallMap[toolCallId];
    
    if (!toolInfo) {
      console.warn(`⚠️ No tool call found for ID: ${toolCallId}`);
      return;
    }

    const completedTool = {
      ...toolInfo,
      result: result,
      endTime: Date.now(),
      duration: Date.now() - toolInfo.startTime,
      status: 'complete'
    };

    // Remove from active calls
    setActiveToolCalls(prev => prev.filter(t => t.id !== toolCallId));
    
    // Add to completed tools
    setCompletedTools(prev => [...prev, completedTool]);

    console.log(`✅ Tool completed: ${toolInfo.name} (${completedTool.duration}ms)`);
  }, [toolCallMap]);

  /**
   * Reset all tool execution state
   */
  const clearToolState = useCallback(() => {
    setActiveToolCalls([]);
    setCompletedTools([]);
    setToolCallMap({});
    console.log('🧹 Tool execution state cleared');
  }, []);

  /**
   * Get summary of tool execution
   */
  const getToolSummary = useCallback(() => {
    return {
      totalCalls: activeToolCalls.length + completedTools.length,
      activeCalls: activeToolCalls.length,
      completedCalls: completedTools.length,
      toolNames: [...new Set([
        ...activeToolCalls.map(t => t.name),
        ...completedTools.map(t => t.name)
      ])]
    };
  }, [activeToolCalls, completedTools]);

  return {
    activeToolCalls,
    completedTools,
    addToolCalls,
    completeToolCall,
    clearToolState,
    getToolSummary
  };
}
