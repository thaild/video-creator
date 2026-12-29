import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Interactive,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type DailyVideoProps = {
  title: string;
  date: string;
  lines: string[];
};

const FPS = 30;
const INTRO_SECONDS = 2;
const LINE_SECONDS = 3;

export const calculateDailyMetadata: CalculateMetadataFunction<
  DailyVideoProps
> = ({ props }) => {
  return {
    durationInFrames: (INTRO_SECONDS + props.lines.length * LINE_SECONDS) * FPS,
    fps: FPS,
  };
};

const Slide: React.FC<{ text: string; caption?: string }> = ({
  text,
  caption,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: 80,
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      <Interactive.Div
        name="Text"
        style={{
          fontSize: 64,
          fontWeight: 700,
          opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], {
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(
            frame,
            [0, 0.5 * fps],
            ["0px 40px", "0px 0px"],
            {
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          ),
        }}
      >
        {text}
      </Interactive.Div>
      {caption ? (
        <div style={{ fontSize: 32, marginTop: 24, opacity: 0.7 }}>
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const DailyVideo: React.FC<DailyVideoProps> = ({
  title,
  date,
  lines,
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#111827" }}>
      <Sequence name="Intro" durationInFrames={INTRO_SECONDS * fps}>
        <Slide text={title} caption={date} />
      </Sequence>
      {lines.map((line, i) => (
        <Sequence
          key={i}
          name={`Line ${i + 1}`}
          from={(INTRO_SECONDS + i * LINE_SECONDS) * fps}
          durationInFrames={LINE_SECONDS * fps}
        >
          <Slide text={line} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
