import { GoogleGenAI } from '@google/genai'

let client = null

export const getGemini = () => {
  if (!process.env.GEMINI_API_KEY) return null
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    console.log('[Gemini] Client initialized')
  }
  return client
}

export default getGemini
