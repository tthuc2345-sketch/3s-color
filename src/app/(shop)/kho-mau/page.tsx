import type { Metadata } from "next";
import CatalogView, { PageHero } from "@/components/product/CatalogView";
import { parseQuery } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Kho mẫu thiết kế có sẵn",
  description: "Mẫu name card, menu, poster, banner, standee, catalogue chỉnh sửa được – tải file ngay sau khi thanh toán.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <>
      <PageHero title="Kho mẫu thiết kế" desc="Mẫu thiết kế chỉnh sửa được. Sau khi đơn hàng được xác nhận thanh toán, file nguồn sẽ có trong mục Đơn hàng của tôi." />
      <div className="container-x py-10">
        <CatalogView basePath="/kho-mau" type="TEMPLATE" query={parseQuery(sp)} />
      </div>
    </>
  );
}
