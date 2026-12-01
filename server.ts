import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  MENU_ITEMS,
  DEMO_ORDERS,
  INITIAL_COMPLAINTS,
  FOODIEBOT_SYSTEM_INSTRUCTION,
  type ComplaintRecord,
  type ComplaintCategory,
} from './src/data/restaurantData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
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

function buildMenuContextString(): string {
  return MENU_ITEMS.map(
    (item) =>
      `- ID: "${item.id}" | Name: "${item.name}" | Price: ₹${item.price} | Category: ${item.category} | Dietary: ${item.dietary} | Spice: ${item.spiceLevel} | Cuisine: ${item.cuisine} | Prep Time: ${item.prepTime}\n  Description: ${item.description}\n  Ingredients: ${item.ingredients.join(', ')}\n  Prep Style: ${item.preparationStyle}\n  Flavor: ${item.flavorProfile}\n  Known Allergens: ${item.allergensKnown ? item.allergensKnown.join(', ') : 'Unverified / Unknown'} (${item.allergenNote})`
  ).join('\n');
}

function buildOrdersContextString(): string {
  return DEMO_ORDERS.map(
    (order) =>
      `- Demo Order ID: "${order.orderId}" | Status: "${order.status}" | Customer: ${order.customerAlias} | Placed: ${order.placedAt} | ETA/Ready: ${order.estimatedReady} | Counter: ${order.pickupCounter} | Subtotal: ₹${order.subtotal} | GST (5%): ₹${order.tax} | Total: ₹${order.total}\n  Items: ${order.items.map((i) => `${i.quantity}x ${i.name} (₹${i.unitPrice})${i.notes ? ` [Note: ${i.notes}]` : ''}`).join('; ')}\n  Summary: ${order.summary}`
  ).join('\n');
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; message?: string; name?: string } | null;
  const raw = err instanceof Error ? err.message : String(err);
  const httpStatus = typeof errObj?.status === 'number' ? errObj.status : undefined;
  console.error('[FoodieBot Gemini Error]:', httpStatus ?? '', raw);

  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  if (
    httpStatus === 401 ||
    httpStatus === 403 ||
    httpStatus === 400 ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID')
  ) {
    return {
      status: 401,
      message:
        'The Gemini API key appears invalid or lacks permission. Please verify your key in Settings > Secrets.',
    };
  }
  if (httpStatus === 404 || raw.includes('NOT_FOUND')) {
    return {
      status: 502,
      message:
        'The configured Gemini model is temporarily unavailable. Please try again shortly.',
    };
  }
  if (httpStatus === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'AI request quota has been temporarily reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: `FoodieBot AI could not reach the Gemini service right now${httpStatus ? ` (status ${httpStatus})` : ''}. Please try again in a moment.`,
  };
}

async function callWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const errObj = err as { status?: number } | null;
      const status = typeof errObj?.status === 'number' ? errObj.status : 0;
      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

// In-memory store for session demonstration complaints
const complaintsStore: ComplaintRecord[] = [...INITIAL_COMPLAINTS];

