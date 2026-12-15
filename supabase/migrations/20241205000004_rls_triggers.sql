-- Row Level Security Policies and Triggers
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progressions ENABLE ROW LEVEL SECURITY;
ALTER TABLE node_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_lives ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_hints ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Subjects policies (public read)
CREATE POLICY "Subjects are publicly readable" ON subjects
  FOR SELECT USING (true);

-- Skill nodes policies (public read)
CREATE POLICY "Skill nodes are publicly readable" ON skill_nodes
  FOR SELECT USING (true);

-- User progression policies
CREATE POLICY "Users can view own progression" ON user_progressions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progression" ON user_progressions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progression" ON user_progressions
  FOR UPDATE USING (auth.uid() = user_id);

-- Node progress policies
CREATE POLICY "Users can view own node progress" ON node_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own node progress" ON node_progress
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own node progress" ON node_progress
  FOR UPDATE USING (auth.uid() = user_id);

-- User lives policies
CREATE POLICY "Users can view own lives" ON user_lives
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lives" ON user_lives
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lives" ON user_lives
  FOR UPDATE USING (auth.uid() = user_id);

-- User hints policies
CREATE POLICY "Users can view own hints" ON user_hints
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own hints" ON user_hints
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own hints" ON user_hints
  FOR UPDATE USING (auth.uid() = user_id);

-- Game sessions policies
CREATE POLICY "Users can view own sessions" ON game_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON game_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON game_sessions
  FOR UPDATE USING (auth.uid() = user_id);

-- Achievements policies (public read)
CREATE POLICY "Achievements are publicly readable" ON achievements
  FOR SELECT USING (true);

-- User achievements policies
CREATE POLICY "Users can view own achievements" ON user_achievements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements" ON user_achievements
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subjects_updated_at BEFORE UPDATE ON subjects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_skill_nodes_updated_at BEFORE UPDATE ON skill_nodes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progression_updated_at BEFORE UPDATE ON user_progressions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_node_progress_updated_at BEFORE UPDATE ON node_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_lives_updated_at BEFORE UPDATE ON user_lives
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_hints_updated_at BEFORE UPDATE ON user_hints
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_game_sessions_updated_at BEFORE UPDATE ON game_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_achievements_updated_at BEFORE UPDATE ON achievements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for auto-creating profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, auth_provider, preferences)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.raw_user_meta_data->>'name', 'User'),
    COALESCE(NEW.raw_app_meta_data->>'provider', 'email'),
    '{"theme": "system", "notifications": true, "sound": true}'::jsonb
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
