import { callApi } from './api';

export const getChatResponse = async (userMessage) => {
  const response = await callApi('POST', '/api/ai/analyze', { 
    prompt: `Act as a helpful cybersecurity assistant. ${userMessage}` 
  });

  if (response.success) {
    try {
      // Navigate Gemini response
      return response.data.candidates[0].content.parts[0].text;
    } catch (e) {
      return typeof response.data === 'string' ? response.data : "I processed that, but the format was strange.";
    }
  }
  return "Error: Could not connect to AI service.";
};

export const generatePatchingScript = async ({ cve, asset, manual } = {}) => {
  let prompt = "Generate a bash remediation script for: ";
  if (manual) prompt += manual;
  else if (cve) prompt += cve.id;

  const response = await callApi('POST', '/api/ai/analyze', { prompt });
  if (response.success) {
    try {
      let text = response.data.candidates[0].content.parts[0].text;
      return text.replace(/```bash|```/g, '').trim();
    } catch (e) {
      return "# Manual check required\nsudo apt update";
    }
  }
  return "# AI Offline - Please check manually";
};