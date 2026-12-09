import type { ReactNode } from "react";

const Line = ({ n, children }: { n: number; children: ReactNode }) => (
  <div className="code-line">
    <span className="ln">{String(n).padStart(2, "0")}</span>
    <span>{children}</span>
  </div>
);

const bars = [
  { file: "tokens.css", label: "CSS / 100%", foot: "Ln 09, col 3" },
  { file: "zsh / git", label: "GIT / CLEAN", foot: "Ln 06, col 1" },
  { file: "zsh / diff", label: "DIFF / ±10", foot: "Ln 07, col 1" },
];

export default function Terminal({ variant = 1 }: { variant?: number }) {
  const bar = bars[variant - 1] ?? bars[0];
  return (
    <div className={`stage s15 v${variant}`}>
      <div className="term">
        <div className="term-bar">
          <span className="dots">
            <i></i>
            <i></i>
            <i></i>
          </span>
          <span>{bar.file}</span>
          <span>{bar.label}</span>
        </div>
        <div className="term-body">
          {variant === 1 && (
            <>
              <Line n={1}>
                <span className="sel">:root</span>{" "}
                <span className="punc">{"{"}</span>
              </Line>
              <Line n={2}>
                {" "}
                <span className="prop">--bg</span>
                <span className="punc">:</span>{" "}
                <span className="val">#111110</span>
                <span className="punc">;</span>
              </Line>
              <Line n={3}>
                {" "}
                <span className="prop">--surface</span>
                <span className="punc">:</span>
                <span className="val">#191918</span>
                <span className="punc">;</span>
              </Line>
              <Line n={4}>
                {" "}
                <span className="prop">--content</span>
                <span className="punc">:</span>
                <span className="val">#F4F3F1</span>
                <span className="punc">;</span>
              </Line>
              <Line n={5}>
                {" "}
                <span className="prop">--accent</span>
                <span className="punc">:</span>{" "}
                <span className="val">#5B8FF5</span>
                <span className="punc">;</span>{" "}
                <span className="com">/* only one */</span>
              </Line>
              <Line n={6}>
                {" "}
                <span className="prop">--line</span>
                <span className="punc">:</span>{" "}
                <span className="val">#363531</span>
                <span className="punc">;</span>
              </Line>
              <Line n={7}>
                {" "}
                <span className="prop">--radius</span>
                <span className="punc">:</span> <span className="val">2px</span>
                <span className="punc">;</span>
              </Line>
              <Line n={8}>
                <span className="punc">{"}"}</span>
              </Line>
              <Line n={9}>
                <span className="prompt">$</span>{" "}
                <span className="cursor"></span>
              </Line>
            </>
          )}
          {variant === 2 && (
            <>
              <Line n={1}>
                <span className="prompt">$</span> git status --short
              </Line>
              <Line n={2}>
                <span className="prop"> M</span> app/styles/tokens.css
              </Line>
              <Line n={3}>
                <span className="prop"> M</span> components/knob.tsx
              </Line>
              <Line n={4}>
                <span className="add"> A</span> lib/ratings.ts
              </Line>
              <Line n={5}>
                <span className="com">??</span>{" "}
                <span className="com">notes/</span>
              </Line>
              <Line n={6}>
                <span className="prompt">$</span>{" "}
                <span className="cursor"></span>
              </Line>
            </>
          )}
          {variant === 3 && (
            <>
              <Line n={1}>
                <span className="prompt">$</span> git diff -- tokens.css
              </Line>
              <Line n={2}>
                <span className="del">-</span>{" "}
                <span className="prop">--accent</span>
                <span className="punc">:</span>{" "}
                <span className="del">#FFAB70</span>
                <span className="punc">;</span>
              </Line>
              <Line n={3}>
                <span className="add">+</span>{" "}
                <span className="prop">--accent</span>
                <span className="punc">:</span>{" "}
                <span className="add">#5B8FF5</span>
                <span className="punc">;</span>
              </Line>
              <Line n={4}>
                <span className="del">-</span>{" "}
                <span className="prop">--line</span>
                <span className="punc">:</span>{" "}
                <span className="del">#CDC8B8</span>
                <span className="punc">;</span>
              </Line>
              <Line n={5}>
                <span className="add">+</span>{" "}
                <span className="prop">--line</span>
                <span className="punc">:</span>{" "}
                <span className="add">#363531</span>
                <span className="punc">;</span>
              </Line>
              <Line n={6}>
                <span className="com">
                  {" "}
                  2 files changed, 4 insertions(+), 4 deletions(-)
                </span>
              </Line>
              <Line n={7}>
                <span className="prompt">$</span>{" "}
                <span className="cursor"></span>
              </Line>
            </>
          )}
        </div>
        <div className="term-foot">
          <span>{bar.foot}</span>
          <span>{bar.label}</span>
        </div>
      </div>
    </div>
  );
}
