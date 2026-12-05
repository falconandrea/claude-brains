#!/usr/bin/env bash
# Global distribution of the claude-brains skill catalog.
# The default is a read-only preview.
#
# Resources managed here: one symlink per catalog skill in DIR/.claude/skills
# (Claude Code) and, only with --with-agents-skills, in DIR/.agents/skills
# (Codex, OpenCode). Every link is recorded in a manifest under
# DIR/.claude-brains/. Conflicts and unfinished steps produce an explicit
# INCOMPLETE result, never an overwrite. Automated repair of relocated
# checkouts and stale links is deferred; diagnostics explain the manual
# recovery instead.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
SKILLS_DIR="$SCRIPT_DIR/.agents/skills"
HOME_DIR="$HOME"
MODE=preview
WITH_AGENTS=0

usage() {
    cat <<'USAGE'
Usage: ./install-global-skills.sh [--apply | --rollback | --doctor]
                                  [--with-agents-skills] [--home DIR]

Default: print a read-only preview. --apply links every catalog skill into
DIR/.claude/skills (Claude Code) and, with --with-agents-skills, also into
DIR/.agents/skills (Codex, OpenCode). Anything unresolved (a name already
taken, an obsolete managed link) is reported as RESULT: INCOMPLETE with a safe
rerun path; nothing is overwritten.
--rollback removes only recorded links that still point into this repository;
paths changed since the install are preserved. --doctor checks the catalog,
the profiles, duplicates and the recorded links, and exits 0 only when no
structural issue is found.
--home is intended for isolated fixtures. The manifest lives in
DIR/.claude-brains/manifest.
USAGE
}

while [ "$#" -gt 0 ]; do
    case "$1" in
        --apply) MODE=apply ;;
        --rollback) MODE=rollback ;;
        --doctor) MODE=doctor ;;
        --with-agents-skills) WITH_AGENTS=1 ;;
        --home) [ "$#" -ge 2 ] || { usage >&2; exit 2; }; HOME_DIR="$2"; shift ;;
        -h|--help) usage; exit 0 ;;
        *) echo "Unknown option: $1" >&2; usage >&2; exit 2 ;;
    esac
    shift
done

fail() { echo "ERROR: $*" >&2; exit 1; }
say() { printf '%s\n' "$*"; }

[ -d "$HOME_DIR" ] || fail "home directory does not exist: $HOME_DIR"
HOME_DIR="$(cd "$HOME_DIR" && pwd -P)"

MANIFEST_DIR="$HOME_DIR/.claude-brains"
MANIFEST="$MANIFEST_DIR/manifest"
CLAUDE_SKILLS="$HOME_DIR/.claude/skills"
AGENTS_SKILLS="$HOME_DIR/.agents/skills"
TMP_MANIFEST=""
TMP_TRACK=""

is_skill() { [ -d "$1" ] && [ -f "$1/SKILL.md" ]; }

# Skill roots this run manages, as "<prefix><TAB><dir>" lines. The Claude Code
# root is always managed; the Codex/OpenCode root only on request.
managed_roots() {
    printf '.claude/skills\t%s\n' "$CLAUDE_SKILLS"
    if [ "$WITH_AGENTS" -eq 1 ]; then printf '.agents/skills\t%s\n' "$AGENTS_SKILLS"; fi
}

root_label() {
    case "$1" in
        .claude/skills) printf 'Claude Code' ;;
        *) printf 'Codex/OpenCode' ;;
    esac
}

report_roots() {
    say "Catalog: $SKILLS_DIR"
    say "Claude Code skills: $CLAUDE_SKILLS"
    if [ "$WITH_AGENTS" -eq 1 ]; then
        say "Codex/OpenCode skills: $AGENTS_SKILLS (--with-agents-skills)"
    else
        say "Codex/OpenCode skills: not managed (use --with-agents-skills)"
    fi
    say "Manifest: $MANIFEST"
}

