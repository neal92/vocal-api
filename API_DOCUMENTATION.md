# 📡 API Documentation

## Base URL
```
http://localhost:3000
```

---

## Health Check

### GET /health
Vérifie que le serveur fonctionne

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-04-22T10:30:00.000Z",
  "environment": "development"
}
```

---

## Translation Endpoints

### POST /api/translate-audio
Traduit un fichier audio (STT → Traduction → TTS) et sauvegarde

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `audio` (File, required) - Fichier audio/vidéo (.mp3, .wav, .ogg, .aac, .mp4, .webm) - WebM pour enregistrement navigateur
  - `targetLanguage` (String, optional) - Code langue cible (défaut: FR)

**Response (200):**
```json
{
  "originalText": "Hello, how are you?",
  "translatedText": "Bonjour, comment allez-vous?",
  "audioUrl": "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0VAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//NQZAAAAP1BTVUQAAAAASUVORK5CYII="
}
```

**Error (400):**
```json
{
  "success": false,
  "message": "No audio file provided",
  "statusCode": 400,
  "timestamp": "2026-04-22T10:30:00.000Z"
}
```

---

### GET /api/translations
Récupère l'historique des traductions (paginé)

**Query Parameters:**
- `limit` (number, optional, défaut: 10, max: 100)
- `offset` (number, optional, défaut: 0)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clu4j5k2v0000qz0q1j5k2v01",
      "audioFileName": "recording.mp4",
      "audioFileSize": 125000,
      "sourceLanguage": "EN",
      "targetLanguage": "FR",
      "originalText": "Hello world",
      "translatedText": "Bonjour le monde",
      "audioBase64": "SUQzBAAAAAAAI1RTU0U...",
      "processingTime": 4523,
      "createdAt": "2026-04-22T10:25:00.000Z"
    }
  ],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "count": 1
  }
}
```

---

### GET /api/translations/:id
Récupère une traduction spécifique

**Path Parameters:**
- `id` (string, required) - UUID de la traduction

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clu4j5k2v0000qz0q1j5k2v01",
    "audioFileName": "recording.mp4",
    "audioFileSize": 125000,
    "sourceLanguage": "EN",
    "targetLanguage": "FR",
    "originalText": "Hello world",
    "translatedText": "Bonjour le monde",
    "audioBase64": "SUQzBAAAAAAAI1RTU0U...",
    "processingTime": 4523,
    "createdAt": "2026-04-22T10:25:00.000Z"
  }
}
```

---

### DELETE /api/translations/:id
Supprime une traduction

**Path Parameters:**
- `id` (string, required) - UUID de la traduction

**Response (200):**
```json
{
  "success": true,
  "message": "Translation deleted successfully"
}
```

---

### GET /api/stats
Récupère les statistiques des traductions

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalTranslations": 42,
    "totalAudioSize": 5240000,
    "averageProcessingTime": 4500.5
  }
}
```

---

## Error Codes

| Code | Signification | Cause |
|------|---------------|-------|
| **200** | OK | Requête réussie |
| **400** | Bad Request | Fichier invalide, paramètre manquant |
| **401** | Unauthorized | Clé API manquante ou invalide |
| **404** | Not Found | Ressource non trouvée |
| **500** | Internal Server Error | Erreur serveur interne |
| **502** | Bad Gateway | Erreur API externe (OpenAI, DeepL, ElevenLabs) |

---

## Validation des fichiers audio

| Propriété | Valeur |
|-----------|--------|
| **Types** | audio/mpeg, audio/wav, audio/ogg, audio/aac, video/mp4, audio/webm, video/webm |
| **Taille max** | 10 MB |
| **Extensions** | .mp3, .wav, .ogg, .aac, .mp4, .webm |
| **Note** | WebM est le format natif de MediaRecorder (enregistrement navigateur) |

---

## Langues supportées

| Code | Langue |
|------|--------|
| EN | English |
| FR | Français |
| DE | Deutsch |
| ES | Español |
| IT | Italiano |
| PT | Português |
| NL | Nederlands |
| PL | Polski |
| RU | Русский |
| ZH | 中文 |
| JA | 日本語 |
| KO | 한국어 |

---

## Exemples avec cURL

### Traduire un fichier audio/vidéo
```bash
curl -X POST http://locwebm" \
  -F "targetLanguage=FR"
```

### Traduire un MP4
```bash
curl -X POST http://localhost:3000/api/translate-audio \
  -F "audio=@video.alhost:3000/api/translate-audio \
  -F "audio=@recording.mp4" \
  -F "targetLanguage=FR"
```

### Récupérer l'historique
```bash
curl "http://localhost:3000/api/translations?limit=10&offset=0"
```

### Obtenir une traduction
```bash
curl http://localhost:3000/api/translations/clu4j5k2v0000qz0q1j5k2v01
```

### Supprimer une traduction
```bash
curl -X DELETE http://localhost:3000/api/translations/clu4j5k2v0000qz0q1j5k2v01
```

### Obtenir les statistiques
```bash
curl http://localhost:3000/api/stats
```

### Vérifier la santé du serveur
```bash
curl http://localhost:3000/health
```