const VALID_COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Food quality',
  'Incorrect order',
  'Missing items',
  'Delayed order',
  'Payment enquiry',
  'Customer service',
  'Other',
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: MODEL_NAME });
  });

  app.get('/api/menu', (_req, res) => {
    res.json({ items: MENU_ITEMS });
  });

  app.get('/api/orders', (_req, res) => {
    res.json({ orders: DEMO_ORDERS });
  });

  app.get('/api/orders/:orderId', (req, res) => {
    const query = String(req.params.orderId || '').trim().toUpperCase();
    const found = DEMO_ORDERS.find((o) => o.orderId.toUpperCase() === query);
    if (!found) {
      res.status(404).json({
        error: `Demonstration order "${query}" was not found. Try FB-1042, FB-2089, FB-3150, or FB-4091.`,
      });
      return;
    }
    res.json({ order: found });
  });

  app.get('/api/complaints', (_req, res) => {
    res.json({ complaints: complaintsStore });
  });

  // Main conversational AI chat endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, activeDishId, activeOrderId } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Please send at least one message.' });
        return;
      }

      const sanitizedHistory = messages
        .slice(-20)
        .filter(
          (m: unknown): m is { role: 'user' | 'assistant'; content: string } =>
            typeof m === 'object' &&
            m !== null &&
            ('role' in m && (m.role === 'user' || m.role === 'assistant')) &&
            'content' in m &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0
        )
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content.trim().slice(0, 2000) }],
        }));

      if (sanitizedHistory.length === 0 || sanitizedHistory[sanitizedHistory.length - 1].role !== 'user') {
        res.status(400).json({ error: 'Last message must be a non-empty user message.' });
        return;
      }

      const ai = createGeminiClient();
      const extraContext: string[] = [];
      if (typeof activeDishId === 'string' && activeDishId.trim()) {
        const dish = MENU_ITEMS.find((d) => d.id === activeDishId.trim());
        if (dish) {
          extraContext.push(`Customer is currently viewing dish: ${dish.name} (ID: ${dish.id}).`);
        }
      }
      if (typeof activeOrderId === 'string' && activeOrderId.trim()) {
        const order = DEMO_ORDERS.find((o) => o.orderId.toUpperCase() === activeOrderId.trim().toUpperCase());
        if (order) {
          extraContext.push(`Customer has demonstration order ${order.orderId} open (${order.status}).`);
        }
      }

      const systemInstruction = `${FOODIEBOT_SYSTEM_INSTRUCTION}

GROUND TRUTH — RESTAURANT MENU DATABASE (ONLY recommend dishes from this list with exact prices and ingredients):
${buildMenuContextString()}

GROUND TRUTH — DEMONSTRATION ORDER DATABASE (Clearly label any order details as demonstration data):
${buildOrdersContextString()}
${extraContext.length > 0 ? `\nACTIVE UI CONTEXT:\n${extraContext.join('\n')}` : ''}

RESPONSE GUIDELINES:
- Maintain full conversational context from prior turns (e.g., if the user previously specified vegetarian or spicy, remember it).
- If a dish or cuisine is NOT on the menu above, explicitly say it is not on our current menu and offer the closest real menu alternatives.
- Keep responses concise and well-structured. For dish suggestions, include exact menu prices in Indian Rupees (₹, e.g., ₹249) and key ingredients. Never use $ or USD.
- Include the exact dish name when recommending items from the menu so the user can recognize them easily.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: sanitizedHistory,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        })
      );

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: 'FoodieBot AI returned an empty response. Please try again.' });
        return;
      }

      // Identify menu items mentioned in the reply so the UI can show quick dish cards
      const lowerReply = replyText.toLowerCase();
      const mentionedDishIds = MENU_ITEMS.filter((item) =>
        lowerReply.includes(item.name.toLowerCase())
      )
        .slice(0, 3)
        .map((item) => item.id);

      res.json({
        reply: replyText,
        mentionedDishIds,
      });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Intelligent 3-dish Food Recommendation endpoint
  app.post('/api/recommend', async (req, res) => {
    try {
      const {
        craving = '',
        dietary = 'Any',
        spiceTolerance = 'Any',
        maxBudget = '',
        avoidIngredients = '',
      } = req.body ?? {};

      const cravingStr = String(craving).trim().slice(0, 600);
      if (!cravingStr) {
        res.status(400).json({ error: 'Please describe what you are craving or looking for.' });
        return;
      }

      const ai = createGeminiClient();
      const prompt = `A customer is asking for intelligent food recommendations from our restaurant menu.

Customer Request: "${cravingStr}"
Dietary Preference: ${String(dietary)}
Spice Tolerance: ${String(spiceTolerance)}
Maximum Budget per Dish: ${maxBudget ? `₹${String(maxBudget)}` : 'No strict limit'}
Ingredients to Avoid: ${avoidIngredients ? String(avoidIngredients).trim().slice(0, 300) : 'None specified'}

AVAILABLE MENU DATABASE (all prices in Indian Rupees ₹ / INR):
${buildMenuContextString()}

