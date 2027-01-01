import type { Metadata } from "next";
import { listAdminTestimonials } from "@/lib/admin-store";
import { AdminShell } from "@/components/admin/AdminShell";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";

export const metadata: Metadata = {
  title: "Manage Testimonials",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const testimonials = await listAdminTestimonials();
  return (
    <AdminShell active="/admin/testimonials" title="Client Testimonials">
      <TestimonialsManager testimonials={testimonials} />
    </AdminShell>
  );
}
