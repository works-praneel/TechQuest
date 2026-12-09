import json
with open( curriculum_complete.json) as f: c=json.load(f)
with open(topic_details_all.json) as f: t=json.load(f)
print(len(c), len(t))
