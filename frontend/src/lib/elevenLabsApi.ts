const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io';

export type ChatRole = 'user' | 'agent';

export interface ChatMessage {
  role: ChatRole;
  content: string;
  timestamp: number;
}

export interface ElevenLabsMessage {
  role: ChatRole;
  message?: string | null;
  time_in_call_secs: number;
}

export interface ElevenLabsConversationResponse {
  simulated_conversation?: ElevenLabsMessage[];
  analysis?: {
    summary?: string | null;
    success?: string | null;
    insights?: string[];
    scorecard?: Array<{
      name: string;
      score: number | null;
      result: string;
      reasoning?: string | null;
    }>;
  } | null;
}

const AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID ?? 'agent_5701k5f1bymae7ysh9pdwaj0a40h';

function getApiKey(): string {
  const key = import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!key) {
    throw new Error('VITE_ELEVENLABS_API_KEY is not set. Please add it to your environment before running the app.');
  }
  return key;
}

function buildHistoryPayload(messages: ChatMessage[]): ElevenLabsMessage[] {
  return messages.map((message, index) => ({
    role: message.role,
    message: message.content,
    time_in_call_secs: index * 5,
  }));
}

export async function fetchConversationFromElevenLabs(
  history: ChatMessage[],
  newUserMessage: string
): Promise<{ messages: ChatMessage[]; analysis: ElevenLabsConversationResponse['analysis'] }>
{
  const apiKey = getApiKey();
  const hasUserMessages = history.some((item) => item.role === 'user');
  const isFirstTurn = !hasUserMessages;

  const payload: Record<string, unknown> = {
    simulation_specification: {
      simulated_user_config: {
        first_message: isFirstTurn ? newUserMessage : '',
        language: 'en',
      },
    },
    new_turns_limit: 6,
  };

  const baseHistory: ChatMessage[] = isFirstTurn
    ? [...history]
    : [...history, { role: 'user' as const, content: newUserMessage, timestamp: Date.now() }];

  if (baseHistory.length > 0) {
    Object.assign(payload.simulation_specification as Record<string, unknown>, {
      partial_conversation_history: buildHistoryPayload(baseHistory),
    });
  }

  const response = await fetch(
    `${ELEVENLABS_BASE_URL}/v1/convai/agents/${AGENT_ID}/simulate-conversation`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to contact ElevenLabs: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data: ElevenLabsConversationResponse = await response.json();
  const messages: ChatMessage[] = (data.simulated_conversation ?? [])
    .filter((entry): entry is ElevenLabsMessage => Boolean(entry))
    .map((entry) => ({
      role: entry.role,
      content: entry.message ?? '',
      timestamp: Date.now(),
    }));

  return {
    messages,
    analysis: data.analysis ?? null,
  };
}
