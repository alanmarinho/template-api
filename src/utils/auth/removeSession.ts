import prisma from '@tools/prisma';

interface IRemoveSession {
  session_id: number;
}

export async function RemoveSession({ session_id }: IRemoveSession): Promise<boolean> {
  try {
    const deleted = await prisma.session.delete({
      where: { session_id: session_id },
    });
    return !!deleted;
  } catch (err) {
    return false;
  }
}