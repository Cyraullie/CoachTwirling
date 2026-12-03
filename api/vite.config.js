import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        laravel({
            input: ["resources/css/app.css", "resources/js/app.jsx"],
            refresh: true,
        }),
        react(),
        tailwindcss(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.png"],
            manifest: {
                name: "CoachTwirling",
                short_name: "CoachTwirling",
                id: "/",
                description: "Application de gestion et de suivi du twirling",
                theme_color: "#ffffff",
                background_color: "#ffffff",
                display: "standalone",
                start_url: "/",
                scope: "/",
                icons: [
                    {
                        src: "/icon-192.png",
                        sizes: "192x192",
                        type: "image/png",
                    },
                    {
                        src: "/icon-512.png",
                        sizes: "512x512",
                        type: "image/png",
                    },
                    {
                        src: "/icon-maskable-512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
                screenshots: [
                    {
                        src: "/screenshots/desktop.png",
                        sizes: "1280x720",
                        type: "image/png",
                        form_factor: "wide",
                        label: "CoachTwirling sur ordinateur",
                    },
                    {
                        src: "/screenshots/mobile.png",
                        sizes: "390x844",
                        type: "image/png",
                        label: "CoachTwirling sur mobile",
                    },
                ],
            },
            workbox: {
                navigateFallback: null,
                globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
                runtimeCaching: [],
            },
        }),
    ],
});
