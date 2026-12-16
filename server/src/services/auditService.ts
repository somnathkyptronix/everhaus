import { AuditLogModel } from '../models/ContentAndSystem.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function recordAudit(
  req: AuthenticatedRequest | null,
  action: string,
  resourceType: string,
  resourceId?: string | string[],
  details?: Record<string, unknown>
): Promise<void> {
  try {
    const normalizedId = Array.isArray(resourceId) ? resourceId[0] : resourceId;
    await AuditLogModel.create({
      actorId: req?.user?.sub,
      actorEmail: req?.user?.email,
      actorRole: req?.user?.role,
      action,
      resourceType,
      resourceId: normalizedId,
      details,
      ipAddress: req?.ip,
    });
  } catch (err) {
    console.warn('[AuditLog] Failed to record audit entry:', (err as Error).message);
  }
}
