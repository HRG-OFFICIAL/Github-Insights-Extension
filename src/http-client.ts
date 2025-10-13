import * as https from "https";
import * as http from "http";
import * as url from "url";

export interface HttpResponse {
  statusCode: number;
  headers: { [key: string]: string | string[] | undefined };
  body: string;
}

export class HttpClient {
  static async get(
    urlString: string,
    headers: { [key: string]: string } = {},
    retries: number = 2
  ): Promise<HttpResponse> {
    const attempt = async (remaining: number): Promise<HttpResponse> => {
      return new Promise((resolve, reject) => {
        const parsedUrl = url.parse(urlString);
        const isHttps = parsedUrl.protocol === "https:";
        const client = isHttps ? https : http;

        const options = {
          hostname: parsedUrl.hostname,
          port: parsedUrl.port || (isHttps ? 443 : 80),
          path: parsedUrl.path,
          method: "GET",
          headers: {
            "User-Agent": "GitHub-Insights-VSCode-Extension",
            ...headers,
          },
        };

        const req = client.request(options, (res) => {
          let data = "";

          res.on("data", (chunk) => {
            data += chunk;
          });

          res.on("end", () => {
            const response: HttpResponse = {
              statusCode: res.statusCode || 200,
              headers: res.headers,
              body: data,
            };
            const isTransient =
              (response.statusCode >= 500 && response.statusCode < 600) ||
              response.statusCode === 429;
            if (isTransient && remaining > 0) {
              const delayMs =
                (3 - remaining) * 500 + Math.floor(Math.random() * 200);
              setTimeout(() => {
                attempt(remaining - 1)
                  .then(resolve)
                  .catch(reject);
              }, delayMs);
              return;
            }
            resolve(response);
          });
        });

        req.on("error", (error: unknown) => {
          console.error("HTTP GET request error:", error);
          const err = error as NodeJS.ErrnoException;
          if (err.code === "ENOTFOUND") {
            reject(
              new Error(
                "Network error: Unable to resolve hostname. Please check your internet connection."
              )
            );
          } else if (err.code === "ECONNREFUSED") {
            reject(
              new Error(
                "Network error: Connection refused. Please check your internet connection."
              )
            );
          } else if (err.code === "ETIMEDOUT") {
            reject(
              new Error(
                "Network error: Connection timeout. Please check your internet connection."
              )
            );
          } else {
            reject(new Error(`Network error: ${err.message}`));
          }
        });

        req.setTimeout(15000, () => {
          req.destroy();
          if (remaining > 0) {
            const delayMs =
              (3 - remaining) * 500 + Math.floor(Math.random() * 200);
            setTimeout(() => {
              attempt(remaining - 1)
                .then(resolve)
                .catch(reject);
            }, delayMs);
          } else {
            reject(
              new Error(
                "Request timeout: The request took too long to complete. Please try again."
              )
            );
          }
        });

        req.end();
      });
    };
    return attempt(retries);
  }

  static async post(
    urlString: string,
    data: string,
    headers: { [key: string]: string } = {},
    retries: number = 2
  ): Promise<HttpResponse> {
    const attempt = async (remaining: number): Promise<HttpResponse> => {
      return new Promise((resolve, reject) => {
        const parsedUrl = url.parse(urlString);
        const isHttps = parsedUrl.protocol === "https:";
        const client = isHttps ? https : http;

        const options = {
          hostname: parsedUrl.hostname,
          port: parsedUrl.port || (isHttps ? 443 : 80),
          path: parsedUrl.path,
          method: "POST",
          headers: {
            "User-Agent": "GitHub-Insights-VSCode-Extension",
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(data),
            ...headers,
          },
        };

        const req = client.request(options, (res) => {
          let responseData = "";

          res.on("data", (chunk) => {
            responseData += chunk;
          });

          res.on("end", () => {
            const response: HttpResponse = {
              statusCode: res.statusCode || 200,
              headers: res.headers,
              body: responseData,
            };
            const isTransient =
              (response.statusCode >= 500 && response.statusCode < 600) ||
              response.statusCode === 429;
            if (isTransient && remaining > 0) {
              const delayMs =
                (3 - remaining) * 500 + Math.floor(Math.random() * 200);
              setTimeout(() => {
                attempt(remaining - 1)
                  .then(resolve)
                  .catch(reject);
              }, delayMs);
              return;
            }
            resolve(response);
          });
        });

        req.on("error", (error: unknown) => {
          console.error("HTTP POST request error:", error);
          const err = error as NodeJS.ErrnoException;
          if (err.code === "ENOTFOUND") {
            reject(
              new Error(
                "Network error: Unable to resolve hostname. Please check your internet connection."
              )
            );
          } else if (err.code === "ECONNREFUSED") {
            reject(
              new Error(
                "Network error: Connection refused. Please check your internet connection."
              )
            );
          } else if (err.code === "ETIMEDOUT") {
            reject(
              new Error(
                "Network error: Connection timeout. Please check your internet connection."
              )
            );
          } else {
            reject(new Error(`Network error: ${err.message}`));
          }
        });

        req.setTimeout(15000, () => {
          req.destroy();
          if (remaining > 0) {
            const delayMs =
              (3 - remaining) * 500 + Math.floor(Math.random() * 200);
            setTimeout(() => {
              attempt(remaining - 1)
                .then(resolve)
                .catch(reject);
            }, delayMs);
          } else {
            reject(
              new Error(
                "Request timeout: The request took too long to complete. Please try again."
              )
            );
          }
        });

        req.write(data);
        req.end();
      });
    };
    return attempt(retries);
  }
}