Select the 3 best matching dishes strictly from the AVAILABLE MENU DATABASE above.
- Never invent dish IDs or prices.
- All prices and budgets are in Indian Rupees (₹ / INR). Always refer to prices using ₹ (e.g., ₹249) and never use $ or USD.
- Respect dietary preference (e.g., Vegetarian vs Non-Vegetarian), budget, spice tolerance, and avoided ingredients as closely as possible.
- If fewer than 3 dishes match strictly, pick the closest real menu options and transparently explain any trade-off (such as a slightly higher price in ₹ or mild spice difference) in matchReason.
- For each dish, write a concise, warm "matchReason" explaining specifically why it suits the customer's preferences.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: FOODIEBOT_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summaryNote: {
                  type: Type.STRING,
                  description: 'Brief 1-2 sentence overview of how these 3 picks match the user request.',
                },
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dishId: {
                        type: Type.STRING,
                        description: 'Exact ID from the AVAILABLE MENU DATABASE.',
                      },
                      matchReason: {
                        type: Type.STRING,
                        description: 'Specific explanation of why this dish fits the customer preferences.',
                      },
                    },
                    required: ['dishId', 'matchReason'],
                  },
                },
              },
              required: ['summaryNote', 'recommendations'],
            },
          },
        })
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        summaryNote?: string;
        recommendations?: Array<{ dishId: string; matchReason: string }>;
      };

      const validItems: Array<{ dish: (typeof MENU_ITEMS)[number]; matchReason: string }> = [];
      const seenIds = new Set<string>();

      for (const rec of parsed.recommendations ?? []) {
        const dish = MENU_ITEMS.find((m) => m.id === rec.dishId);
        if (dish && !seenIds.has(dish.id)) {
          seenIds.add(dish.id);
          validItems.push({
            dish,
            matchReason: rec.matchReason || 'Selected from our menu based on your preferences.',
          });
        }
        if (validItems.length === 3) break;
      }

      if (validItems.length === 0) {
        res.status(502).json({
          error: 'Could not match valid menu items from the AI response. Please try refining your craving.',
        });
        return;
      }

      res.json({
        summaryNote:
          parsed.summaryNote || 'Here are three dishes from our menu tailored to your preferences.',
        recommendations: validItems,
      });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Food Explorer ingredient & culinary explainer
  app.post('/api/explore/explain', async (req, res) => {
    try {
      const { dishId, question } = req.body ?? {};
      const dish = MENU_ITEMS.find((m) => m.id === String(dishId || '').trim());
      if (!dish) {
        res.status(404).json({ error: 'Selected dish was not found on the menu.' });
        return;
      }
      const userQuestion = String(question || '').trim().slice(0, 500);
      if (!userQuestion) {
        res.status(400).json({ error: 'Please enter a question about this dish or its ingredients.' });
        return;
      }

      const ai = createGeminiClient();
      const prompt = `The customer is exploring this specific dish on our menu:
Name: ${dish.name}
Price: ₹${dish.price} (INR)
Category: ${dish.category} (${dish.dietary})
Spice Level: ${dish.spiceLevel}
Description: ${dish.description}
Main Ingredients: ${dish.ingredients.join(', ')}
Preparation Style: ${dish.preparationStyle}
Flavor Profile: ${dish.flavorProfile}
Allergens Known: ${dish.allergensKnown ? dish.allergensKnown.join(', ') : 'Unverified / Unknown'}
Allergen Note: ${dish.allergenNote}

Customer Question: "${userQuestion}"

Answer clearly in friendly, everyday language. Explain any unfamiliar culinary terms or ingredients simply. If allergens are asked about or unverified, never guarantee allergen-free safety and remind the customer to verify directly with restaurant staff.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: FOODIEBOT_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'No explanation returned from FoodieBot AI.' });
        return;
      }

      res.json({ answer });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Simulated Order Support AI Q&A
  app.post('/api/orders/ask', async (req, res) => {
    try {
      const { orderId, question } = req.body ?? {};
      const order = DEMO_ORDERS.find(
        (o) => o.orderId.toUpperCase() === String(orderId || '').trim().toUpperCase()
      );
      if (!order) {
        res.status(404).json({ error: 'Demonstration order ID not found.' });
        return;
      }
      const userQuestion = String(question || '').trim().slice(0, 500);
      if (!userQuestion) {
        res.status(400).json({ error: 'Please enter a question about this demonstration order.' });
        return;
      }

      const ai = createGeminiClient();
      const prompt = `The customer is asking about a DEMONSTRATION order (clearly simulated sample data, not a live delivery system).

DEMONSTRATION ORDER DETAILS:
Order ID: ${order.orderId}
Status: ${order.status}
Customer Alias: ${order.customerAlias}
Placed At: ${order.placedAt}
Estimated Ready / Info: ${order.estimatedReady}
Pickup Location: ${order.pickupCounter}
Items: ${order.items.map((i) => `${i.quantity}x ${i.name} (₹${i.unitPrice})${i.notes ? ` [Note: ${i.notes}]` : ''}`).join('; ')}
Subtotal: ₹${order.subtotal}
GST (5%): ₹${order.tax}
Total: ₹${order.total}
Summary: ${order.summary}

MENU INGREDIENT REFERENCE:
${buildMenuContextString()}

Customer Question: "${userQuestion}"

Respond helpfully using ONLY the demonstration order details and menu reference above. Clearly note when answering status/modification requests that this is demonstration data and never claim to have edited the order, issued a refund, or messaged live kitchen staff.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: FOODIEBOT_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'No response returned from FoodieBot AI.' });
        return;
      }

      res.json({ answer });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Complaint Analysis & Submission endpoint
  app.post('/api/complaints', async (req, res) => {
    try {
      const { customerName, orderId, description } = req.body ?? {};
      const cleanDesc = String(description || '').trim().slice(0, 1500);
      const cleanName = String(customerName || 'Guest Diner').trim().slice(0, 80) || 'Guest Diner';
      const cleanOrderId = String(orderId || '').trim().toUpperCase().slice(0, 30);

      if (cleanDesc.length < 10) {
        res.status(400).json({
          error: 'Please describe your issue in at least a few words so FoodieBot AI can classify and review it.',
        });
        return;
      }

      const ai = createGeminiClient();
      const prompt = `Analyze and classify the following customer complaint for a restaurant support team.

Customer Name: ${cleanName}
Order ID (if provided): ${cleanOrderId || 'Not provided'}
Complaint Details: "${cleanDesc}"

Classify into EXACTLY ONE of these categories:
- Food quality
- Incorrect order
- Missing items
- Delayed order
- Payment enquiry
- Customer service
- Other

Rules:
- Never claim a refund has been processed, an order has been altered, or staff were already contacted.
- Set escalationRequired to true for billing/payment disputes, severe food safety/allergy concerns, repeated failures, or complex multi-issue complaints where speaking with a human representative is recommended.
- Write a polite, empathetic suggestedResponse addressed to the customer.
- Write a practical recommendedResolution for the support team.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: FOODIEBOT_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description:
                    'Must be one of: Food quality, Incorrect order, Missing items, Delayed order, Payment enquiry, Customer service, Other',
                },
                summary: {
                  type: Type.STRING,
                  description: 'Concise 1-2 sentence summary of the complaint.',
                },
                suggestedResponse: {
                  type: Type.STRING,
                  description: 'Empathetic, polite draft response to the customer.',
                },
                recommendedResolution: {
                  type: Type.STRING,
                  description: 'Practical next step or resolution for restaurant staff.',
                },
                escalationRequired: {
                  type: Type.BOOLEAN,
                  description: 'Whether a human representative should handle this directly.',
                },
                escalationReason: {
                  type: Type.STRING,
                  description: 'Brief reason explaining why human escalation is or is not recommended.',
                },
              },
              required: [
                'category',
                'summary',
                'suggestedResponse',
                'recommendedResolution',
                'escalationRequired',
                'escalationReason',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        category?: string;
        summary?: string;
        suggestedResponse?: string;
        recommendedResolution?: string;
        escalationRequired?: boolean;
        escalationReason?: string;
      };

      const matchedCategory =
        VALID_COMPLAINT_CATEGORIES.find(
          (c) => c.toLowerCase() === String(parsed.category || '').toLowerCase()
        ) ?? 'Other';

      const newRecord: ComplaintRecord = {
        id: `CMP-${903 + complaintsStore.length - INITIAL_COMPLAINTS.length}`,
        isDemo: true,
        customerName: cleanName,
        orderId: cleanOrderId || undefined,
        description: cleanDesc,
        createdAt: 'Just now',
        category: matchedCategory,
        summary: parsed.summary || cleanDesc.slice(0, 140),
        suggestedResponse:
          parsed.suggestedResponse ||
          'Thank you for sharing this with us. We apologize for the inconvenience and encourage reaching out to a team member for assistance.',
        recommendedResolution:
          parsed.recommendedResolution || 'Review order details with the shift supervisor.',
        escalationRequired: Boolean(parsed.escalationRequired),
        escalationReason:
          parsed.escalationReason ||
          (parsed.escalationRequired
            ? 'Complex issue recommended for human representative review.'
            : 'Standard service feedback ready for team follow-up.'),
      };

      complaintsStore.unshift(newRecord);
      res.status(201).json({ complaint: newRecord, complaints: complaintsStore });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FoodieBot AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
