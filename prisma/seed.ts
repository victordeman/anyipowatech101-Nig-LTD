import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { getMediaBySlug } from "../src/lib/media";
import {
  SEED_PACKAGES,
  SEED_PROJECTS,
  SEED_TESTIMONIALS,
  resolveSeedProjectImages,
} from "../src/data/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Anyipowatech101 Nig LTD database...");

  // 1. Admin user (idempotent)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@anyipowatech101.com").toLowerCase();
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  let passwordHash: string;
  if (envHash && envHash.startsWith("$2")) {
    passwordHash = envHash;
  } else if (process.env.ADMIN_DEFAULT_PASSWORD) {
    passwordHash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD, 10);
  } else {
    // Never persist a public default password: generate a random one-time
    // password and print it so the operator can log in and rotate it.
    const generated = `APW-${Math.random().toString(36).slice(2, 10)}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    passwordHash = await bcrypt.hash(generated, 10);
    console.log(
      `\n>>> Generated one-time admin password for ${adminEmail}: ${generated}\n>>> Store it now — it is only shown once. Set ADMIN_PASSWORD_HASH to override.\n`
    );
  }

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Anyipowatech101 Admin" },
    create: {
      email: adminEmail,
      name: "Anyipowatech101 Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  // 2. Projects & Images (idempotent)
  const projectIdBySlug = new Map<string, string>();
  for (const p of SEED_PROJECTS) {
    const images = resolveSeedProjectImages(p.imageSlugs);
    const project = await prisma.project.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        category: p.category,
        location: p.location,
        systemSize: p.systemSize,
        summary: p.summary,
        challenge: p.challenge,
        solution: p.solution,
        featured: p.featured,
        published: p.published,
        completedAt: new Date(p.completedAt),
      },
      create: {
        slug: p.slug,
        title: p.title,
        category: p.category,
        location: p.location,
        systemSize: p.systemSize,
        summary: p.summary,
        challenge: p.challenge,
        solution: p.solution,
        featured: p.featured,
        published: p.published,
        completedAt: new Date(p.completedAt),
      },
    });
    projectIdBySlug.set(p.slug, project.id);

    await prisma.projectImage.deleteMany({ where: { projectId: project.id } });
    await prisma.projectImage.createMany({
      data: images.map((img) => ({
        projectId: project.id,
        url: img.url,
        alt: img.alt,
        width: img.width,
        height: img.height,
        blurDataUrl: img.blurDataUrl,
        sortOrder: img.sortOrder,
        isCover: img.isCover,
      })),
    });
  }

  // 3. Packages (idempotent)
  for (const pkg of SEED_PACKAGES) {
    const media = getMediaBySlug(pkg.imageSlug);
    await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: {
        name: pkg.name,
        tier: pkg.tier,
        inverterKva: pkg.inverterKva,
        batteryKwh: pkg.batteryKwh,
        panelWatts: pkg.panelWatts,
        summary: pkg.summary,
        highlights: pkg.highlights,
        imageUrl: media.url,
        inStock: pkg.inStock,
        featured: pkg.featured,
        sortOrder: pkg.sortOrder,
      },
      create: {
        slug: pkg.slug,
        name: pkg.name,
        tier: pkg.tier,
        inverterKva: pkg.inverterKva,
        batteryKwh: pkg.batteryKwh,
        panelWatts: pkg.panelWatts,
        priceNgn: pkg.priceNgn,
        summary: pkg.summary,
        highlights: pkg.highlights,
        imageUrl: media.url,
        inStock: pkg.inStock,
        featured: pkg.featured,
        sortOrder: pkg.sortOrder,
      },
    });
  }

  // 4. Testimonials (idempotent)
  for (const t of SEED_TESTIMONIALS) {
    await prisma.testimonial.upsert({
      where: { id: t.id },
      update: {
        clientName: t.clientName,
        roleOrLocation: t.roleOrLocation,
        quote: t.quote,
        rating: t.rating,
        projectId: t.projectSlug ? projectIdBySlug.get(t.projectSlug) ?? null : null,
        published: true,
        sortOrder: t.sortOrder,
      },
      create: {
        id: t.id,
        clientName: t.clientName,
        roleOrLocation: t.roleOrLocation,
        quote: t.quote,
        rating: t.rating,
        projectId: t.projectSlug ? projectIdBySlug.get(t.projectSlug) ?? null : null,
        published: true,
        sortOrder: t.sortOrder,
      },
    });
  }

  console.log(
    `Seeded ${SEED_PROJECTS.length} projects, ${SEED_PACKAGES.length} packages, ${SEED_TESTIMONIALS.length} testimonials, and admin (${adminEmail}).`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
