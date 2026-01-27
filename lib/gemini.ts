'use client'

import { useApiKey } from './api-keys'

export async function generateImageWithGemini(prompt: string): Promise<string | null> {
  try {
    const imageUrl = await useApiKey('gemini', async (apiKey) => {
      // Gemini Image Generation API endpoint
      // Note: Adjust this based on the actual Gemini API endpoint for image generation
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:generateImage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          prompt,
          number_of_images: 1,
        }),
      })

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('API key недействителен')
        }
        throw new Error(`Ошибка API: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      
      // Adjust based on actual API response structure
      if (data.generatedImages && data.generatedImages.length > 0) {
        const imageUrl = data.generatedImages[0].imageBase64
        // Upload to Supabase Storage or return base64 data URL
        // For now, return as data URL (you may want to upload to Supabase)
        return `data:image/png;base64,${imageUrl}`
      }

      throw new Error('Изображение не было сгенерировано')
    })

    return imageUrl
  } catch (error: any) {
    throw new Error(error.message || 'Ошибка генерации изображения')
  }
}

// Alternative: Upload generated image to Supabase Storage
export async function generateAndUploadImage(prompt: string): Promise<string> {
  const imageDataUrl = await generateImageWithGemini(prompt)
  
  if (!imageDataUrl) {
    throw new Error('Не удалось сгенерировать изображение')
  }

  // Convert data URL to blob
  const response = await fetch(imageDataUrl)
  const blob = await response.blob()
  
  // Upload to Supabase Storage
  // This requires authentication - you'll need to pass the session
  // For now, return the data URL (client can upload separately)
  return imageDataUrl
}
