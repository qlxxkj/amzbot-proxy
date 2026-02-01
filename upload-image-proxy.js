// Cloudflare Worker 代理脚本
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const targetUrl = "https://img.hmstu.eu.org/upload";

  // 处理跨域预检请求 (CORS Preflight)
  if (request.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (request.method === "POST") {
    // 转发请求到目标图床
    const response = await fetch(targetUrl, {
      method: "POST",
      body: request.body,
      headers: request.headers,
    });

    // 重新构造响应，注入 CORS 头
    const newHeaders = new Headers(response.headers);
    newHeaders.set("Access-Control-Allow-Origin", "*");

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  }

  return new Response("Only POST method is allowed", { status: 405 });
}
