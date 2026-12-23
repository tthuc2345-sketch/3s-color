import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogView, { PageHero } from "@/components/product/CatalogView";
import CategoryValues from "@/components/product/CategoryValues";
import { parseQuery } from "@/lib/catalog";
import { prisma } from "@/lib/db";

type Params = Promise<{ slug: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const c = await prisma.category.findUnique({ where: { slug } });
  return c ? { title: c.name, description: c.description ?? undefined } : {};
}

export default async function Page({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c || !c.isActive) notFound();
  return (
    <>
      <PageHero title={c.name} desc={c.description ?? undefined} />
      <div className="container-x py-10">
        <CatalogView basePath={`/danh-muc/${slug}`} fixedCategory={slug} query={parseQuery(sp)} />
      </div>
      <CategoryValues slug={slug} />
    </>
  );
}
