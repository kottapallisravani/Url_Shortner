import { readFile } from 'fs/promises';
import http from 'http';
import crypto from 'crypto';
const urlDatabase = {};
const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/') {
        try {
            const data = await readFile('index.html', 'utf-8');
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        } catch (err) {
            console.error(err);
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Internal Server Error');
        }
    }

    // Handle URL shortening
    else if (req.method === 'POST' && req.url === '/shorten') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { url, shortcode } = JSON.parse(body);

                if (!url) {
                    res.writeHead(400, { 'Content-Type': 'text/plain' });
                    res.end('URL is required');
                    return;
                }

                // Generate shortcode if not provided
                const code = shortcode || crypto.randomBytes(3).toString('hex');
                // Save in memory
                urlDatabase[code] = url;

                console.log(`Original URL: ${url}, Shortcode: ${code}`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ shortUrl: `http://localhost:3000/${code}` }));

            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end('Invalid JSON');
            }
        });
    }

    // Redirect shortened URLs
    else if (req.method === 'GET') {
        const code = req.url.slice(1); // remove leading "/"
        const originalUrl = urlDatabase[code];

        if (originalUrl) {
            res.writeHead(302, { 'Location': originalUrl });
            res.end();
        } else {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Short URL not found');
        }
    }

});

server.listen(3000, () => console.log('Server running at http://localhost:3000'));
