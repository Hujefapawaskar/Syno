// Settings of the local web server ("npm run dev"). It behaves like Vercel does.
const fs = require('fs');

module.exports = {
  server: {
    baseDir: 'public',
    serveStaticOptions: { extensions: ['html'] }, // /login opens login.html
  },
  files: 'public', // reload the browser when one of these files changes
  ui: false,
  notify: false,
  callbacks: {
    // Every address that does not exist shows our own 404 page.
    ready(error, browserSync) {
      browserSync.addMiddleware('*', (request, response) => {
        response.writeHead(404, { 'Content-Type': 'text/html' });
        response.end(fs.readFileSync('public/404.html'));
      });
    },
  },
};
