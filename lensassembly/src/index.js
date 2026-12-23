import { requiredKeys } from "./appSettings";
import images from "./controllers/images";
import Data from "./controllers/Data";

export default {
	async fetch(request, env) {
		try {
			for (const key of requiredKeys) {
				if(!env[key]) throw new Error(`Missing environment variable: ${key}`);
			}

			// All route controllers are defined here. Each controller decides internally whether it wants to handle the request.
			const controllers = [Data, images];

			// Loop through controllers and let each check if the request matches its route.
			for (const controller of controllers) {
				try {
					// Controller recognized & handled the route → return its response
					const result = await controller(request, env);
					if (result) return result;
				}
				catch (error) {
					// Individual controller error — don't kill the whole app
					console.error(`Controller error (${controller.name}):`, error);
					return new Response("Internal server error", { status: 500 });
				}
			}

			// If no controller matched the request, fall back to a 404 (Not found)
			return new Response("Not found", { status: 404 });
		} catch (error) {
			// Global catch for setup issues or unexpected chaos
			console.error("Fatal error in fetch handler:", error);
			return new Response("Server exploded", { status: 500 });
		}
	},
};