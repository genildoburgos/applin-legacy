import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}', // Inclui todos os arquivos dentro de /src
  ],
  theme: {
    extend: {
        screens: {
            hd: '1366px', // Agora você pode usar `hd:` nas classes Tailwind
          },
        keyframes: {
          'fade-in': {
            '0%': { opacity: '0' },
            '100%': { opacity: '1' },
          },
          'zoom-in': {
            '0%': { transform: 'scale(0.95)' },
            '100%': { transform: 'scale(1)' },
          },
        },
        animation: {
          'in': 'fade-in 0.2s ease-out',
        },
    }, // Aqui você pode personalizar temas (cores, fontes, etc.)
  },
  plugins: [], // Você pode adicionar plugins como @tailwindcss/forms aqui
}

export default config
