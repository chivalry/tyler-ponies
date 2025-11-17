import { Request, Response } from 'express';
import { db } from '../config/database';
import { ponies, activities, ponyActivities, friendships, sharedActivities } from '../db/schema';
import { eq, or, and, ilike, sql, ne } from 'drizzle-orm';
import { PonyCreate, PonyUpdate } from '../models';

// Get all ponies
export const getAllPonies = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    
    let query = db.select().from(ponies);
    
    if (search) {
      query = query.where(ilike(ponies.name, `%${search}%`)) as any;
    }
    
    const result = await query.orderBy(ponies.name);
    res.json(result);
  } catch (error) {
    console.error('Error fetching ponies:', error);
    res.status(500).json({ error: 'Failed to fetch ponies' });
  }
};

// Get single pony with all relationships
export const getPonyById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ponyId = parseInt(id);
    
    // Get pony
    const pony = await db.select().from(ponies).where(eq(ponies.id, ponyId)).limit(1);
    
    if (pony.length === 0) {
      return res.status(404).json({ error: 'Pony not found' });
    }
    
    // Get activities
    const ponyActivitiesData = await db
      .select({
        id: activities.id,
        name: activities.name,
        description: activities.description,
        isHobby: activities.isHobby,
        createdAt: activities.createdAt,
        updatedAt: activities.updatedAt
      })
      .from(ponyActivities)
      .innerJoin(activities, eq(ponyActivities.activityId, activities.id))
      .where(eq(ponyActivities.ponyId, ponyId))
      .orderBy(activities.name);
    
    // Get friends (bidirectional)
    const friends = await db
      .select({
        id: ponies.id,
        name: ponies.name,
        imageUrl: ponies.imageUrl,
        createdAt: ponies.createdAt,
        updatedAt: ponies.updatedAt
      })
      .from(friendships)
      .innerJoin(ponies, 
        or(
          and(eq(friendships.friendId, ponies.id), eq(friendships.ponyId, ponyId)),
          and(eq(friendships.ponyId, ponies.id), eq(friendships.friendId, ponyId))
        )
      )
      .where(ne(ponies.id, ponyId))
      .orderBy(ponies.name);
    
    // Get shared activities
    const sharedActivitiesData = await db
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
    
    res.json({
      ...pony[0],
      activities: ponyActivitiesData,
      friends: friends,
      shared_activities: sharedActivitiesData.map(row => ({
        id: row.id,
        activity_description: row.activityDescription,
        created_at: row.createdAt,
        partner: {
          id: row.partnerId,
          name: row.partnerName,
          image_url: row.partnerImageUrl
        }
      }))
    });
  } catch (error) {
    console.error('Error fetching pony:', error);
    res.status(500).json({ error: 'Failed to fetch pony' });
  }
};

// Create new pony
export const createPony = async (req: Request, res: Response) => {
  try {
    const { name, image_url }: PonyCreate = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    const result = await db.insert(ponies).values({
      name,
      imageUrl: image_url || null
    }).returning();
    
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating pony:', error);
    res.status(500).json({ error: 'Failed to create pony' });
  }
};

// Update pony
export const updatePony = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, image_url }: PonyUpdate = req.body;
    const ponyId = parseInt(id);
    
    const updates: any = {};
    
    if (name !== undefined) {
      updates.name = name;
    }
    
    if (image_url !== undefined) {
      updates.imageUrl = image_url;
    }
    
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    const result = await db
      .update(ponies)
      .set(updates)
      .where(eq(ponies.id, ponyId))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Pony not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating pony:', error);
    res.status(500).json({ error: 'Failed to update pony' });
  }
};

// Delete pony
export const deletePony = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ponyId = parseInt(id);
    
    const result = await db
      .delete(ponies)
      .where(eq(ponies.id, ponyId))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Pony not found' });
    }
    
    res.json({ message: 'Pony deleted successfully' });
  } catch (error) {
    console.error('Error deleting pony:', error);
    res.status(500).json({ error: 'Failed to delete pony' });
  }
};

