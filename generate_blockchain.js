const fs = require('fs');
const path = require('path');

const subject = {
  id: 'blockchain',
  name: 'Blockchain Fundamentals',
  version: '1.0.0',
  author: 'TechQuest Team',
  license: 'MIT',
  game_engine: 'rpg',
  life_config: {
    initial_lives: 5,
    max_lives: 5,
    regen_rate_seconds: 1800,
    continue_token_cost: 3,
    enable_auto_earn: true,
    auto_earn_interval_seconds: 300,
    auto_earn_amount: 1
  },
  hint_token_earn_rules: [
    { trigger: 'daily_login', reward: { hint_tokens: 2 } },
    { trigger: 'perfect_score', reward: { hint_tokens: 1 } },
    { trigger: 'mastery_achieved', reward: { hint_tokens: 3 } },
    { trigger: 'streak_milestone', reward: { hint_tokens: 5 }, condition: 'streak >= 7' },
    { trigger: 'project_complete', reward: { hint_tokens: 10 } }
  ],
  nodes: [],
  skill_tree: {
    subject_id: 'blockchain',
    name: 'Blockchain Mastery',
    nodes: {},
    root_nodes: ['blockchain_intro']
  },
  boss_battles: [],
  projects: []
};

// Helper to create a node
function createNode(id, type, title, description, prerequisites, xpReward, currencyRewards, estimatedTime, content, assessmentCriteria) {
  return {
    id,
    type,
    title,
    description,
    prerequisites,
    xp_reward: xpReward,
    currency_rewards: currencyRewards,
    estimated_time_minutes: estimatedTime,
    content,
    assessment_criteria: assessmentCriteria
  };
}
