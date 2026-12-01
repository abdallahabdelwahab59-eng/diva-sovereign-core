export default {
  async fetch(request: Request, env: any, ctx: any): Promise<Response> {
    const url = new URL(request.url);
    
    return new Response(JSON.stringify({
      success: true,
      message: "DIVA Sovereign Isolated Test Engine Online",
      pathname: url.pathname,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
};
