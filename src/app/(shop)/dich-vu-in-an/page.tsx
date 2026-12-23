import type { Metadata } from "next";
import CatalogView, { PageHero } from "@/components/product/CatalogView";
import { parseQuery } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Dịch vụ in ấn",
  description: "In bạt, decal, poster, standee, backdrop, name card, catalogue, tem nhãn, hộp giấy – báo giá tự động theo kích thước và chất liệu.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <>
      <PageHero title="Dịch vụ in ấn" desc="In quảng cáo khổ lớn, ấn phẩm văn phòng, tem nhãn và bao bì. Tính giá tự động theo kích thước, chất liệu và số lượng." />
      <div className="container-x py-10">
        <CatalogView basePath="/dich-vu-in-an" type="PRINT" query={parseQuery(sp)} />
      </div>
    </>
  );
}
