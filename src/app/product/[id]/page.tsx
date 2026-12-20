import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";
import { Skeleton } from "@/components/ui/skeleton";
import { PRODUCTS } from "@/data/products";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

async function ProductLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}

function ProductDetailFallback() {
  return (
    <div className="mx-auto max-w-360 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Skeleton className="aspect-square w-full rounded-2xl bg-surface lg:col-span-6" />
        <Skeleton className="h-130 w-full rounded-2xl bg-surface lg:col-span-6" />
      </div>
    </div>
  );
}

export default function SingleProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      <ProductLoader params={params} />
    </Suspense>
  );
}
