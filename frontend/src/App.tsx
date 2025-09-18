import { useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import TrendChart from './components/TrendChart';
import SessionByCountry from './components/SessionByCountry';
import TransactionTable, { type TransactionRow } from './components/TransactionTable';
import ChatPanel from './components/ChatPanel';
import { fetchConversationFromElevenLabs, type ChatMessage } from './lib/elevenLabsApi';
import './App.css';

const initialMessages: ChatMessage[] = [
  {
    role: 'agent',
    content: 'Привет! Я голосовой агент ElevenLabs и могу помочь с аналитикой вашей платформы.',
    timestamp: Date.now(),
  },
];

const transactions: TransactionRow[] = [
  { id: '1', platform: 'Stripe', amount: '$348,261', volume: '2,310', growth: '+10.2%' },
  { id: '2', platform: 'Paddle', amount: '$102,486', volume: '972', growth: '+6.7%' },
  { id: '3', platform: 'LemonSqueezy', amount: '$67,942', volume: '631', growth: '+4.1%' },
  { id: '4', platform: 'PayPal', amount: '$43,210', volume: '514', growth: '+3.4%' },
];

export function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationAnalysis, setConversationAnalysis] = useState<{
    summary?: string | null;
    success?: string | null;
    insights?: string[];
    scorecard?: Array<{ name: string; score: number | null; result: string; reasoning?: string | null }>;
  } | null>({
    summary: 'Агент готов к работе и может анализировать продуктовые данные и метрики удержания.',
    insights: ['Задайте вопрос агенту справа, чтобы получить первую аналитику.'],
  });

  const overviewCards = useMemo(
    () => [
      { title: 'Total Sessions', value: '7,415', change: '+18.6%', positive: true },
      { title: 'Avg Response', value: '2.3s', change: '-0.6%', positive: true },
      { title: 'Active Users', value: '10,897', change: '+12.4%', positive: true },
      { title: 'CSAT', value: '94%', change: '+4.2%', positive: true },
    ],
    []
  );

  const trendData = useMemo(
    () => [
      { name: 'Jan', total: 180, agent: 120 },
      { name: 'Feb', total: 220, agent: 160 },
      { name: 'Mar', total: 260, agent: 200 },
      { name: 'Apr', total: 320, agent: 230 },
      { name: 'May', total: 360, agent: 280 },
      { name: 'Jun', total: 410, agent: 310 },
      { name: 'Jul', total: 460, agent: 350 },
    ],
    []
  );

  const sessionByCountry = useMemo(
    () => [
      { country: 'USA', value: 42, color: 'linear-gradient(90deg, #a17bff, #ff66c4)' },
      { country: 'Germany', value: 28, color: 'linear-gradient(90deg, #66f5c8, #30bfbf)' },
      { country: 'Japan', value: 17, color: 'linear-gradient(90deg, #ff9a7b, #ff66c4)' },
      { country: 'Brazil', value: 13, color: 'linear-gradient(90deg, #7bd4ff, #9e7bff)' },
    ],
    []
  );

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    const userMessage: ChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    };

    const optimisticHistory = [...messages, userMessage];
    setMessages(optimisticHistory);
    setLoading(true);
    setError(null);

    try {
      const { messages: syncedMessages, analysis: syncedAnalysis } = await fetchConversationFromElevenLabs(messages, trimmed);
      if (syncedMessages.length > 0) {
        setMessages(syncedMessages);
      }
      setConversationAnalysis(syncedAnalysis ?? null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось связаться с ElevenLabs.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar />
      <main className="app__content">
        <header className="app__header">
          <div>
            <h1>Dashboard</h1>
            <p>Realtime insight into your ElevenLabs agent.</p>
          </div>
          <div className="app__header-actions">
            <button type="button">Share</button>
            <button type="button" className="app__header-primary">Create report</button>
          </div>
        </header>

        <section className="app__overview">
          {overviewCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </section>

        <section className="app__grid">
          <TrendChart data={trendData} />
          <SessionByCountry data={sessionByCountry} />
        </section>

        <section className="app__lower">
          <TransactionTable rows={transactions} />
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            loading={loading}
            error={error ?? undefined}
            analysis={conversationAnalysis ?? undefined}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
