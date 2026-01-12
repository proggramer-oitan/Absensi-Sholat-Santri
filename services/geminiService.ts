
import { GoogleGenAI } from "@google/genai";
import { AttendanceRecord } from '../types';

// Use gemini-3-flash-preview for general text tasks.
// Instantiate GoogleGenAI right before making an API call to ensure it always uses the most up-to-date API key.

export async function getSpiritualAdvice(userName: string, stats: any) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Analyze the prayer attendance data for Santri ${userName} at Hidayatullah Islamic Boarding School.
    Stats: Attendance Rate ${stats.percentage}%, Most Missed Prayer: ${stats.mostMissed}.
    Provide a short (2-3 sentences), encouraging, and spiritual piece of advice or Hadith quote in Indonesian language (Bahasa Indonesia) to motivate them for the 5 daily prayers.
    Keep it warm and boarding school appropriate.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    // Use .text property directly
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Tetaplah istiqomah dalam menjaga shalat lima waktu berjamaah.";
  }
}

export async function getAdminReportSummary(records: AttendanceRecord[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Analyze this prayer attendance batch: ${JSON.stringify(records.slice(0, 50))}.
    Summarize the overall discipline level and identify which prayer has the lowest attendance today.
    Return a brief summary for the boarding school administrator in Indonesian.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Use .text property directly
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Laporan harian siap untuk ditinjau.";
  }
}
