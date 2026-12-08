# Email Template Service

A Node.js and Express API that drafts short customer emails. It returns a subject and plain-text body for you to review and use.

## Run locally

1. Install Node.js 22 or newer. In Windows PowerShell, run `npm.cmd ci`. On macOS or Linux, run `npm ci`.
2. For key-free generation, install and start [Ollama](https://docs.ollama.com/windows), then run `ollama pull qwen2.5:1.5b`. The service connects to Ollama on `127.0.0.1:11434`.
3. In Windows PowerShell, run `npm.cmd start`. On macOS or Linux, run `npm start`. The service listens on `http://127.0.0.1:3000` by default.

For optional settings, copy `.env.example` to `.env`. Set `OLLAMA_MODEL` to use another installed local model or `PORT` to change the service port. Setting `OPENAI_API_KEY` selects OpenAI.

## Generate a template

Open `http://127.0.0.1:3000` to fill out the email form in a browser.

Send a JSON body to `POST /api/email-templates`. All three fields are required strings. The maximum lengths after trimming are 1,000 characters for `purpose`, 120 for `recipient_name`, and 80 for `tone`.

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/api/email-templates `
  -ContentType 'application/json' `
  -Body '{"purpose":"Follow up after a product demo and ask if they have questions","recipient_name":"Priya","tone":"friendly and professional"}'
```

Example response with HTTP 200.

```json
{
  "subject": "Any questions after the demo?",
  "body": "Hi Priya,\n\nThanks for joining the product demo. I wanted to check whether you had any questions or would like to go over anything in more detail. Feel free to reply whenever it suits you.\n\nBest,\n[Sender name]",
  "generation_ms": 814
}
```

Invalid JSON or fields return HTTP 400. An oversized request returns 413 and an unsupported content type returns 415. A model refusal returns 422, a provider failure returns 502, and a provider timeout returns 504. A stopped Ollama server or missing local model returns 503.

## Prompt design and timing

The system message sets the writing task, length, and style. A separate user message supplies the purpose, name, and tone as JSON. The prompt asks for bracketed placeholders when details are missing, so the draft can be completed before sending. A strict schema gives the service two string fields to return as JSON. `OPENAI_MODEL` defaults to `gpt-4o-mini` and can be changed to another Chat Completions model that supports Structured Outputs. [Structured Outputs documentation](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=chat)

Each provider call logs one JSON line to standard output with a UTC timestamp, elapsed milliseconds, and outcome. The timer starts before the provider request and includes reading and validating the response. Log records omit the email contents, submitted fields, and API key.

The controller validates the HTTP request, the service handles prompting and provider calls, and the server loads configuration and starts Express.
