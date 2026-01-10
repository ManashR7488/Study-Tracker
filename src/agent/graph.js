import { StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";

// Define the state channels
// "messages" is the standard channel for chat history
const graphChannels = {
  messages: {
    reducer: (x, y) => {
        // If y is an array, concat it. If it's a single message, add it.
        // Also handle the case where x might be undefined on first run.
        return (x || []).concat(Array.isArray(y) ? y : [y]);
    },
    default: () => [],
  },
};

/**
 * Create the Study Agent Graph
 * @param {Object} model - The initialized LangChain model (LLM) with tools bound
 * @param {Array} tools - Array of LangChain tools
 */
export function createAgentGraph(model, tools) {
  
  // 1. Agent Node: Invoes the model
  const agentNode = async (state) => {
    const { messages } = state;
    const response = await model.invoke(messages);
    return { messages: [response] };
  };

  // 2. Tool Node: Executes tools requested by the model
  const toolNode = new ToolNode(tools);

  // 3. Conditional Logic: Check for tool calls
  const shouldContinue = (state) => {
    const { messages } = state;
    const lastMessage = messages[messages.length - 1];

    if (lastMessage?.tool_calls?.length > 0) {
      return "tools";
    }
    return "__end__";
  };

  // 4. Build the Graph
  const workflow = new StateGraph({
    channels: graphChannels
  })
    .addNode("agent", agentNode)
    .addNode("tools", toolNode)
    .addEdge("__start__", "agent")
    .addConditionalEdges(
      "agent",
      shouldContinue,
      {
        tools: "tools",
        __end__: "__end__"
      }
    )
    .addEdge("tools", "agent");

  // 5. Compile the graph
  return workflow.compile();
}

/**
 * Create the Suggestion Agent Graph (non-streaming invocation)
 * @param {Object} model - The initialized LangChain model (LLM) with tools bound
 * @param {Array} tools - Array of LangChain tools
 */
export function createSuggestionGraph(model, tools) {
  
  // 1. Agent Node: Invokes the model
  const agentNode = async (state) => {
    const { messages } = state;
    const response = await model.invoke(messages);
    return { messages: [response] };
  };

  // 2. Tool Node: Executes tools requested by the model
  const toolNode = new ToolNode(tools);

  // 3. Conditional Logic: Check for tool calls
  const shouldContinue = (state) => {
    const { messages } = state;
    const lastMessage = messages[messages.length - 1];

    if (lastMessage?.tool_calls?.length > 0) {
      return "tools";
    }
    return "__end__";
  };

  // 4. Build the Graph
  const workflow = new StateGraph({
    channels: graphChannels
  })
    .addNode("agent", agentNode)
    .addNode("tools", toolNode)
    .addEdge("__start__", "agent")
    .addConditionalEdges(
      "agent",
      shouldContinue,
      {
        tools: "tools",
        __end__: "__end__"
      }
    )
    .addEdge("tools", "agent");

  // 5. Compile the graph
  return workflow.compile();
}
