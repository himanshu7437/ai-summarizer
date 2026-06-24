import * as dotenv from 'dotenv'
dotenv.config({ path: '../.env' })
import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

async function testModels() {
  try {
    const res = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: 'Hello'
    })
    console.log("gemini-1.5-flash working:", res.text)
  } catch (err) {
    console.error("Flash error:", err.message)
  }

  try {
    const res = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: 'Hello'
    })
    console.log("text-embedding-004 working:", res.embeddings[0].values.slice(0, 5))
  } catch (err) {
    console.error("Embed error:", err.message)
  }
}

testModels()
