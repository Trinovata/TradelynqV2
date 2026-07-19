# First Shot Resources installer — copies agents + skills into a repo's .claude/
# Usage:  .\install.ps1 -Target "C:\Users\Gregg\Dev\Tradelynq\Tradelynq"
param(
    [Parameter(Mandatory = $true)]
    [string]$Target
)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not (Test-Path $Target)) { throw "Target repo not found: $Target" }

$agentsDst = Join-Path $Target '.claude\agents'
$skillsDst = Join-Path $Target '.claude\skills'
New-Item -ItemType Directory -Force $agentsDst | Out-Null
New-Item -ItemType Directory -Force $skillsDst | Out-Null

# Agents: flat .md files
$agents = Get-ChildItem (Join-Path $here 'agents') -Filter *.md
foreach ($a in $agents) { Copy-Item $a.FullName (Join-Path $agentsDst $a.Name) -Force }

# Skills: one folder per skill containing SKILL.md
$skills = Get-ChildItem (Join-Path $here 'skills') -Directory
foreach ($s in $skills) {
    $dst = Join-Path $skillsDst $s.Name
    New-Item -ItemType Directory -Force $dst | Out-Null
    Copy-Item (Join-Path $s.FullName '*') $dst -Recurse -Force
}

Write-Output "Installed $($agents.Count) agents -> $agentsDst"
Write-Output "Installed $($skills.Count) skills -> $skillsDst"
Write-Output "Restart the Claude Code session in that repo to pick them up."
Write-Output "Workflows, n8n kit, crash courses, and the prompt library stay in this folder - reference them by path."