link_points_to() {
    local path="$1" expected="$2" actual
    [ -L "$path" ] || return 1
    actual="$(readlink "$path")"
    case "$actual" in /*) ;; *) actual="$(cd "$(dirname "$path")" && pwd -P)/$actual" ;; esac
    [ "$actual" = "$expected" ]
}

check_no_symlink_parents() {
    local path="$1" cursor="" part old_ifs
    old_ifs="$IFS"; IFS=/; set -- $path; IFS="$old_ifs"
    for part in "$@"; do
        [ -n "$part" ] || continue
        cursor="$cursor/$part"
        [ ! -L "$cursor" ] || fail "refusing to write through symlinked directory: $cursor"
    done
}

check_all_parents() {
    check_no_symlink_parents "$CLAUDE_SKILLS"
    check_no_symlink_parents "$AGENTS_SKILLS"
    check_no_symlink_parents "$MANIFEST_DIR"
}

# Validated manifest lines ("<rel><TAB><source>"). The destination is always
# relative to the home directory and must be a direct child of a managed root.
read_manifest() {
    [ -f "$MANIFEST" ] || return 0
    [ ! -L "$MANIFEST" ] || fail "manifest is a symlink; refusing to read it: $MANIFEST"
    local rel src name
    while IFS="$(printf '\t')" read -r rel src; do
        [ -n "${rel:-}" ] || continue
        case "$rel" in
            .claude/skills/*) name="${rel#.claude/skills/}" ;;
            .agents/skills/*) name="${rel#.agents/skills/}" ;;
            *) fail "invalid manifest path: $rel" ;;
        esac
        case "$name" in ''|.|..|*/*) fail "invalid manifest skill path: $rel" ;; esac
        [ "$src" = "$SKILLS_DIR/$name" ] || fail "manifest source does not match its managed path: $rel"
        printf '%s\t%s\n' "$rel" "$src"
    done < "$MANIFEST"
}

# Report (bounded) manifest entries whose recorded source is not inside this
# checkout. Returns 0 when at least one relocation mismatch was seen.
manifest_relocation_evidence() {
    local rel src name moved=0 shown=0 expected
    while IFS="$(printf '\t')" read -r rel src; do
        [ -n "${rel:-}" ] || continue
        case "$rel" in
            .claude/skills/*|.agents/skills/*) ;;
            *) continue ;; # malformed paths are rejected by read_manifest
        esac
        name="${rel##*/}"
        expected="$SKILLS_DIR/$name"
        [ "$src" = "$expected" ] && continue
        moved=$((moved + 1))
        if [ "$shown" -lt 3 ]; then
            say "RELOCATION EVIDENCE: $rel"
            say "  recorded source: $src"
            say "  current source:  $expected"
            shown=$((shown + 1))
        fi
    done < "$MANIFEST"
    [ "$moved" -gt 0 ] && { say "Relocated entries: $moved"; return 0; }
    return 1
}

relocation_error() {
    say "ERROR: CHECKOUT RELOCATED — the manifest records sources from another checkout." >&2
    manifest_relocation_evidence >&2 || :
    cat >&2 <<RECOVERY
No mutation was performed. Complete manual recovery (automated rebind is
deferred); follow every step, then verify:
  1. Verify the recorded sources above are the same resources as this checkout.
  2. Remove every global link below that still points into the OLD checkout
     (they are not owned by this checkout and are never pruned automatically).
  3. Archive the stale manifest so a fresh apply can start:
       mv "$MANIFEST" "$MANIFEST.relocated.\$(date +%Y%m%d-%H%M%S)"
  4. From this NEW checkout run: ./install-global-skills.sh --apply
     It must end with RESULT: COMPLETE; then confirm with --doctor.

Managed paths recorded in the old manifest (step 2):
RECOVERY
    local rel src
    while IFS="$(printf '\t')" read -r rel src; do
        [ -n "${rel:-}" ] && say "  $HOME_DIR/$rel"
    done < "$MANIFEST" >&2
    exit 1
}

