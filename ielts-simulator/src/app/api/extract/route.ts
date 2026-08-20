import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const maxDuration = 120;

const SYSTEM_PROMPT = `You are an expert at reading photographs/scans of IELTS test papers and converting them into structured JSON.

Extract EVERYTHING visible in the images: passages, instructions, question numbers, question text, options, and (if printed) answer keys. Preserve original wording exactly, including blanks shown as gaps (represent each gap/blank in question text as "________").

Return ONLY a JSON object with this exact shape:
{
  "title": string,               // a short descriptive title for the test
  "module": "listening" | "reading" | "writing",
  "sections": [
    {
      "title": string,           // e.g. "Reading Passage 1", "Part 2", "Writing Task 1"
      "passage": string | null,  // full passage text for reading; task prompt for writing; null for listening unless a transcript is shown
      "groups": [
        {
          "heading": string | null,        // e.g. "Questions 1-7"
          "instructions": string | null,   // the instruction line(s) for this group
          "type": "multiple_choice" | "multiple_select" | "true_false_not_given" | "yes_no_not_given" | "fill_blank" | "short_answer" | "matching" | "essay",
          "sharedOptions": string[] | null, // for matching groups: the shared list (headings, names, etc.), each prefixed with its letter like "A. ..."
          "questions": [
            {
              "number": number,
              "text": string,
              "options": string[] | null,   // for MCQ: each option prefixed with letter "A. ..."
              "answer": string | null,      // ONLY if an answer key is visible in the images, else null
              "wordLimit": number | null    // e.g. instructions say "NO MORE THAN TWO WORDS" => 2
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- Question numbers must be globally unique across the whole test and in ascending order.
- For fill_blank questions embedded in a summary/notes/table, split them so each blank is its own question, with enough surrounding text for context.
- For true/false/not given, do not add options (the UI provides them).
- For writing tasks, use type "essay" with a single question whose text is the task prompt.
- If the module is ambiguous, infer from content (passages => reading; conversation/lecture context => listening; task prompts => writing).
- Do not invent questions or answers that are not visible.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured on the server. Add it to .env.local and restart." },
      { status: 500 }
    );
  }

  const form = await req.formData();
  const files = form.getAll("images").filter((f): f is File => f instanceof File);
  const moduleHint = (form.get("module") as string) || "auto";

  if (files.length === 0) {
    return NextResponse.json({ error: "No images uploaded." }, { status: 400 });
  }

  const imageParts = await Promise.all(
    files.map(async (file) => {
      const buf = Buffer.from(await file.arrayBuffer());
      const mime = file.type || "image/png";
      return {
        type: "image_url" as const,
        image_url: { url: `data:${mime};base64,${buf.toString("base64")}`, detail: "high" as const },
      };
    })
  );

  const userText =
    moduleHint === "auto"
      ? "Extract the IELTS test from these images."
      : `Extract the IELTS test from these images. The module is: ${moduleHint}.`;

  const client = new OpenAI({ apiKey });
  try {
    const completion = await client.chat.completions.create({
      model: process.env.EXTRACTION_MODEL || "gpt-4o",
      response_format: { type: "json_object" },
      max_tokens: 8192,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: [{ type: "text", text: userText }, ...imageParts] },
      ],
    });
    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "The model returned an empty response." }, { status: 502 });
    }
    const parsed = JSON.parse(content);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Extraction failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
