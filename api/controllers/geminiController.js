
const { GoogleGenAI } = require("@google/genai");
const { promptTemplates } = require("../utils/promptTemplate");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

exports.generateContent = async (req, res) => {
  const { role, useCase, customInput, prompt: directPrompt } = req.body;

  try {
    let finalPrompt = "";

    if (directPrompt) {
      finalPrompt = directPrompt;
    } else {
      if (!role || !useCase || !customInput) {
        return res.status(400).json({ error: "role, useCase, and customInput OR prompt are required" });
      }
      const roleTemplates = promptTemplates[role];
      if (!roleTemplates || !roleTemplates[useCase]) {
        return res.status(400).json({ error: "Invalid role or use case" });
      }
      finalPrompt = roleTemplates[useCase](customInput);
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: finalPrompt }] }],
    });

    // const output = response.text;
    res.status(200).json({ response: response.text });

  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to generate content" });
  }
};
