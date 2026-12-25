/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // 新设计 token（与 style.css 的 CSS 变量同源）
        brand: { DEFAULT: '#0A84FF', ink: '#0070E0', soft: 'rgba(10,132,255,0.12)' },
        dark: {
          bg: '#0A0A0B',
          card: '#151518',
          surface: '#1B1B1F',
          gray: '#28282D',
          line: '#2A2A2E',
          text: '#F2F2F5',
          secondary: '#A0A0A8',
          tertiary: '#75757D'
        },
        // 兼容旧类名
        'ios-blue': '#0A84FF',
        'ios-gray': '#8E8E93',
        'ios-light-gray': '#F4F5F7',
        'ios-dark-gray': '#141416',
        'ios-green': '#34C759',
        'ios-red': '#FF3B30'
      },
      borderRadius: {
        ios: '18px',
        ctl: '12px'
      },
      maxWidth: {
        page: '1120px'
      },
      spacing: {
        rail: '232px',
        bar: '64px',
        nav: '60px'
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Text',
          'PingFang SC',
          'Segoe UI',
          'Microsoft YaHei',
          'Roboto',
          'sans-serif'
        ]
      }
    }
  },
  plugins: []
}
