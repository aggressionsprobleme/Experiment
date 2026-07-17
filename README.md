# Amazon Seller Central API

Eine Node.js-API für den Zugriff auf deine Amazon Seller Central Daten wie Umsatz und Kundennachrichten.

## Features

- **Umsatzdaten**: Umsatz, Bestellungen, Verkaufsstatistiken
- **Kundennachrichten**: Nachrichten abrufen, ungelesene Nachrichten, Nachrichten senden
- **OAuth 2.0 Integration**: Sichere Authentifizierung mit Amazon

## Voraussetzungen

- Node.js 16+
- Amazon Seller Central Account
- AWS Access Keys
- OAuth Refresh Token (von Amazon Selling Partner API)

## Installation

1. Abhängigkeiten installieren:
```bash
npm install
```

2. `.env` Datei erstellen (basierend auf `.env.example`):
```bash
cp .env.example .env
```

3. Konfiguriere deine Credentials in `.env`:
```
SELLING_PARTNER_ID=dein-selling-partner-id
AWS_ACCESS_KEY_ID=dein-access-key
AWS_SECRET_ACCESS_KEY=dein-secret-key
AWS_REGION=eu-west-1
REFRESH_TOKEN=dein-refresh-token
CLIENT_ID=dein-client-id
CLIENT_SECRET=dein-client-secret
MARKETPLACE_ID=A1PA6795UKMFR9
PORT=3000
```

## Starten

```bash
npm start
```

Die API läuft dann auf `http://localhost:3000`

## API Endpoints

### Umsatzdaten

#### Umsatz abrufen
```http
GET /api/sales/revenue?startDate=2024-01-01&endDate=2024-12-31
```

#### Bestellungen abrufen
```http
GET /api/sales/orders?startDate=2024-01-01&endDate=2024-12-31&status=Shipped
```

#### Verkaufsstatistik (letzte 30 Tage)
```http
GET /api/sales/summary?days=30
```

Response:
```json
{
  "period": {
    "days": 30,
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-31T00:00:00.000Z"
  },
  "statistics": {
    "totalOrders": 45,
    "totalRevenue": 12500.50,
    "averageOrderValue": 277.79
  }
}
```

### Kundennachrichten

#### Nachrichten abrufen
```http
GET /api/messages?limit=10&offset=0
```

#### Ungelesene Nachrichten
```http
GET /api/messages/unread
```

#### Nachricht senden
```http
POST /api/messages/buyer-id
Content-Type: application/json

{
  "subject": "Betreff",
  "body": "Nachrichtentext"
}
```

## Umgebungsvariablen

| Variable | Beschreibung |
|----------|-------------|
| `SELLING_PARTNER_ID` | Deine Seller-ID |
| `AWS_ACCESS_KEY_ID` | AWS Access Key |
| `AWS_SECRET_ACCESS_KEY` | AWS Secret Key |
| `AWS_REGION` | AWS Region (z.B. eu-west-1) |
| `REFRESH_TOKEN` | OAuth Refresh Token |
| `CLIENT_ID` | OAuth Client ID |
| `CLIENT_SECRET` | OAuth Client Secret |
| `MARKETPLACE_ID` | Amazon Marketplace ID |
| `PORT` | Server Port (default: 3000) |
| `NODE_ENV` | Umgebung (development/production) |

## Amazon Selling Partner API Setup

1. Gehe zu https://developer.amazon.com
2. Registriere deine App
3. Erhalte OAuth Credentials (Client ID, Client Secret)
4. Autorisiere die App in Seller Central
5. Erhalte einen Refresh Token
6. Speichere alle Credentials in der `.env` Datei

## Fehlerbehandlung

Die API gibt standardisierte Fehler zurück:

```json
{
  "error": "Fehlerbeschreibung"
}
```

## Lizenz

MIT
