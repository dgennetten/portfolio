import React, { useEffect, useRef, useState } from 'react';

type ImageWatermarkProps = {
  /** Extra class for placement, such as clearing the fixed site header. */
  className?: string;
  style?: React.CSSProperties;
};

/** Display-only DG mark. The image file itself is unchanged. */
const ImageWatermark: React.FC<ImageWatermarkProps> = ({ className = '', style }) => (
  <span className={`dg-watermark ${className}`.trim()} style={style} aria-hidden="true" />
);

type ContainedRect = { left: number; top: number; width: number; height: number };

/** Visible picture inside an object-fit:contain image box. */
function containedRect(img: HTMLImageElement): ContainedRect | null {
  const boxW = img.clientWidth;
  const boxH = img.clientHeight;
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  if (!boxW || !boxH || !natW || !natH) return null;
  const scale = Math.min(boxW / natW, boxH / natH);
  const width = natW * scale;
  const height = natH * scale;
  return {
    left: (boxW - width) / 2,
    top: (boxH - height) / 2,
    width,
    height,
  };
}

/** Lightbox image with the watermark pinned to the painted picture, not the letterbox. */
export const WatermarkedLightboxImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [mark, setMark] = useState<{ top: number; left: number; size: number } | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const update = () => {
      const rect = containedRect(img);
      if (!rect) {
        setMark(null);
        return;
      }
      // The image may be centered inside the full-size lightbox frame.
      const inset = Math.max(6, rect.width * 0.025);
      setMark({
        top: img.offsetTop + rect.top + inset,
        left: img.offsetLeft + rect.left + inset,
        size: Math.min(52, Math.max(18, rect.width * 0.08)),
      });
    };

    update();
    img.addEventListener('load', update);
    const observer = new ResizeObserver(update);
    observer.observe(img);
    if (img.parentElement) observer.observe(img.parentElement);
    return () => {
      img.removeEventListener('load', update);
      observer.disconnect();
    };
  }, [src]);

  return (
    <div className="dg-lightbox-frame">
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
      />
      {mark && (
        <ImageWatermark
          style={{
            top: mark.top,
            left: mark.left,
            width: mark.size,
            height: mark.size,
          }}
        />
      )}
    </div>
  );
};

export default ImageWatermark;
