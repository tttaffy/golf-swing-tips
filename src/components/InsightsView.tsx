import { useState, useMemo } from 'react';
import type { SwingTip, ShotCategory } from '../types';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../types';
import { Sparkles, Send, Loader2, TrendingUp, Target, Lightbulb, Key } from 'lucide-react';

interface InsightsViewProps {
  tips: SwingTip[];
}

interface Insight {
  type: 'pattern' | 'suggestion' | 'focus';
  title: string;
  content: string;
  icon: React.ReactNode;
}

export function InsightsView({ tips }: InsightsViewProps) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openai-api-key') || '');
  const [isLoading, setIsLoading] = useState(false);
  const [llmInsight, setLlmInsight] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeTips = useMemo(() => tips.filter(t => !t.isArchived), [tips]);
  const usefulTips = useMemo(() =>
    activeTips.filter(t => t.usefulnessRating > 0).sort((a, b) => b.usefulnessRating - a.usefulnessRating),
    [activeTips]
  );

  // Local pattern analysis
  const localInsights = useMemo((): Insight[] => {
    const insights: Insight[] = [];

    // Find most useful category
    const categoryScores: Record<ShotCategory, { total: number; count: number }> = {} as any;
    usefulTips.forEach(tip => {
      if (!categoryScores[tip.category]) {
        categoryScores[tip.category] = { total: 0, count: 0 };
      }
      categoryScores[tip.category].total += tip.usefulnessRating;
      categoryScores[tip.category].count++;
    });

    const topCategory = Object.entries(categoryScores)
      .sort((a, b) => b[1].total - a[1].total)[0];

    if (topCategory) {
      insights.push({
        type: 'pattern',
        title: 'Your Most Improved Area',
        content: `${CATEGORY_ICONS[topCategory[0] as ShotCategory]} ${CATEGORY_LABELS[topCategory[0] as ShotCategory]} tips have helped you the most (${topCategory[1].total} total helpful marks).`,
        icon: <TrendingUp size={20} />
      });
    }

    // Find categories needing attention
    const allCategories: ShotCategory[] = ['driver', 'fairway-wood', 'hybrid', 'long-iron', 'mid-iron', 'short-iron', 'wedge', 'chip', 'pitch', 'bunker', 'putt'];
    const categoriesWithTips = new Set(activeTips.map(t => t.category));
    const missingCategories = allCategories.filter(c => !categoriesWithTips.has(c));

    if (missingCategories.length > 0 && missingCategories.length <= 3) {
      insights.push({
        type: 'suggestion',
        title: 'Areas to Develop',
        content: `Consider adding tips for: ${missingCategories.map(c => `${CATEGORY_ICONS[c]} ${CATEGORY_LABELS[c]}`).join(', ')}`,
        icon: <Target size={20} />
      });
    }

    // High priority tips summary
    const highPriorityTips = activeTips.filter(t => t.priority >= 4);
    if (highPriorityTips.length > 0) {
      insights.push({
        type: 'focus',
        title: 'Key Focus Areas',
        content: `You have ${highPriorityTips.length} high-priority tip${highPriorityTips.length !== 1 ? 's' : ''} to keep in mind. Your top focus: "${highPriorityTips[0].text.substring(0, 50)}${highPriorityTips[0].text.length > 50 ? '...' : ''}"`,
        icon: <Lightbulb size={20} />
      });
    }

    return insights;
  }, [activeTips, usefulTips]);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('openai-api-key', key);
  };

  const generateLLMInsight = async () => {
    if (!apiKey) {
      setError('Please enter your OpenAI API key');
      return;
    }

    if (usefulTips.length === 0) {
      setError('Mark some tips as helpful first to get personalized insights!');
      return;
    }

    setIsLoading(true);
    setError(null);

    const tipsContext = usefulTips.slice(0, 15).map(t =>
      `- [${CATEGORY_LABELS[t.category]}] "${t.text}" (helpful ${t.usefulnessRating} times, priority: ${t.priority}/5)`
    ).join('\n');

    const prompt = `You are a golf coach analyzing a player's swing tips. Based on their most helpful tips, provide personalized insights.

Here are the tips that have been most helpful to this golfer:
${tipsContext}

Please provide:
1. A brief analysis of patterns you notice (what seems to work for them)
2. One specific suggestion based on their successful tips
3. A focus thought they could use before their next round

Keep the response concise and encouraging. Format with clear sections.`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are a helpful golf coach who provides encouraging, personalized advice.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to get insights');
      }

      const data = await response.json();
      setLlmInsight(data.choices[0].message.content);
    } catch (err: any) {
      setError(err.message || 'Failed to generate insights');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="insights-view">
      <div className="insights-header">
        <h2><Sparkles size={24} /> Swing Insights</h2>
        <p>Discover patterns in what works for your game</p>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <span className="stat-number">{activeTips.length}</span>
          <span className="stat-label">Active Tips</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{usefulTips.length}</span>
          <span className="stat-label">Proven Helpful</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{usefulTips.reduce((sum, t) => sum + t.usefulnessRating, 0)}</span>
          <span className="stat-label">Total Helps</span>
        </div>
      </div>

      {/* Local Insights */}
      {localInsights.length > 0 && (
        <div className="local-insights">
          <h3>📊 Quick Analysis</h3>
          {localInsights.map((insight, i) => (
            <div key={i} className={`insight-card ${insight.type}`}>
              <div className="insight-icon">{insight.icon}</div>
              <div className="insight-content">
                <h4>{insight.title}</h4>
                <p>{insight.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LLM Insights Section */}
      <div className="llm-insights">
        <h3><Sparkles size={18} /> AI-Powered Insights</h3>
        <p className="llm-description">
          Get personalized coaching insights based on your most effective tips.
        </p>

        <div className="api-key-section">
          <label>
            <Key size={14} /> OpenAI API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => saveApiKey(e.target.value)}
            placeholder="sk-..."
          />
          <small>Your key is stored locally and never sent anywhere except OpenAI.</small>
        </div>

        <button
          onClick={generateLLMInsight}
          disabled={isLoading || !apiKey}
          className="generate-btn"
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="spin" /> Analyzing...
            </>
          ) : (
            <>
              <Send size={18} /> Get AI Insights
            </>
          )}
        </button>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {llmInsight && (
          <div className="llm-response">
            <h4>🎯 Your Personalized Insights</h4>
            <div className="llm-content">
              {llmInsight.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
