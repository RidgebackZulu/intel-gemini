import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { ThreatItem, UserConfig } from '@/lib/types';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
    try {
        const { threat, config }: { threat: ThreatItem; config: UserConfig } = await request.json();

        if (!threat || !config) {
            return NextResponse.json({ error: 'Missing threat or config' }, { status: 400 });
        }

        const modelName = 'gpt-5.2'; // User requested this specific model name.
        // Fallback logic if 5.2 doesn't exist yet (it likely doesn't in public API).
        // We will try it, catch error, and fallback to gpt-4o.

        let completion;
        try {
            completion = await openai.chat.completions.create({
                model: modelName,
                messages: [
                    {
                        role: "system",
                        content: `You are a Cyber Security Analyst. You will be given a Threat Intelligence item and a list of Enterprise Software used by the organization.
                
                Your Goal:
                1. Analyze if the threat is relevant to the software list.
                2. Classify Relevance: 
                   - "CRITICAL": Exact match (e.g. "Windows 11" vulnerability and user has "Windows 11").
                   - "WARNING": Suspected match or broad category (e.g. "Windows" vuin and user has "Windows 10").
                   - "INFORMATIONAL": No match.
                3. Summarize the threat in 1 sentence for a text message.
                
                Output JSON format:
                {
                  "summary": "...",
                  "classification": "CRITICAL" | "WARNING" | "INFORMATIONAL",
                  "relevance_score": 0-100,
                  "remediation_status": "OPEN",
                  "analysis_note": "..."
                }`
                    },
                    {
                        role: "user",
                        content: `Threat: ${threat.title}\nContent: ${threat.content}\n\nOrganization Software List:\n${config.softwareList}`
                    }
                ],
                response_format: { type: "json_object" }
            });
        } catch (e: any) {
            console.warn(`Model ${modelName} failed, falling back to gpt-4o-mini or gpt-4o. Error: ${e.message}`);
            // Fallback
            completion = await openai.chat.completions.create({
                model: "gpt-4o", // Strong fallback
                messages: [
                    {
                        role: "system",
                        content: `You are a Cyber Security Analyst. Return JSON.
                    Output keys: summary, classification, relevance_score, remediation_status, analysis_note.
                    Classification: CRITICAL, WARNING, INFORMATIONAL.`
                    },
                    {
                        role: "user",
                        content: `Threat: ${threat.title}\nContent: ${threat.content}\n\nSoftware List:\n${config.softwareList}`
                    }
                ],
                response_format: { type: "json_object" }
            });
        }

        const result = completion.choices[0].message.content;
        if (!result) throw new Error("No result from AI");

        const parsed = JSON.parse(result);

        return NextResponse.json(parsed);

    } catch (error) {
        console.error("AI Analysis Error", error);
        return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
    }
}
