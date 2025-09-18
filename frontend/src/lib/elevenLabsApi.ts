import { ElevenLabsClient } from 'elevenlabs';
import type {
  AgentSimulatedChatTestResponseModel,
  ConversationHistoryAnalysisCommonModel,
  ConversationHistoryEvaluationCriteriaResultCommonModel,
  ConversationHistoryTranscriptCommonModelInput,
  DataCollectionResultCommonModel,
} from 'elevenlabs/dist/api/types';

export type ChatRole = 'user' | 'agent';

export interface ChatMessage {
  role: ChatRole;
  content: string;
  timestamp: number;
}

export interface ConversationAnalysis {
  summary?: string | null;
  success?: string | null;
  insights?: string[];
  scorecard?: Array<{
    name: string;
    score: number | null;
    result: string;
    reasoning?: string | null;
  }>;
}

const AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID ?? 'agent_5701k5f1bymae7ysh9pdwaj0a40h';

let cachedClient: ElevenLabsClient | null = null;

function getApiKey(): string {
  const key = import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!key) {
    throw new Error('VITE_ELEVENLABS_API_KEY is not set. Please add it to your environment before running the app.');
  }
  return key;
}

function getClient(): ElevenLabsClient {
  if (!cachedClient) {
    cachedClient = new ElevenLabsClient({
      apiKey: getApiKey(),
    });
  }
  return cachedClient;
}

function buildHistoryPayload(messages: ChatMessage[]): ConversationHistoryTranscriptCommonModelInput[] {
  return messages.map((message, index) => ({
    role: message.role,
    message: message.content,
    time_in_call_secs: index * 5,
  }));
}

function formatInsightValue(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch (error) {
    console.warn('Unable to serialise ElevenLabs data collection value:', error);
  }
  return null;
}

function mapAnalysis(analysis?: ConversationHistoryAnalysisCommonModel | null): ConversationAnalysis | null {
  if (!analysis) {
    return null;
  }

  const evaluationResults: ConversationHistoryEvaluationCriteriaResultCommonModel[] = analysis.evaluation_criteria_results
    ? (Object.values(analysis.evaluation_criteria_results) as ConversationHistoryEvaluationCriteriaResultCommonModel[])
    : [];
  const dataCollectionResults: DataCollectionResultCommonModel[] = analysis.data_collection_results
    ? (Object.values(analysis.data_collection_results) as DataCollectionResultCommonModel[])
    : [];

  const insights: string[] = [];

  evaluationResults.forEach((result) => {
    const segments = [result.criteria_id];
    if (result.result) {
      segments.push(`result: ${result.result}`);
    }
    if (result.rationale) {
      segments.push(result.rationale);
    }
    const text = segments.filter(Boolean).join(' — ');
    if (text) {
      insights.push(text);
    }
  });

  dataCollectionResults.forEach((item) => {
    const formattedValue = formatInsightValue(item.value);
    const segments = [item.data_collection_id];
    if (item.rationale) {
      segments.push(item.rationale);
    }
    if (formattedValue) {
      segments.push(`value: ${formattedValue}`);
    }
    const text = segments.filter(Boolean).join(' — ');
    if (text) {
      insights.push(text);
    }
  });

  const scorecard = evaluationResults.map((result) => ({
    name: result.criteria_id,
    score: null,
    result: result.result,
    reasoning: result.rationale,
  }));

  return {
    summary: analysis.transcript_summary ?? null,
    success: analysis.call_successful ?? null,
    insights: insights.length > 0 ? insights : undefined,
    scorecard: scorecard.length > 0 ? scorecard : undefined,
  };
}

function mapConversation(response: AgentSimulatedChatTestResponseModel): ChatMessage[] {
  const baseTimestamp = Date.now();
  const conversation =
    response.simulated_conversation ??
    ([] as AgentSimulatedChatTestResponseModel['simulated_conversation']);

  return conversation.map((entry, index) => ({
    role: entry.role,
    content: entry.message ?? '',
    timestamp: baseTimestamp + (entry.time_in_call_secs ?? index * 5) * 1000,
  }));
}

export async function fetchConversationFromElevenLabs(
  history: ChatMessage[],
  newUserMessage: string
): Promise<{ messages: ChatMessage[]; analysis: ConversationAnalysis | null }> {
  const client = getClient();
  const hasUserMessages = history.some((item) => item.role === 'user');
  const isFirstTurn = !hasUserMessages;

  const baseHistory: ChatMessage[] = isFirstTurn
    ? [...history]
    : [...history, { role: 'user' as const, content: newUserMessage, timestamp: Date.now() }];

  const simulationSpecification: ConversationHistoryTranscriptCommonModelInput[] | undefined =
    baseHistory.length > 0 ? buildHistoryPayload(baseHistory) : undefined;

  const payload: Parameters<typeof client.conversationalAi.agents.simulateConversation>[1] = {
    simulation_specification: {
      simulated_user_config: {
        language: 'en',
        ...(isFirstTurn ? { first_message: newUserMessage } : {}),
      },
      ...(simulationSpecification ? { partial_conversation_history: simulationSpecification } : {}),
    },
  };

  let response: AgentSimulatedChatTestResponseModel;

  try {
    response = await client.conversationalAi.agents.simulateConversation(AGENT_ID, payload);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to contact ElevenLabs: ${error.message}`);
    }
    throw new Error('Failed to contact ElevenLabs.');
  }

  return {
    messages: mapConversation(response),
    analysis: mapAnalysis(response.analysis ?? null),
  };
}
