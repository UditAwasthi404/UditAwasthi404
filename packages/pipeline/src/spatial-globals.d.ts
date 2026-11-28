export {};

interface SpatialProfileController {
  ready: boolean;
  setDeterministicFrame: (frameIndex: number, totalFrames: number) => Promise<void>;
}

declare global {
  interface Window {
    __SPATIAL_PROFILE__: SpatialProfileController;
  }
}
