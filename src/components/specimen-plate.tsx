// biome-ignore-all lint/performance/noImgElement: plates are pre-sized static assets; the viewer reuses the loaded image and next/image cannot express either behavior without changing it.
"use client";

import { Maximize2, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/url";

const specimens = [
  {
    id: "fern",
    label: "蕨",
    latin: "Dryopteris",
    alt: "三支蕨叶从卷曲的嫩芽旁舒展，叶片上刻着细密的纹路",
  },
  {
    id: "ginkgo",
    label: "银杏",
    latin: "Ginkgo biloba",
    alt: "银杏枝上的扇形叶片沿细枝展开，可见放射状叶脉",
  },
];

export function SpecimenPlate() {
  const [enhanced, setEnhanced] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [caption, setCaption] = useState("植物图版");
  const [detail, setDetail] = useState({ src: "", alt: "" });
  const viewer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setEnhanced(true);
  }, []);

  const openPlate = (figure: HTMLElement | null) => {
    const source = figure?.querySelector("img");
    if (!viewer.current || !source) return;
    setDetail({ src: source.currentSrc, alt: source.alt });
    setCaption(figure?.querySelector("figcaption")?.textContent?.trim() ?? "");
    setZoom(false);
    viewer.current.showModal();
  };

  return (
    <>
      <fieldset className="specimen">
        <legend className="sr-only">切换植物图版</legend>
        {specimens.map((plant, index) => (
          <div key={plant.id} className="contents">
            <input
              className="plate-choice sr-only"
              type="radio"
              name="specimen"
              id={`plate-${plant.id}`}
              defaultChecked={index === 0}
              aria-label={`图版 ${index + 1} · ${plant.label}`}
            />
            <figure className="plate">
              <div className="plate-field">
                <img
                  src={withBase(`/plates/${plant.id}.webp`)}
                  alt={plant.alt}
                  width={1080}
                  height={720}
                  loading="lazy"
                />
                <button
                  type="button"
                  className="enlarge"
                  hidden={!enhanced}
                  aria-haspopup="dialog"
                  aria-label={`放大${plant.label}图版`}
                  title="放大图版"
                  onClick={(event) =>
                    openPlate(event.currentTarget.closest("figure"))
                  }
                >
                  <Maximize2 aria-hidden="true" className="size-4" />
                </button>
              </div>
              <figcaption className="sr-only">
                <i>{plant.latin}</i>
                <span> / {plant.label}</span>
              </figcaption>
            </figure>
          </div>
        ))}
        <div className="plate-select">
          {specimens.map((plant) => (
            <label
              htmlFor={`plate-${plant.id}`}
              title={plant.label}
              key={plant.id}
            >
              {plant.label}
            </label>
          ))}
        </div>
      </fieldset>

      <dialog
        id="plate-viewer"
        aria-labelledby="plate-caption"
        className={zoom ? "original-size" : undefined}
        ref={viewer}
        onClick={(event) => {
          if (event.target === viewer.current) viewer.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") viewer.current?.close();
        }}
      >
        <div className="viewer-toolbar">
          <h2 id="plate-caption" className="font-serif text-xl">
            {caption}
          </h2>
          <div className="flex items-center gap-2">
            <button
              data-zoom
              type="button"
              aria-label="查看原寸"
              title="查看原寸"
              aria-pressed={zoom}
              onClick={() => setZoom((active) => !active)}
            >
              <Plus className="size-4" aria-hidden="true" />
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <form method="dialog">
              <button type="submit" aria-label="关闭图版" title="关闭图版">
                <X className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
        <section className="viewer-image" aria-label="图版细节">
          <img alt={detail.alt} width={1080} height={720} src={detail.src} />
        </section>
      </dialog>
    </>
  );
}
