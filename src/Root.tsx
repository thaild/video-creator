import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { calculateDailyMetadata, DailyVideo } from "./DailyVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="DailyVideo"
        component={DailyVideo}
        durationInFrames={330}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          title: "Bản tin hôm nay",
          date: "",
          lines: ["Nội dung 1", "Nội dung 2", "Nội dung 3"],
        }}
        calculateMetadata={calculateDailyMetadata}
      />
    </>
  );
};
