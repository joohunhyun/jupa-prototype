import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite plugin to handle CORS preflight BEFORE proxy processes it
function corsProxyPlugin() {
  return {
    name: 'cors-proxy-plugin',
    configureServer(server) {
      // Add middleware BEFORE the proxy middleware
      // This ensures OPTIONS requests are handled before proxy tries to forward them
      server.middlewares.use((req, res, next) => {
        // Only intercept OPTIONS requests to /api/submit-topic
        if (req.method === 'OPTIONS' && req.url === '/api/submit-topic') {
          res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '86400',
          });
          res.end();
          return; // Stop here, don't pass to next middleware
        }
        next(); // Continue to proxy for POST requests
      });
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), corsProxyPlugin()],
  server: {
    // Proxy API requests to n8n webhook during development
    // This allows the frontend to make requests without CORS issues
    proxy: {
      '/api/submit-topic': {
        target: 'https://wlehd.app.n8n.cloud',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => '/webhook-test/tech-podcast', // Rewrite to the webhook endpoint
        configure: (proxy, _options) => {
          // Add CORS headers to all responses
          proxy.on('proxyRes', (proxyRes, req, res) => {
            proxyRes.headers['Access-Control-Allow-Origin'] = '*';
            proxyRes.headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
            proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type';
          });
          
          // Handle errors
          proxy.on('error', (err, req, res) => {
            console.error('Proxy error:', err);
            if (!res.headersSent) {
              res.writeHead(500, {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
              });
              res.end(JSON.stringify({ error: 'Proxy error' }));
            }
          });
        },
      },
    },
  },
})


