import { Request, Response } from 'express';
import { db } from '../config/database';
import { activities, ponies, ponyActivities } from '../db/schema';
import { eq, or, ilike } from 'drizzle-orm';
import { ActivityCreate, ActivityUpdate } from '../models';

// Get all activities
export const getAllActivities = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    
    let query = db.select().from(activities);
    
    if (search) {
      query = query.where(
        or(
          ilike(activities.name, `%${search}%`),
          ilike(activities.description, `%${search}%`)
        )
      ) as any;
    }
    
    const result = await query.orderBy(activities.name);
    res.json(result);
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
};

// Get single activity with ponies who do it
export const getActivityById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const activityId = parseInt(id);
    
    // Get activity
    const activity = await db
      .select()
      .from(activities)
      .where(eq(activities.id, activityId))
      .limit(1);
    
    if (activity.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    
    // Get ponies who do this activity
    const poniesData = await db
      .select({
        id: ponies.id,
        name: ponies.name,
        imageUrl: ponies.imageUrl,
        createdAt: ponies.createdAt,
        updatedAt: ponies.updatedAt
      })
      .from(ponyActivities)
      .innerJoin(ponies, eq(ponyActivities.ponyId, ponies.id))
      .where(eq(ponyActivities.activityId, activityId))
      .orderBy(ponies.name);
    
    res.json({
      ...activity[0],
      ponies: poniesData
    });
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
};

// Create new activity
export const createActivity = async (req: Request, res: Response) => {
  try {
    const { name, description, is_hobby }: ActivityCreate = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    const result = await db.insert(activities).values({
      name,
      description: description || null,
      isHobby: is_hobby !== undefined ? is_hobby : true
    }).returning();
    
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating activity:', error);
    res.status(500).json({ error: 'Failed to create activity' });
  }
};

// Update activity
export const updateActivity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, is_hobby }: ActivityUpdate = req.body;
    const activityId = parseInt(id);
    
    const updates: any = {};
    
    if (name !== undefined) {
      updates.name = name;
    }
    
    if (description !== undefined) {
      updates.description = description;
    }
    
    if (is_hobby !== undefined) {
      updates.isHobby = is_hobby;
    }
    
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    const result = await db
      .update(activities)
      .set(updates)
      .where(eq(activities.id, activityId))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating activity:', error);
    res.status(500).json({ error: 'Failed to update activity' });
  }
};

// Delete activity
export const deleteActivity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const activityId = parseInt(id);
    
    const result = await db
      .delete(activities)
      .where(eq(activities.id, activityId))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    
    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error('Error deleting activity:', error);
    res.status(500).json({ error: 'Failed to delete activity' });
  }
};

// Get ponies who do this activity
export const getActivityPonies = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const activityId = parseInt(id);
    
    const result = await db
      .select({
        id: ponies.id,
        name: ponies.name,
        imageUrl: ponies.imageUrl,
        createdAt: ponies.createdAt,
        updatedAt: ponies.updatedAt
      })
      .from(ponyActivities)
      .innerJoin(ponies, eq(ponyActivities.ponyId, ponies.id))
      .where(eq(ponyActivities.activityId, activityId))
      .orderBy(ponies.name);
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching activity ponies:', error);
    res.status(500).json({ error: 'Failed to fetch activity ponies' });
  }
};