preview() {
    local conflicts=0 count=0 prefix dir src name dst label
    say "Mode: preview (read-only)"
    report_roots
    while IFS="$(printf '\t')" read -r prefix dir; do
        label="$(root_label "$prefix")"
        for src in "$SKILLS_DIR"/*; do
            [ -d "$src" ] || continue
            name="$(basename "$src")"; dst="$dir/$name"
            if ! is_skill "$src"; then say "INVALID: $name has no SKILL.md"; conflicts=$((conflicts + 1))
            elif link_points_to "$dst" "$src"; then say "ALREADY LINKED: $label skill $name"
            elif [ -e "$dst" ] || [ -L "$dst" ]; then say "CONFLICT (preserved): $label skill $name"; conflicts=$((conflicts + 1))
            else say "LINK: $label skill $name"; count=$((count + 1)); fi
        done
    done <<EOF
$(managed_roots)
EOF
    say "Summary: $count resources to install; $conflicts conflicts/invalid entries"
    say "Use --apply to install."
}

cleanup_failed_install() {
    status=$?
    if [ "$status" -ne 0 ]; then
        if [ -n "$TMP_TRACK" ] && [ -f "$TMP_TRACK" ]; then
            while IFS= read -r item; do [ -n "$item" ] && rm -f "$item"; done < "$TMP_TRACK"
        fi
        [ -z "$TMP_MANIFEST" ] || rm -f "$TMP_MANIFEST"
        [ -z "$TMP_TRACK" ] || rm -f "$TMP_TRACK"
    fi
}

apply_install() {
    [ -d "$SKILLS_DIR" ] || fail "skill catalog not found: $SKILLS_DIR"
    check_all_parents
    if [ -f "$MANIFEST" ] && manifest_relocation_evidence; then
        relocation_error
    fi
    local previous new_manifest tmp conflicts=0 prefix dir src name dst rel label
    previous="$(read_manifest)"; new_manifest="$previous"
    # Managed entries whose recorded source no longer exists keep the install
    # from claiming success; they are never pruned automatically (see --doctor).
    while IFS="$(printf '\t')" read -r rel src; do
        [ -n "${rel:-}" ] || continue
        if [ ! -e "$src" ]; then
            say "OBSOLETE (kept; see --doctor for manual removal): $rel"
            conflicts=$((conflicts + 1))
        fi
    done <<EOF
$previous
EOF
    while IFS="$(printf '\t')" read -r prefix dir; do
        mkdir -p "$dir"
    done <<EOF
$(managed_roots)
EOF
    mkdir -p "$MANIFEST_DIR"
    tmp="$MANIFEST.tmp.$$"; TMP_MANIFEST="$tmp"; TMP_TRACK="$tmp.links"
    [ ! -e "$tmp" ] && [ ! -L "$tmp" ] || fail "temporary manifest path already exists: $tmp"
    : > "$TMP_TRACK"
    trap cleanup_failed_install EXIT
    while IFS="$(printf '\t')" read -r prefix dir; do
        label="$(root_label "$prefix")"
        for src in "$SKILLS_DIR"/*; do
            [ -d "$src" ] || continue
            name="$(basename "$src")"; dst="$dir/$name"; rel="$prefix/$name"
            if ! is_skill "$src"; then say "INVALID (skipped): $name"; conflicts=$((conflicts + 1))
            elif link_points_to "$dst" "$src"; then say "ALREADY LINKED: $label skill $name"
            elif [ -e "$dst" ] || [ -L "$dst" ]; then say "CONFLICT (preserved): $label skill $name"; conflicts=$((conflicts + 1))
            else
                ln -s "$src" "$dst"; printf '%s\n' "$dst" >> "$TMP_TRACK"
                say "LINKED: $label skill $name"
                new_manifest="$(printf '%s\n%s\t%s' "$new_manifest" "$rel" "$src" | sed '/^$/d')"
            fi
        done
    done <<EOF
$(managed_roots)
EOF
    # An already-linked skill that an earlier run never recorded is not owned by
    # this installer, so it is left out of the manifest and survives rollback.
    printf '%s\n' "$new_manifest" > "$tmp"
    mv "$tmp" "$MANIFEST"
    TMP_MANIFEST=""
    trap - EXIT
    if ! rm -f "$TMP_TRACK"; then
        say "WARNING: install committed; temporary rollback journal remains at $TMP_TRACK"
    fi
    TMP_TRACK=""
    if [ "$conflicts" -gt 0 ]; then
        say "RESULT: INCOMPLETE ($conflicts unresolved entries; nothing was overwritten). Run --doctor for details; resolve and rerun --apply."
        exit 1
    fi
    say "RESULT: COMPLETE. Run --doctor for diagnostics."
}

rollback() {
    check_all_parents
    [ -f "$MANIFEST" ] || { say "No installer manifest; nothing to roll back."; exit 0; }
    if manifest_relocation_evidence; then
        relocation_error
    fi
    local rel src dst removed=0 preserved=0 manifest_contents
    manifest_contents="$(read_manifest)" || fail "invalid installer manifest; no rollback changes were made"
    while IFS="$(printf '\t')" read -r rel src; do
        [ -n "${rel:-}" ] || continue
        dst="$HOME_DIR/$rel"
        if link_points_to "$dst" "$src"; then rm "$dst"; say "REMOVED: $rel"; removed=$((removed + 1))
        else say "PRESERVED (changed since install): $rel"; preserved=$((preserved + 1)); fi
    done <<EOF
$manifest_contents
EOF
    rm "$MANIFEST"
    rmdir "$MANIFEST_DIR" 2>/dev/null || :
    rmdir "$CLAUDE_SKILLS" 2>/dev/null || :
    rmdir "$AGENTS_SKILLS" 2>/dev/null || :
    rmdir "$HOME_DIR/.claude" "$HOME_DIR/.agents" 2>/dev/null || : # only if the installer left them empty
    say "Rollback complete: $removed removed; $preserved preserved."
}

# Doctor check of one skill root: broken links and names that collide with the
# catalog but do not resolve to it.
doctor_root() {
    local dir="$1" label="$2" path name target
    if [ ! -d "$dir" ]; then say "INFO: $label skill directory is not present"; return 0; fi
    for path in "$dir"/*; do
        [ -e "$path" ] || [ -L "$path" ] || continue
        name="$(basename "$path")"
        if [ -L "$path" ]; then
            target="$(readlink "$path")"; case "$target" in /*) ;; *) target="$(cd "$(dirname "$path")" && pwd -P)/$target" ;; esac
            if [ ! -e "$path" ]; then say "FAIL: broken $label skill link: $name"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
            elif [ -d "$SKILLS_DIR/$name" ] && [ "$target" != "$SKILLS_DIR/$name" ]; then
                say "DUPLICATE: $label '$name' differs from catalog (preserved)"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
            fi
        elif [ -d "$SKILLS_DIR/$name" ]; then
            say "DUPLICATE: $label '$name' exists as user content (preserved)"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
        fi
    done
}

doctor() {
    local count=0 src name declared path profile entry rel manifest_contents
    DOCTOR_ISSUES=0
    say "claude-brains global distribution diagnostics"
    report_roots
    if [ ! -d "$SKILLS_DIR" ]; then say "FAIL: skill catalog is missing"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
    else
        for src in "$SKILLS_DIR"/*; do
            [ -d "$src" ] || continue
            name="$(basename "$src")"
            if [ ! -f "$src/SKILL.md" ]; then say "FAIL: $name has no SKILL.md"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1)); continue; fi
            declared="$(sed -n '/^---$/,/^---$/s/^name:[[:space:]]*//p' "$src/SKILL.md" | sed -n '1p' | tr -d '\r"' | xargs)"
            if [ "$declared" != "$name" ]; then say "FAIL: $name declares '$declared'"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1)); else count=$((count + 1)); fi
        done
        say "Catalog entries with valid SKILL.md/name: $count"
    fi
    doctor_root "$CLAUDE_SKILLS" "Claude Code"
    if [ "$WITH_AGENTS" -eq 1 ] || { [ -f "$MANIFEST" ] && grep -q '^\.agents/skills/' "$MANIFEST"; }; then
        doctor_root "$AGENTS_SKILLS" "Codex/OpenCode"
    fi
    if [ -e "$MANIFEST" ] || [ -L "$MANIFEST" ]; then
        if [ ! -f "$MANIFEST" ] || [ -L "$MANIFEST" ]; then
            say "FAIL: installer manifest is not a regular file (values omitted)"
            DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
        elif manifest_relocation_evidence; then
            cat <<'RELOCATION'
