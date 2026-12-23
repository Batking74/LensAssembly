import { cmsLocalDomain, devToken } from "../appSettings";
import { secureRoute } from "../middleware/handleCors";

export default secureRoute("/api/images", async (request, env) => {
    const key = (new URL(request.url)).pathname.split("/images/").pop();
    try {
        if (request.method === 'GET') {
            if (env.ENVIRONMENT === 'Development') return await fetch(`${cmsLocalDomain}/api/images/${key}`, { headers: { "Authorization": `Bearer ${devToken}` } });
            const image = await env.MY_R2_BUCKET.get(key);
            if (!image) return new Response("Not found", { status: 404 });
            return new Response(image.body, {
                headers: {
                    "Content-Type": image.httpMetadata?.contentType || "image/jpeg",
                    "Cache-Control": "public, max-age=3600"
                },
            });
        }
    } catch (error) {
        console.error("Image route crashed:", error);
        return new Response("Internal server error", { status: 500 });
    }
});