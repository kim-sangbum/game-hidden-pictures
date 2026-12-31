/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 휴대폰을 가로로 돌린 것처럼 높이가 낮은 화면. short:hidden 처럼 쓴다
      screens: {
        short: { raw: '(max-height: 520px)' },
        // 휴대폰 세로에서 주소창 때문에 높이가 모자란 화면. low:hidden 처럼 쓴다
        low: { raw: '(max-width: 639px) and (max-height: 760px)' },
      },
      fontFamily: {
        kids: ['"Gamja Flower"', '"Gaegu"', 'sans-serif'],
      },
      animation: {
        'bounce-short': 'bounce 0.6s ease-in-out 2',
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'wiggle': 'wiggle 0.3s ease-in-out infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        }
      }
    },
  },
  plugins: [],
}
