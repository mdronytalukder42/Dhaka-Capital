import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { adminUsers } from '../db/schema.ts';

export interface AdminUserRecord {
  id: number;
  uid: string | null;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminUser?: AdminUserRecord;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  let decoded: DecodedIdToken;
  try {
    decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
    return;
  }

  const email = (decoded.email ?? '').trim().toLowerCase();
  if (!email) {
    res.status(403).json({ error: 'Forbidden: Account email is required for admin access' });
    return;
  }

  try {
    const existingByUid = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.uid, decoded.uid))
      .limit(1);

    let record = existingByUid[0];

    if (!record) {
      const existingByEmail = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);

      record = existingByEmail[0];

      if (record) {
        const updated = await db
          .update(adminUsers)
          .set({
            uid: decoded.uid,
            name: record.name || decoded.name || email.split('@')[0],
            lastLoginAt: new Date(),
          })
          .where(eq(adminUsers.id, record.id))
          .returning();
        record = updated[0];
      } else {
        // Check if there are zero admin users in the DB at all (bootstrap safeguard)
        const allAdmins = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
        if (allAdmins.length === 0) {
          const created = await db
            .insert(adminUsers)
            .values({
              uid: decoded.uid,
              email,
              name: decoded.name || email.split('@')[0],
              role: 'super_admin',
              isActive: true,
              lastLoginAt: new Date(),
            })
            .onConflictDoUpdate({
              target: adminUsers.email,
              set: { uid: decoded.uid, lastLoginAt: new Date() },
            })
            .returning();
          record = created[0];
        }
      }
    } else {
      await db
        .update(adminUsers)
        .set({ lastLoginAt: new Date() })
        .where(eq(adminUsers.id, record.id));
    }

    if (!record || !record.isActive) {
      res.status(403).json({
        error: 'Forbidden: Your account is not authorized to access the DCTC Admin Dashboard.',
      });
      return;
    }

    req.adminUser = {
      id: record.id,
      uid: record.uid,
      email: record.email,
      name: record.name,
      role: record.role,
      isActive: record.isActive,
    };

    next();
  } catch (error) {
    console.error('Admin verification database error:', error);
    res.status(500).json({ error: 'Unable to verify administrator privileges. Please try again.' });
  }
};
