import type { Metadata } from "next";
import CatalogView, { PageHero } from "@/components/product/CatalogView";
import { parseQuery } from "@/lib/catalog";

export const metadata: Metadata = { title: "Tìm kiếm", robots: { index: false } };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const query = parseQuery(sp);
  return (
    <>
      <PageHero title={query.q ? `Kết quả cho “${query.q}”` : "Tìm kiếm"} crumb="Tìm kiếm" />
      <div className="container-x py-10">
        <CatalogView basePath="/tim-kiem" query={query} />
      </div>
    </>
  );
}
