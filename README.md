# 테크 팟캐스트 주제 입력

A beautiful, accessible single-page web application that allows users to submit tech podcast topics via an n8n webhook.

## Features

- 🎨 Beautiful, modern UI with gradient backgrounds
- 📱 Fully responsive and mobile-friendly
- ♿ Accessible with proper ARIA labels and keyboard navigation
- ⚡ Built with React + Vite for fast development and deployment
- 🔔 Real-time feedback with loading, success, and error states

## Local Development

### Prerequisites

- Node.js 18+ and npm

### Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the local URL (usually `http://localhost:5173`)

### Build

To create a production build:
```bash
npm run build
```

The built files will be in the `dist` directory.

## Deployment on Vercel

### Option 1: Deploy via Vercel CLI

1. Install Vercel CLI globally:
```bash
npm i -g vercel
```

2. In the project directory, run:
```bash
vercel
```

3. Follow the prompts to deploy.

### Option 2: Deploy via GitHub

1. Push your code to a GitHub repository.

2. Go to [vercel.com](https://vercel.com) and sign in.

3. Click "Add New Project" and import your repository.

4. Vercel will automatically detect the Vite configuration. The build settings should be:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. Click "Deploy" - Vercel will automatically deploy your app!

## How It Works

### Webhook Integration

- **Development**: The frontend sends POST requests to `/api/submit-topic`, which is proxied by Vite to the n8n webhook (handles CORS automatically)
- **Production**: The frontend sends POST requests to `/api/submit-topic`, which is handled by a Vercel serverless function that proxies to the n8n webhook
- **Final Endpoint**: `https://wlehd.app.n8n.cloud/webhook-test/tech-podcast`
- **Request Format**: 
  ```json
  {
    "topic": "<사용자가 입력한 주제>"
  }
  ```
- **Content-Type**: `application/json`

The user's input (주제) is captured from the form input field and sent as the `topic` field in the JSON request body.

### CORS Handling

This app uses a proxy approach to handle CORS issues:
- **Local Development**: Vite's proxy configuration forwards `/api/submit-topic` requests to the n8n webhook and handles CORS preflight
- **Production**: A Vercel serverless function (`api/submit-topic.js`) handles CORS and proxies requests to the n8n webhook

This ensures the frontend can communicate with the n8n webhook without CORS errors.

### User Flow

1. User enters a tech topic (주제) in the input field
2. User clicks "주제 보내기" or presses Enter
3. Form sends a POST request to the n8n webhook
4. Loading state is displayed ("전송 중...")
5. On success: Success message appears and input is cleared
6. On error: Error message is displayed

## Accessibility Features

- Proper `<label>` elements associated with inputs
- ARIA live regions for status messages (`aria-live="polite"`)
- Keyboard navigation support (Enter to submit)
- Screen reader friendly with descriptive text
- High contrast mode support
- Reduced motion support for users who prefer it

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **CSS3** - Styling with modern features (gradients, animations, flexbox)

## License

MIT


