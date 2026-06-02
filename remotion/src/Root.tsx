import { Composition } from "remotion";
import { DisciplineVideo, DISCIPLINES } from "./MainVideo";

const FPS = 30;
const DURATION = 360; // 12s

export const RemotionRoot = () => (
  <>
    {DISCIPLINES.map((d, i) => (
      <Composition
        key={d.id}
        id={d.id}
        component={DisciplineVideo}
        durationInFrames={DURATION}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{ index: i }}
      />
    ))}
  </>
);
