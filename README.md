# Know Your Expense MVP

A receipt parsing system with a Node.js (NestJS) backend and Flutter frontend.
Runs locally using Docker for the backend and MongoDB, and Flutter for the UI.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (must be running)
- [Node.js](https://nodejs.org/) (v16+)
- [Flutter SDK](https://flutter.dev/docs/get-started/install)
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) (Installed locally if running backend outside Docker, but included in Docker image)

## Project Structure

- `backend/`: NestJS application (API + OCR processing)
- `mobile/`: Flutter mobile application
- `docker-compose.yml`: Services definition (MongoDB, Backend)
- `storage/`: Local persistence for receipt images

## Quick Start (Backend)

1. **Create Environment File**:
   Copy `.env.example` to `.env` in the root directory.
   ```bash
   cp .env.example .env
   ```
   (On Windows: `copy .env.example .env`)

2. **Start Services**:
   ```bash
   docker-compose up --build
   ```
   The backend will be available at `http://localhost:3000`.
   MongoDB will be available at `mongodb://localhost:27017`.

## Mobile App Setup

1. **Navigate to mobile directory**:
   ```bash
   cd mobile
   ```

2. **Install Dependencies**:
   ```bash
   flutter pub get
   ```
   *Note: If you have issues, try running `flutter create .` to regenerate platform files.*

3. **Run App**:
   ```bash
   flutter run
   ```

## Key Features

- **Upload**: Upload images or PDFs directly.
- **OCR**: Runs local Tesseract OCR to extract text.
- **Parsing**: Extracts Date, Total, Products.
- **Manual Edit**: correct parsed data before saving.
- **Offline Mode**: Local queuing (Flutter).

## API Documentation

- `POST /api/v1/receipts/upload`: Upload receipt
- `GET /api/v1/receipts/{id}`: Get parsed details
- `POST /api/v1/receipts/{id}/save`: Save corrections

## Testing

For backend unit tests:
```bash
cd backend
npm test
```

## Storage Adapter

By default, files are stored in `./storage/receipts`.
To enable S3 (Stub/Mock), set `STORAGE_MODE=s3` in `.env`.
