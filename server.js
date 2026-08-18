// server.js - Node.js Backend Server for Appointment Calendar App

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;

// API Configuration Parameters
const API_BASE_URL = process.env.BACKEND_BASE_URL || 'http://localhost:8800/auth/api';
const CLIENT_ID = 'f6ac7724-4634-48bf-a5bb-7acb5902c09e';
const USER_ID = 'f78cb891-1ba0-4f54-9e94-d0e428d65073';

const GET_APPOINTMENT_PATH = `/appointment/client/${CLIENT_ID}/user?user_id=${USER_ID}&page=1&limit=100`;
const CREATE_APPOINTMENT_PATH = `/appointment/client/${CLIENT_ID}/create`;

const GET_API_URL = `${API_BASE_URL}${GET_APPOINTMENT_PATH}`;
const CREATE_API_URL = `${API_BASE_URL}${CREATE_APPOINTMENT_PATH}`;

const BEARER_TOKEN = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiZjc4Y2I4OTEtMWJhMC00ZjU0LTllOTQtZDBlNDI4ZDY1MDczIiwidXNlcl90eXBlIjoiU3VwZXIgQWRtaW4iLCJjbGllbnRzIjp7fSwidG9rZW5fdmVyc2lvbiI6OSwiaWF0IjoxNzg2OTYzNDU2LCJleHAiOjE3ODczOTU0NTZ9.5s3tb0Ax0VJwJsKuw8tqWM_gF1Quq9Z98H1LiAkwetE';

// Helper to serve static files
function serveStaticFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 File Not Found');
        } else {
            res.writeHead(200, { 
                'Content-Type': contentType,
                'Cache-Control': 'no-cache'
            });
            res.end(content);
        }
    });
}

// Function to fetch GET appointments from external API with fallback
function fetchAppointmentsFromApi(callback) {
    let hasResponded = false;
    const respondOnce = (err, data) => {
        if (hasResponded) return;
        hasResponded = true;
        callback(err, data);
    };

    const urlObj = new URL(GET_API_URL);
    const client = GET_API_URL.startsWith('https') ? https : http;

    const options = {
        hostname: urlObj.hostname,
        port: urlObj.port || (GET_API_URL.startsWith('https') ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        headers: {
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'en-GB,en-US;q=0.9,en;q=0.8,mr;q=0.7',
            'Authorization': BEARER_TOKEN,
            'Connection': 'keep-alive',
            'Origin': 'https://dev.boardview.me',
            'Referer': 'https://dev.boardview.me/',
            'Sec-Fetch-Dest': 'empty',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Site': 'cross-site',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36',
            'sec-ch-ua': '"Not=A?Brand";v="99", "Google Chrome";v="151", "Chromium";v="151"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"Windows"'
        },
        rejectUnauthorized: false
    };

    const req = client.request(options, (apiRes) => {
        let body = '';
        apiRes.on('data', chunk => body += chunk);
        apiRes.on('end', () => {
            if (apiRes.statusCode >= 200 && apiRes.statusCode < 300) {
                try {
                    const parsed = JSON.parse(body);
                    const appointmentsList = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.data) ? parsed.data : null);
                    if (appointmentsList && appointmentsList.length > 0) {
                        console.log(`Successfully fetched ${appointmentsList.length} live appointments from API.`);
                        return respondOnce(null, appointmentsList);
                    } else {
                        console.log('Live API returned empty dataset. Serving cached fallback dataset.');
                    }
                } catch (e) {
                    console.error('Failed to parse GET API response JSON:', e.message);
                }
            } else {
                console.warn(`External GET API returned status code ${apiRes.statusCode}`);
            }
            readFallbackData(respondOnce);
        });
    });

    req.on('error', (err) => {
        console.error('GET API Request Error:', err.message);
        readFallbackData(respondOnce);
    });

    req.setTimeout(4000, () => {
        console.warn('GET API request timed out after 4 seconds. Serving fallback data.');
        req.destroy();
        readFallbackData(respondOnce);
    });

    req.end();
}

// Function to POST create new appointment to external API
function createAppointmentApi(payload, callback) {
    const urlObj = new URL(CREATE_API_URL);
    const postData = JSON.stringify(payload);
    const client = CREATE_API_URL.startsWith('https') ? https : http;

    const options = {
        hostname: urlObj.hostname,
        port: urlObj.port || (CREATE_API_URL.startsWith('https') ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: 'POST',
        headers: {
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'en-GB,en-US;q=0.9,en;q=0.8,mr;q=0.7',
            'Authorization': BEARER_TOKEN,
            'Connection': 'keep-alive',
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData),
            'Origin': 'https://dev.boardview.me',
            'Referer': 'https://dev.boardview.me/',
            'Sec-Fetch-Dest': 'empty',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Site': 'cross-site',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36',
            'sec-ch-ua': '"Not=A?Brand";v="99", "Google Chrome";v="151", "Chromium";v="151"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"Windows"'
        },
        rejectUnauthorized: false
    };

    const req = client.request(options, (apiRes) => {
        let body = '';
        apiRes.on('data', chunk => body += chunk);
        apiRes.on('end', () => {
            try {
                const parsed = JSON.parse(body);
                console.log('Create Appointment API Response:', apiRes.statusCode, parsed.message || parsed);
                return callback(null, parsed);
            } catch (e) {
                return callback(null, { success: apiRes.statusCode < 300, body });
            }
        });
    });

    req.on('error', (err) => {
        console.error('Create Appointment API Error:', err.message);
        callback(err, null);
    });

    req.write(postData);
    req.end();
}

