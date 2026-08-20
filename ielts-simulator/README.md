# IELTS Mock Test Simulator

Upload photos/scans of IELTS question papers and sit them as timed, computer-based mock tests under real exam conditions.

## Features

- **Image → test extraction**: upload photos of an IELTS paper (Listening, Reading, or Writing); a vision AI model (OpenAI `gpt-4o`) extracts passages, instructions, questions, options, and any printed answer key into a structured test.
- **Real exam conditions**: pre-test instructions screen, non-pausable countdown timer (amber at 5 min, red at 1 min), auto-submit when time runs out, split-screen passage/questions layout like the official CBT, question palette with answered/flagged states, flag-for-review, submit confirmation.
- **Question types**: multiple choice, multiple select, True/False/Not Given, Yes/No/Not Given, sentence/summary completion (fill in the blank), short answer, matching (headings/features), and Writing essay tasks with live word count.
- **Scoring & review**: automatic marking against the extracted answer key (lenient matching: case/punctuation-insensitive, letter-or-text for MCQ, `/`-separated alternates), approximate IELTS band conversion for Listening/Reading, per-question review, and attempt history.
- A built-in **sample Reading test** lets you try the simulator without uploading anything.

Tests and attempts are stored in the browser's localStorage — no database needed.

## Setup

```bash
npm install
cp .env.example .env.local   # add your OpenAI API key
npm run dev
```

Open http://localhost:3000.

Without `OPENAI_API_KEY`, everything works except image extraction (the sample test is still available).

## Usage

1. **+ New test from images** → upload page photos in order → choose module (or auto-detect) → **Extract questions**.
2. Review/edit the extracted preview, then **Save test**.
3. **Start test** → read instructions → the timer begins.
4. Submit (or let time expire) → see your score, band estimate, and per-question review.
