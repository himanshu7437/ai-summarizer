import * as dotenv from 'dotenv'
dotenv.config({ path: '../.env' })
import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

async function testEmbedding() {
  try {
    const res = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: 'Hello world',
      config: {
        outputDimensionality: 768
      }
    })
    const dims = res.embeddings[0].values.length
    console.log("gemini-embedding-2 dims with config:", dims)
  } catch (err) {
    console.error("Embed error:", err.message)
  }
}

testEmbedding()
