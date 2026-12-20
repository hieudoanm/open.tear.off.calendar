.PHONY: dev build test lint typecheck format assets demo-gif mobile-ios mobile-android verify

dev: ## Start the Next.js development server
	pnpm dev

build: ## Build all workspace packages
	pnpm build

test: ## Run workspace tests
	pnpm test

lint: ## Lint workspace packages and the Tauri Rust shell
	pnpm lint
	cd packages/apps/mobile/tauri/src-tauri && cargo clippy --all-targets -- -D warnings

typecheck: ## Type-check workspace packages
	pnpm typecheck

format: ## Format workspace files and Rust sources
	pnpm format
	cd packages/apps/mobile/tauri/src-tauri && cargo fmt

assets: ## Regenerate and sync branding assets
	./assets/svg-to-png.sh
	./assets/sync-assets.sh

demo-gif: ## Convert the captured tear-off MP4 into a GIF
	./assets/mp4-to-gif.sh assets/demo/tear-off.mp4 assets/demo/tear-off.gif 15 480

mobile-ios: ## Build an unsigned local iOS archive
	pnpm --filter @open-tear-off-calendar/mobile exec tauri ios build --ci --debug --no-sign --archive-only

mobile-android: ## Build a local debug Android APK (requires SDK/NDK)
	pnpm --filter @open-tear-off-calendar/mobile exec tauri android build --debug --apk --target aarch64

verify: ## Run the main local verification gate
	pnpm --filter @open-tear-off-calendar/landing format:check
	pnpm lint
	pnpm typecheck
	pnpm test
	pnpm build
	cd packages/apps/mobile/tauri/src-tauri && cargo fmt --check && cargo clippy --all-targets -- -D warnings
