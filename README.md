# Vocal.io - Real-Time Voice Translation API

A production-ready Node.js/TypeScript backend for real-time voice call translation.

## Features

- 🎤 Speech-to-Text (STT) via Whisper API
- 🌐 Text Translation via DeepL API
- 🔊 Text-to-Speech (TTS) via ElevenLabs
- 📁 Audio file upload and processing
- 🏗️ Clean MVC architecture
- 🛡️ Error handling and validation
- 📊 Structured logging

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **File Upload**: Multer
- **HTTP Client**: Axios
- **Environment Variables**: dotenv

## Project Structure

```
src/
├── config/         # Configuration management
├── controllers/    # Request handlers
├── services/       # Business logic
├── routes/         # API routes
├── middlewares/    # Express middlewares
├── utils/          # Utilities (logging, etc.)
├── app.ts          # Express app setup
└── server.ts       # Server entry point
```

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create `.env` from `.env.example`:
```bash
cp .env.example .env
```

4. Fill in your API keys:
   - OpenAI API key (for Whisper)
   - DeepL API key
   - ElevenLabs API key

## Development

Start the development server:
```bash
npm run dev
```

The server will run on `http://localhost:3000`

## Build

Compile TypeScript to JavaScript:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

## API Endpoints

### POST /api/translate-audio

Translate audio file in real-time.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `audio` (file): Audio/Video file (.mp3, .wav, .ogg, .aac, .mp4, .webm)
  - `targetLanguage` (optional): Target language code (default: FR)

**Response:**
```json
{
  "originalText": "Hello, how are you?",
  "translatedText": "Bonjour, comment allez-vous?",
  "audioUrl": "data:audio/mpeg;base64,..."
}
```

**Error Responses:**
- 400: Bad Request (invalid file, missing API keys)
- 500: Internal Server Error

## Logging

Logs are written to console with structured format and timestamps.

## Error Handling

Global error handler catches and formats all errors with appropriate HTTP status codes.

## License

MIT
