import { type FormEvent, useState } from 'react';
import { FiSend } from 'react-icons/fi';
import type { ChatMessage, ConversationAnalysis } from '../lib/elevenLabsApi';
import './ChatPanel.css';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  loading: boolean;
  error?: string | null;
  analysis?: ConversationAnalysis | null;
}

export function ChatPanel({ messages, onSendMessage, loading, error, analysis }: ChatPanelProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || loading) {
      return;
    }
    const message = draft.trim();
    setDraft('');
    await onSendMessage(message);
  };

  return (
    <section className="chat-panel">
      <header className="chat-panel__header">
        <div>
          <h3>Agent Console</h3>
          <span>Talk with ElevenLabs agent in real time</span>
        </div>
        <div className="chat-panel__status">
          <span className="chat-panel__status-dot" />
          Connected
        </div>
      </header>

      <div className="chat-panel__messages">
        {messages.length === 0 && <div className="chat-panel__empty">Start the conversation to see responses here.</div>}
        {messages.map((message, index) => (
          <div key={`${message.timestamp}-${index}`} className={`chat-panel__message chat-panel__message--${message.role}`}>
            <div className="chat-panel__avatar">{message.role === 'agent' ? 'AI' : 'You'}</div>
            <div className="chat-panel__bubble">
              <p>{message.content}</p>
            </div>
          </div>
        ))}
      </div>

      {analysis &&
        (analysis.summary ||
          analysis.success ||
          (analysis.insights && analysis.insights.length > 0) ||
          (analysis.scorecard && analysis.scorecard.length > 0)) && (
          <div className="chat-panel__analysis">
            {analysis.success && (
              <div className="chat-panel__analysis-block">
                <h4>Outcome</h4>
                <span className={`chat-panel__analysis-status chat-panel__analysis-status--${analysis.success}`}>
                  {analysis.success === 'success'
                    ? 'Successful'
                    : analysis.success === 'failure'
                      ? 'Failed'
                      : 'Pending'}
                </span>
              </div>
            )}
            {analysis.summary && (
              <div className="chat-panel__analysis-block">
                <h4>Summary</h4>
                <p>{analysis.summary}</p>
              </div>
            )}
            {analysis.insights && analysis.insights.length > 0 && (
              <div className="chat-panel__analysis-block">
                <h4>Insights</h4>
                <ul>
                  {analysis.insights.map((insight, idx) => (
                    <li key={idx}>{insight}</li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.scorecard && analysis.scorecard.length > 0 && (
              <div className="chat-panel__analysis-block chat-panel__analysis-block--scorecard">
                <h4>Evaluation</h4>
                <ul className="chat-panel__scorecard">
                  {analysis.scorecard.map((item) => (
                    <li key={item.name}>
                      <div className="chat-panel__scorecard-header">
                        <span className="chat-panel__scorecard-name">{item.name}</span>
                        {item.result && (
                          <span
                            className={`chat-panel__scorecard-result chat-panel__scorecard-result--${item.result.toLowerCase()}`}
                          >
                            {item.result.charAt(0).toUpperCase() + item.result.slice(1)}
                          </span>
                        )}
                      </div>
                      {item.reasoning && <p>{item.reasoning}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

      {error && <div className="chat-panel__error">{error}</div>}

      <form className="chat-panel__composer" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Ask something about your product, metrics or roadmap..."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          <FiSend />
          {loading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </section>
  );
}

export default ChatPanel;
