// Copyright (c) 2026 Flisk Landscape contributors
// SPDX-License-Identifier: MIT

import { relative } from "node:path";
import type { DiscoveredResource } from "../types/index.js";

/** The route that serves every path no other route takes. */
export const CATCH_ALL_BASE_PATH = "/";

/** `/shop/` and `/shop` are one route; `/` stays `/`. */
export function normalizeBasePath(value: string): string {
  const trimmed = value.replace(/\/+$/, "");
  return trimmed === "" ? CATCH_ALL_BASE_PATH : trimmed;
}

/**
 * The public route a frontend is served under: its `basePath`, or its name when it has none (the engine's
 * get_frontend_base_path). Undefined for a resource that is not a frontend.
 */
export function frontendRoute(resource: DiscoveredResource): string | undefined {
  if (resource.config?.appType !== "frontend") return undefined;
  const basePath = resource.config.basePath;
  if (typeof basePath === "string" && basePath !== "") {
    return normalizeBasePath(basePath.startsWith("/") ? basePath : `/${basePath}`);
  }
  return `/${resource.name}`;
}

/** Frontends sharing one route, keyed by route, in discovery order. Routes held by a single frontend are left out. */
export function duplicateFrontendRoutes(
  resources: DiscoveredResource[],
): Map<string, DiscoveredResource[]> {
  const byRoute = new Map<string, DiscoveredResource[]>();
  for (const resource of resources) {
    const route = frontendRoute(resource);
    if (route === undefined) continue;
    byRoute.set(route, [...(byRoute.get(route) ?? []), resource]);
  }
  return new Map([...byRoute].filter(([, items]) => items.length > 1));
}

/** The frontends other than `selfName` that serve `basePath`, already normalized. */
export function frontendsOnRoute(
  basePath: string,
  resources: DiscoveredResource[],
  selfName: string,
): DiscoveredResource[] {
  return resources.filter(
    (resource) => resource.name !== selfName && frontendRoute(resource) === basePath,
  );
}

/** The frontends other than `selfName`, which a new catch-all `/` would sit next to. */
export function otherFrontends(
  resources: DiscoveredResource[],
  selfName: string,
): DiscoveredResource[] {
  return resources.filter(
    (resource) => resource.name !== selfName && frontendRoute(resource) !== undefined,
  );
}

/** A route for `name` that no frontend in `resources` serves: `/<base>-2`, `/<base>-3`, ... (`/<name>` first for the catch-all). */
export function suggestFreeBasePath(
  basePath: string,
  name: string,
  resources: DiscoveredResource[],
): string {
  const taken = new Set(resources.map(frontendRoute));
  const root = basePath === CATCH_ALL_BASE_PATH ? `/${name}` : basePath;
  if (basePath === CATCH_ALL_BASE_PATH && !taken.has(root)) return root;
  for (let n = 2; ; n++) {
    const candidate = `${root}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
}

/** A resource's service.json, relative to the project root, as printed in messages. */
export function manifestLocation(projectRoot: string, resource: DiscoveredResource): string {
  return relative(projectRoot, resource.path) || resource.path;
}
