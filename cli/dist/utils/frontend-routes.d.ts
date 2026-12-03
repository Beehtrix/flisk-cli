import type { DiscoveredResource } from "../types/index.js";
/** The route that serves every path no other route takes. */
export declare const CATCH_ALL_BASE_PATH = "/";
/** `/shop/` and `/shop` are one route; `/` stays `/`. */
export declare function normalizeBasePath(value: string): string;
/**
 * The public route a frontend is served under: its `basePath`, or its name when it has none (the engine's
 * get_frontend_base_path). Undefined for a resource that is not a frontend.
 */
export declare function frontendRoute(resource: DiscoveredResource): string | undefined;
/** Frontends sharing one route, keyed by route, in discovery order. Routes held by a single frontend are left out. */
export declare function duplicateFrontendRoutes(resources: DiscoveredResource[]): Map<string, DiscoveredResource[]>;
/** The frontends other than `selfName` that serve `basePath`, already normalized. */
export declare function frontendsOnRoute(basePath: string, resources: DiscoveredResource[], selfName: string): DiscoveredResource[];
/** The frontends other than `selfName`, which a new catch-all `/` would sit next to. */
export declare function otherFrontends(resources: DiscoveredResource[], selfName: string): DiscoveredResource[];
/** A route for `name` that no frontend in `resources` serves: `/<base>-2`, `/<base>-3`, ... (`/<name>` first for the catch-all). */
export declare function suggestFreeBasePath(basePath: string, name: string, resources: DiscoveredResource[]): string;
/** A resource's service.json, relative to the project root, as printed in messages. */
export declare function manifestLocation(projectRoot: string, resource: DiscoveredResource): string;
