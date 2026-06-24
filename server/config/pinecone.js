import { Pinecone } from '@pinecone-database/pinecone'

let pineconeClient = null

export const getPinecone = () => {
  if (!process.env.PINECONE_API_KEY) return null
  if (!pineconeClient) {
    pineconeClient = new Pinecone({ apiKey: process.env.PINECONE_API_KEY })
    console.log('[Pinecone] Client initialized')
  }
  return pineconeClient
}

export const getPineconeIndex = () => {
  const pc = getPinecone()
  if (!pc) return null
  return pc.index(process.env.PINECONE_INDEX_NAME || 'ai-study-buddy')
}

export default getPinecone
