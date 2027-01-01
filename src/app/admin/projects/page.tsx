import type { Metadata } from "next";
import { listAdminProjects } from "@/lib/admin-store";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProjectsManager } from "@/components/admin/ProjectsManager";

export const metadata: Metadata = {
  title: "Manage Projects",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await listAdminProjects();
  return (
    <AdminShell active="/admin/projects" title="Projects Portfolio">
      <ProjectsManager projects={projects} />
    </AdminShell>
  );
}
