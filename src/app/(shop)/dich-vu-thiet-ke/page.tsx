import type { Metadata } from "next";
import CatalogView, { PageHero } from "@/components/product/CatalogView";
import { parseQuery } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Dịch vụ thiết kế đồ họa",
  description: "Thiết kế logo, banner, poster, name card, catalogue, menu, backdrop, tem nhãn, bao bì chuyên nghiệp.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <>
      <PageHero title="Dịch vụ thiết kế đồ họa" desc="Logo, bộ nhận diện, banner, poster, name card, catalogue, menu, backdrop, tem nhãn và bao bì – sáng tạo, đúng hẹn, chỉnh sửa tới khi hài lòng." />
      <div className="container-x py-10">
        <CatalogView basePath="/dich-vu-thiet-ke" type="DESIGN" query={parseQuery(sp)} />
      </div>
    </>
  );
}
