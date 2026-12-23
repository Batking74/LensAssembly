import { cmsLocalDomain, devToken } from "../appSettings";
import { secureRoute } from "../middleware/handleCors";

export default secureRoute("/api/data", async (request, env) => {
    try {
        if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });

        const url = new URL(request.url);
        const projectName = url.searchParams.get("projectName");

        // Development
        if (env.ENVIRONMENT === "Development") {
            const res = await fetch(`${cmsLocalDomain}/api/Backup/?projectName=${encodeURIComponent(projectName)}`, {
                headers: {
                    Authorization: `Bearer ${devToken}`
                }
            });
            const data = await res.json();

            // if (data.projects) {
            //     data.projects = data.projects.filter(
            //         p => !p.IsHidden
            //     );
            // }
            return Response.json(data);
        }

        // Production
        const prefix = `${projectName}/Backups`;
        const listing = await env.MY_R2_BUCKET.list({ prefix });

        const backups = await Promise.all(
            listing.objects.map(async (obj) => {
                const file = await env.MY_R2_BUCKET.get(obj.key);

                if (!file) {
                    console.log("File missing");
                    return null;
                }

                try {
                    return await file.json();
                } catch (err) {
                    console.error(`Failed to parse ${obj.key}:`, err);
                    return null;
                }
            })
        );

        const validBackups = backups.filter(backup => backup && backup.meta && backup.meta.createdAt)
            .sort((a, b) => new Date(b.meta.createdAt) - new Date(a.meta.createdAt));

        const latest = validBackups.length > 0 ? validBackups[0] : {};

        // if (latest.projects) {
        //     latest.projects = latest.projects.filter(
        //         p => !p.IsHidden
        //     );
        // }

        return Response.json(latest);
    } catch (err) {
        console.error("Data route crashed:", err);
        return new Response("Internal server error", {
            status: 500
        });
    }
});