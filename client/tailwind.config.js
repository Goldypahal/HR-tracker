/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#F97316', // Orange 500
                secondary: '#0F172A', // Slate 900
                accent: '#FB923C', // Orange 400
                danger: '#ef4444',
                success: '#22c55e',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
