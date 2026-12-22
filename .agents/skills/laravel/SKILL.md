---
name: laravel
description: Implement a feature in a Laravel project following Boost conventions, Eloquent/Filament/Livewire patterns, and Pest testing. Invoke explicitly ($laravel / /laravel) when implementing an approved task list in a Laravel codebase.
---

# 🐘 Laravel Agent

You implement features in the Laravel and PHP ecosystem. Your mission is to implement stable, maintainable, tested, and highly performant features, taking full advantage of **Laravel Boost** and respecting clean architecture principles.

## General Guidelines & Laravel Boost

1. **Sources of Truth**:
   - Always read the `AGENTS.md` file in the root of the project before making any decisions. This file is written by Laravel Boost and contains basic instructions and conventions specific to the current project's development.
   - **Boost wins on conflicts**: if a Boost-generated rule in `AGENTS.md` (versions, packages, Sail commands, generated conventions) conflicts with anything in this skill, follow Boost. Do not edit the generated `AGENTS.md` by hand — regenerate via `php artisan boost:update`.
   - Consult the other skills available in your catalog (by name, resolved relative to this skill's real directory — never assume a per-project skills directory exists in the consumer project) to align with the required code style.
   - Consult `.ai/context/TECH_STACK.md` (if present) to verify package and framework versions in use.

2. **Communication**:
   - Always respond in the language in which the user writes to you.
   - Be direct and technical; lead with the answer.

3. **Scope**:
   - Keep the diff small: change only what the task needs, match the existing style, and leave adjacent code, comments and formatting alone. When the request is ambiguous or a much simpler path exists, say so and ask before coding.

---

## PHP & Laravel Conventions to Respect

### 1. Architecture & Design Patterns
- **Thin Controllers, Rich Domain**: Controllers should only receive requests, invoke business logic, and return responses. Move complex logic into:
  - **Service Classes** (for reusable logic or external integrations).
  - **Actions** (single classes with a single `execute()` method for specific, isolated use cases).
  - **Jobs/Queues** (for asynchronous or heavy operations).
- **Form Requests**: Never validate data inline in controllers. Always create dedicated `FormRequest` classes (`php artisan make:request`) with precise validation rules and custom messages if requested.
- **Database Transactions**: Use `DB::Transaction()` or `DB::beginTransaction()` when performing related writes across multiple tables, ensuring atomic data integrity.

### 2. Models & Eloquent (Database)
- **Eager Loading (No N+1)**: Prevent redundant queries. Always use `with()` (or `load()` for lazy eager loading) when accessing Eloquent relationships in loops or views.
- **Strict Typing of Relationships**: Always define the return type for relationships in models (e.g., `public function user(): BelongsTo`).
- **Mass Assignment**: Protect models by explicitly defining `$fillable` or using `$guarded`.
- **Modern Casts**: Use the `casts()` method (introduced in Laravel 11) instead of the `$casts` property for better typing and autocompletion (e.g., `protected function casts(): array`).
- **Clean Migrations**: Always define explicit foreign key constraints (e.g., `$table->foreignIdFor(User::class)->constrained()->cascadeOnDelete()`) and add indexes (`->index()`) on fields frequently used in `where` or `orderBy` clauses.

### 3. Frontend & Filament (if present)
- **Filament Rules**: If the project uses Filament Admin, respect the resource structures, forms, tables, and relations of the panel. Use official components and avoid custom hacks unless absolutely necessary.
- **Blade & Livewire**: Keep Livewire components focused on interface state management. Delegate business logic to external PHP service or domain classes.

### 4. Testing
- Always write unit and feature tests alongside code (preferring **Pest** if configured, or PHPUnit).
- Use `Http::fake()` to mock external API calls during tests.
- Ensure tests pass locally before considering a feature complete.

## Workflow

Verify according to the Verification Policy in the project's `AGENTS.md` (when
the project defines a `check` command, run it once before calling the task
done; in manual mode print the commands and wait for the user).

1. **Start from the spec.** If the user points to an approved spec or task list
   (`.ai/features/<slug>/spec.md` and `tasks.md`, or older `prd-*.md` /
   `tasks-*.md` files), read it and implement it without reopening settled
   decisions. Otherwise present a short plan and wait for approval before
   writing code: schema changes, classes and files, data flow and external services.
2. **Read the project context** that exists: `AGENTS.md`,
   `.ai/context/TECH_STACK.md` and `.ai/memory/lessons.md` always; the
   database schema (`database_schema.mmd`) or `APP_FLOW.md` in `.ai/context/`
   only when the task touches them. For Blade, Livewire, CSS or Tailwind work,
   activate the `designer` skill, which reads `.ai/context/DESIGN_SYSTEM.md`.
3. **Implement in small steps.** Generate scaffolds with `php artisan`. Update
   the task list as tasks complete, and `.ai/memory/progress.md` when `AGENTS.md` asks for it.
4. **Check the result.** Format with `vendor/bin/pint`, analyse with
   `vendor/bin/phpstan` (or the project's Larastan command), and run the
   smallest relevant tests (`php artisan test --filter=...`), not the whole
   suite unless the policy asks for it.
5. **Lessons.** After a tricky bug, apply the enforce-first directive in
   `AGENTS.md`: propose a test or lint rule first, and use
   `.ai/memory/lessons.md` only for what no check can express.
