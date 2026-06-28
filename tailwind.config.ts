import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))',
  				active: 'hsl(var(--primary-active))',
  				neutral: 'hsl(var(--primary-neutral))',
  				pale: 'hsl(var(--primary-pale))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))',
  				orange: 'hsl(var(--accent-orange))',
  				cyan: 'hsl(var(--accent-cyan))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			success: {
  				DEFAULT: 'hsl(var(--success))',
  				foreground: 'hsl(var(--success-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			canvas: {
  				DEFAULT: 'hsl(var(--canvas))',
  				soft: 'hsl(var(--canvas-soft))'
  			},
  			ink: {
  				DEFAULT: 'hsl(var(--ink))',
  				deep: 'hsl(var(--ink-deep))'
  			},
  			body: 'hsl(var(--body))',
  			positive: {
  				DEFAULT: 'hsl(var(--positive))',
  				deep: 'hsl(var(--positive-deep))'
  			},
  			warning: {
  				DEFAULT: 'hsl(var(--warning))',
  				deep: 'hsl(var(--warning-deep))',
  				content: 'hsl(var(--warning-content))'
  			},
  			negative: {
  				DEFAULT: 'hsl(var(--negative))',
  				deep: 'hsl(var(--negative-deep))',
  				darkest: 'hsl(var(--negative-darkest))',
  				bg: 'hsl(var(--negative-bg))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
  			none: '0px',
  			xl: '24px',
  			pill: '9999px',
  			full: '9999px'
  		},
  		spacing: {
  			xxs: '2px',
  			xs: '4px',
  			sm: '8px',
  			md: '12px',
  			lg: '16px',
  			xl: '24px',
  			'2xl': '32px',
  			'3xl': '48px'
  		},
  		fontSize: {
  			'display-mega': ['126px', { lineHeight: '107.1px', letterSpacing: '0px', fontWeight: '900' }],
  			'display-xxl': ['96px', { lineHeight: '81.6px', letterSpacing: '0px', fontWeight: '900' }],
  			'display-xl': ['64px', { lineHeight: '54.4px', letterSpacing: '0px', fontWeight: '900' }],
  			'display-lg': ['47px', { lineHeight: '70.5px', letterSpacing: '-0.108px', fontWeight: '400' }],
  			'display-md': ['40px', { lineHeight: '34px', letterSpacing: '0px', fontWeight: '900' }],
  			'display-sm': ['32px', { lineHeight: '38.4px', letterSpacing: '-0.96px', fontWeight: '600' }],
  			'display-xs': ['24px', { lineHeight: '31.2px', letterSpacing: '-0.48px', fontWeight: '600' }],
  			'body-lg': ['20px', { lineHeight: '30px', letterSpacing: '0px', fontWeight: '400' }],
  			'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
  			'body-md-strong': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
  			'body-sm': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
  			'body-sm-strong': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '600' }],
  			'caption': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '400' }],
  			'button-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }]
  		},
  		fontFamily: {
  			sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
  			mono: ['var(--font-geist-mono)', 'monospace']
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