// Get pony's friends
export const getPonyFriends = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ponyId = parseInt(id);
    
    const friends = await db
      .select({
        id: ponies.id,
        name: ponies.name,
        imageUrl: ponies.imageUrl,
        createdAt: ponies.createdAt,
        updatedAt: ponies.updatedAt
      })
      .from(friendships)
      .innerJoin(ponies,
        or(
          and(eq(friendships.friendId, ponies.id), eq(friendships.ponyId, ponyId)),
          and(eq(friendships.ponyId, ponies.id), eq(friendships.friendId, ponyId))
        )
      )
      .where(ne(ponies.id, ponyId))
      .orderBy(ponies.name);
    
    res.json(friends);
  } catch (error) {
    console.error('Error fetching pony friends:', error);
    res.status(500).json({ error: 'Failed to fetch pony friends' });
  }
};

// Add friendship
export const addFriendship = async (req: Request, res: Response) => {
  try {
    const { id, friendId } = req.params;
    const ponyId = parseInt(id);
    const friendIdNum = parseInt(friendId);
    
    if (ponyId === friendIdNum) {
      return res.status(400).json({ error: 'A pony cannot be friends with itself' });
    }
    
    // Check if both ponies exist
    const poniesCheck = await db
      .select({ id: ponies.id })
      .from(ponies)
      .where(or(eq(ponies.id, ponyId), eq(ponies.id, friendIdNum)));
    
    if (poniesCheck.length !== 2) {
      return res.status(404).json({ error: 'One or both ponies not found' });
    }
    
    // Insert friendship (bidirectional - insert both directions)
    const ponyId1 = Math.min(ponyId, friendIdNum);
    const ponyId2 = Math.max(ponyId, friendIdNum);
    
    await db.insert(friendships).values({
      ponyId: ponyId1,
      friendId: ponyId2
    }).onConflictDoNothing();
    
    await db.insert(friendships).values({
      ponyId: ponyId2,
      friendId: ponyId1
    }).onConflictDoNothing();
    
    res.status(201).json({ message: 'Friendship created successfully' });
  } catch (error) {
    console.error('Error adding friendship:', error);
    res.status(500).json({ error: 'Failed to add friendship' });
  }
};

// Remove friendship
export const removeFriendship = async (req: Request, res: Response) => {
  try {
    const { id, friendId } = req.params;
    const ponyId = parseInt(id);
    const friendIdNum = parseInt(friendId);
    
    // Delete both directions of the friendship
    await db.delete(friendships).where(
      or(
        and(eq(friendships.ponyId, ponyId), eq(friendships.friendId, friendIdNum)),
        and(eq(friendships.ponyId, friendIdNum), eq(friendships.friendId, ponyId))
      )
    );
    
    res.json({ message: 'Friendship removed successfully' });
  } catch (error) {
    console.error('Error removing friendship:', error);
    res.status(500).json({ error: 'Failed to remove friendship' });
  }
};

// Add activity to pony
export const addPonyActivity = async (req: Request, res: Response) => {
  try {
    const { id, activityId } = req.params;
    const ponyId = parseInt(id);
    const activityIdNum = parseInt(activityId);
    
    // Check if pony and activity exist
    const [ponyExists, activityExists] = await Promise.all([
      db.select({ id: ponies.id }).from(ponies).where(eq(ponies.id, ponyId)).limit(1),
      db.select({ id: activities.id }).from(activities).where(eq(activities.id, activityIdNum)).limit(1)
    ]);
    
    if (ponyExists.length === 0) {
      return res.status(404).json({ error: 'Pony not found' });
    }
    
    if (activityExists.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    
    await db.insert(ponyActivities).values({
      ponyId,
      activityId: activityIdNum
    }).onConflictDoNothing();
    
    res.status(201).json({ message: 'Activity added to pony successfully' });
  } catch (error) {
    console.error('Error adding activity to pony:', error);
    res.status(500).json({ error: 'Failed to add activity to pony' });
  }
};

// Remove activity from pony
export const removePonyActivity = async (req: Request, res: Response) => {
  try {
    const { id, activityId } = req.params;
    const ponyId = parseInt(id);
    const activityIdNum = parseInt(activityId);
    
    await db.delete(ponyActivities).where(
      and(
        eq(ponyActivities.ponyId, ponyId),
        eq(ponyActivities.activityId, activityIdNum)
      )
    );
    
    res.json({ message: 'Activity removed from pony successfully' });
  } catch (error) {
    console.error('Error removing activity from pony:', error);
    res.status(500).json({ error: 'Failed to remove activity from pony' });
  }
};
