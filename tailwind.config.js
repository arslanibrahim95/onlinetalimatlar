/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: '#334155',
            h1: {
              color: '#0f172a',
              fontWeight: '700',
            },
            h2: {
              color: '#0f172a',
              fontWeight: '600',
              marginTop: '2em',
              marginBottom: '1em',
            },
            h3: {
              color: '#1e293b',
              fontWeight: '600',
              marginTop: '1.5em',
              marginBottom: '0.75em',
            },
            h4: {
              color: '#1e293b',
              fontWeight: '500',
              marginTop: '1em',
              marginBottom: '0.5em',
            },
            p: {
              marginTop: '0.75em',
              marginBottom: '0.75em',
              lineHeight: '1.75',
            },
            ul: {
              marginTop: '0.75em',
              marginBottom: '0.75em',
            },
            ol: {
              marginTop: '0.75em',
              marginBottom: '0.75em',
            },
            li: {
              marginTop: '0.25em',
              marginBottom: '0.25em',
              lineHeight: '1.75',
            },
            table: {
              fontSize: '0.875em',
              lineHeight: '1.5',
            },
            'thead th': {
              color: '#0f172a',
              fontWeight: '600',
            },
            'tbody tr': {
              borderBottomColor: '#e2e8f0',
            },
            '.warning': {
              backgroundColor: '#fef3c7',
              borderLeftColor: '#f59e0b',
              borderLeftWidth: '4px',
              padding: '1em',
              marginTop: '1em',
              marginBottom: '1em',
              borderRadius: '0.375rem',
            },
            '.info': {
              backgroundColor: '#dbeafe',
              borderLeftColor: '#3b82f6',
              borderLeftWidth: '4px',
              padding: '1em',
              marginTop: '1em',
              marginBottom: '1em',
              borderRadius: '0.375rem',
            },
          },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}