FAIL: CHECKOUT RELOCATED — managed links point into another checkout.
No mutation is performed here. Manual recovery: verify the recorded sources,
remove old-checkout links manually, then rerun --apply from this checkout.
(Existing links pointing into the old location are not owned here.)
RELOCATION
            DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
        elif manifest_contents="$(read_manifest)"; then
            while IFS="$(printf '\t')" read -r rel entry; do
                [ -n "${rel:-}" ] || continue
                path="$HOME_DIR/$rel"
                if ! link_points_to "$path" "$entry"; then say "FAIL: installer link missing or changed: $rel"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1)); fi
                if [ ! -e "$entry" ]; then
                    say "OBSOLETE: managed source is missing (manual removal of the global link required; nothing is pruned automatically): $rel"
                    DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
                fi
            done <<EOF
$manifest_contents
EOF
        else
            say "FAIL: installer manifest is invalid; managed links could not be checked"
            DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1))
        fi
    else say "INFO: no install manifest (installation not applied)"; fi
    for profile in "$SCRIPT_DIR"/profiles/*.list; do
        [ -f "$profile" ] || continue
        while IFS= read -r entry; do
            case "$entry" in
                ''|\#*) continue ;;
                @include\ *) entry="${entry#@include }"; [ -f "$SCRIPT_DIR/profiles/$entry.list" ] || { say "FAIL: missing profile include '$entry'"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1)); } ;;
                *) [ -d "$SKILLS_DIR/$entry" ] || { say "FAIL: profile skill '$entry' is absent"; DOCTOR_ISSUES=$((DOCTOR_ISSUES + 1)); } ;;
            esac
        done < "$profile"
    done
    if [ "$DOCTOR_ISSUES" -eq 0 ]; then say "Result: no structural issues found."; else say "Result: $DOCTOR_ISSUES issue(s) found."; fi
    [ "$DOCTOR_ISSUES" -eq 0 ]
}

case "$MODE" in
    preview) preview ;;
    apply) apply_install ;;
    rollback) rollback ;;
    doctor) doctor ;;
esac
