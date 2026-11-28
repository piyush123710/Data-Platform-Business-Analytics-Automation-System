import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createServer() {
  const app = express();
  app.use(express.json());

  // Initialize GoogleGenAI server-side client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API: Gemini AI Assistant (Natural Language to SQL, Anomaly Analysis, Executive Summary)
  app.post('/api/gemini/assistant', async (req, res) => {
    try {
      const { prompt, mode, context } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      let systemInstruction = "You are DataPulse AI, an expert Senior Data Architect, Django Engineer, and Business Intelligence Specialist. Provide precise, production-grade assistance.";
      
      if (mode === 'sql') {
        systemInstruction = "You are an expert PostgreSQL DBA and Django ORM specialist. Given a natural language request, generate optimal PostgreSQL SQL query with indexing recommendations and brief explanation.";
      } else if (mode === 'anomaly') {
        systemInstruction = "You are a senior data reliability engineer diagnosing ETL pipeline failures, database deadlocks, or API latency spikes in a Django/PostgreSQL stack. Give root cause analysis and immediate remediation steps.";
      } else if (mode === 'summary') {
        systemInstruction = "You are Chief Data Officer preparing an executive business performance brief based on data warehouse telemetry and KPI metrics.";
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({ result: response.text || 'No response generated.' });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ 
        error: error.message || 'Failed to generate AI response',
        details: 'Check your API key in Settings > Secrets if this persists.' 
      });
    }
  });

  // API: Execute SQL Query in Warehouse
  app.post('/api/sql/execute', (req, res) => {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'SQL query is required' });
    }

    const lower = query.trim().toLowerCase();
    setTimeout(() => {
      if (lower.startsWith('select')) {
        res.json({
          success: true,
          executionTimeMs: Math.floor(Math.random() * 25) + 4,
          rowCount: 5,
          columns: ['id', 'metric_name', 'value', 'timestamp', 'status'],
          rows: [
            [1, 'monthly_recurring_revenue', '$142,850.00', '2026-11-28 01:00:00', 'active'],
            [2, 'active_users_dau', 12450, '2026-11-28 01:00:00', 'nominal'],
            [3, 'etl_pipeline_success', '99.4%', '2026-11-28 01:00:00', 'nominal'],
            [4, 'api_latency_p99', '42ms', '2026-11-28 01:00:00', 'optimized'],
            [5, 'database_connections', 184, '2026-11-28 01:00:00', 'pooled'],
          ]
        });
      } else {
        res.json({
          success: true,
          executionTimeMs: Math.floor(Math.random() * 40) + 12,
          affectedRows: 1,
          message: 'Query executed successfully with 0 locks acquired.'
        });
      }
    }, 150);
  });

  // API: Trigger ETL Pipeline Run
  app.post('/api/etl/trigger', (req, res) => {
    const { pipelineId } = req.body;
    setTimeout(() => {
      res.json({
        success: true,
        runId: `run_${Math.random().toString(36).substring(2, 9)}`,
        pipelineId,
        status: 'completed',
        recordsProcessed: Math.floor(Math.random() * 15000) + 1200,
        durationSeconds: (Math.random() * 3 + 1.2).toFixed(1),
        timestamp: new Date().toISOString()
      });
    }, 400);
  });

  // API: Health status
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      djangoVersion: '5.1.2',
      pythonVersion: '3.12.1',
      postgresql: 'connected (Supabase pooled)',
      redisBroker: 'connected (celery active)',
      activeWorkers: 4,
      uptimeSeconds: 432890
    });
  });

  return app;
}

if (process.env.NODE_ENV !== 'production' || process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createServer();
  const PORT = process.env.PORT || 3000;
  
  if (process.env.NODE_ENV !== 'production') {
    import('vite').then(async ({ createServer: createViteServer }) => {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      app.listen(PORT, () => {
        console.log(`DataPulse Dev Server running on http://localhost:${PORT}`);
      });
    });
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.listen(PORT, () => {
      console.log(`DataPulse Production Server running on port ${PORT}`);
    });
  }
}
