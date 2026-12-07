import { notFound } from "next/navigation";
import PolicyView from "@/components/PolicyView";
import { POLICIES, getPolicy } from "@/lib/policies";

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  return { title: policy ? `${policy.title} – GameZone` : "Chính sách – GameZone" };
}

export default async function PolicyPage({ params }) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();
  return <PolicyView policy={policy} />;
}
