import { pgTable, serial, varchar, text, boolean, timestamp, integer, unique, check } from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// Ponies table
export const ponies = pgTable('ponies', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  imageUrl: varchar('image_url', { length: 512 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Activities table
export const activities = pgTable('activities', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  isHobby: boolean('is_hobby').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Pony Activities junction table
export const ponyActivities = pgTable('pony_activities', {
  id: serial('id').primaryKey(),
  ponyId: integer('pony_id').notNull().references(() => ponies.id, { onDelete: 'cascade' }),
  activityId: integer('activity_id').notNull().references(() => activities.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  uniq: unique().on(table.ponyId, table.activityId)
}));

// Friendships table
export const friendships = pgTable('friendships', {
  id: serial('id').primaryKey(),
  ponyId: integer('pony_id').notNull().references(() => ponies.id, { onDelete: 'cascade' }),
  friendId: integer('friend_id').notNull().references(() => ponies.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  uniq: unique().on(table.ponyId, table.friendId),
  checkDifferent: check('friendships_check', sql`${table.ponyId} != ${table.friendId}`)
}));

// Shared Activities table
export const sharedActivities = pgTable('shared_activities', {
  id: serial('id').primaryKey(),
  ponyId1: integer('pony_id_1').notNull().references(() => ponies.id, { onDelete: 'cascade' }),
  ponyId2: integer('pony_id_2').notNull().references(() => ponies.id, { onDelete: 'cascade' }),
  activityDescription: text('activity_description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  checkOrdered: check('shared_activities_check', sql`${table.ponyId1} < ${table.ponyId2}`)
}));

// Relations
export const poniesRelations = relations(ponies, ({ many }) => ({
  ponyActivities: many(ponyActivities),
  friendshipsAsSource: many(friendships, { relationName: 'pony' }),
  friendshipsAsTarget: many(friendships, { relationName: 'friend' }),
  sharedActivitiesAs1: many(sharedActivities, { relationName: 'pony1' }),
  sharedActivitiesAs2: many(sharedActivities, { relationName: 'pony2' })
}));

export const activitiesRelations = relations(activities, ({ many }) => ({
  ponyActivities: many(ponyActivities)
}));

export const ponyActivitiesRelations = relations(ponyActivities, ({ one }) => ({
  pony: one(ponies, {
    fields: [ponyActivities.ponyId],
    references: [ponies.id]
  }),
  activity: one(activities, {
    fields: [ponyActivities.activityId],
    references: [activities.id]
  })
}));

export const friendshipsRelations = relations(friendships, ({ one }) => ({
  pony: one(ponies, {
    fields: [friendships.ponyId],
    references: [ponies.id],
    relationName: 'pony'
  }),
  friend: one(ponies, {
    fields: [friendships.friendId],
    references: [ponies.id],
    relationName: 'friend'
  })
}));

export const sharedActivitiesRelations = relations(sharedActivities, ({ one }) => ({
  pony1: one(ponies, {
    fields: [sharedActivities.ponyId1],
    references: [ponies.id],
    relationName: 'pony1'
  }),
  pony2: one(ponies, {
    fields: [sharedActivities.ponyId2],
    references: [ponies.id],
    relationName: 'pony2'
  })
}));
