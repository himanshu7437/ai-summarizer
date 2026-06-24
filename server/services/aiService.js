import getGemini from '../config/gemini.js'

const SUMMARY_PROMPTS = {
  quick: `Generate a concise bullet-point summary of the following study material. 
Focus only on the most important concepts. Use clear, simple language.
Format: Start each point with •`,

  detailed: `Generate comprehensive, exam-focused detailed notes from the following study material.
Include: key concepts, definitions, examples, and explanations.
Use markdown headers (##) for sections, bullet points (•) for lists.`,

  exam: `Generate exam-focused revision notes from the following study material.
Include: ⚡ key facts, important formulas, common exam questions, and memory tips.
Be concise and prioritize what students are most likely to be tested on.`,

  formula: `Extract and list all formulas, equations, theorems, and mathematical expressions from the following study material.
Format as a reference sheet with descriptions. Include complexity notations if applicable.`,
}

const QUIZ_PROMPT = (difficulty) => `Generate 5 multiple-choice quiz questions from the following study material.
Difficulty: ${difficulty}
Format your response as valid JSON array:
[{
  "question": "...",
  "options": ["A", "B", "C", "D"],
  "correctIndex": 0,
  "explanation": "..."
}]
Return only the JSON array, no other text.`

const FLASHCARD_PROMPT = `Generate 10 highly effective flashcards based on the most critical concepts, definitions, or facts in the following study material.
Format as a valid JSON array exactly like this:
[{ "question": "...", "answer": "..." }]
Rules:
1. Questions should be direct, specific, and test a single concept.
2. Answers must be extremely concise (1-2 sentences maximum) to facilitate rapid active recall.
3. Include mnemonic devices or brief examples in the answer if it aids memory.
4. Return ONLY the JSON array, no markdown blocks or other text.`

/**
 * Generate AI summary
 */
export const generateSummary = async (text, mode = 'quick') => {
  const gemini = getGemini()
  if (!gemini) throw new Error('Gemini not configured')

  const prompt = SUMMARY_PROMPTS[mode] || SUMMARY_PROMPTS.quick
  const truncated = text.slice(0, 8000)

  const res = await gemini.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `${prompt}\n\nSTUDY MATERIAL:\n${truncated}`,
    config: {
      temperature: 0.4,
      maxOutputTokens: 1500,
    }
  })

  return res.text
}

/**
 * Generate quiz questions
 */
export const generateQuiz = async (text, difficulty = 'medium') => {
  const gemini = getGemini()
  if (!gemini) throw new Error('Gemini not configured')

  const truncated = text.slice(0, 6000)
  const prompt = QUIZ_PROMPT(difficulty)
  
  const res = await gemini.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `${prompt}\n\nSTUDY MATERIAL:\n${truncated}`,
    config: {
      temperature: 0.6,
      maxOutputTokens: 2000,
      responseMimeType: "application/json",
    }
  })

  return JSON.parse(res.text)
}

/**
 * Generate flashcards
 */
export const generateFlashcards = async (text) => {
  const gemini = getGemini()
  if (!gemini) throw new Error('Gemini not configured')

  const truncated = text.slice(0, 6000)
  
  const res = await gemini.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `${FLASHCARD_PROMPT}\n\nSTUDY MATERIAL:\n${truncated}`,
    config: {
      temperature: 0.5,
      maxOutputTokens: 1500,
      responseMimeType: "application/json",
    }
  })

  return JSON.parse(res.text)
}

// Note: getEmbedding moved to embedding.service.js
// Note: ragChat moved to rag.service.js
