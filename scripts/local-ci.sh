#!/usr/bin/env sh
set -eu

echo "==> Running tests"
npm test

echo "==> Building Docker image"
IMAGE_NAME="${IMAGE_NAME:-nodejs-demo-app:local}"
docker build -t "$IMAGE_NAME" .

echo "==> Built $IMAGE_NAME"
