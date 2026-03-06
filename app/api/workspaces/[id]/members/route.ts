import { badRequest, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  if (!id) {
    return badRequest("workspace id is required");
  }

  const members = await prisma.workspaceMember.findMany({ where: { workspaceId: id } });
  return ok(members);
}
