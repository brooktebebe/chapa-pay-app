# Chapa Integration Project

This repository contains a full-stack integration for [Chapa](https://chapa.co/), the payment gateway for Ethiopia. It consists of a React (Vite) frontend and an Express backend using the `chapa-nodejs` SDK.

## Project Structure

- `/backend`: Express.js server providing API endpoints to initialize and verify payments, and handle Chapa webhooks.
- `/frontend`: React application (using Vite) presenting a UI for users to select membership plans and pay via Chapa.

## Setup & Running Locally

### 1. Backend

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Copy `.env.example` to `.env` and fill in your Chapa Secret Key.
   ```bash
   cp .env.example .env
   ```
   **Required `.env` Variables:**
   - `PORT`: 3000 (default)
   - `FRONTEND_URL`: http://localhost:5173
   - `CHAPA_PRIVATE_KEY`: Your Chapa Secret Key (starts with `CHASECK_TEST-` for testing or `CHASECK-` for live).

4. Start the backend:
   ```bash
   npm run dev
   ```

### 2. Frontend

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *(Frontend usually runs on `http://localhost:5173`)*

## Configuring Webhooks & Return URLs via Chapa Dashboard

To properly track successful payments locally, you will need to tunnel your local backend using [Ngrok](https://ngrok.com/) so Chapa's servers can reach it.

1. Start an Ngrok tunnel to your backend port:
   ```bash
   ngrok http 3000
   ```
2. Note the Ngrok forwarding URL (e.g., `https://1234-abcd.ngrok-free.app`).
3. Log in to your [Chapa Dashboard](https://dashboard.chapa.co/).
4. Go to **Settings > API & Webhooks** (or Account Settings).
5. Set your **Callback URL** to:
   `https://<your-ngrok-url>/api/chapa/webhook`
6. Set your **Return URL** to:
   `http://localhost:5173/payment/return`

*When moving to production, replace the Ngrok URL and `localhost` with your actual live domain names.*

## API Endpoints Overview

- `GET /api/chapa/plans`: Fetches available plans/memberships.
- `GET /api/chapa/banks`: Fetches a list of supported banks.
- `POST /api/chapa/payments/initialize`: Initiates a transaction. Returns a checkout URL.
- `POST /api/chapa/payments/verify`: Verifies a transaction using the `tx_ref`.
- `POST /api/chapa/webhook`: The callback endpoint where Chapa sends successful transaction events.

## Features

- Dynamic plan selection UI
- Seamless payment initialization and redirection to Chapa Checkout
- Return handling and verification checking with polling
- Fully functional Express controllers managing Chapa interactions
