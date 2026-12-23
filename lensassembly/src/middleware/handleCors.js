import { allowedOrigins } from "../appSettings";

export function secureRoute(path, handler) {
	return async (request, env) => {
		const pathName = new URL(request.url).pathname;
		// Only match this route
		if (!pathName.startsWith(path)) return null;
		return handleCORS(request, () => handler(request, env, null));
	};
}

// CORS middleware wrapper. Handles OPTIONS preflight requests before the handler runs.
export default async function handleCORS(request, handler) {
	const origin = request.headers.get("Origin");
	let response;

	// Base CORS headers applied to every response
	const headers = {
		"Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type, Authorization, x-account-deletion",
		"Access-Control-Allow-Credentials": "true"
	};

	// Allow only whitelisted origins to access protected routes
	if (allowedOrigins.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;

	// Handle browser preflight request — no need to run route logic
	if (request.method === "OPTIONS") return new Response(null, { headers });

	// Run the actual route handler
	try { response = await handler(); }
	catch (err) {
		console.error("Route handler crashed:", err);
		
		// Still return CORS headers so the browser doesn’t block it
		return new Response(
			JSON.stringify({ error: "Internal Server Error" }),
			{ status: 500, headers }
		);
	}

	// Merge the CORS headers into the final response without modifying the original body.
	const newHeaders = new Headers(response.headers);
	for (const [key, value] of Object.entries(headers)) newHeaders.set(key, value);
	
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: newHeaders,
	});
}