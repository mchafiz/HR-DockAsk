INFISICAL_ENV ?= dev

# Deteksi apakah infisical CLI tersedia
INFISICAL := $(shell command -v infisical 2>/dev/null)

define run_compose
	$(if $(INFISICAL), \
		infisical run --env=$(INFISICAL_ENV) --domain http://localhost:8888 -- docker compose $(1), \
		docker compose $(1))
endef

.PHONY: up down restart logs build ps shell-api shell-ai migrate secrets-push secrets-pull help

## Jalankan semua service (dengan Infisical jika tersedia)
up:
	$(call run_compose,up -d)

## Jalankan dengan rebuild image
up-build:
	$(call run_compose,up -d --build)

## Hentikan semua service
down:
	docker compose down

## Restart semua service
restart:
	docker compose restart

## Rebuild tanpa menghapus volume
rebuild:
	docker compose down
	$(call run_compose,up -d --build)

## Hentikan dan hapus volume (HATI-HATI: data terhapus)
down-volumes:
	docker compose down -v

## Lihat log semua service
logs:
	docker compose logs -f

## Lihat log service tertentu: make logs-s SERVICE=backend-api
logs-s:
	docker compose logs -f $(SERVICE)

## Status container
ps:
	docker compose ps

## Masuk ke shell backend-api
shell-api:
	docker compose exec backend-api sh

## Masuk ke shell backend-ai
shell-ai:
	docker compose exec backend-ai bash

## Push secrets dari .env ke Infisical
secrets-push:
	@bash scripts/push-secrets.sh $(INFISICAL_ENV)

## Lihat secrets di Infisical untuk environment saat ini
secrets-list:
	infisical secrets --env=$(INFISICAL_ENV) --domain http://localhost:8888

## Export secrets dari Infisical ke .env (overwrite)
secrets-pull:
	infisical export --env=$(INFISICAL_ENV) --domain http://localhost:8888 --format=dotenv > .env
	@echo "Secrets berhasil di-pull ke .env"

help:
	@grep -E '^##' Makefile | sed 's/## //'
