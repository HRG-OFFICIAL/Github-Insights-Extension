import * as https from 'https';
import * as http from 'http';
import * as url from 'url';

export interface HttpResponse {
    statusCode: number;
    headers: { [key: string]: string | string[] | undefined };
    body: string;
}

export class HttpClient {
    static async get(urlString: string, headers: { [key: string]: string } = {}): Promise<HttpResponse> {
        return new Promise((resolve, reject) => {
            const parsedUrl = url.parse(urlString);
            const isHttps = parsedUrl.protocol === 'https:';
            const client = isHttps ? https : http;
            
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || (isHttps ? 443 : 80),
                path: parsedUrl.path,
                method: 'GET',
                headers: {
                    'User-Agent': 'GitHub-Insights-VSCode-Extension',
                    ...headers
                }
            };

            const req = client.request(options, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    resolve({
                        statusCode: res.statusCode || 200,
                        headers: res.headers,
                        body: data
                    });
                });
            });

            req.on('error', (error: any) => {
                console.error('HTTP GET request error:', error);
                if (error.code === 'ENOTFOUND') {
                    reject(new Error('Network error: Unable to resolve hostname. Please check your internet connection.'));
                } else if (error.code === 'ECONNREFUSED') {
                    reject(new Error('Network error: Connection refused. Please check your internet connection.'));
                } else if (error.code === 'ETIMEDOUT') {
                    reject(new Error('Network error: Connection timeout. Please check your internet connection.'));
                } else {
                    reject(new Error(`Network error: ${error.message}`));
                }
            });

            req.setTimeout(15000, () => {
                req.destroy();
                reject(new Error('Request timeout: The request took too long to complete. Please try again.'));
            });

            req.end();
        });
    }

    static async post(urlString: string, data: string, headers: { [key: string]: string } = {}): Promise<HttpResponse> {
        return new Promise((resolve, reject) => {
            const parsedUrl = url.parse(urlString);
            const isHttps = parsedUrl.protocol === 'https:';
            const client = isHttps ? https : http;
            
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || (isHttps ? 443 : 80),
                path: parsedUrl.path,
                method: 'POST',
                headers: {
                    'User-Agent': 'GitHub-Insights-VSCode-Extension',
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data),
                    ...headers
                }
            };

            const req = client.request(options, (res) => {
                let responseData = '';
                
                res.on('data', (chunk) => {
                    responseData += chunk;
                });
                
                res.on('end', () => {
                    resolve({
                        statusCode: res.statusCode || 200,
                        headers: res.headers,
                        body: responseData
                    });
                });
            });

            req.on('error', (error: any) => {
                console.error('HTTP POST request error:', error);
                if (error.code === 'ENOTFOUND') {
                    reject(new Error('Network error: Unable to resolve hostname. Please check your internet connection.'));
                } else if (error.code === 'ECONNREFUSED') {
                    reject(new Error('Network error: Connection refused. Please check your internet connection.'));
                } else if (error.code === 'ETIMEDOUT') {
                    reject(new Error('Network error: Connection timeout. Please check your internet connection.'));
                } else {
                    reject(new Error(`Network error: ${error.message}`));
                }
            });

            req.setTimeout(15000, () => {
                req.destroy();
                reject(new Error('Request timeout: The request took too long to complete. Please try again.'));
            });

            req.write(data);
            req.end();
        });
    }
}
