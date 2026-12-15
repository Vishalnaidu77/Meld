import { useAssistantState, initialMessages } from "../assistantState.js";
import { invokeAgent } from "../api/assistantApi.js";

export default function useAssistant({ sandboxId, onAgentFinished }) {
  const { state, dispatch } = useAssistantState();

  const sendPrompt = async (value = state.prompt) => {
    const message = value.trim();
    if (!message || !sandboxId || state.streaming) return;
    dispatch({ type: "merge", value: { prompt: "", streaming: true, activity: [] } });
    dispatch({ type: "append", key: "messages", value: { role: "user", text: message } });
    try {
      const result = await invokeAgent({
        message,
        sandboxId,
        onProgress: (activity) => dispatch({ type: "append", key: "activity", value: activity, limit: 7 }),
      });
      dispatch({
        type: "append",
        key: "messages",
        value: {
          role: "assistant",
          text: result.finalResponse || (result.changedFiles
            ? "The agent finished updating your files. The live preview is ready to explore."
            : "The agent finished, but did not return a final text response."),
        },
      });
      onAgentFinished?.();
    } catch (error) {
      dispatch({
        type: "append",
        key: "messages",
        value: {
          role: "assistant",
          error: true,
          text: error.message || "Something went wrong. Try sending that again.",
        },
      });
    } finally {
      dispatch({ type: "set", key: "streaming", value: false });
    }
  };

  return {
    state,
    actions: {
      sendPrompt,
      setPrompt: (prompt) => dispatch({ type: "set", key: "prompt", value: prompt }),
      newConversation: () => dispatch({ type: "set", key: "messages", value: initialMessages }),
      resetForSandbox: () => dispatch({
        type: "merge",
        value: { messages: initialMessages, activity: [] },
      }),
    },
  };
}
