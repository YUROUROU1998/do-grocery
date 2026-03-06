import { prisma } from "@/lib/prisma";

function buildDemoEmail(workspaceId: string) {
  const safeId = workspaceId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `${safeId}@demo.local`;
}

export async function ensureWorkspaceExists(workspaceId: string) {
  const ownerUserId = `owner_${workspaceId}`;

  await prisma.user.upsert({
    where: { id: ownerUserId },
    update: {},
    create: {
      id: ownerUserId,
      email: buildDemoEmail(workspaceId),
      name: "Demo Owner"
    }
  });

  await prisma.workspaces.upsert({
    where: { id: workspaceId },
    update: {},
    create: {
      id: workspaceId,
      ownerUserId,
      name: "Demo Workspace"
    }
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId: ownerUserId
      }
    },
    update: {
      role: "owner",
      joinedAt: new Date()
    },
    create: {
      workspaceId,
      userId: ownerUserId,
      role: "owner",
      joinedAt: new Date()
    }
  });
}
