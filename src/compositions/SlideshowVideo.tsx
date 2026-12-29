import { loadFont as loadSubtitleFont } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadTitleFont } from "@remotion/google-fonts/Lobster";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Img,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const { fontFamily: titleFont } = loadTitleFont("normal", {
  weights: ["400"],
  subsets: ["latin", "vietnamese"],
});
const { fontFamily: subtitleFont } = loadSubtitleFont("normal", {
  weights: ["700"],
  subsets: ["latin", "vietnamese"],
});

export type SlideshowProps = {
  title: {
    text: string;
    subtitle: string;
    color: string;
    subtitleColor: string;
    outlineColor: string;
    fontSize: number;
    subtitleFontSize: number;
    top: number;
    subtitleTop: number;
    // Số cảnh đầu có chữ
    scenes: number;
    wipe: [number, number];
    subtitleFade: [number, number];
  };
  // Đường dẫn trong data/, hoặc null nếu không có nhạc
  audio: string | null;
  // Số beat mỗi phút của nhạc; ảnh sẽ nảy nhẹ theo từng beat
  bpm?: number;
  scenes: {
    image: string;
    durationInFrames: number;
    effect?: "punch" | "shake" | "flash";
  }[];
};

const sum = (scenes: SlideshowProps["scenes"]) =>
  scenes.reduce((total, scene) => total + scene.durationInFrames, 0);

export const calculateSlideshowMetadata: CalculateMetadataFunction<
  SlideshowProps
> = ({ props }) => {
  return { durationInFrames: Math.max(1, sum(props.scenes)) };
};

// Ảnh giữ nguyên chiều ngang, neo đáy; phần trên được lấp bằng nền mờ
const Photo: React.FC<{ image: string }> = ({ image }) => {
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(image)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(30px)",
          scale: 1.1,
        }}
      />
      <Img
        src={staticFile(image)}
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          maskImage: "linear-gradient(to bottom, transparent, black 12%)",
        }}
      />
    </AbsoluteFill>
  );
};

// Hiệu ứng giật khi vào cảnh và nảy theo beat
const BeatMotion: React.FC<{
  effect: SlideshowProps["scenes"][number]["effect"];
  bpm: number | undefined;
  children: React.ReactNode;
}> = ({ effect, bpm, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sinceBeat = bpm ? frame % Math.round((fps * 60) / bpm) : null;

  const pulse =
    sinceBeat === null
      ? 0
      : interpolate(sinceBeat, [0, 6], [0.04, 0], {
          extrapolateRight: "clamp",
        });
  const punch =
    effect === "punch"
      ? interpolate(frame, [0, 8], [0.25, 0], { extrapolateRight: "clamp" })
      : 0;
  const shake =
    effect === "shake"
      ? interpolate(frame, [0, 12], [1, 0], { extrapolateRight: "clamp" })
      : 0;
  const x = (random(`x-${frame}`) - 0.5) * 70 * shake;
  const y = (random(`y-${frame}`) - 0.5) * 70 * shake;
  const angle = (random(`r-${frame}`) - 0.5) * 5 * shake;
  const flash =
    effect === "flash"
      ? interpolate(frame, [0, 6], [0.85, 0], { extrapolateRight: "clamp" })
      : 0;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          // Phóng thêm khi rung để không lộ viền
          scale: 1 + pulse + punch + shake * 0.1,
          translate: `${x}px ${y}px`,
          rotate: `${angle}deg`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{ title: SlideshowProps["title"] }> = ({ title }) => {
  const frame = useCurrentFrame();
  const [wipeStart, wipeEnd] = title.wipe;
  // Frame đầu hiện đủ chữ để làm ảnh bìa, sau đó hiện dần từ trái sang
  const hidden =
    frame < wipeStart
      ? 0
      : interpolate(frame, [wipeStart, wipeEnd], [100, 0], {
          extrapolateRight: "clamp",
        });
  const subtitleOpacity =
    frame < wipeStart
      ? 1
      : interpolate(frame, title.subtitleFade, [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const line: React.CSSProperties = {
    position: "absolute",
    left: "50%",
    translate: "-50% -50%",
    whiteSpace: "nowrap",
    lineHeight: 1.4,
    padding: "0 24px",
    WebkitTextStroke: `14px ${title.outlineColor}`,
    paintOrder: "stroke fill",
  };

  return (
    <AbsoluteFill>
      <div
        style={{
          ...line,
          top: title.top,
          fontFamily: titleFont,
          fontSize: title.fontSize,
          color: title.color,
          filter: "drop-shadow(0 0 18px rgba(255, 255, 255, 0.75))",
          clipPath: `inset(-20% ${hidden}% -20% -5%)`,
        }}
      >
        {title.text}
      </div>
      <div
        style={{
          ...line,
          top: title.subtitleTop,
          fontFamily: subtitleFont,
          fontWeight: 700,
          fontSize: title.subtitleFontSize,
          color: title.subtitleColor,
          opacity: subtitleOpacity,
        }}
      >
        {title.subtitle}
      </div>
    </AbsoluteFill>
  );
};

export const SlideshowVideo: React.FC<SlideshowProps> = ({
  title,
  audio,
  bpm,
  scenes,
}) => {
  const starts = scenes.map((_, i) => sum(scenes.slice(0, i)));
  const titleFrames = sum(scenes.slice(0, title.scenes));

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {scenes.map((scene, i) => (
        <Sequence
          key={i}
          name={`Scene ${i + 1}`}
          from={starts[i]}
          durationInFrames={scene.durationInFrames}
        >
          <BeatMotion effect={scene.effect} bpm={bpm}>
            <Photo image={scene.image} />
          </BeatMotion>
        </Sequence>
      ))}
      {titleFrames > 0 ? (
        <Sequence name="Title" durationInFrames={titleFrames}>
          <Title title={title} />
        </Sequence>
      ) : null}
      {audio ? <Audio src={staticFile(audio)} loop /> : null}
    </AbsoluteFill>
  );
};
