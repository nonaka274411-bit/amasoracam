
import { GoogleGenAI } from "@google/genai";

const REFERENCE_SCENE_DESCRIPTION = `
A magnificent scene in Japan featuring a large red Torii gate. 
In the background, Mount Fuji is perfectly visible with a snow-capped peak under a clear blue sky. 
The ground is grey gravel. 
A Japanese national flag (Hinomaru) is visible on a pole to the right. 
A stone monument is also visible.
The person is standing confidently, looking towards the camera.
`;

export async function processImageSwap(userImageBase64: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Clean base64 string
  const base64Data = userImageBase64.split(',')[1] || userImageBase64;

  const prompt = `
    Using the person in the provided image, generate a new photo where they are placed exactly in the following scene:
    ${REFERENCE_SCENE_DESCRIPTION}
    
    The person should be the main subject. They should be wearing:
    - A dark navy blue textured sweater
    - High-waisted blue skinny jeans
    - Black lace-up leather boots (Dr. Martens style)
    
    The person's facial features must be based on the person in the attached image. 
    Maintain the low-angle perspective, the vibrant blue sky, and the cinematic lighting of the reference description.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error('No image was generated in the response.');
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}
