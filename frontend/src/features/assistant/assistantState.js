import { createFeatureState } from "../../shared/state/createFeatureState.jsx";

export const initialMessages = [
  {
    role: "assistant",
    text: "Hey there! Tell me what you want to make, and I’ll build it in your sandbox. You can ask for a landing page, a dashboard, a little experiment — anything.",
  },
];

const initialState = {
  prompt: "",
  messages: initialMessages,
  streaming: false,
  activity: [],
};

const { Provider, useFeatureState } = createFeatureState(initialState, "Assistant");

export const AssistantProvider = Provider;
export const useAssistantState = useFeatureState;