function readFallbackData(callback) {
    const fallbackPath = path.join(__dirname, 'apiData.json');
    fs.readFile(fallbackPath, 'utf8', (err, data) => {
        if (err) {
            return callback(new Error('Failed to read fallback data'), null);
        }
        try {
            const parsed = JSON.parse(data);
            const appointmentsList = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.data) ? parsed.data : []);
            console.log(`Loaded ${appointmentsList.length} appointments from fallback apiData.json`);
            callback(null, appointmentsList);
        } catch (e) {
            callback(e, null);
        }
    });
}

// Helper function to proxy requests to external Platform API
function proxyExternalApi(apiPath, method, bodyData, callback) {
    const urlObj = new URL(`${API_BASE_URL}${apiPath}`);
    const postData = bodyData ? JSON.stringify(bodyData) : null;
    const client = API_BASE_URL.startsWith('https') ? https : http;

    const options = {
        hostname: urlObj.hostname,
        port: urlObj.port || (API_BASE_URL.startsWith('https') ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: method || 'GET',
        headers: {
            'Accept': 'application/json, text/plain, */*',
            'Authorization': BEARER_TOKEN,
            'Connection': 'keep-alive',
            'Origin': 'https://dev.boardview.me',
            'Referer': 'https://dev.boardview.me/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36'
        },
        rejectUnauthorized: false
    };

    if (postData) {
        options.headers['Content-Type'] = 'application/json';
        options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = client.request(options, (apiRes) => {
        let body = '';
        apiRes.on('data', chunk => body += chunk);
        apiRes.on('end', () => {
            try {
                const parsed = JSON.parse(body);
                callback(null, { statusCode: apiRes.statusCode, data: parsed });
            } catch (e) {
                callback(null, { statusCode: apiRes.statusCode, raw: body });
            }
        });
    });

    req.on('error', (err) => {
        console.error(`Proxy API Error [${apiPath}]:`, err.message);
        callback(err, null);
    });

    if (postData) req.write(postData);
    req.end();
}

// Server router
const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    const reqUrl = req.url.split('?')[0];

    // GET API Endpoint: /api/appointments
    if (reqUrl === '/api/appointments' && req.method === 'GET') {
        fetchAppointmentsFromApi((err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Failed to retrieve appointments' }));
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(data));
        });
        return;
    }

    // POST API Endpoint: /api/appointments/create
    if (reqUrl === '/api/appointments/create' && req.method === 'POST') {
        let bodyStr = '';
        req.on('data', chunk => bodyStr += chunk);
        req.on('end', () => {
            try {
                const payload = JSON.parse(bodyStr);
                // Ensure organized_by and client_id are set
                payload.organized_by = payload.organized_by || USER_ID;
                payload.client_id = payload.client_id || CLIENT_ID;

                createAppointmentApi(payload, (err, result) => {
                    if (err) {
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ error: 'Failed to create appointment via API' }));
                    }
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(result));
                });
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
            }
        });
        return;
    }

    // GET /api/google-auth/status
    if (reqUrl === '/api/google-auth/status' && req.method === 'GET') {
        proxyExternalApi('/google-auth/status', 'GET', null, (err, resObj) => {
            if (err || !resObj) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: true, data: { connected: false } }));
            }
            res.writeHead(resObj.statusCode || 200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(resObj.data || resObj.raw));
        });
        return;
    }

    // GET /api/google-auth/url
    if (reqUrl === '/api/google-auth/url' && req.method === 'GET') {
        proxyExternalApi('/google-auth/url?services=calendar', 'GET', null, (err, resObj) => {
            res.writeHead(resObj ? resObj.statusCode : 500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(resObj ? resObj.data : { error: 'Failed to fetch auth url' }));
        });
        return;
    }

    // POST /api/google-calendar/sync
    if (reqUrl === '/api/google-calendar/sync' && req.method === 'POST') {
        proxyExternalApi(`/google-calendar/client/${CLIENT_ID}/sync`, 'POST', {}, (err, resObj) => {
            res.writeHead(resObj ? resObj.statusCode : 200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(resObj ? resObj.data : { success: true, message: 'Synced Google Calendar' }));
        });
        return;
    }

    // POST /api/google-calendar/push
    if (reqUrl.startsWith('/api/google-calendar/push') && req.method === 'POST') {
        const parts = reqUrl.split('/');
        const aptId = parts[parts.length - 1];
        proxyExternalApi(`/google-calendar/client/${CLIENT_ID}/push/${aptId}`, 'POST', {}, (err, resObj) => {
            res.writeHead(resObj ? resObj.statusCode : 200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(resObj ? resObj.data : { success: true, message: 'Pushed to Google Calendar' }));
        });
        return;
    }

    // POST /api/google-auth/disconnect
    if (reqUrl === '/api/google-auth/disconnect' && req.method === 'POST') {
        proxyExternalApi('/google-auth/disconnect', 'POST', {}, (err, resObj) => {
            res.writeHead(resObj ? resObj.statusCode : 200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(resObj ? resObj.data : { success: true, message: 'Disconnected Google Account' }));
        });
        return;
    // Privacy Policy Route: /privacy-policy
    if (reqUrl === '/privacy-policy' || reqUrl === '/privacy-policy.html') {
        serveStaticFile(res, path.join(__dirname, 'privacy-policy.html'), 'text/html');
        return;
    }

    // Static File Serving
    let filePath = path.join(__dirname, reqUrl === '/' ? 'index.html' : reqUrl);
    const extname = String(path.extname(filePath)).toLowerCase();

    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';
    serveStaticFile(res, filePath, contentType);
});

server.listen(PORT, () => {
    console.log(`Node.js Backend Server running on http://localhost:${PORT}`);
});
