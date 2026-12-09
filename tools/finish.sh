#!/usr/bin/env bash
# Gabung gambar + out/mix.wav -> out/short.mp4 (di bawah 30 MB), ukur suara, lembar cek:  bash tools/finish.sh stories/<nama>
set -euo pipefail
O="${1:?folder cerita}/out"
ffmpeg -v error -y -i "$O/video.mp4" -i "$O/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$O/short.mp4"
ffprobe -v error -show_entries format=duration,size -of compact "$O/short.mp4"
ffmpeg -nostats -i "$O/short.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -v error -y -i "$O/short.mp4" -vf "fps=1,scale=180:-1,tile=9x8" -frames:v 1 "$O/check.jpg"
# salinan kecil untuk direview (tanpa render ulang)
ffmpeg -v error -y -i "$O/short.mp4" -vf scale=540:960 -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$O/review.mp4"
ls -l "$O/review.mp4"
