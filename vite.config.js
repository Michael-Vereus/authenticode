import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Ganti '/authenticode/' sesuai nama repositori GitHub Anda.
export default defineConfig({ plugins: [react()], base: '/authenticode/' })
