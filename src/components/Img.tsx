import Image, { type ImageProps } from "next/image";

/** Ảnh tối ưu: next/image (lazy, responsive). SVG hiển thị gốc vì vốn đã sắc nét ở mọi kích thước. */
export default function Img(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  return <Image {...props} alt={props.alt} unoptimized={props.unoptimized ?? src.endsWith(".svg")} />;
}
