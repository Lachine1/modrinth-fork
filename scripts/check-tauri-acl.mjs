#!/usr/bin/env node
// Fork guard for Tauri v2 plugin ACLs.
//
// Every command listed in a plugin's `invoke_handler(tauri::generate_handler![...])`
// (apps/app/src/api/**) must also be listed in that plugin's
// `InlinedPlugin::new().commands(&[...])` in apps/app/build.rs. Tauri generates the
// plugin permissions from build.rs and rejects unlisted commands at runtime with
// "Command plugin:<name>|<command> not allowed by ACL".
//
// Usage: node scripts/check-tauri-acl.mjs [repoRoot]

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..')
const apiDir = join(repoRoot, 'apps', 'app', 'src', 'api')
const buildRsPath = join(repoRoot, 'apps', 'app', 'build.rs')

function walk(dir) {
	const out = []
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name)
		if (entry.isDirectory()) out.push(...walk(full))
		else if (entry.name.endsWith('.rs')) out.push(full)
	}
	return out
}

function stripComments(source) {
	return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')
}

// Commands allowed for each plugin via build.rs
const buildRs = stripComments(readFileSync(buildRsPath, 'utf8'))
const declared = new Map()
const pluginRe =
	/\.plugin\(\s*"([^"]+)"\s*,\s*InlinedPlugin::new\(\)\s*\.commands\(&\[([\s\S]*?)\]\)/g
for (const match of buildRs.matchAll(pluginRe)) {
	declared.set(
		match[1],
		[...match[2].matchAll(/"([^"]+)"/g)].map((m) => m[1]),
	)
}
if (declared.size === 0) {
	console.error(`No InlinedPlugin::commands blocks found in ${buildRsPath}`)
	process.exit(1)
}

// Commands actually registered by each plugin
const registered = new Map()
const builderRe = /tauri::plugin::Builder(?:::<[^>]+>)?::new\(\s*"([^"]+)"\s*\)/g
for (const file of walk(apiDir)) {
	const source = stripComments(readFileSync(file, 'utf8'))
	for (const match of source.matchAll(builderRe)) {
		const name = match[1]
		const rest = source.slice(match.index + match[0].length)
		const handlerStart = rest.search(/invoke_handler\(\s*tauri::generate_handler!\[/)
		if (handlerStart === -1) continue
		const afterBracket = rest.slice(handlerStart)
		const open = afterBracket.indexOf('[')
		let depth = 0
		let close = -1
		for (let i = open; i < afterBracket.length; i++) {
			if (afterBracket[i] === '[') depth++
			else if (afterBracket[i] === ']' && --depth === 0) {
				close = i
				break
			}
		}
		if (close === -1) {
			console.error(`Could not parse generate_handler![...] in ${relative(repoRoot, file)}`)
			process.exit(1)
		}
		const list = afterBracket.slice(open + 1, close)
		const commands = list
			.split(',')
			.map((item) => item.trim())
			.filter(Boolean)
			.map((item) => item.split('::').pop().trim())
		registered.set(name, { commands, file: relative(repoRoot, file) })
	}
}

let failures = 0
for (const [name, { commands, file }] of [...registered.entries()].sort()) {
	const allowed = declared.get(name)
	if (!allowed) {
		console.error(`MISSING PLUGIN in build.rs: "${name}" (${file})`)
		failures++
		continue
	}
	const missing = commands.filter((c) => !allowed.includes(c))
	const extra = allowed.filter((c) => !commands.includes(c))
	if (missing.length > 0 || extra.length > 0) {
		console.error(`MISMATCH plugin "${name}" (${file}):`)
		if (missing.length) console.error(`  commands missing from build.rs: ${missing.join(', ')}`)
		if (extra.length)
			console.error(`  build.rs commands not in invoke_handler: ${extra.join(', ')}`)
		failures++
	}
}
for (const name of declared.keys()) {
	if (!registered.has(name)) {
		console.error(`MISSING PLUGIN in apps/app/src/api: "${name}" (declared in build.rs)`)
		failures++
	}
}

if (failures > 0) {
	console.error(
		`\n${failures} Tauri plugin ACL mismatch(es). Add missing commands to apps/app/build.rs or the app will fail with "not allowed by ACL".`,
	)
	process.exit(1)
}
console.log(`Tauri plugin ACLs OK: ${registered.size} plugins match build.rs`)
