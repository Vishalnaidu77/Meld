export async function invokeAgent({ message, sandboxId, onProgress }) {
  const response = await fetch("/api/ai/invoke", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({ message, sandboxId }),
  });
  if (!response.ok || !response.body) {
    throw new Error((await response.text()) || "The AI service could not process that request.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const events = [];
  let buffer = "";
  let currentEvent = "message";
  let streamError = "";
  let finalResponse = "";

  const handleLine = (line) => {
    if (line.startsWith("event:")) {
      currentEvent = line.slice(6).trim();
      return;
    }
    if (!line.startsWith("data:")) {
      if (!line.trim()) currentEvent = "message";
      return;
    }

    const data = line.slice(5).trim();
    const eventType = currentEvent;
    currentEvent = "message";
    if (!data || data === "[DONE]") return;
    if (eventType === "error") {
      try {
        streamError = JSON.parse(data).error || "The AI service failed.";
      } catch {
        streamError = data;
      }
      return;
    }
    if (eventType === "final") {
      try {
        finalResponse = JSON.parse(data).message || "";
      } catch {
        finalResponse = data;
      }
      return;
    }

    events.push(data);
    onProgress?.(data);
  };

  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";
    lines.forEach(handleLine);
    if (done) break;
  }
  if (buffer) handleLine(buffer);
  if (streamError) throw new Error(streamError);

  return {
    finalResponse,
    changedFiles: events.some((event) => /updateFiles tool (?:response|invoked)|Files updated successfully/i.test(event)),
  };
}
