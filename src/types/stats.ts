export type TopLiveEntry = {
  channelId: string;
  name: string;
  /** Livestreams started this month. */
  count: number;
  isLive: boolean;
};

export type MilestoneEntry = {
  channelId: string;
  name: string;
  subscribers: number;
  target: number;
  /** 0..1 progress toward target. */
  progress: number;
  remaining: number;
};
