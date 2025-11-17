-- Create ponies table
CREATE TABLE IF NOT EXISTS ponies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    image_url VARCHAR(512),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_hobby BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create pony_activities junction table
CREATE TABLE IF NOT EXISTS pony_activities (
    id SERIAL PRIMARY KEY,
    pony_id INTEGER NOT NULL REFERENCES ponies(id) ON DELETE CASCADE,
    activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(pony_id, activity_id)
);

-- Create friendships table (self-referential many-to-many)
CREATE TABLE IF NOT EXISTS friendships (
    id SERIAL PRIMARY KEY,
    pony_id INTEGER NOT NULL REFERENCES ponies(id) ON DELETE CASCADE,
    friend_id INTEGER NOT NULL REFERENCES ponies(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(pony_id, friend_id),
    CHECK (pony_id != friend_id)
);

-- Create shared_activities table
CREATE TABLE IF NOT EXISTS shared_activities (
    id SERIAL PRIMARY KEY,
    pony_id_1 INTEGER NOT NULL REFERENCES ponies(id) ON DELETE CASCADE,
    pony_id_2 INTEGER NOT NULL REFERENCES ponies(id) ON DELETE CASCADE,
    activity_description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (pony_id_1 < pony_id_2)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_pony_activities_pony_id ON pony_activities(pony_id);
CREATE INDEX IF NOT EXISTS idx_pony_activities_activity_id ON pony_activities(activity_id);
CREATE INDEX IF NOT EXISTS idx_friendships_pony_id ON friendships(pony_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX IF NOT EXISTS idx_shared_activities_pony_id_1 ON shared_activities(pony_id_1);
CREATE INDEX IF NOT EXISTS idx_shared_activities_pony_id_2 ON shared_activities(pony_id_2);
CREATE INDEX IF NOT EXISTS idx_ponies_name ON ponies(name);
CREATE INDEX IF NOT EXISTS idx_activities_name ON activities(name);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at
CREATE TRIGGER update_ponies_updated_at BEFORE UPDATE ON ponies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON activities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
