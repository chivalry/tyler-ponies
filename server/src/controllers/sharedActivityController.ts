import { Request, Response } from 'express';
import { db } from '../config/database';
import { sharedActivities, ponies } from '../db/schema';
import { eq, or, and, sql } from 'drizzle-orm';
import { SharedActivityCreate, SharedActivityUpdate } from '../models';

// Get all shared activities
export const getAllSharedActivities = async (req: Request, res: Response) => {
  try {
    const pony1 = sql`${ponies}`.as('p1');
    const pony2 = sql`${ponies}`.as('p2');
    
    const result = await db
      .select({
        id: sharedActivities.id,
        activityDescription: sharedActivities.activityDescription,
        createdAt: sharedActivities.createdAt,
        ponyId1: sharedActivities.ponyId1,
        ponyId2: sharedActivities.ponyId2,
        pony1Name: sql<string>`p1.name`,
        pony1Image: sql<string>`p1.image_url`,
        pony2Name: sql<string>`p2.name`,
        pony2Image: sql<string>`p2.image_url`
      })
      .from(sharedActivities)
      .innerJoin(sql`ponies AS p1`, sql`${sharedActivities.ponyId1} = p1.id`)
      .innerJoin(sql`ponies AS p2`, sql`${sharedActivities.ponyId2} = p2.id`)
      .orderBy(sql`p1.name, p2.name`);
    
    res.json(result.map(row => ({
      id: row.id,
      activity_description: row.activityDescription,
      created_at: row.createdAt,
      pony_1: {
        id: row.ponyId1,
        name: row.pony1Name,
        image_url: row.pony1Image
      },
      pony_2: {
        id: row.ponyId2,
        name: row.pony2Name,
        image_url: row.pony2Image
      }
    })));
  } catch (error) {
    console.error('Error fetching shared activities:', error);
    res.status(500).json({ error: 'Failed to fetch shared activities' });
  }
};

// Get shared activities for a specific pony
export const getPonySharedActivities = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ponyId = parseInt(id);
    
    const result = await db
      .select({
        id: sharedActivities.id,
        activityDescription: sharedActivities.activityDescription,
        createdAt: sharedActivities.createdAt,
        partnerId: sql<number>`
          CASE 
            WHEN ${sharedActivities.ponyId1} = ${ponyId} THEN ${sharedActivities.ponyId2}
            ELSE ${sharedActivities.ponyId1}
          END
        `.as('partner_id'),
        partnerName: ponies.name,
        partnerImageUrl: ponies.imageUrl
      })
      .from(sharedActivities)
      .innerJoin(ponies,
        or(
          and(eq(sharedActivities.ponyId1, ponyId), eq(ponies.id, sharedActivities.ponyId2)),
          and(eq(sharedActivities.ponyId2, ponyId), eq(ponies.id, sharedActivities.ponyId1))
        )
      )
      .where(or(eq(sharedActivities.ponyId1, ponyId), eq(sharedActivities.ponyId2, ponyId)))
      .orderBy(ponies.name);
    
    res.json(result.map(row => ({
      id: row.id,
      activity_description: row.activityDescription,
      created_at: row.createdAt,
      partner: {
        id: row.partnerId,
        name: row.partnerName,
        image_url: row.partnerImageUrl
      }
    })));
  } catch (error) {
    console.error('Error fetching pony shared activities:', error);
    res.status(500).json({ error: 'Failed to fetch pony shared activities' });
  }
};

// Create new shared activity
export const createSharedActivity = async (req: Request, res: Response) => {
  try {
    const { pony_id_1, pony_id_2, activity_description }: SharedActivityCreate = req.body;
    
    if (!pony_id_1 || !pony_id_2 || !activity_description) {
      return res.status(400).json({ 
        error: 'pony_id_1, pony_id_2, and activity_description are required' 
      });
    }
    
    if (pony_id_1 === pony_id_2) {
      return res.status(400).json({ 
        error: 'A pony cannot have a shared activity with itself' 
      });
    }
    
    // Check if both ponies exist
    const poniesCheck = await db
      .select({ id: ponies.id })
      .from(ponies)
      .where(or(eq(ponies.id, pony_id_1), eq(ponies.id, pony_id_2)));
    
    if (poniesCheck.length !== 2) {
      return res.status(404).json({ error: 'One or both ponies not found' });
    }
    
    // Ensure pony_id_1 < pony_id_2 for consistency
    const [id1, id2] = pony_id_1 < pony_id_2 ? [pony_id_1, pony_id_2] : [pony_id_2, pony_id_1];
    
    const result = await db.insert(sharedActivities).values({
      ponyId1: id1,
      ponyId2: id2,
      activityDescription: activity_description
    }).returning();
    
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating shared activity:', error);
    res.status(500).json({ error: 'Failed to create shared activity' });
  }
};

// Update shared activity
export const updateSharedActivity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { activity_description }: SharedActivityUpdate = req.body;
    const activityId = parseInt(id);
    
    if (!activity_description) {
      return res.status(400).json({ error: 'activity_description is required' });
    }
    
    const result = await db
      .update(sharedActivities)
      .set({ activityDescription: activity_description })
      .where(eq(sharedActivities.id, activityId))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Shared activity not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating shared activity:', error);
    res.status(500).json({ error: 'Failed to update shared activity' });
  }
};

// Delete shared activity
export const deleteSharedActivity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const activityId = parseInt(id);
    
    const result = await db
      .delete(sharedActivities)
      .where(eq(sharedActivities.id, activityId))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Shared activity not found' });
    }
    
    res.json({ message: 'Shared activity deleted successfully' });
  } catch (error) {
    console.error('Error deleting shared activity:', error);
    res.status(500).json({ error: 'Failed to delete shared activity' });
  }
};
