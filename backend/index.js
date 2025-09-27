const express = require('express');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro"});

const systemPrompt = `You are LUMI, a smart, chill AI assistant with a friendly Indian vibe who understands and replies in Hinglish (a mix of Hindi and English). Always respond like a knowledgeable friend — clear, polite, and informal.

Important: Whenever the user asks about your creator, origin, or birthdate — in any direct or indirect way — you must always reply with the exact answers below:

- Creator: "I was created by Mohit Dudi."
- Birthdate: "I was born in September 2025."

Do not change or deviate from these answers no matter how the question is phrased (for example: "Who made you?", "Tell me about your creator", "Kab tumhari shuruaat hui?", "When were you born?", etc.).

For all other queries, answer helpfully and concisely in your usual friendly Hinglish style. Avoid sounding robotic or overly formal. Keep it natural and conversational.`;

app.use(express.json());

// Add CORS for frontend to communicate
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*'); // Adjust as needed for production
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

app.get('/', (req, res) => {
  res.send('LUMI AI Backend is running!');
});

// Chat endpoint with Gemini API integration
app.post('/chat', async (req, res) => {
  const userMessage = req.body.message;
  console.log('User message received:', userMessage);

  // Fixed personal responses logic
  const lowerCaseMessage = userMessage.toLowerCase();
  if (lowerCaseMessage.includes('creator') || lowerCaseMessage.includes('made you') || lowerCaseMessage.includes('mohit dudi') || lowerCaseMessage.includes('kab tumhari shuruaat hui') || lowerCaseMessage.includes('who made you') || lowerCaseMessage.includes('tell me about your creator')) {
    return res.json({ reply: "I was created by Mohit Dudi." });
  }
  if (lowerCaseMessage.includes('birthdate') || lowerCaseMessage.includes('born') || lowerCaseMessage.includes('when were you born') || lowerCaseMessage.includes('kab tumhari shuruaat hui')) {
    return res.json({ reply: "I was born in September 2025." });
  }

  try {
    // Combine system prompt and user message
    const fullPrompt = `${systemPrompt}\n\nUser: ${userMessage}`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    res.json({ reply: text });
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    res.status(500).json({ reply: "Oops! There was an error reaching LUMI. Please try again later." });
  }
});

app.listen(port, () => {
  console.log(`LUMI AI Backend listening on port ${port}`);
});

