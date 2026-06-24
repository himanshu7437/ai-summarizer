import * as dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`)
  const data = await res.json()
  if (data.models) {
    console.log("Models:", data.models.map(m => m.name).join(", "))
  } else {
    console.log("Error:", data)
  }
}

listModels()
