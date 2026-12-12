declare module "bondage-club-mod-sdk" {
  export interface ModAPI {
    hookFunction(functionName: string, priority: number, hook: (args: any[], next: (args: any[]) => any) => any): () => void;
    unload(): void;
  }
  export interface ModSDK {
    registerMod(info: { name: string; fullName: string; version: string; repository?: string }, options?: { allowReplace?: boolean }): ModAPI;
    getModsInfo(): Array<{ name: string; fullName: string; version: string; repository?: string }>;
  }
  const sdk: ModSDK;
  export default sdk;
}

declare module "*.svg" {
  const dataUrl: string;
  export default dataUrl;
}
