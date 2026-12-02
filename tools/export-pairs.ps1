# 합성이 끝난 짝 그림(public/puzzles/<ID>.json)을 게임이 읽는 데이터(src/data/pairPuzzles.json)로 내보낸다.
# 사용법: npm run export-pairs
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = New-Object System.Collections.ArrayList
$skipped = @()

$ids = Get-Content "$root\public\puzzles\index.json" -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($id in $ids) {
  if ($id -notmatch '^theme(\d)_(\d{2})$') { continue }
  $themeNo = [int]$Matches[1]; $round = [int]$Matches[2]
  $p = Get-Content "$root\public\puzzles\$id.json" -Raw -Encoding UTF8 | ConvertFrom-Json
  $checkPath = "$root\public\puzzles\$id.check.json"
  $a = "$root\public\$($p.imageA)"; $b = "$root\public\$($p.imageB)"
  if (-not (Test-Path $checkPath) -or -not (Test-Path $a) -or -not (Test-Path $b)) { $skipped += "$id (짝 그림 없음)"; continue }
  $check = Get-Content $checkPath -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($check.outsideChangedPixels -ne 0) { $skipped += "$id (상자 밖이 바뀜)"; continue }
  $w, $h = $check.size.Split('x') | ForEach-Object { [int]$_ }

  $diffs = @($p.changes | ForEach-Object {
    [ordered]@{ x = $_.box.x; y = $_.box.y; w = $_.box.w; h = $_.box.h; description = $_.change }
  })
  [void]$out.Add([ordered]@{
    id = $id
    theme = $p.theme
    overallRound = $round
    title = $p.title
    imageA = "/$($p.imageA)"
    imageB = "/$($p.imageB)"
    width = $w
    height = $h
    differences = $diffs
  })
}

New-Item -ItemType Directory -Force "$root\src\data" | Out-Null
$json = ConvertTo-Json @($out) -Depth 6
[System.IO.File]::WriteAllText("$root\src\data\pairPuzzles.json", $json, (New-Object System.Text.UTF8Encoding $false))
"내보낸 퍼즐: $($out.Count)개 → src/data/pairPuzzles.json"
if ($skipped.Count) { "건너뜀: $($skipped -join ', ')" }
