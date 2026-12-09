#!/usr/bin/env python3
"""
Generate enhanced lesson content for TechQuest
"""

import json
import os
from pathlib import Path

# Load curriculum and topic details
with open("curriculum_complete.json") as f:
    curriculum = json.load(f)

with open("topic_details_all.json") as f:
    topic_details = json.load(f)

print(f"Loaded {len(curriculum)} subjects")
print(f"Loaded {len(topic_details)} topic details")