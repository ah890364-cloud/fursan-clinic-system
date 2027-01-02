#!/bin/bash
set -u
curl -s "https://api.github.com/repos/ah890364-cloud/fursan-clinic-system/contents/firestore.rules?ref=main" | jq -r .content | base64 -d > /tmp/r.rules
M=$(md5sum /tmp/r.rules | cut -c1-32)
echo "MD5=$M"
[ "$M" = "026e5dc1be69676b22dbae6520987ae7" ] || { echo BADMD5; exit 1; }
T=$(gcloud auth print-access-token)
jq -Rs '{source:{files:[{name:"firestore.rules",content:.}]}}' /tmp/r.rules > /tmp/p.json
RS=$(curl -s -XPOST "https://firebaserules.googleapis.com/v1/projects/fursan-restaurant/rulesets" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d @/tmp/p.json | jq -r .name)
echo "RULESET=$RS"
curl -s -XPATCH "https://firebaserules.googleapis.com/v1/projects/fursan-restaurant/releases/cloud.firestore" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d "{\"release\":{\"name\":\"projects/fursan-restaurant/releases/cloud.firestore\",\"rulesetName\":\"$RS\"}}" > /dev/null
curl -s "https://firebaserules.googleapis.com/v1/projects/fursan-restaurant/releases/cloud.firestore" -H "Authorization: Bearer $T" | jq -r '"LIVE=" + .rulesetName'
