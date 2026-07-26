import {
  TimelineEvent,
} from "./TimelineEvent";

export interface ProductTimeline {

  firstSeen: Date | null;

  lastSeen: Date | null;

  history: TimelineEvent[];

}