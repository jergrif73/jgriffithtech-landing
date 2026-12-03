// Tailwind's "blue" is remapped to the JGriffith Tech gold so the app's
// existing blue-* classes pick up the site brand without touching every line.
// 600 and darker stay dark enough for white text.
module.exports = {
  content: [__dirname + '/src/app.jsx'],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#FBF6E4', 100: '#F6EBC2', 200: '#EEDB8F', 300: '#E5C95A', 400: '#DDB93A',
          500: '#D4A926', 600: '#7A5C04', 700: '#6E5304', 800: '#574103', 900: '#3D2E02', 950: '#2A1F01'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      }
    }
  }
};
