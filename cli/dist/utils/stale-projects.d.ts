import { type DockerRun, type ProjectArtifacts, type PurgeResult } from "./project-purge.js";
import { type ProjectRecord } from "./project-registry.js";
export type CommandRunner = (command: string, args: string[]) => string | Promise<string>;
export interface StaleProject {
    name: string;
    recordedPath: string;
    containers: string[];
    volumes: string[];
    networks: string[];
    /** Golden layer tags and service images (`repository:tag`), found for projects recorded by `flisk up`. */
    images: string[];
    /**
     * True for a project `flisk up` recorded, whose objects were matched by their exact names. Only these can be pruned:
     * the others are any Compose project whose folder is gone, which need not be Flisk's.
     */
    recorded: boolean;
    /** True when at least one container belonging to this project is currently running. */
    running: boolean;
    containerCount: number;
    volumeCount: number;
    networkCount: number;
    imageCount: number;
    /**
     * Sum of this project's container, volume and image sizes in bytes, or `null` when the project
     * owns volumes/images but Docker could not report their sizes (#199).
     */
    estimatedSizeBytes: number | null;
    /** `formatBytes(estimatedSizeBytes)`, or `"unknown"` when `estimatedSizeBytes` is `null`. */
    estimatedSize: string;
    cleanupCommand: string;
}
export interface StaleProjectsReport {
    staleProjects: StaleProject[];
    totalContainers: number;
    totalVolumes: number;
    totalNetworks: number;
    totalImages: number;
    totalProjects: number;
    /** Sum of entry sizes, or `null` when any entry's size is unknown (#199). */
    totalSizeBytes: number | null;
    totalSize: string;
}
/** `docker system df -v --format '{{json .}}'`: per-volume and per-image sizes for the stale report (#199). */
export declare const SYSTEM_DF_VERBOSE_JSON_ARGS: readonly string[];
export declare function parseSizeToBytes(sizeStr: string): number;
export declare function formatEstimatedSize(bytes: number | null): string;
/**
 * Parses `docker system df -v --format '{{json .}}'` into per-volume and per-image byte maps.
 * Image keys match `repository:tag` as listed by `docker images --format '{{.Repository}}:{{.Tag}}'`.
 */
export declare function parseSystemDfVerboseSizes(output: string): {
    volumeBytes: Map<string, number>;
    imageBytes: Map<string, number>;
};
export declare function extractProjectRootFromWorkingDir(workingDir: string): string;
export declare function isPathStale(path: string, pathChecker?: (p: string) => boolean): boolean;
export declare function findStaleProjects(options?: {
    commandRunner?: CommandRunner;
    pathChecker?: (p: string) => boolean;
    /** Projects recorded by `flisk up` (default: ~/.flisk/projects). */
    records?: ProjectRecord[];
    /** Whether a folder still holds the project (default: reads its .flisk/project.json). */
    holds?: (root: string, name: string) => boolean;
}): Promise<StaleProjectsReport>;
export interface PrunedStaleProject {
    name: string;
    removed: ProjectArtifacts;
    kept: PurgeResult["kept"];
    /** Why the `flisk up` record could not be deleted, when it could not. */
    recordError?: string;
}
/**
 * Deletes what {@link findStaleProjects} listed for each stopped stale project `flisk up` recorded: containers, then
 * volumes, networks and images. Projects with running containers are excluded by default unless `force` is true (#198);
 * unrecorded ones are left alone and named in `skipped`. A project whose objects were all removed is also dropped from
 * the `flisk up` record, so it is not reported again.
 */
export declare function pruneStaleProjects(staleProjects: StaleProject[], options?: {
    docker?: DockerRun;
    forget?: (name: string) => void;
    force?: boolean;
}): {
    projects: PrunedStaleProject[];
    skipped: string[];
    skippedRunning: string[];
};
