export function useVideoPlayer(_source: unknown, setup?: (player: any) => void) {
  const player = {
    loop: false,
    muted: true,
    volume: 0,
    play: jest.fn(),
    pause: jest.fn(),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
  };
  setup?.(player);
  return player;
}

export function VideoView() {
  return null;
}

export function createVideoPlayer() {
  return useVideoPlayer(null);
}
