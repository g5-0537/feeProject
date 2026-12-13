import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],

    // Allow an explicit host base; retain GitHub Pages locally when unset.
    base: process.env.VITE_BASE_PATH || (process.env.VERCEL ? '/' : '/feeProject/'),

    server: {
        host: '127.0.0.1'
    }
});
