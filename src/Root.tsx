import { Composition } from "remotion";
import { calculateDailyMetadata, DailyVideo } from "./compositions/DailyVideo";
import { calculateSlideshowMetadata, SlideshowVideo } from "./compositions/SlideshowVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      <Composition
        id="SlideshowVideo"
        component={SlideshowVideo}
        durationInFrames={75}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          title: {
            text: "Tiêu đề",
            subtitle: "Phụ đề",
            color: "#FFD93B",
            subtitleColor: "#FFFFFF",
            outlineColor: "#111111",
            fontSize: 128,
            subtitleFontSize: 56,
            top: 495,
            subtitleTop: 643,
            scenes: 1,
            wipe: [3, 27],
            subtitleFade: [28, 36],
          },
          audio: null,
          scenes: [],
        }}
        calculateMetadata={calculateSlideshowMetadata}
      />
    </>
  );
};
