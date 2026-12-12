/** Injected by esbuild (`scripts/build.mjs`). */
declare const IS_DEV: boolean;

declare module "*.png" {
    const dataUrl: string;
    export default dataUrl;
}

declare module "*.svg" {
    const dataUrl: string;
    export default dataUrl;
}

interface Character {
    /** Public snapshot received from this character. */
    LucyLock?: import("../core/types").ModStorage
}

interface ItemProperties {
    /** Lucy Lock marker; our hooks keep it through bundles. */
    LucyLock?: boolean
}
