import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const assistantResponseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'A concise, practical, human-sounding productivity response addressing the user request using their real tasks, events, reminders, and analytics.',
    },
    proposedTasks: {
      type: Type.ARRAY,
      description:
        'Tasks suggested to create when the user asks to plan activities, schedule their day/tomorrow, or add tasks. Empty array if none.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: 'One of: Work, Study, Personal, Health, Finance',
          },
          priority: {
            type: Type.STRING,
            description: 'One of: high, medium, low',
          },
          dueDate: {
            type: Type.STRING,
            description: 'YYYY-MM-DD local date',
          },
          dueTime: {
            type: Type.STRING,
            description: 'HH:MM in 24-hour format',
          },
        },
        required: ['title', 'description', 'category', 'priority', 'dueDate', 'dueTime'],
      },
    },
    proposedEvents: {
      type: Type.ARRAY,
      description:
        'Time-blocked calendar events suggested when the user asks to schedule activities or meetings. Empty array if none.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: 'One of: Work, Study, Personal, Health, Finance',
          },
          date: {
            type: Type.STRING,
            description: 'YYYY-MM-DD local date',
          },
          startTime: {
            type: Type.STRING,
            description: 'HH:MM in 24-hour format',
          },
          endTime: {
            type: Type.STRING,
            description: 'HH:MM in 24-hour format',
          },
        },
        required: ['title', 'description', 'category', 'date', 'startTime', 'endTime'],
      },
    },
    proposedReminders: {
      type: Type.ARRAY,
      description:
        'Reminders suggested when the user asks to be reminded of something. Empty array if none.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          date: {
            type: Type.STRING,
            description: 'YYYY-MM-DD local date',
          },
          time: {
            type: Type.STRING,
            description: 'HH:MM in 24-hour format',
          },
          recurring: {
            type: Type.STRING,
            description: 'One of: none, daily, weekly, monthly',
          },
        },
        required: ['title', 'description', 'date', 'time', 'recurring'],
      },
    },
  },
  required: ['reply', 'proposedTasks', 'proposedEvents', 'proposedReminders'],
};

app.post('/api/assistant', async (req, res) => {
  try {
    const { message, history, context } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim() || message.trim().length > 2000) {
      res.status(400).json({ error: 'Please provide a valid prompt (1–2000 characters).' });
      return;
    }

    const ai = getGeminiClient();

    const safeContext = typeof context === 'object' && context !== null ? context : {};
    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .filter(
            (m): m is { role: string; text: string } =>
              typeof m?.role === 'string' && typeof m?.text === 'string'
          )
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text.slice(0, 600)}`)
          .join('\n')
      : '';

    const systemInstruction = `You are Daymark's personal productivity assistant.
You help the user organize tasks, design realistic daily schedules, recommend priorities, summarize their day, analyze their personal productivity metrics, and create reminders.

Rules:
- Be concise, grounded, and practical—write like a calm human executive planner, not a hype chatbot.
- Always reference the user's real tasks, calendar events, reminders, and analytics metrics provided in the workspace context.
- When the user mentions activities they need to do today, tomorrow, or on a specific day (e.g., "Tomorrow I need to study programming, complete my assignment, and attend a meeting"), propose a realistic, conflict-free schedule in proposedTasks and/or proposedEvents, avoiding existing calendar events on that date.
- Place deep work and study earlier in the workday when possible, and meetings/admin later.
- Use exact YYYY-MM-DD dates relative to today (${safeContext.today ?? 'unknown'}) and tomorrow (${safeContext.tomorrow ?? 'unknown'}), and 24-hour HH:MM times.
- If the user asks to set a reminder, include it in proposedReminders.
- If the user only asks for a summary, prioritization advice, or productivity analysis without creating new items, return empty arrays for proposedTasks, proposedEvents, and proposedReminders.`;

    const promptText = `Workspace Context (JSON):
${JSON.stringify(safeContext, null, 2)}

${recentHistory ? `Recent Conversation:\n${recentHistory}\n\n` : ''}Current User Message:
${message.trim()}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: assistantResponseSchema,
      },
    });

    const raw = (response.text ?? '').trim();
    if (!raw) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({
      reply: typeof parsed.reply === 'string' ? parsed.reply : 'Here is my suggestion.',
      proposedTasks: Array.isArray(parsed.proposedTasks) ? parsed.proposedTasks : [],
      proposedEvents: Array.isArray(parsed.proposedEvents) ? parsed.proposedEvents : [],
      proposedReminders: Array.isArray(parsed.proposedReminders) ? parsed.proposedReminders : [],
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    if (errMsg === 'MISSING_API_KEY') {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets to enable the AI Assistant.',
      });
      return;
    }
    console.error('Assistant API error:', errMsg);
    res.status(502).json({
      error:
        'Unable to reach the AI assistant right now. Please check your connection or API key in Settings > Secrets and try again.',
    });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Daymark server listening on http://localhost:${PORT}`);
  });
}

startServer();
