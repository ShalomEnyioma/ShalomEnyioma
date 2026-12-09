#!/bin/bash
# phonecopy.sh IN OUT : small copy for watching on a phone while recording a reaction (480p, ~290 kbps)
ffmpeg -nostdin -v error -y -i "$1" -vf "scale='if(gt(iw,ih),854,480)':-2,fps=30" -c:v libx264 -preset slow -b:v 220k -maxrate 300k -bufsize 600k -profile:v main -pix_fmt yuv420p -c:a aac -b:a 64k -ac 2 -movflags +faststart "$2"
