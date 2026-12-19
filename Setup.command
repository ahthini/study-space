#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if ! command -v python3 >/dev/null || ! python3 -c 'import sys;assert sys.version_info >= (3,9)' 2>/dev/null; then
  echo 'Install Python 3.9 or later from https://www.python.org/downloads/ and reopen this file.'
  read -k 1 '?Press any key to close.'
  exit 1
fi
python3 manage.py || read -k 1 '?Could not start. Press any key to close.'
