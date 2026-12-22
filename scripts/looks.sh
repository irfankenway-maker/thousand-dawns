#!/bin/bash
# looks.sh out.jpg cols place:time[:x:y:z:tx:ty:tz] ...   (two browsers at once)
cd "$(dirname "$0")/.."; o=$1; c=$2; shift 2; a=(); b=(); i=0; f=(); for s in "$@"; do IFS=: read -r p t _ <<< "$s"; f+=("/tmp/td/$p-$t.jpg"); ((i++ % 2)) && b+=("$s") || a+=("$s"); done
export URL=http://127.0.0.1:5210; node scripts/look.mjs "${a[@]}" & [ ${#b[@]} -gt 0 ] && node scripts/look.mjs "${b[@]}" & wait; python3 scripts/sheet.py "$o" "$c" "${f[@]}"
