set -e
set -o pipefail
A=${1:-.agents/skills/mocadox/scripts}
O=${2:-00_DUYET/Studio}
export NODE_PATH="$PWD/V3/node_modules"
F=$(echo V3/node_modules/@ffmpeg-installer/*/ffmpeg)
PILOTS=${PILOTS:-"A B C"}
for id in ${=PILOTS};do
 if [[ ! -f "$O/qa/$id/silent.mp4" || "$A/studio/pilots.cjs" -nt "$O/qa/$id/silent.mp4" || "$A/studio/office.cjs" -nt "$O/qa/$id/silent.mp4" ]]; then
 node "$A/studio/pilots.cjs" "$id" "$O/qa" | "$F" -v error -y -f image2pipe -framerate 30 -i - -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p "$O/qa/$id/temp.mp4"
 mv "$O/qa/$id/temp.mp4" "$O/qa/$id/silent.mp4"
 fi
 "$F" -v error -y -i "$O/qa/$id/silent.mp4" -i "$O/qa/$id/mix.wav" -map 0:v -map 1:a -af 'loudnorm=I=-15:TP=-2.3:LRA=9' -ar 48000 -c:a aac -b:a 192k -c:v copy -movflags +faststart "$O/Pilot-$id.mp4"
 echo "$id complete"
done
